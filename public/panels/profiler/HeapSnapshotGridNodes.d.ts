import '../../ui/kit/kit.js';
import * as Common from '../../core/common/common.js';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import type * as Protocol from '../../generated/protocol.js';
import * as HeapSnapshotModel from '../../models/heap_snapshot/heap_snapshot.js';
import * as DataGrid from '../../ui/legacy/components/data_grid/data_grid.js';
import * as Components from '../../ui/legacy/components/utils/utils.js';
import * as UI from '../../ui/legacy/legacy.js';
import { type AllocationDataGrid, type HeapSnapshotConstructorsDataGrid, type HeapSnapshotDiffDataGrid, type HeapSnapshotSortableDataGrid } from './HeapSnapshotDataGrids.js';
import type { DataDisplayDelegate } from './ProfileHeader.js';
/**
 * A numeric cell showing a value, optionally followed by its percentage of the snapshot total size.
 */
export interface ValueCellViewInput {
    type: 'value';
    /** `null` if the snapshot has no total size, in which case the cell stays empty. */
    value: string | null;
    percent?: string;
    tooltip?: string;
    accessibleName?: string;
}
/**
 * The edge name and separator shown before the object name in containment and retainer trees.
 */
export interface ObjectCellPrefix {
    name: string;
    nameClass: string;
    separator: string;
}
/**
 * The object cell of the heap snapshot object nodes.
 */
export interface ObjectCellViewInput {
    type: 'object';
    value: string;
    valueStyle: string;
    snapshotNodeId: number | undefined;
    prefix: ObjectCellPrefix | null;
    isCycledWithAncestor: boolean;
    isUnreachable: boolean;
    reachableFromWindow: boolean;
    detachedFromDOMTree: boolean;
    /**
     * Resolves to the source location link that the existing `DataDisplayDelegate.linkifyObject()`
     * API creates, or to `null` if the object has no source location.
     */
    sourceLink: Promise<Element | null>;
    indent: number;
}
/**
 * The part of the object cell input that differs between the object node subclasses.
 */
export type ObjectCellPrefixViewInput = Pick<ObjectCellViewInput, 'prefix' | 'isCycledWithAncestor' | 'isUnreachable'>;
/**
 * A plain text cell, used for the constructor and diff nodes.
 */
export interface TextCellViewInput {
    type: 'text';
    columnId: string;
    text: string;
    numeric: boolean;
    disclosure: boolean;
    indent: number;
    /** The number of objects shown after the constructor name, or `null` if it is not shown. */
    objectsCount: string | null;
}
export interface AllocationScriptLocation {
    target: SDK.Target.Target | undefined;
    scriptId: Protocol.Runtime.ScriptId;
    sourceURL: Platform.DevToolsPath.UrlString;
    lineNumber: number;
    options: Components.Linkifier.LinkifyOptions;
}
/**
 * The function name cell of the allocation tree.
 */
export interface AllocationNameCellViewInput {
    type: 'allocation-name';
    name: string;
    scriptLocation: AllocationScriptLocation | null;
    indent: number;
}
export type CellViewInput = ValueCellViewInput | ObjectCellViewInput | TextCellViewInput | AllocationNameCellViewInput;
export interface ViewInput {
    cells: readonly CellViewInput[];
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement) => void;
/**
 * Renders the cells of a heap snapshot grid row into the `<tr>` element of the grid node.
 */
