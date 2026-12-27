var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/entrypoints/inspector_main/RenderingOptions.ts
var RenderingOptions_exports = {};
__export(RenderingOptions_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW,
  ReloadActionDelegate: () => ReloadActionDelegate,
  RenderingOptionsView: () => RenderingOptionsView
});
import * as Common from "../../core/common/common.js";
import * as Host from "../../core/host/host.js";
import * as i18n from "../../core/i18n/i18n.js";
import * as Root from "../../core/root/root.js";
import * as SDK from "../../core/sdk/sdk.js";
import * as PanelUtils from "../../panels/utils/utils.js";
import * as SettingsUI from "../../ui/legacy/components/settings_ui/settings_ui.js";
import * as UI from "../../ui/legacy/legacy.js";
import * as Lit from "../../ui/lit/lit.js";
import * as VisualLogging from "../../ui/visual_logging/visual_logging.js";

// gen/front_end/entrypoints/inspector_main/renderingOptions.css.js
var renderingOptions_css_default = `/*
 * Copyright 2015 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

:host {
  padding: var(--sys-size-6);
}

devtools-checkbox {
  margin: 0 0 var(--sys-size-6);
  flex: none;
}

.devtools-checkbox-subtitle {
  color: var(--sys-color-token-subtle);
  white-space: break-spaces;
}

.panel-section-separator {
  height: var(--sys-size-1);
  margin-bottom: var(--sys-size-6);
  background: var(--sys-color-divider);
  flex: none;
}

.panel-section-separator:last-child {
  background: transparent;
}

.chrome-select-label {
  margin-bottom: var(--sys-size-8);
}

/*# sourceURL=${import.meta.resolve("./renderingOptions.css")} */`;

