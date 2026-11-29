import type * as SDK from '../../core/sdk/sdk.js';
import * as UI from '../../ui/legacy/legacy.js';
interface ViewInput {
    isScrollDrivenAnimationGroup: boolean;
    isPreviewAnimationDisabled: boolean;
    isSelected: boolean;
    isPaused: boolean;
    isFocusable: boolean;
    label: string;
    animationGroupDuration: number;
    animations: SDK.AnimationModel.AnimationImpl[];
    onPreviewAnimationEnd: () => void;
    onRemoveAnimationGroup: () => void;
    onSelectAnimationGroup: () => void;
    onFocusNextGroup: () => void;
    onFocusPreviousGroup: () => void;
}
interface ViewOutput {
    replay?: () => void;
}
type View = (input: ViewInput, output: ViewOutput, target: HTMLElement) => void;
export declare class AnimationGroupPreviewUI extends UI.Widget.Widget {
    #private;
    label: string;
    onRemoveAnimationGroup: () => void;
    onSelectAnimationGroup: () => void;
    onFocusNextGroup: () => void;
    onFocusPreviousGroup: () => void;
    constructor(element?: HTMLElement, view?: View);
    set animationGroup(animationGroup: SDK.AnimationModel.AnimationGroup);
    set selected(selected: boolean);
    set paused(paused: boolean);
    set focusable(focusable: boolean);
    wasShown(): void;
    performUpdate(): void;
    replay(): void;
}
export {};
