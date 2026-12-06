import '../../../components/settings/settings.js';
import * as Common from '../../../../core/common/common.js';
import { Directives, nothing, type TemplateResult } from '../../../../ui/lit/lit.js';
import * as UI from '../../legacy.js';
export declare function createSettingCheckbox(name: Common.UIString.LocalizedString, setting: Common.Settings.Setting<boolean>, tooltip?: string): UI.UIUtils.CheckboxLabel;
export interface SettingControlOptions {
    /** Applies only to enum settings. */
    subtitle?: string;
    disabled?: boolean;
    /**
     * Maps option values to the text shown instead of the registered option text.
     * Applies only to enum settings.
     */
    optionTextOverrides?: ReadonlyMap<string, string>;
    /** Lit ref attached to the rendered interactive control. */
    controlRef?: Directives.RefOrCallback;
}
export declare function renderSettingSelect(setting: Common.Settings.Setting<unknown>, options?: SettingControlOptions): TemplateResult;
export declare const renderControlForSetting: (setting: Common.Settings.Setting<unknown>, options?: SettingControlOptions) => TemplateResult | typeof nothing;
