// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import * as Common from '../../core/common/common.js';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as Workspace from '../workspace/workspace.js';
import { NetworkProject } from './bindings.js';
const { urlString } = Platform.DevToolsPath;
/**
 * Resolves with the first non-null value returned by `getValue` before or
 * upon an emitted `eventType` on `eventTarget`.
 */
export function waitUntil(eventTarget, eventType, getValue, pendingListeners) {
    const current = getValue();
    if (current !== null) {
        return Promise.resolve(current);
    }
    const { promise, resolve } = Promise.withResolvers();
    const descriptor = eventTarget.addEventListener(eventType, event => {
        const value = getValue(event.data);
        if (value !== null) {
            eventTarget.removeEventListener(descriptor.eventType, descriptor.listener);
            pendingListeners?.delete(descriptor);
            resolve(value);
        }
    });
    pendingListeners?.add(descriptor);
    return promise;
}
/**
 * Resolves with the Network `UISourceCode` matching `url` once present in `workspace`.
 */
export function waitForNetworkUISourceCode(workspace, url, pendingListeners) {
    return waitUntil(workspace, Workspace.Workspace.Events.UISourceCodeAdded, () => workspace.uiSourceCodesForProjectType(Workspace.Workspace.projectTypes.Network)
        .find(code => code.url() === url) ??
        null, pendingListeners);
}
/**
 * Filters out DevTools `:sourcemap` service stubs and Puppeteer evaluation helpers
 * when snapshotting tracked workspace `UISourceCode`s.
 */
export function isTrackedUISourceCode(code) {
    const url = code.url();
    return code.project().type() !== Workspace.Workspace.projectTypes.Service && !url.includes('pptr:') &&
        !url.includes('__puppeteer_evaluation_script__');
}
/**
 * Manages shared `sourcemap-origin.html` iframe fixtures, workspace/project removal logs,
 * and deterministic source-map binding synchronization across API test steps.
 */
