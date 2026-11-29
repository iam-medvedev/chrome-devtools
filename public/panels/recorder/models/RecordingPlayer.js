// Copyright 2023 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
// Clang-formatter and EsLint have a mismatch due to the naming of `puppeteer-replay`
/* eslint-disable import/order */
import * as Common from '../../../core/common/common.js';
import * as SDK from '../../../core/sdk/sdk.js';
import * as PuppeteerService from '../../../services/puppeteer/puppeteer.js';
import * as PuppeteerReplay from '../../../third_party/puppeteer-replay/puppeteer-replay.js';
import { isDevToolsUrl, NavigationGuard } from './NavigationGuard.js';
export var PlayRecordingSpeed;
(function (PlayRecordingSpeed) {
    PlayRecordingSpeed["NORMAL"] = "normal";
    PlayRecordingSpeed["SLOW"] = "slow";
    PlayRecordingSpeed["VERY_SLOW"] = "very_slow";
    PlayRecordingSpeed["EXTREMELY_SLOW"] = "extremely_slow";
})(PlayRecordingSpeed || (PlayRecordingSpeed = {}));
const speedDelayMap = {
    ["normal" /* PlayRecordingSpeed.NORMAL */]: 0,
    ["slow" /* PlayRecordingSpeed.SLOW */]: 500,
    ["very_slow" /* PlayRecordingSpeed.VERY_SLOW */]: 1000,
    ["extremely_slow" /* PlayRecordingSpeed.EXTREMELY_SLOW */]: 2000,
};
export var ReplayResult;
(function (ReplayResult) {
    ReplayResult["FAILURE"] = "Failure";
    ReplayResult["SUCCESS"] = "Success";
})(ReplayResult || (ReplayResult = {}));
export const defaultTimeout = 5000; // ms
function isPageTarget(target) {
    // Treat DevTools targets as page targets too.
    return (isDevToolsUrl(target.url) || target.type === 'page' ||
        target.type === 'background_page' || target.type === 'webview');
}
function checkNavigationUrl(url) {
    const allowedSchemes = ['http:', 'https:', 'data:'];
    const isAllowed = allowedSchemes.some(scheme => Common.ParsedURL.schemeIs(url, scheme));
    // We allow only about:blank but any other about: pages are intentionally
    // blocked as they may navigate to other internal pages.
    if (!isAllowed && url !== 'about:blank') {
        throw new Error(`Navigation to ${url} is not allowed, due to blocked schema`);
    }
}
export class RecordingPlayer extends Common.ObjectWrapper.ObjectWrapper {
    userFlow;
    speed;
    timeout;
    breakpointIndexes;
    steppingOver = false;
    aborted = false;
    #stopResolver = Promise.withResolvers();
    #abortResolver = Promise.withResolvers();
    #runner;
    constructor(userFlow, { speed, breakpointIndexes = new Set(), }) {
        super();
        this.userFlow = userFlow;
        this.speed = speed;
        this.timeout = userFlow.timeout || defaultTimeout;
        this.breakpointIndexes = breakpointIndexes;
    }
    #resolveAndRefreshStopPromise() {
        this.#stopResolver.resolve();
        this.#stopResolver = Promise.withResolvers();
    }
    static async connectPuppeteer() {
        const rootTarget = SDK.TargetManager.TargetManager.instance().rootTarget();
        if (!rootTarget) {
            throw new Error('Could not find the root target');
        }
        const primaryPageTarget = SDK.TargetManager.TargetManager.instance().primaryPageTarget();
        if (!primaryPageTarget) {
            throw new Error('Could not find the primary page target');
        }
        const childTargetManager = primaryPageTarget.model(SDK.ChildTargetManager.ChildTargetManager);
        if (!childTargetManager) {
            throw new Error('Could not get childTargetManager');
        }
        const resourceTreeModel = primaryPageTarget.model(SDK.ResourceTreeModel.ResourceTreeModel);
        if (!resourceTreeModel) {
            throw new Error('Could not get resource tree model');
        }
        const mainFrame = resourceTreeModel.mainFrame;
        if (!mainFrame) {
            throw new Error('Could not find main frame');
        }
        const rootChildTargetManager = rootTarget.model(SDK.ChildTargetManager.ChildTargetManager);
        if (!rootChildTargetManager) {
            throw new Error('Could not find the child target manager class for the root target');
        }
        const connection = rootTarget.router()?.connection;
        if (!connection) {
            throw new Error('Expected root target to have a router');
        }
        // Get the target info before Puppeteer connects. If the command fails,
        // there is no Puppeteer connection to disconnect.
        const targetInfo = await childTargetManager.getTargetInfo();
        if (!targetInfo) {
            throw new Error('Could not get the target info of the primary page target');
        }
        const mainTargetId = targetInfo.targetId;
        const rootTargetId = await rootChildTargetManager.getParentTargetId();
        const { sessionId } = await rootTarget.targetAgent().invoke_attachToTarget({ targetId: rootTargetId, flatten: true });
        const { page, browser, puppeteerConnection } = await PuppeteerService.PuppeteerConnection.PuppeteerConnectionHelper.connectPuppeteerToConnectionViaTab({
            connection,
            targetId: rootTargetId,
            sessionId,
            isPageTargetCallback: isPageTarget,
        });
        if (!page) {
            throw new Error('could not find main page!');
        }
        browser.on('targetdiscovered', (targetInfo) => {
            // Pop-ups opened by the main target won't be auto-attached. Therefore,
            // we need to create a session for them explicitly. We user openedId
            // and type to classify a target as requiring a session.
            if (targetInfo.type !== 'page') {
                return;
            }
            if (targetInfo.targetId === mainTargetId) {
                return;
            }
            if (targetInfo.openerId !== mainTargetId) {
                return;
            }
            void puppeteerConnection._createSession(targetInfo, 
            /* emulateAutoAttach= */ true);
        });
        return {
            page,
            browser,
            connection: puppeteerConnection,
            targetUrl: targetInfo.url,
        };
    }
    static async disconnectPuppeteer(browser) {
        try {
            const pages = await browser.pages();
            for (const page of pages) {
                const client = page._client();
                await client.send('Network.disable');
                await client.send('Page.disable');
                await client.send('Log.disable');
                await client.send('Performance.disable');
                await client.send('Runtime.disable');
                await client.send('Emulation.clearDeviceMetricsOverride');
                await client.send('Emulation.setAutomationOverride', { enabled: false });
                for (const frame of page.frames()) {
                    const client = frame.client;
                    await client.send('Network.disable');
                    await client.send('Page.disable');
                    await client.send('Log.disable');
                    await client.send('Performance.disable');
                    await client.send('Runtime.disable');
                    await client.send('Emulation.setAutomationOverride', { enabled: false });
                }
            }
        }
        catch (err) {
            console.error('Error disconnecting Puppeteer', err.message);
        }
        finally {
            try {
                await browser.disconnect();
            }
            catch (err) {
                console.error('Error disconnecting Puppeteer', err.message);
            }
        }
    }
    async stop() {
        await Promise.race([this.#stopResolver.promise, this.#abortResolver.promise]);
    }
    get abortPromise() {
        return this.#abortResolver.promise;
    }
    abort() {
        this.aborted = true;
        this.#abortResolver.resolve();
        this.#runner?.abort();
    }
    disposeForTesting() {
        this.#stopResolver.resolve();
        this.#abortResolver.resolve();
    }
    continue() {
        this.steppingOver = false;
        this.#resolveAndRefreshStopPromise();
    }
    stepOver() {
        this.steppingOver = true;
        this.#resolveAndRefreshStopPromise();
    }
    updateBreakpointIndexes(breakpointIndexes) {
        this.breakpointIndexes = breakpointIndexes;
    }
    async play() {
        const { page, browser, connection, targetUrl } = await RecordingPlayer.connectPuppeteer();
        const isDevToolsTarget = isDevToolsUrl(targetUrl);
        this.aborted = false;
        const player = this;
        const guard = new NavigationGuard(this.userFlow, targetUrl, () => {
            // The step in progress must not send more input, because the page can
            // be at an origin that is not in the recording.
            if (guard.error) {
                connection.blockPageInput(guard.error);
            }
            // Stop the runner and the waits for breakpoints and for the replay speed.
            this.abort();
        });
        class ExtensionWithBreak extends PuppeteerReplay.PuppeteerRunnerExtension {
            #speed;
            constructor(browser, page, { timeout, speed, }) {
                super(browser, page, { timeout });
                this.#speed = speed;
            }
            async beforeEachStep(step, flow) {
                const { resolve, promise } = Promise.withResolvers();
                player.dispatchEventToListeners("Step" /* Events.STEP */, {
                    step,
                    resolve,
                });
                await promise;
                const currentStepIndex = flow.steps.indexOf(step);
                const shouldStopAtCurrentStep = player.steppingOver || player.breakpointIndexes.has(currentStepIndex);
                const shouldWaitForSpeed = step.type !== 'setViewport' && step.type !== 'navigate' && !player.aborted;
                if (shouldStopAtCurrentStep) {
                    player.dispatchEventToListeners("Stop" /* Events.STOP */);
                    await player.stop();
                    player.dispatchEventToListeners("Continue" /* Events.CONTINUE */);
                }
                else if (shouldWaitForSpeed) {
                    await Promise.race([
                        new Promise(resolve => setTimeout(resolve, speedDelayMap[this.#speed])),
                        player.abortPromise,
                    ]);
                }
            }
            async runStep(step, flow) {
                if (guard.error) {
                    return;
                }
                // When replaying on a DevTools target we skip setViewport and navigate steps
                // because navigation and viewport changes are not supported there.
                // Note: the renderer controls `page.url()`, thus this check must not use it.
                if (isDevToolsTarget && (step.type === 'setViewport' || step.type === 'navigate')) {
                    return;
                }
                if (step.type === 'navigate') {
                    checkNavigationUrl(step.url);
                }
                // Focus the target in case it's not focused.
                await this.page.bringToFront();
                if ('target' in step && step.target && step.target !== 'main') {
                    // A popup opens without the guard. Enable the guard before the step
                    // sends input to the target.
                    const timeout = step.timeout || flow?.timeout || this.timeout;
                    await guard.guardStepTarget(this.browser, step.target, timeout);
                }
                // The guard can have an error, or the user can abort the replay, while
                // the calls above are in progress. Do not start the step then.
                if (guard.error || player.aborted) {
                    return;
                }
                // After an error of the guard, the Puppeteer connection rejects page
                // input, but Puppeteer locators try again until the step timeout. Do
                // not wait for the step in that case.
                const stepPromise = super.runStep(step, flow);
                stepPromise.catch(() => { });
                await Promise.race([stepPromise, guard.errorOrDisposePromise]);
            }
        }
        const extension = new ExtensionWithBreak(browser, page, {
            timeout: this.timeout,
            speed: this.speed,
        });
        let error;
        try {
            // The guard checks the frames that the inspected page has now only if a
            // step can send input to the page, or to a frame of the page, before
            // the page navigates.
            await guard.guardPage(page, /* checkExistingFrames= */ false);
            this.#runner = await PuppeteerReplay.createRunner(this.userFlow, extension);
            // `run()` resets the abort state of the runner.
            if (!guard.error && !this.aborted) {
                await this.#runner.run();
            }
        }
        catch (err) {
            error = err;
        }
        finally {
            await guard.dispose();
            // A blocked navigation is the cause of the errors that follow it.
            error = guard.error ?? error;
            if (error) {
                console.error('Replay error', error.message);
            }
            await RecordingPlayer.disconnectPuppeteer(browser);
        }
        if (guard.error) {
            this.dispatchEventToListeners("Error" /* Events.ERROR */, guard.error);
        }
        else if (this.aborted) {
            this.dispatchEventToListeners("Abort" /* Events.ABORT */);
        }
        else if (error) {
            this.dispatchEventToListeners("Error" /* Events.ERROR */, error);
        }
        else {
            this.dispatchEventToListeners("Done" /* Events.DONE */);
        }
    }
}
export var Events;
(function (Events) {
    Events["ABORT"] = "Abort";
    Events["DONE"] = "Done";
    Events["STEP"] = "Step";
    Events["STOP"] = "Stop";
    Events["ERROR"] = "Error";
    Events["CONTINUE"] = "Continue";
})(Events || (Events = {}));
//# sourceMappingURL=RecordingPlayer.js.map