import '../../ui/kit/kit.js';
import * as Protocol from '../../generated/protocol.js';
import * as UI from '../../ui/legacy/legacy.js';
interface MessageItem {
    type: 'message';
    level: Protocol.Media.PlayerMessageLevel;
    message: Protocol.Media.PlayerMessage;
}
interface ErrorItem {
    type: 'error';
    level: Protocol.Media.PlayerMessageLevel.Error;
    error: Protocol.Media.PlayerError;
}
type MessageOrErrorItem = MessageItem | ErrorItem;
export interface RenderedMessageItem {
    item: MessageOrErrorItem;
    levelHidden: boolean;
    textFiltered: boolean;
}
export interface ViewInput {
    items: readonly RenderedMessageItem[];
    selectedLevels: ReadonlySet<Protocol.Media.PlayerMessageLevel>;
    levelSummaryText: string;
    onSelectDefault: () => void;
    onSelectAll: () => void;
    onToggleLevel: (level: Protocol.Media.PlayerMessageLevel) => void;
    onFilterChanged: (text: string) => void;
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
export declare class PlayerMessagesView extends UI.Widget.VBox {
    #private;
    constructor(element?: HTMLElement, view?: View);
    wasShown(): void;
    performUpdate(): void;
    addMessage(message: Protocol.Media.PlayerMessage): void;
    addError(error: Protocol.Media.PlayerError): void;
}
export {};
