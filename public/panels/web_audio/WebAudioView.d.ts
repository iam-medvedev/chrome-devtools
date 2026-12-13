import '../../ui/legacy/legacy.js';
import * as SDK from '../../core/sdk/sdk.js';
import type * as Protocol from '../../generated/protocol.js';
import * as UI from '../../ui/legacy/legacy.js';
import { WebAudioModel } from './WebAudioModel.js';
export interface ViewInput {
    suspended: boolean;
    contexts: Protocol.WebAudio.BaseAudioContext[];
    selectedContextIndex: number;
    onContextSelectorSelectionChanged: (contextId: string) => void;
    contextRealtimeData: Protocol.WebAudio.ContextRealtimeData | null;
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement | DocumentFragment) => void;
export declare const DEFAULT_VIEW: View;
export declare class WebAudioView extends UI.Widget.VBox<ShadowRoot> implements SDK.TargetManager.SDKModelObserver<WebAudioModel> {
    #private;
    constructor(element?: HTMLElement, view?: View);
    wasShown(): void;
    willHide(): void;
    modelAdded(webAudioModel: WebAudioModel): void;
    modelRemoved(webAudioModel: WebAudioModel): void;
    performUpdate(): void;
}