// ../../front_end/entrypoints/inspector_main/RenderingOptions.ts
var { html, nothing, render, Directives: { ref } } = Lit;
var { bindToSetting } = UI.UIUtils;
var { renderControlForSetting } = SettingsUI.SettingsUI;
var UIStrings = {
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting highlights areas
   * of the webpage that need to be repainted (re-drawn by the browser).
   */
  paintFlashing: "Paint flashing",
  /**
   * @description Explanation text for the 'Paint flashing' setting in the Rendering panel.
   */
  highlightsAreasOfThePageGreen: "Highlights areas of the page (green) that need to be repainted. May not be suitable for people prone to photosensitive epilepsy.",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting highlights areas
   * (regions) of the page that were shifted (where a 'layout shift' occurred). A layout shift is
   * where elements on the webpage move around and cause other nearby elements to move as well.
   */
  layoutShiftRegions: "Layout shift regions",
  /**
   * @description Explanation text for the 'Layout shift regions' setting in the Rendering panel.
   */
  highlightsAreasOfThePageBlueThat: "Highlights areas of the page (blue) that were shifted. May not be suitable for people prone to photosensitive epilepsy.",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting shows the
   * borders of layers on the page. Layer is a noun.
   */
  layerBorders: "Layer borders",
  /**
   * @description Explanation text for the 'Layer borders' setting in the Rendering panel.
   */
  showsLayerBordersOrangeoliveAnd: "Shows layer borders (orange/olive) and tiles (cyan)",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting shows the
   * rendering statistics for frames e.g. frames per second. Frame is a noun.
   */
  frameRenderingStats: "Frame rendering stats",
  /**
   * @description Explanation text for the 'Frame rendering stats' setting in the Rendering panel.
   * Plots is a verb. GPU = Graphics Processing Unit.
   */
  plotsFrameThroughputDropped: "Plots frame throughput, dropped frames distribution, and GPU memory",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting highlights
   * elements that can slow down scrolling on the page.
   */
  scrollingPerformanceIssues: "Scrolling performance issues",
  /**
   * @description Explanation text for the 'Scrolling performance issues' setting in the Rendering panel.
   */
  highlightsElementsTealThatCan: "Highlights elements (teal) that can slow down scrolling, including touch & wheel event handlers and other main-thread scrolling situations",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting highlights the
   * rendering elements for ads that are found on the page.
   */
  highlightAds: "Highlight ads",
  /**
   * @description Explanation text for the 'Highlight ads' setting in the Rendering panel.
   */
  highlightsElementsRedDetectedToBe: "Highlights elements (red) detected to be ads",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting prevents the
   * webpage from loading 'local' fonts. Local fonts are fonts that are installed on the user's
   * computer, and not loaded over the network.
   */
  disableLocalFonts: "Disable local fonts",
  /**
   * @description Explanation text for the 'Disable local fonts' setting in the Rendering panel.
   */
  disablesLocalSourcesInFontface: "Disables `local()` sources in `@font-face` rules. Requires a page reload to apply.",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting
   * emulates/pretends that the webpage is focused i.e. that the user interacted with it most
   * recently.
   */
  emulateAFocusedPage: "Emulate a focused page",
  /**
   * @description Explanation text for the 'Emulate a focused page' setting in the Rendering panel.
   */
  emulatesAFocusedPage: "Keep page focused. Commonly used for debugging disappearing elements.",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting enables auto dark mode emulation.
   */
  emulateAutoDarkMode: "Enable automatic dark mode",
  /**
   * @description Explanation text for the 'Emulate automatic dark mode' setting in the Rendering panel.
   */
  emulatesAutoDarkMode: "Enables automatic dark mode and sets `prefers-color-scheme` to `dark`",
  /**
   * @description Explanation text for the 'Emulate CSS media type' setting in the Rendering panel.
   * This setting overrides the CSS media type on the page (https://developer.mozilla.org/en-US/docs/Web/CSS/@media#media_types).
   */
  forcesMediaTypeForTestingPrint: "Forces media type for testing `print` and `screen` styles",
  /**
   * @description Explanation text for the 'Forces CSS prefers-color-scheme media' setting in the Rendering panel.
   */
  forcesCssPreferscolorschemeMedia: "Forces CSS `prefers-color-scheme` media feature",
  /**
   * @description Explanation text for the 'Forces CSS prefers-reduced-motion media' setting in the Rendering panel.
   */
  forcesCssPrefersreducedmotion: "Forces CSS `prefers-reduced-motion` media feature",
  /**
   * @description Explanation text for the 'Forces CSS prefers-contrast media' setting in the Rendering panel.
   */
  forcesCssPreferscontrastMedia: "Forces CSS `prefers-contrast` media feature",
  /**
   * @description Explanation text for the 'Forces CSS prefers-reduced-data media' setting in the Rendering panel.
   */
  forcesCssPrefersreduceddataMedia: "Forces CSS `prefers-reduced-data` media feature",
  /**
   * @description Explanation text for the 'Forces CSS prefers-reduced-transparency media' setting in the Rendering panel.
   */
  forcesCssPrefersreducedtransparencyMedia: "Forces CSS `prefers-reduced-transparency` media feature",
  /**
   * @description Explanation text for the 'Forces CSS color-gamut media' setting in the Rendering panel.
   */
  forcesCssColorgamutMediaFeature: "Forces CSS `color-gamut` media feature",
  /**
   * @description Explanation text for the 'Emulate vision deficiencies' setting in the Rendering panel.
   */
  forcesVisionDeficiencyEmulation: "Forces vision deficiency emulation",
  /**
   * @description Explanation text for the 'Emulate OS text scale' setting in the Rendering panel.
   */
  forcesOsTextScaleEmulation: "Forces OS text scale emulation",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting disables the
   * page from loading images with the AVIF format.
   */
  disableAvifImageFormat: "Disable `AVIF` image format",
  /**
   * @description Explanation text for the image format disabling settings in the Rendering panel.
   */
  requiresAPageReloadToApplyAnd: "Requires a page reload to apply and disables caching for image requests",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting disables the
   * page from loading images with the JPEG XL format.
   */
  disableJpegXlImageFormat: "Disable `JPEG XL` image format",
  /**
   * @description The name of a checkbox setting in the Rendering panel. This setting disables the
   * page from loading images with the WebP format.
   */
  disableWebpImageFormat: "Disable `WebP` image format",
  /**
   * @description Explanation text for the 'Forces CSS forced-colors' setting in the Rendering panel.
   */
  forcesCssForcedColors: "Forces CSS `forced-colors` media feature"
};
var str_ = i18n.i18n.registerUIStrings("entrypoints/inspector_main/RenderingOptions.ts", UIStrings);
var i18nString = i18n.i18n.getLocalizedString.bind(void 0, str_);
var supportsPrefersReducedData = () => {
  const query = "not all and (prefers-reduced-data), (prefers-reduced-data)";
  return window.matchMedia(query).matches;
};
var supportsPrefersContrast = () => {
  const query = "not all and (prefers-contrast), (prefers-contrast)";
  return window.matchMedia(query).matches;
};
var supportsJpegXl = () => {
  return Boolean(Root.Runtime.hostConfig.devToolsJpegXlImageFormat?.enabled);
};
var DEFAULT_VIEW = (input, output, target) => {
  const settingControls = /* @__PURE__ */ new Map();
  const trackControl = (setting) => (element) => {
    if (element instanceof HTMLElement) {
      settingControls.set(setting, element);
    } else {
      settingControls.delete(setting);
    }
  };
  const renderCheckbox = (label, subtitle, setting, onChange) => {
    return html`
      <devtools-checkbox
        title=${label}
        ${ref(trackControl(setting))}
        ${bindToSetting(setting)}
        @change=${onChange ?? nothing}>
        ${label}
        <div class="devtools-checkbox-subtitle">${subtitle}</div>
      </devtools-checkbox>
    `;
  };
  const renderSetting = (setting, subtitle, disabled) => renderControlForSetting(setting, { subtitle, controlRef: trackControl(setting), disabled });
  render(
    html`
        <style>${renderingOptions_css_default}</style>
        ${renderCheckbox(
      i18nString(UIStrings.paintFlashing),
      i18nString(UIStrings.highlightsAreasOfThePageGreen),
      input.showPaintRectsSetting
    )}
        ${renderCheckbox(
      i18nString(UIStrings.layoutShiftRegions),
      i18nString(UIStrings.highlightsAreasOfThePageBlueThat),
      input.showLayoutShiftRegionsSetting
    )}
        ${renderCheckbox(
      i18nString(UIStrings.layerBorders),
      i18nString(UIStrings.showsLayerBordersOrangeoliveAnd),
      input.showDebugBordersSetting
    )}
        ${renderCheckbox(
      i18nString(UIStrings.frameRenderingStats),
      i18nString(UIStrings.plotsFrameThroughputDropped),
      input.showFPSCounterSetting
    )}
        ${renderCheckbox(
      i18nString(UIStrings.scrollingPerformanceIssues),
      i18nString(UIStrings.highlightsElementsTealThatCan),
      input.showScrollBottleneckRectsSetting
    )}
        ${input.showAdHighlightsSetting ? renderCheckbox(
      i18nString(UIStrings.highlightAds),
      i18nString(UIStrings.highlightsElementsRedDetectedToBe),
      input.showAdHighlightsSetting
    ) : nothing}
        ${renderCheckbox(
      i18nString(UIStrings.disableLocalFonts),
      i18nString(UIStrings.disablesLocalSourcesInFontface),
      input.localFontsDisabledSetting
    )}
        ${renderCheckbox(
      i18nString(UIStrings.emulateAFocusedPage),
      i18nString(UIStrings.emulatesAFocusedPage),
      input.emulatePageFocusSetting,
      input.onEmulatePageFocusChange
    )}
        ${renderCheckbox(
      i18nString(UIStrings.emulateAutoDarkMode),
      i18nString(UIStrings.emulatesAutoDarkMode),
      input.emulateAutoDarkModeSetting
    )}
        <div class="panel-section-separator"></div>
        ${renderSetting(
      input.prefersColorSchemeSetting,
      i18nString(UIStrings.forcesCssPreferscolorschemeMedia),
      input.prefersColorSchemeDisabled
    )}
        ${renderSetting(
      input.emulatedCSSMediaSetting,
      i18nString(UIStrings.forcesMediaTypeForTestingPrint)
    )}
        ${renderSetting(
      input.forcedColorsSetting,
      i18nString(UIStrings.forcesCssForcedColors)
    )}
        ${input.prefersContrastSetting ? renderSetting(
      input.prefersContrastSetting,
      i18nString(UIStrings.forcesCssPreferscontrastMedia)
    ) : nothing}
        ${renderSetting(
      input.prefersReducedMotionSetting,
      i18nString(UIStrings.forcesCssPrefersreducedmotion)
    )}
        ${input.prefersReducedDataSetting ? renderSetting(
      input.prefersReducedDataSetting,
      i18nString(UIStrings.forcesCssPrefersreduceddataMedia)
    ) : nothing}
        ${renderSetting(
      input.prefersReducedTransparencySetting,
      i18nString(UIStrings.forcesCssPrefersreducedtransparencyMedia)
    )}
        ${renderSetting(
      input.colorGamutSetting,
      i18nString(UIStrings.forcesCssColorgamutMediaFeature)
    )}
        <div class="panel-section-separator"></div>
        ${renderSetting(
      input.visionDeficiencySetting,
      i18nString(UIStrings.forcesVisionDeficiencyEmulation)
    )}
        <div class="panel-section-separator"></div>
        ${renderSetting(
      input.osTextScaleSetting,
      i18nString(UIStrings.forcesOsTextScaleEmulation)
    )}
        <div class="panel-section-separator"></div>
        ${renderCheckbox(
      i18nString(UIStrings.disableAvifImageFormat),
      i18nString(UIStrings.requiresAPageReloadToApplyAnd),
      input.avifFormatDisabledSetting
    )}
        ${input.jpegXlFormatDisabledSetting ? renderCheckbox(
      i18nString(UIStrings.disableJpegXlImageFormat),
      i18nString(UIStrings.requiresAPageReloadToApplyAnd),
      input.jpegXlFormatDisabledSetting
    ) : nothing}
        ${renderCheckbox(
      i18nString(UIStrings.disableWebpImageFormat),
      i18nString(UIStrings.requiresAPageReloadToApplyAnd),
      input.webpFormatDisabledSetting
    )}
        <div class="panel-section-separator"></div>
      `,
    target,
    { container: { attributes: { jslog: `${VisualLogging.panel("rendering").track({ resize: true })}` } } }
  );
  output.focusAndHighlightSetting = (setting) => {
    const control = settingControls.get(setting);
    if (!control) {
      return;
    }
    control.focus();
    PanelUtils.PanelUtils.highlightElement(control);
  };
};
var RenderingOptionsView = class extends UI.Widget.VBox {
  #view;
  #viewOutput = {};
  #autoDarkModeSetting = Common.Settings.Settings.instance().resolve(SDK.SDKSettings.emulateAutoDarkModeSettingDescriptor);
  constructor(element, view = DEFAULT_VIEW) {
    super(element, { useShadowDom: "pure" });
    this.#view = view;
    this.requestUpdate();
  }
  wasShown() {
    super.wasShown();
    this.#autoDarkModeSetting.addChangeListener(this.requestUpdate, this);
    this.requestUpdate();
  }
  willHide() {
    super.willHide();
    this.#autoDarkModeSetting.removeChangeListener(this.requestUpdate, this);
  }
  performUpdate() {
    const settings = Common.Settings.Settings.instance();
    const viewInput = {
      showPaintRectsSetting: settings.resolve(SDK.SDKSettings.showPaintRectsSettingDescriptor),
      showLayoutShiftRegionsSetting: settings.resolve(SDK.SDKSettings.showLayoutShiftRegionsSettingDescriptor),
      showDebugBordersSetting: settings.resolve(SDK.SDKSettings.showDebugBordersSettingDescriptor),
      showFPSCounterSetting: settings.resolve(SDK.SDKSettings.showFPSCounterSettingDescriptor),
      showScrollBottleneckRectsSetting: settings.resolve(SDK.SDKSettings.showScrollBottleneckRectsSettingDescriptor),
      // The 'Highlight ads' setting now lives in the Ads panel under Application.
      // We display this legacy setting only when the Ads panel isn't enabled.
      showAdHighlightsSetting: Root.Runtime.hostConfig.devToolsAdsPanel?.enabled ? null : settings.resolve(SDK.SDKSettings.showAdHighlightsSettingDescriptor),
      localFontsDisabledSetting: settings.resolve(SDK.SDKSettings.localFontsDisabledSettingDescriptor),
      emulatePageFocusSetting: settings.resolve(SDK.SDKSettings.emulatePageFocusSettingDescriptor),
      onEmulatePageFocusChange: () => {
        Host.userMetrics.actionTaken(Host.UserMetrics.Action.ToggleEmulateFocusedPageFromRenderingTab);
      },
      emulateAutoDarkModeSetting: this.#autoDarkModeSetting,
      prefersColorSchemeSetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersColorSchemeSettingDescriptor),
      prefersColorSchemeDisabled: Boolean(this.#autoDarkModeSetting.get()),
      emulatedCSSMediaSetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaSettingDescriptor),
      forcedColorsSetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeatureForcedColorsSettingDescriptor),
      prefersContrastSetting: supportsPrefersContrast() ? settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersContrastSettingDescriptor) : null,
      prefersReducedMotionSetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersReducedMotionSettingDescriptor),
      prefersReducedDataSetting: supportsPrefersReducedData() ? settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersReducedDataSettingDescriptor) : null,
      prefersReducedTransparencySetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersReducedTransparencySettingDescriptor),
      colorGamutSetting: settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeatureColorGamutSettingDescriptor),
      visionDeficiencySetting: settings.resolve(SDK.SDKSettings.emulatedVisionDeficiencySettingDescriptor),
      osTextScaleSetting: settings.resolve(SDK.SDKSettings.emulatedOSTextScaleSettingDescriptor),
      avifFormatDisabledSetting: settings.resolve(SDK.SDKSettings.avifFormatDisabledSettingDescriptor),
      jpegXlFormatDisabledSetting: supportsJpegXl() ? settings.resolve(SDK.SDKSettings.jpegXlFormatDisabledSettingDescriptor) : null,
      webpFormatDisabledSetting: settings.resolve(SDK.SDKSettings.webpFormatDisabledSettingDescriptor)
    };
    this.#view(viewInput, this.#viewOutput, this.contentElement);
  }
  /** Called by `SettingsScreen.Revealer` after this view is shown via `Common.Revealer.reveal(setting)`. */
  highlightObject(object) {
    if (!(object instanceof Common.Settings.Setting)) {
      return;
    }
    void this.updateComplete.then(() => this.#viewOutput.focusAndHighlightSetting?.(object));
  }
};
var ReloadActionDelegate = class {
  handleAction(_context, actionId) {
    const emulatedCSSMediaFeaturePrefersColorSchemeSetting = Common.Settings.Settings.instance().resolve(
      SDK.SDKSettings.emulatedCSSMediaFeaturePrefersColorSchemeSettingDescriptor
    );
    switch (actionId) {
      case "rendering.toggle-prefers-color-scheme": {
        const options = ["", "light", "dark"];
        const current = options.findIndex((x) => x === emulatedCSSMediaFeaturePrefersColorSchemeSetting.get() || "");
        emulatedCSSMediaFeaturePrefersColorSchemeSetting.set(options[(current + 1) % 3]);
        return true;
      }
    }
    return false;
  }
};

