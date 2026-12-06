import '../../ui/kit/kit.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as Protocol from '../../generated/protocol.js';
import { AccessibilitySubPane } from './AccessibilitySubPane.js';
export interface AXPropertyItem {
    name: string;
    value: Protocol.Accessibility.AXValue;
}
export type ViewInput = {
    state: 'no-node';
} | {
    state: 'ignored';
    roleName: string;
    ignoredReasons: Protocol.Accessibility.AXProperty[];
    resolvedNodes: ReadonlyMap<Protocol.DOM.BackendNodeId, SDK.DOMModel.DOMNode>;
    onRevealNode: (backendDOMNodeId: Protocol.DOM.BackendNodeId) => void;
} | {
    state: 'exposed';
    properties: AXPropertyItem[];
    resolvedNodes: ReadonlyMap<Protocol.DOM.BackendNodeId, SDK.DOMModel.DOMNode>;
    onRevealNode: (backendDOMNodeId: Protocol.DOM.BackendNodeId) => void;
};
export type View = (input: ViewInput, output: undefined, target: HTMLElement | DocumentFragment) => void;
export declare const DEFAULT_VIEW: View;
export declare class AXNodeSubPane extends AccessibilitySubPane {
    #private;
    constructor(element?: HTMLElement, view?: View);
    wasShown(): void;
    protected setAXNode(axNode: SDK.AccessibilityModel.AccessibilityNode | null): void;
    protected setNode(node: SDK.DOMModel.DOMNode | null): void;
    performUpdate(): void;
}
export declare const TypeStyles: Record<string, string>;
export declare const StringProperties: Set<Protocol.Accessibility.AXValueType>;