export class MultiFrameBindingsHarness {
    inspectedPage;
    universe;
    primaryTarget;
    resourceTreeModel;
    cssModel;
    debuggerModel;
    emptyPageUrl;
    frameHtmlUrl;
    cssUrl;
    cssMapUrl;
    scssUrl;
    minJsUrl;
    minJsMapUrl;
    jsUrl;
    clashJsUrl;
    removedUISourceCodeUrls = [];
    removedProjectUrls = [];
    #workspaceListeners;
    #pendingWaitListeners = new Set();
    constructor({ inspectedPage, universe }) {
        this.inspectedPage = inspectedPage;
        this.universe = universe;
        const primaryTarget = universe.targetManager.primaryPageTarget();
        assert.isNotNull(primaryTarget);
        this.primaryTarget = primaryTarget;
        const resourceTreeModel = primaryTarget.model(SDK.ResourceTreeModel.ResourceTreeModel);
        assert.isNotNull(resourceTreeModel);
        this.resourceTreeModel = resourceTreeModel;
        const cssModel = primaryTarget.model(SDK.CSSModel.CSSModel);
        assert.isNotNull(cssModel);
        this.cssModel = cssModel;
        const debuggerModel = primaryTarget.model(SDK.DebuggerModel.DebuggerModel);
        assert.isNotNull(debuggerModel);
        this.debuggerModel = debuggerModel;
        this.emptyPageUrl = urlString `${inspectedPage.domain()}/test/e2e/resources/empty.html`;
        const resourcesUrl = inspectedPage.getResourcesPath();
        this.frameHtmlUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.html`;
        this.cssUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.css`;
        this.cssMapUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.css.map`;
        this.scssUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.scss`;
        this.minJsUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.min.js`;
        this.minJsMapUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.min.js.map`;
        this.jsUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.js`;
        this.clashJsUrl = urlString `${resourcesUrl}/sources/sourcemap-origin.clash.js`;
        this.#workspaceListeners = [
            universe.workspace.addEventListener(Workspace.Workspace.Events.UISourceCodeRemoved, event => {
                if (isTrackedUISourceCode(event.data)) {
                    this.removedUISourceCodeUrls.push(event.data.url());
                }
            }),
            universe.workspace.addEventListener(Workspace.Workspace.Events.ProjectRemoved, event => {
                if (event.data.type() === Workspace.Workspace.projectTypes.Service) {
                    return;
                }
                for (const code of event.data.uiSourceCodes()) {
                    if (isTrackedUISourceCode(code)) {
                        this.removedProjectUrls.push(code.url());
                    }
                }
            }),
        ];
    }
    networkUISourceCodes() {
        return this.universe.workspace.uiSourceCodesForProjectType(Workspace.Workspace.projectTypes.Network)
            .filter(isTrackedUISourceCode);
    }
    snapshotNetworkURLs() {
        return this.networkUISourceCodes().map(code => code.url()).sort(Platform.StringUtilities.caseInsensetiveComparator);
    }
    snapshotDebuggerURLs() {
        return this.universe.workspace.uiSourceCodesForProjectType(Workspace.Workspace.projectTypes.Debugger)
            .filter(isTrackedUISourceCode)
            .map(code => code.url())
            .sort(Platform.StringUtilities.caseInsensetiveComparator);
    }
    clearRemovedUrls() {
        this.removedUISourceCodeUrls.length = 0;
        this.removedProjectUrls.length = 0;
    }
    waitUntil(eventTarget, eventType, getValue) {
        return waitUntil(eventTarget, eventType, getValue, this.#pendingWaitListeners);
    }
    async waitForSourceMapBindings(expectedCount) {
        const cssSourceMapsPromise = this.waitUntil(this.cssModel.sourceMapManager(), SDK.SourceMapManager.Events.SourceMapAttached, () => {
            const headers = this.cssModel.headersForSourceURL(this.cssUrl)
                .filter(header => this.cssModel.sourceMapManager().sourceMapForClient(header)?.url() ===
                this.cssMapUrl);
            return headers.length === expectedCount ? headers : null;
        });
        const scriptSourceMapsPromise = this.waitUntil(this.debuggerModel.sourceMapManager(), SDK.SourceMapManager.Events.SourceMapAttached, () => {
            const minScripts = this.debuggerModel.scripts().filter(script => script.sourceURL === this.minJsUrl &&
                this.debuggerModel.sourceMapManager().sourceMapForClient(script)?.url() === this.minJsMapUrl);
            const clashScripts = this.debuggerModel.scripts().filter(script => script.sourceURL === this.clashJsUrl &&
                Boolean(this.debuggerModel.sourceMapManager().sourceMapForClient(script)?.sourceURLs().includes(this.clashJsUrl)));
            return minScripts.length === expectedCount && clashScripts.length === expectedCount ?
                [...minScripts, ...clashScripts] :
                null;
        });
        const workspaceBindingsPromise = this.#waitForWorkspaceAndAttributions(expectedCount);
        const [, attachedScripts] = await Promise.all([cssSourceMapsPromise, scriptSourceMapsPromise, workspaceBindingsPromise]);
        await Promise.all(attachedScripts.map(script => this.debuggerModel.sourceMapManager().sourceMapForClient(script)?.waitForScopeInfo()));
        await Promise.all([
            this.universe.cssWorkspaceBinding.pendingLiveLocationChangesPromise(),
            this.universe.debuggerWorkspaceBinding.pendingLiveLocationChangesPromise(),
        ]);
    }
    #waitForWorkspaceAndAttributions(expectedCount) {
        const check = () => {
            const codes = this.networkUISourceCodes();
            const frameHtmlCodes = codes.filter(code => code.url() === this.frameHtmlUrl);
            const cssCodes = codes.filter(code => code.url() === this.cssUrl);
            // Both `ResourceMapping` (for frame documents) and `StylesSourceMapping` (for shared CSS)
            // reuse existing `UISourceCode`s across additional frames and emit `FRAME_ATTRIBUTION_ADDED`
            // without `UISourceCodeAdded`.
            const frameHtmlReady = frameHtmlCodes.length === 1 &&
                NetworkProject.NetworkProject.framesForUISourceCode(frameHtmlCodes[0]).length === expectedCount;
            const cssReady = cssCodes.length === 1 &&
                NetworkProject.NetworkProject.framesForUISourceCode(cssCodes[0]).length === expectedCount;
            const scssCount = codes.filter(code => code.url() === this.scssUrl).length;
            const jsCount = codes.filter(code => code.url() === this.jsUrl).length;
            const minCount = codes.filter(code => code.url() === this.minJsUrl).length;
            const clashScriptCount = codes
                .filter(code => code.url() === this.clashJsUrl &&
                code.contentType() === Common.ResourceType.resourceTypes.Script)
                .length;
            const clashSourceMapCount = codes
                .filter(code => code.url() === this.clashJsUrl &&
                code.contentType() === Common.ResourceType.resourceTypes.SourceMapScript)
                .length;
            const debuggerUrls = this.snapshotDebuggerURLs();
            const debuggerMinCount = debuggerUrls.filter(url => url.endsWith(' sourcemap-origin.min.js')).length;
            const debuggerClashCount = debuggerUrls.filter(url => url.endsWith(' sourcemap-origin.clash.js')).length;
            return frameHtmlReady && cssReady && scssCount === 1 && jsCount === 1 && minCount === expectedCount &&
                clashScriptCount === expectedCount && clashSourceMapCount === 1 && debuggerMinCount === expectedCount &&
                debuggerClashCount === expectedCount ?
                true :
                null;
        };
        const current = check();
        if (current !== null) {
            return Promise.resolve(current);
        }
        const { promise, resolve } = Promise.withResolvers();
        // `NetworkProject` static helpers emit `FRAME_ATTRIBUTION_ADDED` on the global
        // `NetworkProjectManager.instance()` rather than `universe.networkProjectManager`.
        // eslint-disable-next-line @devtools/no-instance-of-migrated-singletons
        const networkProjectManager = NetworkProject.NetworkProjectManager.instance();
        let settled = false;
        const descriptors = [];
        const onEvent = () => {
            if (settled) {
                return;
            }
            if (check() !== null) {
                settled = true;
                for (const descriptor of descriptors) {
                    this.#pendingWaitListeners.delete(descriptor);
                }
                Common.EventTarget.removeEventListeners(descriptors);
                resolve(true);
            }
        };
        descriptors.push(this.universe.workspace.addEventListener(Workspace.Workspace.Events.UISourceCodeAdded, onEvent), networkProjectManager.addEventListener("FrameAttributionAdded" /* NetworkProject.Events.FRAME_ATTRIBUTION_ADDED */, onEvent));
        for (const descriptor of descriptors) {
            this.#pendingWaitListeners.add(descriptor);
        }
        return promise;
    }
    async attachFrame(frameName, expectedCount) {
        const bindingsReady = this.waitForSourceMapBindings(expectedCount);
        await this.inspectedPage.evaluate(async (id, url) => {
            /* eslint-disable no-restricted-globals, @devtools/no-imperative-dom-api -- Evaluates in inspected page. */
            const iframe = document.createElement('iframe');
            iframe.id = id;
            iframe.name = id;
            await new Promise((resolve, reject) => {
                iframe.onload = () => resolve();
                iframe.onerror = () => reject(new Error(`Failed to load ${url}`));
                iframe.src = url;
                document.body.appendChild(iframe);
            });
            /* eslint-enable no-restricted-globals, @devtools/no-imperative-dom-api */
        }, frameName, this.frameHtmlUrl);
        await bindingsReady;
        const frame = this.resourceTreeModel.frames().find(candidate => candidate.name === frameName &&
            candidate.url === this.frameHtmlUrl);
        assert.exists(frame);
        const minScript = this.debuggerModel.scriptsForSourceURL(this.minJsUrl).find(script => script.frameId === frame.id);
        const clashScript = this.debuggerModel.scriptsForSourceURL(this.clashJsUrl).find(script => script.frameId === frame.id);
        const cssHeader = this.cssModel.headersForSourceURL(this.cssUrl).find(header => header.frameId === frame.id);
        assert.exists(minScript);
        assert.exists(clashScript);
        assert.exists(cssHeader);
        const minUISourceCode = this.universe.debuggerWorkspaceBinding.uiSourceCodeForScript(minScript);
        assert.exists(minUISourceCode);
        return {
            name: frameName,
            frame,
            minScript,
            clashScript,
            cssHeader,
            scriptProject: minUISourceCode.project(),
            minVmUrl: urlString `${`debugger:///VM${minScript.scriptId} sourcemap-origin.min.js`}`,
            clashVmUrl: urlString `${`debugger:///VM${clashScript.scriptId} sourcemap-origin.clash.js`}`,
        };
    }
    async detachFrame(handle) {
        const frameDetachedPromise = this.waitUntil(this.resourceTreeModel, SDK.ResourceTreeModel.Events.FrameDetached, event => (event?.frame === handle.frame ? event.frame : null));
        const styleSheetRemovedPromise = this.waitUntil(this.cssModel, SDK.CSSModel.Events.StyleSheetRemoved, () => (!this.cssModel.headersForSourceURL(this.cssUrl).some(header => header.frameId === handle.frame.id) ? true :
            null));
        const scriptProjectRemovedPromise = this.waitUntil(this.universe.workspace, Workspace.Workspace.Events.ProjectRemoved, event => (event?.id() === handle.scriptProject.id() ? event : null));
        const remainingScripts = new Set([handle.minScript, handle.clashScript]);
        const scriptSourceMapsDetachedPromise = this.waitUntil(this.debuggerModel.sourceMapManager(), SDK.SourceMapManager.Events.SourceMapDetached, event => {
            if (event) {
                remainingScripts.delete(event.client);
            }
            return remainingScripts.size === 0 ? true : null;
        });
        await this.inspectedPage.evaluate(id => {
            // eslint-disable-next-line no-restricted-globals -- Evaluates in inspected page.
            const frameElement = document.getElementById(id);
            if (!frameElement) {
                throw new Error(`Expected #${id} element`);
            }
            frameElement.remove();
        }, handle.name);
        await Promise.all([
            frameDetachedPromise,
            styleSheetRemovedPromise,
            scriptProjectRemovedPromise,
            scriptSourceMapsDetachedPromise,
        ]);
        await Promise.all([
            this.universe.cssWorkspaceBinding.pendingLiveLocationChangesPromise(),
            this.universe.debuggerWorkspaceBinding.pendingLiveLocationChangesPromise(),
        ]);
    }
    expectSharedFrames(urls, expectedFrames) {
        const expectedIds = expectedFrames.map(frame => frame.id);
        for (const url of urls) {
            const matches = this.networkUISourceCodes().filter(code => code.url() === url);
            assert.lengthOf(matches, 1, `Expected a single Network UISourceCode for ${url}`);
            const actualIds = NetworkProject.NetworkProject.framesForUISourceCode(matches[0]).map(frame => frame.id);
            assert.sameMembers(actualIds, expectedIds, `Unexpected frame attributions for ${url}`);
        }
    }
    dispose() {
        Common.EventTarget.removeEventListeners(this.#workspaceListeners);
        Common.EventTarget.removeEventListeners([...this.#pendingWaitListeners]);
        this.#pendingWaitListeners.clear();
    }
}
//# sourceMappingURL=ApiTestHelpers.js.map