// ../../front_end/entrypoints/inspector_main/InspectorMain.ts
var InspectorMain_exports = {};
__export(InspectorMain_exports, {
  BackendSettingsSync: () => BackendSettingsSync,
  DEFAULT_VIEW: () => DEFAULT_VIEW2,
  FocusDebuggeeActionDelegate: () => FocusDebuggeeActionDelegate,
  InspectorMainImpl: () => InspectorMainImpl,
  NodeIndicator: () => NodeIndicator,
  NodeIndicatorProvider: () => NodeIndicatorProvider,
  ReloadActionDelegate: () => ReloadActionDelegate2,
  SourcesPanelIndicator: () => SourcesPanelIndicator
});
import * as Common2 from "../../core/common/common.js";
import * as Host2 from "../../core/host/host.js";
import * as i18n3 from "../../core/i18n/i18n.js";
import * as Root2 from "../../core/root/root.js";
import * as SDK2 from "../../core/sdk/sdk.js";
import * as MobileThrottling from "../../panels/mobile_throttling/mobile_throttling.js";
import * as Components from "../../ui/legacy/components/utils/utils.js";
import * as UI2 from "../../ui/legacy/legacy.js";
import * as Lit2 from "../../ui/lit/lit.js";
import * as SettingsUI3 from "../../ui/settings/settings.js";

