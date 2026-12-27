import * as Platform from '../../core/platform/platform.js';
import type * as IssuesManager from '../../models/issues_manager/issues_manager.js';
import { AffectedResourcesView, type FrameCellData } from './AffectedResourcesView.js';
import type { IssueView } from './IssueView.js';
export type { FrameCellData };
export interface WebMCPToolRow {
    toolName: string;
    frame: FrameCellData;
    onRevealTool?: () => void;
}
export interface ViewInput {
    rows: WebMCPToolRow[];
}
export type View = (input: ViewInput, _output: undefined, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
export declare class AffectedWebMCPToolsView extends AffectedResourcesView {
    #private;
    constructor(parent: IssueView, issue: IssuesManager.IssueAggregator.AggregatedIssue, jslogContext: string, view?: View);
    protected getResourceNameWithCount(count: number): Platform.UIString.LocalizedString;
    onbind(): void;
    onunbind(): void;
    clear(): void;
    update(): void;
}
