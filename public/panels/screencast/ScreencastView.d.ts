import * as SDK from '../../core/sdk/sdk.js';
import * as Protocol from '../../generated/protocol.js';
import * as UI from '../../ui/legacy/legacy.js';
export interface CanvasRenderingInput {
    screencastImage?: HTMLImageElement;
    screenOffsetTop: number;
    screenZoom: number;
    imageZoom: number;
    highlightModel?: Protocol.DOM.BoxModel | null;
    highlightConfig?: Protocol.Overlay.HighlightConfig | null;
}
export interface ViewInput extends CanvasRenderingInput {
    navigationUrl: string;
    canGoBack: boolean;
    canGoForward: boolean;
    isTouchEmulated: boolean;
    glassPaneText: string;
    glassPaneHidden: boolean;
    isViewportHidden: boolean;
    viewportWidth?: string;
    viewportHeight?: string;
    progressPercent: number;
    elementTitleData?: ElementTitleData;
    onBackClick: () => void;
    onForwardClick: () => void;
    onReloadClick: () => void;
    onUrlInputKeyUp: (event: KeyboardEvent) => void;
    onToggleTouch: (emulateTouch: boolean) => void;
    onCanvasMouseEvent: (event: MouseEvent) => void;
    onCanvasWheel: (event: WheelEvent) => void;
    onCanvasKeyEvent: (event: KeyboardEvent) => void;
    onCanvasContextMenu: (event: Event) => void;
    onCanvasBlur: () => void;
}
export interface ElementTitleData {
    visible: boolean;
    tagName?: string;
    attribute?: string;
    width?: string;
    height?: string;
}
export interface ViewOutput {
    focusUrlInput?: () => void;
    focusCanvas?: () => void;
}
export type View = (input: ViewInput, output: ViewOutput, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: (input: ViewInput, output: ViewOutput, target: HTMLElement) => void;
export declare class ScreencastView extends UI.Widget.Widget implements SDK.OverlayModel.Highlighter {
    #private;
    constructor(element?: HTMLElement, view?: View);
    get screenCaptureModel(): SDK.ScreenCaptureModel.ScreenCaptureModel | undefined;
    set screenCaptureModel(screenCaptureModel: SDK.ScreenCaptureModel.ScreenCaptureModel | undefined);
    wasShown(): void;
    performUpdate(): void;
    willHide(): void;
    onResize(): void;
    highlightInOverlay(data: SDK.OverlayModel.HighlightData, config: Protocol.Overlay.HighlightConfig | null): void;
    setInspectMode(mode: Protocol.Overlay.InspectMode, config: Protocol.Overlay.HighlightConfig): Promise<void>;
    highlightFrame(_frameId: string): void;
}
export declare const BORDERS_SIZE = 44;
export declare const NAVBAR_HEIGHT = 29;
export declare const HTTP_REGEX: RegExp;
export declare const SCHEME_REGEX: RegExp;
export declare class ProgressTracker {
    #private;
    constructor(resourceTreeModel: SDK.ResourceTreeModel.ResourceTreeModel | null, networkManager: SDK.NetworkManager.NetworkManager | null, onProgressUpdate?: (progress: number) => void);
    dispose(): void;
}
