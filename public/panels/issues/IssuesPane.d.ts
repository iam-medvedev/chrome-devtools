import '../../ui/legacy/legacy.js';
import * as Common from '../../core/common/common.js';
import * as IssuesManager from '../../models/issues_manager/issues_manager.js';
import * as IssueCounter from '../../ui/components/issue_counter/issue_counter.js';
import * as UI from '../../ui/legacy/legacy.js';
import { IssueView } from './IssueView.js';
export declare function getGroupIssuesByCategorySetting(): Common.Settings.Setting<boolean>;
export interface IssueCategoryItem {
    category: IssuesManager.Issue.IssueCategory;
    title: string;
    issues: IssueView[];
}
export interface ViewInput {
    groupByCategorySetting: Common.Settings.Setting<boolean>;
    groupByKindSetting: Common.Settings.Setting<boolean>;
    showThirdPartyIssuesSetting: Common.Settings.Setting<boolean>;
    issueCounterData: IssueCounter.IssueCounter.IssueCounterData;
    issueCounterTitle: string;
    showTree: boolean;
    categories: IssueCategoryItem[];
    treeElements: UI.TreeOutline.TreeElement[];
    noIssuesHeader: string;
}
export type View = (input: ViewInput, output: undefined, target: HTMLElement | DocumentFragment) => void;
export declare const DEFAULT_VIEW: View;
export declare class IssuesPane extends UI.Widget.VBox<ShadowRoot> {
    #private;
    constructor(element?: HTMLElement, view?: View);
    elementsToRestoreScrollPositionsFor(): Element[];
    performUpdate(): Promise<void>;
    /**
     * Appends `issueView` to `parent`. Views with `parent === null` are attached to the tree by `DEFAULT_VIEW`.
     */
    appendIssueViewToParent(issueView: IssueView, parent: UI.TreeOutline.TreeElement | null): void;
    reveal(issue: IssuesManager.Issue.Issue): Promise<void>;
}
