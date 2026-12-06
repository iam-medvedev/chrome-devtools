import '../../ui/legacy/legacy.js';
import * as Common from '../../core/common/common.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as PanelsCommon from '../common/common.js';
import { AnimationUI } from './AnimationUI.js';
interface ToolbarViewInput {
    selectedPlaybackRate: number;
    controlsEnabled: boolean;
    playbackControlsEnabled: boolean;
    allPaused: boolean;
    onClearClick: () => void;
    onTogglePauseAllClick: () => void;
    onSetPlaybackRateClick: (playbackRate: number) => void;
}
export interface PreviewViewInput {
    animationGroup: SDK.AnimationModel.AnimationGroup;
    label: string;
    selected: boolean;
    paused: boolean;
    focusable: boolean;
    onRemoveAnimationGroup: () => void;
    onSelectAnimationGroup: () => void;
    onFocusNextGroup: () => void;
    onFocusPreviousGroup: () => void;
}
export interface GridLabel {
    x: number;
    text: string;
}
export interface ViewInput extends ToolbarViewInput {
    suspended: boolean;
    timelineControlsWidth: number;
    previews: PreviewViewInput[];
    currentTimeText: string;
    controlState: ControlState;
    controlButtonEnabled: boolean;
    scrubberEnabled: boolean;
    /** Horizontal offset of the scrubber in pixels, only set for scroll driven animations. */
    scrubberOffset?: number;
    gridLines: number[];
    gridLabels: GridLabel[];
    nodeRows: NodeRowViewInput[];
    onControlButtonClick: () => void;
    onTimelineControlsResizeStart: (clientX: number) => boolean;
    onTimelineControlsResize: (clientX: number) => void;
    onTimelineControlsResizeEnd: () => void;
    onScrubberDragStart: (clientX: number) => boolean;
    onScrubberDrag: (clientX: number) => void;
    onScrubberDragEnd: () => void;
}
export interface ViewOutput {
    focusClearButton?: () => void;
    replayPreview?: (animationGroup: SDK.AnimationModel.AnimationGroup) => void;
    focusPreview?: (animationGroup: SDK.AnimationModel.AnimationGroup) => void;
    animateScrubber?: (width: number, duration: number) => Animation;
    getGridOffsetLeft?: () => number;
}
export type View = (input: ViewInput, output: ViewOutput, target: HTMLElement | DocumentFragment) => void;
export interface AnimationRowViewInput {
    key: string;
    createAnimationUI: (container: HTMLElement) => void;
}
export interface NodeRowViewInput {
    key: number;
    /** `undefined` while the node is being resolved, `null` if it could not be resolved. */
    node: SDK.DOMModel.DOMNode | null | undefined;
    linkOptions: PanelsCommon.DOMLinkifier.Options;
    backendNodeId?: string;
    targetId?: string;
    removed: boolean;
    selected: boolean;
    animations: AnimationRowViewInput[];
}
export declare const DEFAULT_VIEW: View;
export declare class AnimationTimeline extends UI.Widget.VBox<ShadowRoot> implements SDK.TargetManager.SDKModelObserver<SDK.AnimationModel.AnimationModel> {
    #private;
    constructor(element?: HTMLElement, view?: View);
    static instance(opts?: {
        forceNew: boolean;
    }): AnimationTimeline;
    get uiAnimations(): AnimationUI[];
    get groupBuffer(): SDK.AnimationModel.AnimationGroup[];
    wasShown(): void;
    willHide(): void;
    revealAnimationGroup(animationGroup: SDK.AnimationModel.AnimationGroup): Promise<void>;
    modelAdded(animationModel: SDK.AnimationModel.AnimationModel): void;
    modelRemoved(animationModel: SDK.AnimationModel.AnimationModel): void;
    private addEventListeners;
    private removeEventListeners;
    private nodeChanged;
    performUpdate(): void;
    private setPlaybackRate;
    private controlButtonToggle;
    private updateControlButton;
    private effectivePlaybackRate;
    private togglePause;
    private replay;
    duration(): number;
    setDuration(duration: number): void;
    private clearTimeline;
    private reset;
    private animationGroupStarted;
    scheduledRedrawAfterAnimationGroupUpdatedForTest(): void;
    private animationGroupUpdated;
    private clearPreviews;
    private createPreview;
    previewsCreatedForTest(): void;
    scrubberOnFinishForTest(): void;
    private createPreviewForCollectedGroups;
    private addAnimationGroup;
    private focusNextGroup;
    private removeAnimationGroup;
    private clearCurrentTimeText;
    private setCurrentTimeText;
    private selectAnimationGroup;
    animationGroupSelectedForTest(): void;
    private addAnimation;
    private markNodeAsRemoved;
    private hasAnimationGroupActiveNodes;
    private computeGrid;
    scheduleRedraw(): void;
    private render;
    onResize(): void;
    width(): number;
    private syncScrubber;
    private animateTime;
    pixelTimeRatio(): number;
    private updateScrubber;
    private scrubberDragStart;
    private updateScrollOffsetOnPage;
    private setTimelineScrubberPosition;
    private scrubberDragMove;
    private scrubberDragEnd;
}
export declare const GlobalPlaybackRates: number[];
export declare const enum ControlState {
    PLAY = "play-outline",
    REPLAY = "replay-outline",
    PAUSE = "pause-outline"
}
/**
 * Presentation state of the timeline row for a single animated DOM node.
 */
export declare class NodeUI {
    #private;
    /** The node rendered in the description, `undefined` while unresolved. */
    get resolvedNode(): SDK.DOMModel.DOMNode | null | undefined;
    addAnimation(animation: SDK.AnimationModel.AnimationImpl, createAnimationUI: (container: HTMLElement) => void): void;
    nodeResolved(node: SDK.DOMModel.DOMNode | null): void;
    nodeRemoved(): void;
    hasActiveNode(): boolean;
    nodeChanged(): void;
    toViewInput(key: number): NodeRowViewInput;
}
export declare class StepTimingFunction {
    steps: number;
    stepAtPosition: string;
    constructor(steps: number, stepAtPosition: string);
    static parse(text: string): StepTimingFunction | null;
}
export declare class AnimationGroupRevealer implements Common.Revealer.Revealer<SDK.AnimationModel.AnimationGroup> {
    reveal(animationGroup: SDK.AnimationModel.AnimationGroup): Promise<void>;
}
export {};
