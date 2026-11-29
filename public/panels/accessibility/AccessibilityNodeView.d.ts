import '../../ui/kit/kit.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as Protocol from '../../generated/protocol.js';
import { type LitTemplate } from '../../ui/lit/lit.js';
import { AccessibilitySubPane } from './AccessibilitySubPane.js';
export interface AXPropertyItem {
    name: string;
    value: Protocol.Accessibility.AXValue;
}
export interface ExposedViewInput {
    properties: AXPropertyItem[];
    resolvedNodes: ReadonlyMap<Protocol.DOM.BackendNodeId, SDK.DOMModel.DOMNode>;
    onRevealNode: (backendDOMNodeId: Protocol.DOM.BackendNodeId) => void;
}
export interface IgnoredViewInput {
    roleName: string;
    ignoredReasons: Protocol.Accessibility.AXProperty[];
    resolvedNodes: ReadonlyMap<Protocol.DOM.BackendNodeId, SDK.DOMModel.DOMNode>;
    onRevealNode: (backendDOMNodeId: Protocol.DOM.BackendNodeId) => void;
}
export declare function renderIgnoredView(input: IgnoredViewInput): LitTemplate;
export declare function renderExposedView(input: ExposedViewInput): LitTemplate;
export declare class AXNodeSubPane extends AccessibilitySubPane {
    #private;
    private readonly noNodeInfo;
    constructor(element?: HTMLElement);
    protected setAXNode(axNode: SDK.AccessibilityModel.AccessibilityNode | null): void;
    protected setNode(node: SDK.DOMModel.DOMNode | null): void;
    performUpdate(): void;
}
export declare const TypeStyles: Record<string, string>;
export declare const StringProperties: Set<Protocol.Accessibility.AXValueType>;