// gen/front_end/entrypoints/inspector_main/nodeIcon.css.js
var nodeIcon_css_default = `/*
 * Copyright 2017 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

.node-icon {
  width: var(--sys-size-12);
  /* Match --toolbar-height in ui/legacy/toolbar.css (28px track minus 2px vertical inset). */
  height: var(--toolbar-height, calc(var(--sys-size-12) - var(--sys-size-2)));
  /* stylelint-disable-next-line custom-property-pattern */
  background-image: var(--image-file-nodejsHex);
  background-size: var(--sys-size-8) var(--sys-size-8);
  background-repeat: no-repeat;
  background-position: center;
  opacity: 80%;
  cursor: auto;
}

.node-icon:hover {
  opacity: 100%;
}

.node-icon.inactive {
  filter: grayscale(100%);
}

/*# sourceURL=${import.meta.resolve("./nodeIcon.css")} */`;

// ../../front_end/entrypoints/inspector_main/InspectorMain.ts
var { html: html2 } = Lit2;
var UIStrings2 = {
  /**
   * @description Text that refers to the main target. The main target is the primary webpage that
   * DevTools is connected to. This text is used in various places in the UI as a label/name to inform
   * the user which target/webpage they are currently connected to, as DevTools may connect to multiple
   * targets at the same time in some scenarios.
   */
  main: "Main",
  /**
   * @description Text that refers to the tab target. The tab target is the Chrome tab that
   * DevTools is connected to. This text is used in various places in the UI as a label/name to inform
   * the user which target they are currently connected to, as DevTools may connect to multiple
   * targets at the same time in some scenarios.
   * @meaning Tab target that's different than the "Tab" of Chrome. (See b/343009012)
   */
  tab: "Tab",
  /**
   * @description A warning shown to the user when JavaScript is disabled on the webpage that
   * DevTools is connected to.
   */
  javascriptIsDisabled: "JavaScript is disabled",
  /**
   * @description Tooltip for the Node.js indicator prompting the user to open dedicated DevTools for Node.js.
   */
  openDedicatedTools: "Open dedicated DevTools for `Node.js`"
};
var str_2 = i18n3.i18n.registerUIStrings("entrypoints/inspector_main/InspectorMain.ts", UIStrings2);
var i18nString2 = i18n3.i18n.getLocalizedString.bind(void 0, str_2);
var InspectorMainImpl = class {
  async run() {
    let firstCall = true;
    await SDK2.Connections.initMainConnection(async () => {
      const type = Root2.Runtime.Runtime.queryParam("v8only") ? SDK2.Target.Type.NODE : Root2.Runtime.Runtime.queryParam("targetType") === "tab" || Root2.Runtime.Runtime.isTraceApp() ? SDK2.Target.Type.TAB : SDK2.Target.Type.FRAME;
      const waitForDebuggerInPage = type === SDK2.Target.Type.FRAME && Root2.Runtime.Runtime.queryParam("panel") === "sources";
      const name = type === SDK2.Target.Type.FRAME ? i18nString2(UIStrings2.main) : i18nString2(UIStrings2.tab);
      const target = SDK2.TargetManager.TargetManager.instance().createTarget(
        "main",
        name,
        type,
        null,
        void 0,
        waitForDebuggerInPage
      );
      const waitForPrimaryPageTarget = () => {
        return new Promise((resolve) => {
          const targetManager = SDK2.TargetManager.TargetManager.instance();
          targetManager.observeTargets({
            targetAdded: (target2) => {
              if (target2 === targetManager.primaryPageTarget()) {
                target2.setName(i18nString2(UIStrings2.main));
                resolve(target2);
              }
            },
            targetRemoved: (_) => {
            }
          });
        });
      };
      await waitForPrimaryPageTarget();
      if (!firstCall) {
        return;
      }
      firstCall = false;
      if (waitForDebuggerInPage) {
        const debuggerModel = target.model(SDK2.DebuggerModel.DebuggerModel);
        if (debuggerModel) {
          if (!debuggerModel.isReadyToPause()) {
            await debuggerModel.once(SDK2.DebuggerModel.Events.DebuggerIsReadyToPause);
          }
          debuggerModel.pause();
        }
      }
      if (type !== SDK2.Target.Type.TAB) {
        void target.runtimeAgent().invoke_runIfWaitingForDebugger();
      }
    }, Components.TargetDetachedDialog.TargetDetachedDialog.connectionLost);
    new SourcesPanelIndicator();
    new BackendSettingsSync();
    new MobileThrottling.NetworkPanelIndicator.NetworkPanelIndicator();
    Host2.InspectorFrontendHost.InspectorFrontendHostInstance.events.addEventListener(
      Host2.InspectorFrontendHostAPI.Events.ReloadInspectedPage,
      ({ data: hard }) => {
        SDK2.ResourceTreeModel.ResourceTreeModel.reloadAllPages(
          SDK2.TargetManager.TargetManager.instance(),
          hard,
          void 0,
          /* checkForRepost */
          true
        );
      }
    );
  }
};
var ReloadActionDelegate2 = class {
  handleAction(_context, actionId) {
    switch (actionId) {
      case "inspector-main.reload":
        SDK2.ResourceTreeModel.ResourceTreeModel.reloadAllPages(
          SDK2.TargetManager.TargetManager.instance(),
          false,
          void 0,
          /* checkForRepost */
          true
        );
        return true;
      case "inspector-main.hard-reload":
        SDK2.ResourceTreeModel.ResourceTreeModel.reloadAllPages(
          SDK2.TargetManager.TargetManager.instance(),
          true,
          void 0,
          /* checkForRepost */
          true
        );
        return true;
    }
    return false;
  }
};
var FocusDebuggeeActionDelegate = class {
  handleAction(_context, _actionId) {
    const mainTarget = SDK2.TargetManager.TargetManager.instance().primaryPageTarget();
    if (!mainTarget) {
      return false;
    }
    void mainTarget.pageAgent().invoke_bringToFront();
    return true;
  }
};
var isNodeProcessRunning = (targetInfos) => {
  return Boolean(targetInfos.find((target) => target.type === "node" && !target.attached));
};
var DEFAULT_VIEW2 = (input, output, target) => {
  const {
    nodeProcessRunning
  } = input;
  Lit2.render(html2`
    <style>${nodeIcon_css_default}</style>
    <div
        class="node-icon ${!nodeProcessRunning ? "inactive" : ""}"
        title=${i18nString2(UIStrings2.openDedicatedTools)}
        @click=${() => Host2.InspectorFrontendHost.InspectorFrontendHostInstance.openNodeFrontend()}>
    </div>
    `, target);
};
var NodeIndicator = class extends UI2.Widget.Widget {
  #view;
  #targetInfos = [];
  #wasShown = false;
  constructor(element, view = DEFAULT_VIEW2) {
    super(element, { useShadowDom: true });
    this.#view = view;
    SDK2.TargetManager.TargetManager.instance().addEventListener(
      SDK2.TargetManager.Events.AVAILABLE_TARGETS_CHANGED,
      (event) => {
        this.#targetInfos = event.data;
        this.requestUpdate();
      }
    );
  }
  performUpdate() {
    if (Host2.InspectorFrontendHost.isUnderTest()) {
      return;
    }
    const nodeProcessRunning = isNodeProcessRunning(this.#targetInfos);
    if (!this.#wasShown && !nodeProcessRunning) {
      return;
    }
    this.#wasShown = true;
    const input = {
      nodeProcessRunning
    };
    this.#view(input, void 0, this.contentElement);
  }
};
var NodeIndicatorProvider = class {
  #toolbarItem;
  #widgetElement;
  constructor() {
    this.#widgetElement = document.createElement("devtools-widget");
    new NodeIndicator(this.#widgetElement);
    this.#toolbarItem = new UI2.Toolbar.ToolbarItem(this.#widgetElement);
    this.#toolbarItem.setVisible(false);
  }
  item() {
    return this.#toolbarItem;
  }
};
var SourcesPanelIndicator = class {
  constructor() {
    const disableJavascriptSetting = Common2.Settings.Settings.instance().resolve(SDK2.SDKSettings.javaScriptDisabledSettingDescriptor);
    disableJavascriptSetting.addChangeListener(javaScriptDisabledChanged);
    javaScriptDisabledChanged();
    function javaScriptDisabledChanged() {
      const warnings = [];
      if (disableJavascriptSetting.get()) {
        warnings.push(i18nString2(UIStrings2.javascriptIsDisabled));
      }
      UI2.InspectorView.InspectorView.instance().setPanelWarnings("sources", warnings);
    }
  }
};
var BackendSettingsSync = class {
  #autoAttachSetting;
  #adBlockEnabledSetting;
  #emulatePageFocusSetting;
  constructor() {
    this.#autoAttachSetting = Common2.Settings.Settings.instance().resolve(
      SettingsUI3.InspectorMainSettings.autoAttachToCreatedPagesSettingDescriptor
    );
    this.#autoAttachSetting.addChangeListener(this.#updateAutoAttach, this);
    this.#updateAutoAttach();
    this.#adBlockEnabledSetting = Common2.Settings.Settings.instance().resolve(
      SettingsUI3.InspectorMainSettings.adBlockingEnabledSettingDescriptor
    );
    this.#adBlockEnabledSetting.addChangeListener(this.#update, this);
    this.#emulatePageFocusSetting = Common2.Settings.Settings.instance().resolve(SDK2.SDKSettings.emulatePageFocusSettingDescriptor);
    this.#emulatePageFocusSetting.addChangeListener(this.#update, this);
    SDK2.TargetManager.TargetManager.instance().addModelListener(
      SDK2.ChildTargetManager.ChildTargetManager,
      SDK2.ChildTargetManager.Events.TARGET_INFO_CHANGED,
      this.#targetInfoChanged,
      this
    );
    SDK2.TargetManager.TargetManager.instance().observeTargets(this);
  }
  #updateTarget(target) {
    if (target.type() !== SDK2.Target.Type.FRAME || target.parentTarget()?.type() === SDK2.Target.Type.FRAME) {
      return;
    }
    void target.pageAgent().invoke_setAdBlockingEnabled({ enabled: this.#adBlockEnabledSetting.get() });
    void target.emulationAgent().invoke_setFocusEmulationEnabled({ enabled: this.#emulatePageFocusSetting.get() });
  }
  #updateAutoAttach() {
    Host2.InspectorFrontendHost.InspectorFrontendHostInstance.setOpenNewWindowForPopups(this.#autoAttachSetting.get());
  }
  #update() {
    for (const target of SDK2.TargetManager.TargetManager.instance().targets()) {
      this.#updateTarget(target);
    }
  }
  #targetInfoChanged(event) {
    const targetManager = SDK2.TargetManager.TargetManager.instance();
    const target = targetManager.targetById(event.data.targetId);
    if (!target || target.outermostTarget() !== target) {
      return;
    }
    this.#updateTarget(target);
  }
  targetAdded(target) {
    this.#updateTarget(target);
  }
  targetRemoved(_target) {
  }
};
SDK2.ChildTargetManager.ChildTargetManager.install();

// ../../front_end/entrypoints/inspector_main/OutermostTargetSelector.ts
var OutermostTargetSelector_exports = {};
__export(OutermostTargetSelector_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW3,
  OutermostTargetSelector: () => OutermostTargetSelector
});
import "../../ui/components/menus/menus.js";
import "../../ui/kit/kit.js";
import * as i18n5 from "../../core/i18n/i18n.js";
import * as Platform from "../../core/platform/platform.js";
import * as SDK3 from "../../core/sdk/sdk.js";
import * as Bindings from "../../models/bindings/bindings.js";
import * as UI3 from "../../ui/legacy/legacy.js";
import { html as html3, render as render3 } from "../../ui/lit/lit.js";
import * as VisualLogging2 from "../../ui/visual_logging/visual_logging.js";

