import * as DataGrid from '../../ui/legacy/components/data_grid/data_grid.js';
/**
 * The label and the action of a button. The heap profiler web tests in
 * third_party/blink/web_tests/http/tests/devtools/profiler/ read the labels
 * and click the buttons through the `showNext`, `showAll` and `showLast`
 * properties of the node.
 */
export interface ButtonForTest {
    readonly textContent: string;
    click(): void;
}
export interface ViewInput {
    /** Whether this cell hosts the buttons. Only the first cell of the row does. */
    showButtons: boolean;
    /** The left padding of the cell in pixels, or 0 to keep the default padding. */
    indent: number;
    chunkSize: number;
    totalSize: number;
    onShowNextChunk: () => void;
    onShowAll: () => void;
    onShowLastChunk: () => void;
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
type ShowMoreDataGridNodeCallback = (arg0: number, arg1: number) => Promise<void>;
export declare class ShowMoreDataGridNode extends DataGrid.DataGrid.DataGridNode<ShowMoreDataGridNode> {
    #private;
    selectable: boolean;
    constructor(callback: ShowMoreDataGridNodeCallback, startPosition: number, endPosition: number, chunkSize: number, view?: View);
    get showNext(): ButtonForTest;
    get showAll(): ButtonForTest;
    get showLast(): ButtonForTest;
    createCells(element: Element): void;
    createCell(columnIdentifier: string): HTMLElement;
    setStartPosition(from: number): void;
    setEndPosition(to: number): void;
    nodeSelfHeight(): number;
    dispose(): void;
}
export {};
