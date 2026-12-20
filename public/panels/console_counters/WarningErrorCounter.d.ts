import '../../ui/components/icon_button/icon_button.js';
import * as Common from '../../core/common/common.js';
import * as UI from '../../ui/legacy/legacy.js';
interface ViewInput {
    compact?: boolean;
    errors: number;
    warnings: number;
    issues: number;
    showIssuesHandler: () => void;
}
type View = (input: ViewInput, output: undefined, target: HTMLElement) => void;
export declare const DEFAULT_VIEW: View;
export declare class WarningErrorCounterWidget extends UI.Widget.Widget {
    #private;
    updatingForTest?: boolean;
    static instanceForTest: WarningErrorCounterWidget | null;
    constructor(element: HTMLElement, setVisibility: (visible: boolean) => void, view?: View);
    onSetCompactLayout(event: Common.EventTarget.EventTargetEvent<boolean>): void;
    setCompactLayout(enable: boolean): void;
    private updatedForTest;
    get titlesForTesting(): string | null;
    performUpdate(): Promise<void>;
}
export declare class WarningErrorCounter implements UI.Toolbar.Provider {
    #private;
    private constructor();
    item(): UI.Toolbar.ToolbarItem | null;
    static instance(opts?: {
        forceNew: boolean | null;
    }): WarningErrorCounter;
}
export {};