export declare const DEFAULT_VIEW: View;
declare class HeapSnapshotGridNodeRawBase extends DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode> {
}
declare const HeapSnapshotGridNodeBase: Common.ObjectWrapper.EventMixin<HeapSnapshotGridNode.EventTypes, typeof HeapSnapshotGridNodeRawBase>;
export declare class HeapSnapshotGridNode extends HeapSnapshotGridNodeBase {
    dataGridInternal: HeapSnapshotSortableDataGrid;
    instanceCount: number;
    readonly savedChildren: Map<number, HeapSnapshotGridNode>;
    /**
     * List of position ranges for all visible nodes: [startPos1, endPos1),...,[startPosN, endPosN)
     * Position is an item position in the provider.
     */
    retrievedChildrenRanges: Array<{
        from: number;
        to: number;
    }>;
    providerObject: HeapSnapshotModel.ChildrenProvider.ChildrenProvider | null;
    reachableFromWindow: boolean;
    populated?: boolean;
    constructor(tree: HeapSnapshotSortableDataGrid, hasChildren: boolean);
    get name(): string | undefined;
    createProvider(): HeapSnapshotModel.ChildrenProvider.ChildrenProvider;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
    getHash(): number;
    createChildNode(_item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotGridNode;
    retainersDataSource(): {
        snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
        snapshotNodeIndex: number;
        snapshotNodeId: number | undefined;
    } | null;
    provider(): HeapSnapshotModel.ChildrenProvider.ChildrenProvider;
    collapse(): void;
    expand(): void;
    dispose(): void;
    queryObjectContent(_heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel, _objectGroupName: string): Promise<SDK.RemoteObject.RemoteObject | {
        description: string;
        link: string;
    }>;
    tryQueryObjectContent(_heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel, _objectGroupName: string): Promise<SDK.RemoteObject.RemoteObject | null>;
    populateContextMenu(_contextMenu: UI.ContextMenu.ContextMenu, _dataDisplayDelegate: DataDisplayDelegate, _heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null): void;
    toPercentString(num: number): string;
    toUIDistance(distance: number): string;
    allChildren(): HeapSnapshotGridNode[];
    removeChildByIndex(index: number): void;
    childForPosition(nodePosition: number): HeapSnapshotGridNode | null;
    createCells(element: Element): void;
    cellViewInput(columnId: string): CellViewInput;
    protected valueCellViewInput(columnId: string): ValueCellViewInput;
    populate(): void;
    expandWithoutPopulate(): Promise<void>;
    childHashForEntity(entity: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): number;
    populateChildren(fromPosition?: number | null, toPosition?: number | null): Promise<void>;
    saveChildren(): void;
    sort(): Promise<void>;
}
export declare namespace HeapSnapshotGridNode {
    enum Events {
        PopulateComplete = "PopulateComplete"
    }
    interface EventTypes {
        [Events.PopulateComplete]: void;
    }
}
export declare abstract class HeapSnapshotGenericObjectNode extends HeapSnapshotGridNode {
    #private;
    referenceName?: string | null;
    readonly nameInternal: string | undefined;
    readonly type: string | undefined;
    readonly distance: number | undefined;
    shallowSize: number | undefined;
    readonly retainedSize: number | undefined;
    snapshotNodeId: number | undefined;
    snapshotNodeIndex: number | undefined;
    detachedDOMTreeNode: boolean | undefined;
    linkElement?: Element;
    constructor(dataGrid: HeapSnapshotSortableDataGrid, node: HeapSnapshotModel.HeapSnapshotModel.Node);
    get name(): string | undefined;
    retainersDataSource(): {
        snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
        snapshotNodeIndex: number;
        snapshotNodeId: number | undefined;
    } | null;
    cellViewInput(columnId: string): CellViewInput;
    prefixObjectCell(): ObjectCellPrefixViewInput;
    linkifySourceLocation(): Promise<Element | null>;
    queryObjectContent(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel, objectGroupName: string): Promise<SDK.RemoteObject.RemoteObject | {
        description: string;
        link: string;
    }>;
    tryQueryObjectContent(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel, objectGroupName: string): Promise<SDK.RemoteObject.RemoteObject | null>;
    tryGetTooltipDescription(): {
        description: string;
        link: string;
    } | undefined;
    updateHasChildren(): Promise<void>;
    shortenWindowURL(fullName: string, hasObjectId: boolean): string;
    populateContextMenu(contextMenu: UI.ContextMenu.ContextMenu, dataDisplayDelegate: DataDisplayDelegate, heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null): void;
}
export declare class HeapSnapshotObjectNode extends HeapSnapshotGenericObjectNode {
    referenceName: string;
    readonly referenceType: string;
    readonly edgeIndex: number;
    readonly snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
    parentObjectNode: HeapSnapshotObjectNode | null;
    readonly cycledWithAncestorGridNode: HeapSnapshotObjectNode | null;
    constructor(dataGrid: HeapSnapshotSortableDataGrid, snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy, edge: HeapSnapshotModel.HeapSnapshotModel.Edge, parentObjectNode: HeapSnapshotObjectNode | null);
    retainersDataSource(): {
        snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
        snapshotNodeIndex: number;
        snapshotNodeId: number | undefined;
    } | null;
    createProvider(): HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    findAncestorWithSameSnapshotNodeId(): HeapSnapshotObjectNode | null;
    createChildNode(item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotObjectNode;
    getHash(): number;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
    prefixObjectCell(): ObjectCellPrefixViewInput;
    edgeNodeSeparator(): string;
}
export declare class HeapSnapshotRetainingObjectNode extends HeapSnapshotObjectNode {
    #private;
    constructor(dataGrid: HeapSnapshotSortableDataGrid, snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy, edge: HeapSnapshotModel.HeapSnapshotModel.Edge, parentRetainingObjectNode: HeapSnapshotRetainingObjectNode | null);
    createProvider(): HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    createChildNode(item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotRetainingObjectNode;
    edgeNodeSeparator(): string;
    expand(): void;
    populateContextMenu(contextMenu: UI.ContextMenu.ContextMenu, dataDisplayDelegate: DataDisplayDelegate, heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null): void;
    isReachable(): boolean;
    prefixObjectCell(): ObjectCellPrefixViewInput;
    expandRetainersChain(maxExpandLevels: number): void;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
}
export declare class HeapSnapshotInstanceNode extends HeapSnapshotGenericObjectNode {
    readonly baseSnapshotOrSnapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
    readonly isDeletedNode: boolean;
    constructor(dataGrid: HeapSnapshotSortableDataGrid, snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy, node: HeapSnapshotModel.HeapSnapshotModel.Node, isDeletedNode: boolean);
    retainersDataSource(): {
        snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
        snapshotNodeIndex: number;
        snapshotNodeId: number | undefined;
    } | null;
    createProvider(): HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    createChildNode(item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotObjectNode;
    getHash(): number;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
}
export declare class HeapSnapshotConstructorNode extends HeapSnapshotGridNode {
    #private;
    readonly nameInternal: string;
    readonly nodeFilter: HeapSnapshotModel.HeapSnapshotModel.NodeFilter;
    readonly distance: number;
    readonly count: number;
    readonly shallowSize: number;
    readonly retainedSize: number;
    readonly classKey: string;
    constructor(dataGrid: HeapSnapshotConstructorsDataGrid, classKey: string, aggregate: HeapSnapshotModel.HeapSnapshotModel.AggregatedInfo, nodeFilter: HeapSnapshotModel.HeapSnapshotModel.NodeFilter);
    get name(): string | undefined;
    createProvider(): HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    populateNodeBySnapshotObjectId(snapshotObjectId: number): Promise<HeapSnapshotGridNode[]>;
    filteredOut(filterValue: string): boolean;
    cellViewInput(columnId: string): CellViewInput;
    createChildNode(item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotInstanceNode;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
}
export declare class HeapSnapshotDiffNodesProvider implements HeapSnapshotModel.ChildrenProvider.ChildrenProvider {
    addedNodesProvider: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    deletedNodesProvider: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy;
    addedCount: number;
    removedCount: number;
    constructor(addedNodesProvider: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy, deletedNodesProvider: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProviderProxy, addedCount: number, removedCount: number);
    dispose(): void;
    nodePosition(_snapshotObjectId: number): Promise<number>;
    isEmpty(): Promise<boolean>;
    serializeItemsRange(beginPosition: number, endPosition: number): Promise<HeapSnapshotModel.HeapSnapshotModel.ItemsRange>;
    sortAndRewind(comparator: HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig): Promise<void>;
}
export declare class HeapSnapshotDiffNode extends HeapSnapshotGridNode {
    readonly nameInternal: string;
    readonly addedCount: number;
    readonly removedCount: number;
    readonly countDelta: number;
    readonly addedSize: number;
    readonly removedSize: number;
    readonly sizeDelta: number;
    readonly deletedIndexes: number[];
    readonly classKey: string;
    constructor(dataGrid: HeapSnapshotDiffDataGrid, classKey: string, diffForClass: HeapSnapshotModel.HeapSnapshotModel.Diff);
    get name(): string | undefined;
    createProvider(): HeapSnapshotDiffNodesProvider;
    cellViewInput(columnId: string): CellViewInput;
    createChildNode(item: HeapSnapshotModel.HeapSnapshotModel.Node | HeapSnapshotModel.HeapSnapshotModel.Edge): HeapSnapshotInstanceNode;
    comparator(): HeapSnapshotModel.HeapSnapshotModel.ComparatorConfig;
    filteredOut(filterValue: string): boolean;
    signForDelta(delta: number): '' | '+' | '−';
}
export declare class AllocationGridNode extends HeapSnapshotGridNode {
    #private;
    populated: boolean;
    readonly allocationNode: HeapSnapshotModel.HeapSnapshotModel.SerializedAllocationNode;
    constructor(dataGrid: AllocationDataGrid, data: HeapSnapshotModel.HeapSnapshotModel.SerializedAllocationNode);
    populate(): void;
    doPopulate(): Promise<void>;
    expand(): void;
    cellViewInput(columnId: string): CellViewInput;
    allocationNodeId(): number;
}
export {};
