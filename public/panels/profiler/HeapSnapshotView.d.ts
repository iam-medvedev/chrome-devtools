import '../../ui/legacy/components/perf_ui/perf_ui.js';
import * as Common from '../../core/common/common.js';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as Bindings from '../../models/bindings/bindings.js';
import * as HeapSnapshotModel from '../../models/heap_snapshot/heap_snapshot.js';
import * as DataGrid from '../../ui/legacy/components/data_grid/data_grid.js';
import type * as PerfUI from '../../ui/legacy/components/perf_ui/perf_ui.js';
import * as Components from '../../ui/legacy/components/utils/utils.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Lit from '../../ui/lit/lit.js';
import { type HeapSnapshotGridNode } from './HeapSnapshotGridNodes.js';
import { type IdsRangeChangedEvent, Samples } from './HeapTimelineOverview.js';
import { type DataDisplayDelegate, ProfileHeader, ProfileType } from './ProfileHeader.js';
import type { ProfileTypeRegistry } from './ProfileTypeRegistry.js';
interface NamedFilter {
    uiName: string;
    filterName: string;
}
export declare const enum PerspectiveType {
    SUMMARY = "Summary",
    COMPARISON = "Comparison",
    CONTAINMENT = "Containment",
    ALLOCATION = "Allocation",
    STATISTICS = "Statistics"
}
export interface ViewInput {
    heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null;
    dataDisplayDelegate: DataDisplayDelegate;
    searchProvider: UI.SearchableView.Searchable;
    searchTarget: UI.SearchableView.SearchTarget;
    isHeapTimeline: boolean;
    hasAllocationStacks: boolean;
    perspectiveType: PerspectiveType;
    overviewSamples: Samples;
    overviewRunning: boolean;
    allocationStackFrames: HeapSnapshotModel.HeapSnapshotModel.AllocationStackFrame[] | null | undefined;
    statisticsTotal: number;
    statisticsRecords: PerfUI.PieChart.Slice[];
    onSelectNode: (node: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>) => void;
    onSelectAllocationNode: (node: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>) => void;
    onInspectedObjectChanged: (node: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>) => void;
    onAggregatesReceived: (aggregates: {
        count: number;
        size: number;
    }) => void;
    onIdsRangeChanged: (range: IdsRangeChangedEvent) => void;
    onScroll: () => void;
}
export interface ViewOutput {
    connectToolbarControls?: (nameFilter: UI.Toolbar.ToolbarInput, resetRetainersButton: UI.Toolbar.ToolbarButton) => void;
    resetRetainers?: () => Promise<void>;
    hasSnapshot?: (perspectiveType: PerspectiveType) => boolean;
    setDataSource?: (perspectiveType: PerspectiveType, snapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy) => Promise<void>;
    setBaseDataSource?: (baseSnapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy) => void;
    setConstructorSelectionRange?: (minId: number, maxId: number) => void;
    applyConstructorFilter?: (profiles: HeapProfileHeader[], profileIndex: number, filterName: string | undefined) => void;
    setAllocationNodeId?: (allocationNodeId: number) => void;
    activateAllocationPerspective?: () => void;
    setRetainersDataSource?: (dataSource: {
        snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy;
        snapshotNodeIndex: number;
        snapshotNodeId: number | undefined;
    } | null) => Promise<void>;
    waitForContentShown?: (perspectiveType: PerspectiveType) => Promise<void>;
    refreshVisibleData?: (perspectiveType: PerspectiveType) => void;
    updateWidths?: (perspectiveType: PerspectiveType) => void;
    getNodeFilter?: (perspectiveType: PerspectiveType) => HeapSnapshotModel.HeapSnapshotModel.NodeFilter | undefined;
    revealObjectById?: (perspectiveType: PerspectiveType, snapshotObjectId: string) => Promise<HeapSnapshotGridNode | null>;
    gridNodeFromRow?: (row: Node) => HeapSnapshotGridNode | null;
    disposeGrids?: () => void;
}
export type View = (input: ViewInput, output: ViewOutput, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
export declare class HeapSnapshotView extends UI.View.SimpleView implements DataDisplayDelegate, UI.SearchableView.Searchable, UI.SearchableView.SearchTarget {
    #private;
    searchResults: number[];
    profile: HeapProfileHeader;
    readonly linkifier: Components.Linkifier.Linkifier;
    readonly parentDataDisplayDelegate: DataDisplayDelegate;
    readonly perspectives: Array<SummaryPerspective | ComparisonPerspective | ContainmentPerspective | AllocationPerspective | StatisticsPerspective>;
    readonly comparisonPerspective: ComparisonPerspective;
    readonly perspectiveSelect: UI.Toolbar.ToolbarComboBox;
    baseSelect: UI.Toolbar.ToolbarComboBox;
    readonly filterSelect: UI.Toolbar.ToolbarComboBox;
    readonly classNameFilter: UI.Toolbar.ToolbarInput;
    readonly selectedSizeText: UI.Toolbar.ToolbarText;
    readonly resetRetainersButton: UI.Toolbar.ToolbarButton;
    readonly popoverHelper: UI.PopoverHelper.PopoverHelper;
    currentPerspectiveIndex: number;
    currentPerspective: SummaryPerspective | ComparisonPerspective | ContainmentPerspective | AllocationPerspective | StatisticsPerspective;
    readonly searchThrottler: Common.Throttler.Throttler;
    baseProfile: HeapProfileHeader | null;
    currentSearchResultIndex: number;
    currentSearch?: HeapSnapshotModel.HeapSnapshotModel.SearchConfig;
    get currentQuery(): string | undefined;
    set currentQuery(value: string);
    constructor(dataDisplayDelegate: DataDisplayDelegate, profile: HeapProfileHeader, registry: ProfileTypeRegistry, view?: View);
    wasShown(): void;
    performUpdate(): void;
    createOverview(): void;
    onStopTracking(): void;
    onHeapStatsUpdate({ data: samples }: Common.EventTarget.EventTargetEvent<Samples>): void;
    setSearchableView(view: UI.SearchableView.SearchResultsListener | null): void;
    searchableView(): UI.SearchableView.SearchableView | null;
    showProfile(profile: ProfileHeader | null): UI.Widget.Widget | null;
    showObject(snapshotObjectId: string, perspectiveName: string): void;
    linkifyObject(nodeIndex: number): Promise<Element | null>;
    populate(): Promise<void>;
    retrieveStatistics(heapSnapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy): Promise<HeapSnapshotModel.HeapSnapshotModel.Statistics>;
    updateNativeContextFilters(heapSnapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy): Promise<void>;
    onIdsRangeChanged({ minId, maxId }: IdsRangeChangedEvent): void;
    applyOverviewSelectionRange(): void;
    updateFilterSummaryText(totals?: {
        count: number;
        size: number;
    }): void;
    toolbarItems(): Promise<Lit.TemplateResult>;
    willHide(): void;
    supportsCaseSensitiveSearch(): boolean;
    supportsWholeWordSearch(): boolean;
    supportsRegexSearch(): boolean;
    onSearchCanceled(): void;
    selectRevealedNode(node: HeapSnapshotGridNode | null): void;
    performSearch(searchConfig: UI.SearchableView.SearchConfig, shouldJump: boolean, jumpBackwards?: boolean): void;
    performSearchInternal(nextQuery: HeapSnapshotModel.HeapSnapshotModel.SearchConfig): Promise<void>;
    jumpToNextSearchResult(): void;
    jumpToPreviousSearchResult(): void;
    jumpToSearchResult(searchResultIndex: number): Promise<void>;
    refreshVisibleData(): void;
    changeBase(): void;
    static get alwaysAvailableFilters(): readonly NamedFilter[];
    changeFilter(): void;
    profiles(): HeapProfileHeader[];
    selectionChanged(node: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>): void;
    onSelectAllocationNode(node: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>): void;
    activateAllocationPerspective(): void;
    inspectedObjectChanged(selectedNode: DataGrid.DataGrid.DataGridNode<HeapSnapshotGridNode>): void;
    setSelectedNodeForDetailsView(nodeItem: HeapSnapshotGridNode | null): void;
    changePerspectiveAndWait(perspectiveTitle: string): Promise<void>;
    updateDataSourceAndView(): Promise<void>;
    onSelectedPerspectiveChanged(event: Event): void;
    changePerspective(selectedIndex: number): void;
    selectLiveObject(perspectiveName: string, snapshotObjectId: string): Promise<void>;
    getPopoverRequest(event: Event): UI.PopoverHelper.PopoverRequest | null;
    updatePerspectiveOptions(): void;
    updateBaseOptions(): void;
    updateFilterOptions(): void;
    updateControls(): void;
    onReceiveSnapshot(event: Common.EventTarget.EventTargetEvent<ProfileHeader>): void;
    onProfileHeaderRemoved(event: Common.EventTarget.EventTargetEvent<ProfileHeader>): void;
    dispose(): void;
}
export declare class Perspective {
    readonly titleInternal: string;
    readonly type: PerspectiveType;
    constructor(title: string, type: PerspectiveType);
    activate(_heapSnapshotView: HeapSnapshotView): void;
    deactivate(heapSnapshotView: HeapSnapshotView): void;
    hasMasterGrid(): boolean;
    title(): string;
    supportsSearch(): boolean;
}
export declare class SummaryPerspective extends Perspective {
    constructor();
    activate(heapSnapshotView: HeapSnapshotView): void;
    hasMasterGrid(): boolean;
    supportsSearch(): boolean;
}
export declare class ComparisonPerspective extends Perspective {
    constructor();
    activate(heapSnapshotView: HeapSnapshotView): void;
    hasMasterGrid(): boolean;
    supportsSearch(): boolean;
}
export declare class ContainmentPerspective extends Perspective {
    constructor();
    hasMasterGrid(): boolean;
}
export declare class AllocationPerspective extends Perspective {
    constructor();
    activate(heapSnapshotView: HeapSnapshotView): void;
    hasMasterGrid(): boolean;
}
export declare class StatisticsPerspective extends Perspective {
    constructor();
}
declare const HeapSnapshotProfileTypeBase: Common.ObjectWrapper.EventMixin<HeapSnapshotProfileTypeEventTypes, typeof ProfileType>;
export declare class HeapSnapshotProfileType extends HeapSnapshotProfileTypeBase implements SDK.TargetManager.SDKModelObserver<SDK.HeapProfilerModel.HeapProfilerModel> {
    customContentInternal: UI.UIUtils.CheckboxLabel | null;
    constructor(id?: string, title?: string);
    modelAdded(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel): void;
    modelRemoved(_heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel): void;
    getProfiles(): HeapProfileHeader[];
    fileExtension(): string;
    get buttonTooltip(): Common.UIString.LocalizedString;
    isInstantProfile(): boolean;
    buttonClicked(): boolean;
    get treeItemTitle(): Common.UIString.LocalizedString;
    get description(): Common.UIString.LocalizedString;
    createProfileLoadedFromFile(title: string): ProfileHeader;
    takeHeapSnapshot(): Promise<void>;
    addHeapSnapshotChunk(event: Common.EventTarget.EventTargetEvent<string>): void;
    reportHeapSnapshotProgress(event: Common.EventTarget.EventTargetEvent<SDK.HeapProfilerModel.HeapSnapshotProgress>): void;
    resetProfiles(event: Common.EventTarget.EventTargetEvent<SDK.HeapProfilerModel.HeapProfilerModel>): void;
    snapshotReceived(profile: ProfileHeader): void;
    static readonly TypeId: string;
    static readonly SnapshotReceived = "SnapshotReceived";
}
export declare const enum HeapSnapshotProfileTypeEvents {
    SNAPSHOT_RECEIVED = "SnapshotReceived"
}
export interface HeapSnapshotProfileTypeEventTypes {
    [HeapSnapshotProfileTypeEvents.SNAPSHOT_RECEIVED]: ProfileHeader;
}
declare const TrackingHeapSnapshotProfileTypeBase: Common.ObjectWrapper.EventMixin<TrackingHeapSnapshotProfileTypeEventTypes, typeof HeapSnapshotProfileType>;
export declare class TrackingHeapSnapshotProfileType extends TrackingHeapSnapshotProfileTypeBase {
    readonly recordAllocationStacksSettingInternal: Common.Settings.Setting<boolean>;
    customContentInternal: UI.UIUtils.CheckboxLabel | null;
    recording: boolean;
    profileSamples?: Samples | null;
    constructor();
    modelAdded(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel): void;
    modelRemoved(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel): void;
    heapStatsUpdate(event: Common.EventTarget.EventTargetEvent<SDK.HeapProfilerModel.HeapStatsUpdateSamples>): void;
    lastSeenObjectId(event: Common.EventTarget.EventTargetEvent<SDK.HeapProfilerModel.LastSeenObjectId>): void;
    hasTemporaryView(): boolean;
    get buttonTooltip(): Common.UIString.LocalizedString;
    isInstantProfile(): boolean;
    buttonClicked(): boolean;
    startRecordingProfile(): Promise<void>;
    customContent(): Element | null;
    setCustomContentEnabled(enable: boolean): void;
    recordAllocationStacksSetting(): Common.Settings.Setting<boolean>;
    addNewProfile(): SDK.HeapProfilerModel.HeapProfilerModel | null;
    stopRecordingProfile(): Promise<void>;
    toggleRecording(): boolean;
    fileExtension(): string;
    get treeItemTitle(): Common.UIString.LocalizedString;
    get description(): Common.UIString.LocalizedString;
    resetProfiles(event: Common.EventTarget.EventTargetEvent<SDK.HeapProfilerModel.HeapProfilerModel>): void;
    profileBeingRecordedRemoved(): void;
    static readonly TypeId = "HEAP-RECORD";
}
export declare const enum TrackingHeapSnapshotProfileTypeEvents {
    HEAP_STATS_UPDATE = "HeapStatsUpdate",
    TRACKING_STARTED = "TrackingStarted",
    TRACKING_STOPPED = "TrackingStopped"
}
export interface TrackingHeapSnapshotProfileTypeEventTypes {
    [TrackingHeapSnapshotProfileTypeEvents.HEAP_STATS_UPDATE]: Samples;
    [TrackingHeapSnapshotProfileTypeEvents.TRACKING_STARTED]: void;
    [TrackingHeapSnapshotProfileTypeEvents.TRACKING_STOPPED]: void;
}
export declare class HeapProfileHeader extends ProfileHeader {
    readonly heapProfilerModelInternal: SDK.HeapProfilerModel.HeapProfilerModel | null;
    maxJSObjectId: number;
    workerProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotWorkerProxy | null;
    receiver: Common.StringOutputStream.OutputStream | null;
    snapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy | null;
    readonly loadPromise: Promise<HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy>;
    fulfillLoad: (value: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy | PromiseLike<HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy>) => void;
    totalNumberOfChunks: number;
    bufferedWriter: Bindings.TempFile.TempFile | null;
    onTempFileReady: (() => void) | null;
    failedToCreateTempFile?: boolean;
    wasDisposed?: boolean;
    fileName?: Platform.DevToolsPath.RawPathString;
    constructor(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null, type: HeapSnapshotProfileType, title?: string);
    heapProfilerModel(): SDK.HeapProfilerModel.HeapProfilerModel | null;
    getLocation(nodeIndex: number): Promise<HeapSnapshotModel.HeapSnapshotModel.Location | null>;
    prepareToLoad(): void;
    finishLoad(): void;
    didWriteToTempFile(tempFile: Bindings.TempFile.TempFile): void;
    setupWorker(): void;
    handleWorkerEvent(eventName: string, data: string): void;
    dispose(): void;
    didCompleteSnapshotTransfer(): void;
    transferChunk(chunk: string): void;
    snapshotReceived(snapshotProxy: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy): void;
    notifySnapshotReceived(): void;
    canSaveToFile(): boolean;
    saveToFile(): Promise<void>;
    onChunkTransferred(reader: Bindings.FileUtils.ChunkedReader): void;
    updateSaveProgress(value: number, total: number): void;
    loadFromFile(file: File): Promise<DOMError | null>;
    profileType(): HeapSnapshotProfileType;
}
export interface HeapSnapshotStatisticsViewInput {
    pieChartData: PerfUI.PieChart.PieChartData;
}
export type StatisticsView = (input: HeapSnapshotStatisticsViewInput, output: undefined, target: HTMLElement) => void;
export declare const STATISTICS_DEFAULT_VIEW: StatisticsView;
export declare class HeapSnapshotStatisticsView extends UI.Widget.VBox {
    #private;
    constructor(element?: HTMLElement, view?: StatisticsView);
    wasShown(): void;
    static valueFormatter(value: number): string;
    set total(total: number);
    set records(records: PerfUI.PieChart.Slice[]);
    setTotalAndRecords(total: number, records: PerfUI.PieChart.Slice[]): void;
    performUpdate(): void;
}
export interface HeapAllocationStackViewInput {
    frames: HeapSnapshotModel.HeapSnapshotModel.AllocationStackFrame[] | null | undefined;
    target: SDK.Target.Target | null;
}
export type AllocationStackView = (input: HeapAllocationStackViewInput, output: undefined, target: HTMLElement) => void;
export declare const ALLOCATION_STACK_DEFAULT_VIEW: AllocationStackView;
export declare class HeapAllocationStackView extends UI.Widget.Widget {
    #private;
    constructor(heapProfilerModelOrElement?: SDK.HeapProfilerModel.HeapProfilerModel | null | HTMLElement, view?: AllocationStackView);
    wasShown(): void;
    get heapProfilerModel(): SDK.HeapProfilerModel.HeapProfilerModel | null;
    set heapProfilerModel(heapProfilerModel: SDK.HeapProfilerModel.HeapProfilerModel | null);
    get frames(): HeapSnapshotModel.HeapSnapshotModel.AllocationStackFrame[] | null | undefined;
    set frames(frames: HeapSnapshotModel.HeapSnapshotModel.AllocationStackFrame[] | null | undefined);
    static onContextMenu(link: Element, event: Event): void;
    onContextMenu(link: Element, event: Event): void;
    static onStackViewKeydown(event: KeyboardEvent): void;
    onStackViewKeydown(event: KeyboardEvent): void;
    setAllocatedObject(snapshot: HeapSnapshotModel.HeapSnapshotProxy.HeapSnapshotProxy, snapshotNodeIndex: number): Promise<void>;
    clear(): void;
    performUpdate(): void;
}
export {};