// gen/front_end/entrypoints/inspector_main/outermostTargetSelector.css.js
var outermostTargetSelector_css_default = `/*
 * Copyright 2023 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

@scope to (devtools-widget > *) {
  button.soft-dropdown {
    height: var(--sys-size-9);
    max-width: var(--sys-size-21);
    text-align: left;
    position: relative;
    border: none;
    background: none;
    padding: 0 var(--sys-size-3) 0 var(--sys-size-4);
    font: inherit;
    color: var(--sys-color-on-surface-subtle);
    display: inline-flex;
    align-items: center;
    border-radius: var(--sys-shape-corner-extra-small);

    &:hover:not(:disabled) {
      background-color: var(--sys-color-state-hover-on-subtle);
    }

    &:active:not(:disabled) {
      background-color: var(--sys-color-state-ripple-neutral-on-subtle);
    }

    &:focus-visible {
      outline: var(--sys-size-2) solid var(--sys-color-state-focus-ring);
      /* Inset focus outline by its --sys-size-2 width */
      outline-offset: calc(-1 * var(--sys-size-2));
      border-radius: var(--sys-shape-corner-extra-small);
    }

    & > .title {
      padding-right: var(--sys-size-2);
      flex: 0 1 auto;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    & > devtools-icon {
      width: var(--sys-size-7);
      height: var(--sys-size-7);
    }

    &[disabled] {
      pointer-events: none;
      color: var(--sys-color-state-disabled);

      & > devtools-icon {
        color: var(--sys-color-state-disabled);
      }
    }
  }

  .outermost-target-selector-item {
    padding: var(--sys-size-2) var(--sys-size-1) var(--sys-size-2) var(--sys-size-2);
    white-space: nowrap;
    display: flex;
    flex-direction: column;
    /* Two body4 lines (.title + .subtitle) from menuItem.css + top and bottom --sys-size-2 padding */
    height: calc(2 * var(--sys-typescale-body4-line-height) + 2 * var(--sys-size-2));
    justify-content: center;
    overflow-y: auto;
  }

  .outermost-target-selector-item .title {
    overflow: hidden;
    padding-left: var(--sys-size-5);
    text-overflow: ellipsis;
    flex-grow: 0;
  }

  .outermost-target-selector-item .subtitle {
    color: var(--sys-color-token-subtle);
    margin-right: var(--sys-size-3);
    overflow: hidden;
    padding-left: var(--sys-size-5);
    text-overflow: ellipsis;
    flex-grow: 0;
  }

  devtools-menu-item[aria-checked="true"] .outermost-target-selector-item .subtitle {
    color: inherit;
  }
}

/*# sourceURL=${import.meta.resolve("./outermostTargetSelector.css")} */`;

