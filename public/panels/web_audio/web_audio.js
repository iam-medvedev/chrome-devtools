var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/panels/web_audio/WebAudioModel.ts
var WebAudioModel_exports = {};
__export(WebAudioModel_exports, {
  Events: () => Events,
  WebAudioModel: () => WebAudioModel
});
import * as SDK from "../../core/sdk/sdk.js";
var WebAudioModel = class extends SDK.SDKModel.SDKModel {
  #enabled;
  #suspended;
  #agent;
  constructor(target) {
    super(target);
    this.#enabled = false;
    this.#suspended = target.suspended();
    this.#agent = target.webAudioAgent();
    target.registerWebAudioDispatcher(this);
    SDK.TargetManager.TargetManager.instance().addModelListener(
      SDK.ResourceTreeModel.ResourceTreeModel,
      SDK.ResourceTreeModel.Events.FrameNavigated,
      this.#flushContexts,
      this
    );
  }
  #flushContexts() {
    this.dispatchEventToListeners("ModelReset" /* MODEL_RESET */);
  }
  async suspendModel() {
    this.#suspended = true;
    this.dispatchEventToListeners("ModelSuspend" /* MODEL_SUSPEND */);
    await this.#agent.invoke_disable();
    this.#flushContexts();
  }
  async resumeModel() {
    if (this.#enabled) {
      await this.#agent.invoke_enable();
    }
    this.#suspended = false;
  }
  ensureEnabled() {
    if (this.#enabled) {
      return;
    }
    this.#enabled = true;
    if (!this.#suspended) {
      void this.#agent.invoke_enable();
    }
  }
  contextCreated({ context }) {
    this.dispatchEventToListeners("ContextCreated" /* CONTEXT_CREATED */, context);
  }
  contextWillBeDestroyed({ contextId }) {
    this.dispatchEventToListeners("ContextDestroyed" /* CONTEXT_DESTROYED */, contextId);
  }
  contextChanged({ context }) {
    this.dispatchEventToListeners("ContextChanged" /* CONTEXT_CHANGED */, context);
  }
  audioListenerCreated({ listener }) {
    this.dispatchEventToListeners("AudioListenerCreated" /* AUDIO_LISTENER_CREATED */, listener);
  }
  audioListenerWillBeDestroyed({ listenerId, contextId }) {
    this.dispatchEventToListeners("AudioListenerWillBeDestroyed" /* AUDIO_LISTENER_WILL_BE_DESTROYED */, { listenerId, contextId });
  }
  audioNodeCreated({ node }) {
    this.dispatchEventToListeners("AudioNodeCreated" /* AUDIO_NODE_CREATED */, node);
  }
  audioNodeWillBeDestroyed({ contextId, nodeId }) {
    this.dispatchEventToListeners("AudioNodeWillBeDestroyed" /* AUDIO_NODE_WILL_BE_DESTROYED */, { contextId, nodeId });
  }
  audioParamCreated({ param }) {
    this.dispatchEventToListeners("AudioParamCreated" /* AUDIO_PARAM_CREATED */, param);
  }
  audioParamWillBeDestroyed({ contextId, nodeId, paramId }) {
    this.dispatchEventToListeners("AudioParamWillBeDestroyed" /* AUDIO_PARAM_WILL_BE_DESTROYED */, { contextId, nodeId, paramId });
  }
  nodesConnected({ contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }) {
    this.dispatchEventToListeners(
      "NodesConnected" /* NODES_CONNECTED */,
      { contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }
    );
  }
  nodesDisconnected({ contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }) {
    this.dispatchEventToListeners(
      "NodesDisconnected" /* NODES_DISCONNECTED */,
      { contextId, sourceId, destinationId, sourceOutputIndex, destinationInputIndex }
    );
  }
  nodeParamConnected({ contextId, sourceId, destinationId, sourceOutputIndex }) {
    this.dispatchEventToListeners("NodeParamConnected" /* NODE_PARAM_CONNECTED */, { contextId, sourceId, destinationId, sourceOutputIndex });
  }
  nodeParamDisconnected({ contextId, sourceId, destinationId, sourceOutputIndex }) {
    this.dispatchEventToListeners(
      "NodeParamDisconnected" /* NODE_PARAM_DISCONNECTED */,
      { contextId, sourceId, destinationId, sourceOutputIndex }
    );
  }
  async requestRealtimeData(contextId) {
    if (this.#suspended) {
      return null;
    }
    const realtimeResponse = await this.#agent.invoke_getRealtimeData({ contextId });
    return this.#suspended ? null : realtimeResponse.realtimeData;
  }
};
SDK.SDKModel.SDKModel.register(WebAudioModel, { capabilities: SDK.Target.Capability.DOM, autostart: false });
var Events = /* @__PURE__ */ ((Events2) => {
  Events2["CONTEXT_CREATED"] = "ContextCreated";
  Events2["CONTEXT_DESTROYED"] = "ContextDestroyed";
  Events2["CONTEXT_CHANGED"] = "ContextChanged";
  Events2["MODEL_RESET"] = "ModelReset";
  Events2["MODEL_SUSPEND"] = "ModelSuspend";
  Events2["AUDIO_LISTENER_CREATED"] = "AudioListenerCreated";
  Events2["AUDIO_LISTENER_WILL_BE_DESTROYED"] = "AudioListenerWillBeDestroyed";
  Events2["AUDIO_NODE_CREATED"] = "AudioNodeCreated";
  Events2["AUDIO_NODE_WILL_BE_DESTROYED"] = "AudioNodeWillBeDestroyed";
  Events2["AUDIO_PARAM_CREATED"] = "AudioParamCreated";
  Events2["AUDIO_PARAM_WILL_BE_DESTROYED"] = "AudioParamWillBeDestroyed";
  Events2["NODES_CONNECTED"] = "NodesConnected";
  Events2["NODES_DISCONNECTED"] = "NodesDisconnected";
  Events2["NODE_PARAM_CONNECTED"] = "NodeParamConnected";
  Events2["NODE_PARAM_DISCONNECTED"] = "NodeParamDisconnected";
  return Events2;
})(Events || {});

