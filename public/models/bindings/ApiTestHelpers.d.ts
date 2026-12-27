import type { InspectedPage, State } from '../../../test/api/mocha-interface.js';
import * as Common from '../../core/common/common.js';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as Workspace from '../workspace/workspace.js';
/**
 * Resolves with the first non-null value returned by `getValue` before or
 * upon an emitted `eventType` on `eventTarget`.
 */
export declare function waitUntil<T, Events, K extends keyof Events>(eventTarget: Common.EventTarget.EventTarget<Events>, eventType: K, getValue: (eventData?: Events[K]) => T | null, pendingListeners?: Set<Common.EventTarget.EventDescriptor>): Promise<T>;
/**
 * Resolves with the Network `UISourceCode` matching `url` once present in `workspace`.
 */
export declare function waitForNetworkUISourceCode(workspace: Workspace.Workspace.WorkspaceImpl, url: Platform.DevToolsPath.UrlString, pendingListeners?: Set<Common.EventTarget.EventDescriptor>): Promise<Workspace.UISourceCode.UISourceCode>;
/**
 * Filters out DevTools `:sourcemap` service stubs and Puppeteer evaluation helpers
 * when snapshotting tracked workspace `UISourceCode`s.
 */
export declare function isTrackedUISourceCode(code: Workspace.UISourceCode.UISourceCode): boolean;
export interface AttachedSourceMapFrame {
    name: string;
    frame: SDK.ResourceTreeModel.ResourceTreeFrame;
    minScript: SDK.Script.Script;
    clashScript: SDK.Script.Script;
    cssHeader: SDK.CSSStyleSheetHeader.CSSStyleSheetHeader;
    scriptProject: Workspace.Workspace.Project;
    minVmUrl: Platform.DevToolsPath.UrlString;
    clashVmUrl: Platform.DevToolsPath.UrlString;
}
/**
 * Manages shared `sourcemap-origin.html` iframe fixtures, workspace/project removal logs,
 * and deterministic source-map binding synchronization across API test steps.
 */
export declare class MultiFrameBindingsHarness {
    #private;
    readonly inspectedPage: InspectedPage;
    readonly universe: State['universe'];
    readonly primaryTarget: SDK.Target.Target;
    readonly resourceTreeModel: SDK.ResourceTreeModel.ResourceTreeModel;
    readonly cssModel: SDK.CSSModel.CSSModel;
    readonly debuggerModel: SDK.DebuggerModel.DebuggerModel;
    readonly emptyPageUrl: Platform.DevToolsPath.UrlString;
    readonly frameHtmlUrl: Platform.DevToolsPath.UrlString;
    readonly cssUrl: Platform.DevToolsPath.UrlString;
    readonly cssMapUrl: Platform.DevToolsPath.UrlString;
    readonly scssUrl: Platform.DevToolsPath.UrlString;
    readonly minJsUrl: Platform.DevToolsPath.UrlString;
    readonly minJsMapUrl: Platform.DevToolsPath.UrlString;
    readonly jsUrl: Platform.DevToolsPath.UrlString;
    readonly clashJsUrl: Platform.DevToolsPath.UrlString;
    readonly removedUISourceCodeUrls: Platform.DevToolsPath.UrlString[];
    readonly removedProjectUrls: Platform.DevToolsPath.UrlString[];
    constructor({ inspectedPage, universe }: State);
    networkUISourceCodes(): Workspace.UISourceCode.UISourceCode[];
    snapshotNetworkURLs(): Platform.DevToolsPath.UrlString[];
    snapshotDebuggerURLs(): Platform.DevToolsPath.UrlString[];
    clearRemovedUrls(): void;
    waitUntil<T, Events, K extends keyof Events>(eventTarget: Common.EventTarget.EventTarget<Events>, eventType: K, getValue: (eventData?: Events[K]) => T | null): Promise<T>;
    waitForSourceMapBindings(expectedCount: number): Promise<void>;
    attachFrame(frameName: string, expectedCount: number): Promise<AttachedSourceMapFrame>;
    detachFrame(handle: AttachedSourceMapFrame): Promise<void>;
    expectSharedFrames(urls: Platform.DevToolsPath.UrlString[], expectedFrames: SDK.ResourceTreeModel.ResourceTreeFrame[]): void;
    dispose(): void;
}