// ../../front_end/entrypoints/inspector_main/OutermostTargetSelector.ts
var UIStrings3 = {
  /**
   * @description Title of toolbar item in outermost target selector in the main toolbar.
   */
  targetNotSelected: "Page: Not selected",
  /**
   * @description Title of toolbar item in outermost target selector in the main toolbar.
   * @example {top} PH1
   */
  targetS: "Page: {PH1}"
};
var str_3 = i18n5.i18n.registerUIStrings("entrypoints/inspector_main/OutermostTargetSelector.ts", UIStrings3);
var i18nString3 = i18n5.i18n.getLocalizedString.bind(void 0, str_3);
var DEFAULT_VIEW3 = (input, _output, target) => {
  const selectedItem = input.selectedIndex >= 0 && input.selectedIndex < input.items.length ? input.items[input.selectedIndex] : void 0;
  const buttonTitle = selectedItem ? i18nString3(UIStrings3.targetS, { PH1: selectedItem.title }) : i18nString3(UIStrings3.targetNotSelected);
  render3(
    html3`
    <style>${outermostTargetSelector_css_default}</style>
    <button
      id="outermost-target-selector-button"
      class="soft-dropdown toolbar-has-dropdown"
      type="button"
      jslog=${VisualLogging2.dropDown("outermost-target-selector").track({ click: true })}
      title=${buttonTitle}
      aria-label=${buttonTitle}
      aria-haspopup="true"
      aria-expanded=${input.open}
      ?disabled=${input.items.length === 0}
      @click=${input.onToggleMenu}
      @keydown=${(event) => {
      if (!input.open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.consume(true);
        input.onToggleMenu();
      }
    }}
    >
      <span class="title">${selectedItem?.title ?? ""}</span>
      <devtools-icon name="triangle-down"></devtools-icon>
    </button>
    <devtools-menu
      origin="outermost-target-selector-button"
      .showDivider=${false}
      .showSelectedItem=${true}
      .open=${input.open}
      @menucloserequest=${input.onCloseMenu}
      @menuitemselected=${(event) => {
      input.onSelect(Number(event.itemValue));
    }}
    >
      ${input.items.map((item2, index) => html3`
        <devtools-menu-item
          .value=${index}
          .selected=${index === input.selectedIndex}
          jslog=${VisualLogging2.item().track({ click: true, resize: true })}
        >
          <div class="outermost-target-selector-item">
            <div class="title">${Platform.StringUtilities.trimEndWithMaxLength(item2.title, 100)}</div>
            <div class="subtitle">${item2.subtitle}</div>
          </div>
        </devtools-menu-item>
      `)}
    </devtools-menu>`,
    target
  );
};
var OutermostTargetSelector = class extends UI3.Widget.Widget {
  #targets = [];
  #toolbarItem;
  #view;
  #selectedTarget = null;
  #open = false;
  constructor(element, view = DEFAULT_VIEW3) {
    super(element);
    this.#view = view;
    this.#toolbarItem = new UI3.Toolbar.ToolbarItem(this.element);
    this.#toolbarItem.setEnabled(false);
    this.#toolbarItem.setVisible(false);
    const targetManager = SDK3.TargetManager.TargetManager.instance();
    targetManager.addModelListener(
      SDK3.ChildTargetManager.ChildTargetManager,
      SDK3.ChildTargetManager.Events.TARGET_INFO_CHANGED,
      this.#onTargetInfoChanged,
      this
    );
    targetManager.addEventListener(SDK3.TargetManager.Events.NAME_CHANGED, this.#onInspectedURLChanged, this);
    targetManager.observeTargets(this);
    UI3.Context.Context.instance().addFlavorChangeListener(SDK3.Target.Target, this.#targetChanged, this);
    this.requestUpdate();
  }
  show(parentElement, insertBefore, suppressOrphanWidgetError) {
    super.show(parentElement, insertBefore, suppressOrphanWidgetError);
    this.#toolbarItem.setVisible(this.#targets.length > 1);
  }
  wasShown() {
    super.wasShown();
    this.#toolbarItem.setVisible(this.#targets.length > 1);
    this.requestUpdate();
  }
  performUpdate() {
    const items = this.#targets.map((target) => ({
      title: target.name(),
      subtitle: this.#subtitleFor(target)
    }));
    const selectedIndex = this.#selectedTarget ? this.#targets.indexOf(this.#selectedTarget) : -1;
    this.#view(
      {
        items,
        selectedIndex,
        open: this.#open,
        onToggleMenu: () => {
          if (this.#targets.length === 0) {
            return;
          }
          this.#open = !this.#open;
          this.requestUpdate();
        },
        onCloseMenu: () => {
          if (!this.#open) {
            return;
          }
          this.#open = false;
          this.requestUpdate();
        },
        onSelect: (index) => {
          this.#open = false;
          const target = this.#targets[index] ?? null;
          this.#selectTarget(target);
        }
      },
      void 0,
      this.contentElement
    );
  }
  item() {
    return this.#toolbarItem;
  }
  targetAdded(target) {
    if (target.outermostTarget() !== target) {
      return;
    }
    const insertIndex = Platform.ArrayUtilities.upperBound(this.#targets, target, this.#targetComparator(), 0, this.#targets.length);
    this.#targets.splice(insertIndex, 0, target);
    this.#toolbarItem.setEnabled(this.#targets.length > 0);
    this.#toolbarItem.setVisible(this.#targets.length > 1);
    const primaryTarget = SDK3.TargetManager.TargetManager.instance().primaryPageTarget();
    if (target === primaryTarget || target === UI3.Context.Context.instance().flavor(SDK3.Target.Target)) {
      this.#selectTarget(target);
    } else {
      this.requestUpdate();
    }
  }
  targetRemoved(target) {
    const index = this.#targets.indexOf(target);
    if (index === -1) {
      return;
    }
    this.#targets.splice(index, 1);
    this.#toolbarItem.setEnabled(this.#targets.length > 0);
    this.#toolbarItem.setVisible(this.#targets.length > 1);
    if (this.#targets.length <= 1) {
      this.#open = false;
    }
    if (this.#selectedTarget === target) {
      this.#selectTarget(null);
    } else {
      this.requestUpdate();
    }
  }
  #targetComparator() {
    return (a, b) => {
      const aTargetInfo = a.targetInfo();
      const bTargetInfo = b.targetInfo();
      if (!aTargetInfo || !bTargetInfo) {
        return 0;
      }
      if (!aTargetInfo.subtype?.length && bTargetInfo.subtype?.length) {
        return -1;
      }
      if (aTargetInfo.subtype?.length && !bTargetInfo.subtype?.length) {
        return 1;
      }
      return aTargetInfo.url.localeCompare(bTargetInfo.url);
    };
  }
  #onTargetInfoChanged(event) {
    const targetManager = SDK3.TargetManager.TargetManager.instance();
    const target = targetManager.targetById(event.data.targetId);
    if (!target || target.outermostTarget() !== target) {
      return;
    }
    this.targetRemoved(target);
    this.targetAdded(target);
  }
  #onInspectedURLChanged(event) {
    const target = event.data;
    if (!target || target.outermostTarget() !== target) {
      return;
    }
    this.targetRemoved(target);
    this.targetAdded(target);
  }
  #targetChanged({
    data: target
  }) {
    this.#selectTarget(target?.outermostTarget() || null);
  }
  #subtitleFor(target) {
    const targetInfo = target.targetInfo();
    if (target === SDK3.TargetManager.TargetManager.instance().primaryPageTarget() && targetInfo) {
      return Bindings.ResourceUtils.displayNameForURL(targetInfo.url);
    }
    return target.targetInfo()?.subtype || "";
  }
  #selectTarget(item2) {
    this.#selectedTarget = item2;
    if (item2 && item2 !== UI3.Context.Context.instance().flavor(SDK3.Target.Target)?.outermostTarget()) {
      UI3.Context.Context.instance().setFlavor(SDK3.Target.Target, item2);
    }
    this.requestUpdate();
  }
};
export {
  InspectorMain_exports as InspectorMain,
  OutermostTargetSelector_exports as OutermostTargetSelector,
  RenderingOptions_exports as RenderingOptions
};
//# sourceMappingURL=inspector_main.js.map