// ../../front_end/panels/web_audio/WebAudioView.ts
var WebAudioView_exports = {};
__export(WebAudioView_exports, {
  DEFAULT_VIEW: () => DEFAULT_VIEW,
  WebAudioView: () => WebAudioView
});
import "../../ui/legacy/legacy.js";
import * as Common from "../../core/common/common.js";
import * as i18n from "../../core/i18n/i18n.js";
import * as SDK2 from "../../core/sdk/sdk.js";
import * as UI from "../../ui/legacy/legacy.js";
import { html, render } from "../../ui/lit/lit.js";
import * as VisualLogging from "../../ui/visual_logging/visual_logging.js";

// gen/front_end/panels/web_audio/webAudio.css.js
var webAudio_css_default = `/*
 * Copyright 2019 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

:host {
  overflow: hidden;
}

.web-audio-toolbar-container {
  background-color: var(--sys-color-cdt-base-container);
  border-bottom: var(--sys-size-1) solid var(--sys-color-divider);
  min-height: fit-content;
}

.web-audio-toolbar-container[hidden] {
  display: none;
}

.web-audio-content-container {
  overflow-y: auto;
}

.web-audio-paused {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font: var(--sys-typescale-headline5);
  color: var(--sys-color-on-surface-subtle);
  background-color: var(--sys-color-cdt-base-container);
}

.web-audio-details-container {
  min-height: fit-content;
}

.web-audio-summary-container {
  flex-shrink: 0;
}

.context-detail-container {
  flex: none;
  display: flex;
  background-color: var(--sys-color-cdt-base-container);
  flex-direction: column;
}

.context-detail-header {
  border-bottom: var(--sys-size-1) solid var(--sys-color-divider);
  padding: var(--sys-size-7) var(--sys-size-9);
  margin-bottom: var(--sys-size-5);
}

.context-detail-title {
  font: var(--sys-typescale-headline4);
}

.context-detail-subtitle {
  font: var(--sys-typescale-body4-regular);
  user-select: text;
}

.context-detail-row {
  grid-template-columns: min-content 1fr;
  display: grid;
  margin: var(--sys-size-3) var(--sys-size-9) var(--sys-size-3) var(--sys-size-9);
  gap:  var(--sys-size-6);
}

.context-detail-row-entry:not(:empty) {
  color: var(--sys-color-on-surface-subtle);
  overflow: hidden;
  min-width: var(--sys-size-21);
  font: var(--sys-typescale-body5-medium);
}

.context-detail-row-value {
  user-select: text;
  text-overflow: ellipsis;
  overflow: hidden;
  font: var(--sys-typescale-body4-regular);
}

.context-summary-container {
  /* 28px summary bar height minus 1px top border. */
  line-height: calc(var(--sys-size-12) - var(--sys-size-1));
  padding-left: var(--sys-size-4);
  background-color: var(--sys-color-cdt-base-container);
  border-top: var(--sys-size-1) solid var(--sys-color-divider);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.context-summary-container span {
  margin-right: var(--sys-size-4);
}

/*# sourceURL=${import.meta.resolve("./webAudio.css")} */`;

