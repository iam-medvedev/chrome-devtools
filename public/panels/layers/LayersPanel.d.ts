import * as SDK from '../../core/sdk/sdk.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as LayerViewer from '../layer_viewer/layer_viewer.js';
export declare class LayersPanel extends UI.Panel.PanelWithSidebar implements SDK.TargetManager.Observer {
    #private;
    readonly layers3DView: LayerViewer.Layers3DView.Layers3DView;
    constructor();
    static instance(opts?: {
        forceNew: boolean;
    }): LayersPanel;
    focus(): void;
    wasShown(): void;
    willHide(): void;
    targetAdded(target: SDK.Target.Target): void;
    targetRemoved(target: SDK.Target.Target): void;
    update(): void;
}
export declare const DetailsViewTabs: {
    Details: string;
    Profiler: string;
};
