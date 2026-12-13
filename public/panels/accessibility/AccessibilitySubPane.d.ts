import type * as SDK from '../../core/sdk/sdk.js';
import * as UI from '../../ui/legacy/legacy.js';
import { type LitTemplate } from '../../ui/lit/lit.js';
export interface ViewInput {
    infoText?: string;
    infoClassNames?: readonly string[];
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement | DocumentFragment) => void;
export declare function renderInfo(textContent: string, ...classNames: string[]): LitTemplate;
export declare function renderTreeOutline(items: LitTemplate): LitTemplate;
export declare const DEFAULT_VIEW: View;
export declare class AccessibilitySubPane<ContentTypeT extends HTMLElement | DocumentFragment = HTMLElement> extends UI.View.SimpleView<ContentTypeT> {
    #private;
    protected axNodeInternal: SDK.AccessibilityModel.AccessibilityNode | null;
    protected nodeInternal: SDK.DOMModel.DOMNode | null;
    constructor(element: HTMLElement | undefined, options: UI.View.SimpleViewOptions<ContentTypeT>, view?: View);
    wasShown(): void;
    get axNode(): SDK.AccessibilityModel.AccessibilityNode | null;
    set axNode(axNode: SDK.AccessibilityModel.AccessibilityNode | null);
    protected setAXNode(axNode: SDK.AccessibilityModel.AccessibilityNode | null): void;
    get node(): SDK.DOMModel.DOMNode | null;
    set node(node: SDK.DOMModel.DOMNode | null);
    protected setNode(node: SDK.DOMModel.DOMNode | null): void;
    setInfo(textContent?: string, ...classNames: string[]): void;
    performUpdate(): Promise<void> | void;
}