// ../../front_end/panels/web_audio/WebAudioView.ts
var { widget } = UI.Widget;
var { bindToAction } = UI.UIUtils;
var UIStrings = {
  /**
   * @description Text displayed in the WebAudio tool when no audio context is active.
   * Web Audio API is an API for controlling audio on the web.
   */
  noWebAudio: "No Web Audio API usage detected",
  /**
   * @description Instructions displayed in the WebAudio tool when no audio context is active.
   */
  openAPageThatUsesWebAudioApiTo: "Open a page that uses Web Audio API to start monitoring",
  /**
   * @description Text shown in the audio context selector when no recordings exist.
   */
  noRecordings: "(no recordings)",
  /**
   * @description Status shown while Web Audio inspection is suspended, for example during a Performance recording.
   */
  webAudioInspectionPaused: "Web Audio inspection paused",
  /**
   * @description Label prefix for an audio context selection.
   * @example {realtime (1e03ec)} PH1
   */
  audioContextS: "Audio context: {PH1}",
  /**
   * @description Label for the current state of an audio context.
   */
  state: "State",
  /**
   * @description Label for the sample rate of an audio context.
   */
  sampleRate: "Sample rate",
  /**
   * @description Label for the callback buffer size of an audio context.
   */
  callbackBufferSize: "Callback buffer size",
  /**
   * @description Label for the render quantum size of an audio context.
   */
  renderQuantumSize: "Render quantum size",
  /**
   * @description Label in the WebAudio tool for the maximum number of output channels of an audio context.
   */
  maxOutputChannels: "Max output channels",
  /**
   * @description Label for the current time in the audio context summary bar.
   */
  currentTime: "Current time",
  /**
   * @description Label for the callback interval statistics in the audio context summary bar.
   * @example {1.234} PH1
   * @example {0.567} PH2
   */
  callbackIntervalS: "Callback interval: \u03BC = {PH1} ms, \u03C3 = {PH2} ms",
  /**
   * @description Label for the render capacity percentage in the audio context summary bar.
   */
  renderCapacity: "Render capacity"
};
var str_ = i18n.i18n.registerUIStrings("panels/web_audio/WebAudioView.ts", UIStrings);
var i18nString = i18n.i18n.getLocalizedString.bind(void 0, str_);
var WEBAUDIO_EXPLANATION_URL = "https://developer.chrome.com/docs/devtools/webaudio";
var DEFAULT_VIEW = (input, _output, target) => {
  const {
    contexts,
    selectedContextIndex,
    onContextSelectorSelectionChanged,
    contextRealtimeData
  } = input;
  const selectedContext = selectedContextIndex > -1 ? contexts[selectedContextIndex] : null;
  const titleForContext = (context) => context.contextType + " (" + context.contextId.substr(-6) + ")";
  const selectorTitle = i18nString(
    UIStrings.audioContextS,
    { PH1: selectedContext ? titleForContext(selectedContext) : i18nString(UIStrings.noRecordings) }
  );
  render(html`
    <style>${webAudio_css_default}</style>
    <div class="web-audio-toolbar-container vbox" role="toolbar" ?hidden=${input.suspended}>
      <devtools-toolbar class="web-audio-toolbar" role="presentation"
          jslog=${VisualLogging.toolbar()}>
        <devtools-button ${bindToAction("components.collect-garbage")}></devtools-button>
        <div class="toolbar-divider"></div>
        <select
          title=${selectorTitle}
          aria-label=${selectorTitle}
          ?disabled=${contexts.length === 0}
          @change=${(e) => onContextSelectorSelectionChanged(e.target.value)}
          .value=${selectedContext ? selectedContext.contextId : ""}>
          ${contexts.length === 0 ? html`<option value="" hidden>${i18nString(UIStrings.noRecordings)}</option>` : contexts.map((context) => html`
            <option value=${context.contextId}>${titleForContext(context)}</option>
          `)}
        </select>
      </devtools-toolbar>
    </div>
    <div class="web-audio-content-container vbox flex-auto">
      ${input.suspended ? html`
        <div class="web-audio-paused" role="status">${i18nString(UIStrings.webAudioInspectionPaused)}</div>
      ` : html`
      ${!selectedContext ? html`
        <div class="web-audio-details-container vbox flex-auto">
          ${widget(
    UI.EmptyWidget.EmptyWidget,
    {
      header: i18nString(UIStrings.noWebAudio),
      text: i18nString(UIStrings.openAPageThatUsesWebAudioApiTo),
      link: WEBAUDIO_EXPLANATION_URL
    }
  )}
        </div>` : html`<div class="web-audio-details-container vbox flex-auto">
          <div class="context-detail-container" jslog=${VisualLogging.section("audio-context-details")}>
            <div class="context-detail-header">
              <div class="context-detail-title">
                ${selectedContext.contextType === "realtime" ? i18n.i18n.lockedString("AudioContext") : i18n.i18n.lockedString("OfflineAudioContext")}
              </div>
              <div class="context-detail-subtitle">${selectedContext.contextId}</div>
            </div>
            <div class="context-detail-row" jslog=${VisualLogging.item("detail-row")}>
              <div class="context-detail-row-entry">${i18nString(UIStrings.state)}</div>
              <div class="context-detail-row-value">${selectedContext.contextState}</div>
            </div>
            <div class="context-detail-row" jslog=${VisualLogging.item("detail-row")}>
              <div class="context-detail-row-entry">${i18nString(UIStrings.sampleRate)}</div>
              <div class="context-detail-row-value">${selectedContext.sampleRate} Hz</div>
            </div>
            ${selectedContext.contextType === "realtime" ? html`
              <div class="context-detail-row" jslog=${VisualLogging.item("detail-row")}>
                <div class="context-detail-row-entry">${i18nString(UIStrings.callbackBufferSize)}</div>
                <div class="context-detail-row-value">${selectedContext.callbackBufferSize} frames</div>
              </div>` : ""}
            <div class="context-detail-row" jslog=${VisualLogging.item("detail-row")}>
              <div class="context-detail-row-entry">${i18nString(UIStrings.renderQuantumSize)}</div>
              <div class="context-detail-row-value">${selectedContext.renderQuantumSize} frames</div>
            </div>
            <div class="context-detail-row" jslog=${VisualLogging.item("detail-row")}>
              <div class="context-detail-row-entry">${i18nString(UIStrings.maxOutputChannels)}</div>
              <div class="context-detail-row-value">${selectedContext.maxOutputChannelCount} ch</div>
            </div>
          </div>
        </div>`}
      <div class="web-audio-summary-container">
        ${contextRealtimeData ? html`<div class="context-summary-container" jslog=${VisualLogging.section("audio-context-summary")}>
            <span>${i18nString(UIStrings.currentTime)}: ${contextRealtimeData.currentTime.toFixed(3)} s</span>
            <span>\u2758</span>
            <span>${i18nString(UIStrings.callbackIntervalS, {
    PH1: (contextRealtimeData.callbackIntervalMean * 1e3).toFixed(3),
    PH2: (Math.sqrt(contextRealtimeData.callbackIntervalVariance) * 1e3).toFixed(3)
  })}</span>
            <span>\u2758</span>
            <span>${i18nString(UIStrings.renderCapacity)}: ${(contextRealtimeData.renderCapacity * 100).toFixed(3)} %</span>
          </div>` : ""}
      </div>
      `}
    </div>`, target, { container: { attributes: { jslog: `${VisualLogging.panel("web-audio").track({ resize: true })}` } } });
};
var WebAudioView = class extends UI.Widget.VBox {
  #knownContexts = /* @__PURE__ */ new Set();
  #contextSelectorItems;
  #contextRealtimeData = null;
  #view;
  #selectedContextIndex = -1;
  #pollRealtimeDataThrottler;
  #suspended = false;
  constructor(element, view = DEFAULT_VIEW) {
    super({ useShadowDom: "pure" });
    this.#view = view;
    this.#contextSelectorItems = new UI.ListModel.ListModel();
    this.#contextSelectorItems.addEventListener(UI.ListModel.Events.ITEMS_REPLACED, this.requestUpdate, this);
    SDK2.TargetManager.TargetManager.instance().observeModels(WebAudioModel, this);
    this.#pollRealtimeDataThrottler = new Common.Throttler.Throttler(1e3);
    this.performUpdate();
  }
  wasShown() {
    super.wasShown();
    SDK2.TargetManager.TargetManager.instance().addEventListener(
      SDK2.TargetManager.Events.SUSPEND_STATE_CHANGED,
      this.#updateSuspendedState,
      this
    );
    for (const model of SDK2.TargetManager.TargetManager.instance().models(WebAudioModel)) {
      this.#addEventListeners(model);
    }
    this.#updateSuspendedState();
  }
  willHide() {
    super.willHide();
    SDK2.TargetManager.TargetManager.instance().removeEventListener(
      SDK2.TargetManager.Events.SUSPEND_STATE_CHANGED,
      this.#updateSuspendedState,
      this
    );
    for (const model of SDK2.TargetManager.TargetManager.instance().models(WebAudioModel)) {
      this.#removeEventListeners(model);
    }
  }
  modelAdded(webAudioModel) {
    if (this.isShowing()) {
      this.#addEventListeners(webAudioModel);
    }
  }
  modelRemoved(webAudioModel) {
    this.#removeEventListeners(webAudioModel);
  }
  performUpdate() {
    const input = {
      suspended: this.#suspended,
      contexts: [...this.#contextSelectorItems],
      selectedContextIndex: this.#selectedContextIndex,
      onContextSelectorSelectionChanged: this.#onContextSelectorSelectionChanged.bind(this),
      contextRealtimeData: this.#contextRealtimeData
    };
    this.#view(input, void 0, this.contentElement);
  }
  #updateSuspendedState() {
    this.#suspended = SDK2.TargetManager.TargetManager.instance().allTargetsSuspended();
    if (this.#suspended) {
      this.#reset();
    } else {
      void this.#pollRealtimeDataThrottler.schedule(this.#pollRealtimeData.bind(this));
    }
    this.requestUpdate();
  }
  #addEventListeners(webAudioModel) {
    webAudioModel.ensureEnabled();
    webAudioModel.addEventListener("ContextCreated" /* CONTEXT_CREATED */, this.#contextCreated, this);
    webAudioModel.addEventListener("ContextDestroyed" /* CONTEXT_DESTROYED */, this.#contextDestroyed, this);
    webAudioModel.addEventListener("ContextChanged" /* CONTEXT_CHANGED */, this.#contextChanged, this);
    webAudioModel.addEventListener("ModelReset" /* MODEL_RESET */, this.#reset, this);
  }
  #removeEventListeners(webAudioModel) {
    webAudioModel.removeEventListener("ContextCreated" /* CONTEXT_CREATED */, this.#contextCreated, this);
    webAudioModel.removeEventListener("ContextDestroyed" /* CONTEXT_DESTROYED */, this.#contextDestroyed, this);
    webAudioModel.removeEventListener("ContextChanged" /* CONTEXT_CHANGED */, this.#contextChanged, this);
    webAudioModel.removeEventListener("ModelReset" /* MODEL_RESET */, this.#reset, this);
  }
  #onContextSelectorSelectionChanged(contextId) {
    this.#selectedContextIndex = this.#contextSelectorItems.findIndex((context) => context.contextId === contextId);
    void this.#pollRealtimeDataThrottler.schedule(this.#pollRealtimeData.bind(this));
    this.requestUpdate();
  }
  #contextCreated(event) {
    const context = event.data;
    this.#knownContexts.add(context.contextId);
    this.#contextSelectorItems.insert(this.#contextSelectorItems.length, context);
    if (this.#selectedContextIndex === -1) {
      this.#selectedContextIndex = this.#contextSelectorItems.length - 1;
      void this.#pollRealtimeDataThrottler.schedule(this.#pollRealtimeData.bind(this));
    }
    this.requestUpdate();
  }
  #contextDestroyed(event) {
    const contextId = event.data;
    this.#knownContexts.delete(contextId);
    const index = this.#contextSelectorItems.findIndex((context) => context.contextId === contextId);
    if (index > -1) {
      const selectedContext = this.#selectedContextIndex > -1 ? this.#contextSelectorItems.at(this.#selectedContextIndex) : null;
      this.#contextSelectorItems.remove(index);
      const newSelectedIndex = selectedContext ? this.#contextSelectorItems.indexOf(selectedContext) : -1;
      if (newSelectedIndex > -1) {
        this.#selectedContextIndex = newSelectedIndex;
      } else {
        this.#selectedContextIndex = Math.min(index, this.#contextSelectorItems.length - 1);
      }
    }
    this.requestUpdate();
  }
  #contextChanged(event) {
    const context = event.data;
    if (!this.#knownContexts.has(context.contextId)) {
      return;
    }
    const changedContext = event.data;
    const index = this.#contextSelectorItems.findIndex((context2) => context2.contextId === changedContext.contextId);
    if (index > -1) {
      this.#contextSelectorItems.replace(index, changedContext);
    }
    this.requestUpdate();
  }
  #reset() {
    this.#contextSelectorItems.replaceAll([]);
    this.#selectedContextIndex = -1;
    this.#contextRealtimeData = null;
    this.#knownContexts.clear();
    this.requestUpdate();
  }
  #setContextRealtimeData(contextRealtimeData) {
    this.#contextRealtimeData = contextRealtimeData;
    this.requestUpdate();
  }
  async #pollRealtimeData() {
    if (this.#suspended || this.isHidden()) {
      return;
    }
    if (this.#selectedContextIndex < 0) {
      this.#setContextRealtimeData(null);
      return;
    }
    const context = this.#contextSelectorItems.at(this.#selectedContextIndex);
    if (!context) {
      this.#setContextRealtimeData(null);
      return;
    }
    for (const model of SDK2.TargetManager.TargetManager.instance().models(WebAudioModel)) {
      if (context.contextType === "realtime") {
        if (!this.#knownContexts.has(context.contextId)) {
          continue;
        }
        const realtimeData = await model.requestRealtimeData(context.contextId);
        if (this.#suspended || this.isHidden()) {
          return;
        }
        if (realtimeData) {
          this.#setContextRealtimeData(realtimeData);
        }
        void this.#pollRealtimeDataThrottler.schedule(this.#pollRealtimeData.bind(this));
      } else {
        this.#setContextRealtimeData(null);
      }
    }
  }
};
export {
  WebAudioModel_exports as WebAudioModel,
  WebAudioView_exports as WebAudioView
};
//# sourceMappingURL=web_audio.js.map
