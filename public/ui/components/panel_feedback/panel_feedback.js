var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/ui/components/panel_feedback/FeedbackButton.ts
var FeedbackButton_exports = {};
__export(FeedbackButton_exports, {
  FeedbackButton: () => FeedbackButton
});
import * as Host from "../../../core/host/host.js";
import * as i18n from "../../../core/i18n/i18n.js";
import * as Platform from "../../../core/platform/platform.js";
import { html, render } from "../../lit/lit.js";
import * as Buttons from "../buttons/buttons.js";
var UIStrings = {
  /**
   * @description The title of the button that leads to the feedback form.
   */
  feedback: "Feedback"
};
var str_ = i18n.i18n.registerUIStrings("ui/components/panel_feedback/FeedbackButton.ts", UIStrings);
var i18nString = i18n.i18n.getLocalizedString.bind(void 0, str_);
var FeedbackButton = class extends HTMLElement {
  #shadow = this.attachShadow({ mode: "open" });
  #props = {
    feedbackUrl: Platform.DevToolsPath.EmptyUrlString
  };
  set data(data) {
    this.#props = data;
    this.#render();
  }
  #onFeedbackClick() {
    Host.InspectorFrontendHost.InspectorFrontendHostInstance.openInNewTab(this.#props.feedbackUrl);
  }
  #render() {
    render(html`
      <devtools-button
          @click=${this.#onFeedbackClick}
          .iconName=${"review"}
          .variant=${Buttons.Button.Variant.OUTLINED}
          .jslogContext=${"feedback"}
      >${i18nString(UIStrings.feedback)}</devtools-button>
      `, this.#shadow, { host: this });
  }
};
customElements.define("devtools-feedback-button", FeedbackButton);

// ../../front_end/ui/components/panel_feedback/PanelFeedback.ts
var PanelFeedback_exports = {};
__export(PanelFeedback_exports, {
  PanelFeedback: () => PanelFeedback
});
import "../../kit/kit.js";
import * as i18n3 from "../../../core/i18n/i18n.js";
import * as Platform2 from "../../../core/platform/platform.js";
import { html as html2, render as render2 } from "../../lit/lit.js";

// gen/front_end/ui/components/panel_feedback/panelFeedback.css.js
var panelFeedback_css_default = `/*
 * Copyright 2021 The Chromium Authors
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

:host {
  display: block;
}

.preview {
  padding: var(--sys-size-6) var(--sys-size-8);
  border: var(--sys-size-1) solid var(--sys-color-divider);
  color: var(--sys-color-on-surface);
  font-size: var(--sys-typescale-body3-size);
  line-height: var(--sys-typescale-body3-line-height);
  border-radius: var(--sys-shape-corner-medium-small);
  margin: var(--sys-size-14) 0;
  letter-spacing: 0.01em;
}

h2 {
  color: var(--sys-color-primary);
  font-size: var(--sys-typescale-body3-size);
  line-height: var(--sys-typescale-body3-line-height);
  letter-spacing: 0.01em;
  margin: var(--sys-size-5) 0 var(--sys-size-7);
  display: flex;
  align-items: center;
  gap: var(--sys-size-3);
  font-weight: normal;
}

h3 {
  font-size: var(--sys-typescale-body3-size);
  line-height: var(--sys-typescale-body3-line-height);
  letter-spacing: 0.04em;
  color: var(--sys-color-on-surface);
  margin-bottom: var(--sys-size-2);
  font-weight: normal;
}

.preview p {
  margin-bottom: var(--sys-size-11);
}

.thumbnail {
  /* 80px (--sys-size-19) + 12px (--sys-size-6) = 92px to match the 144x92 preview_feature_video_thumbnail.svg height without inline descender gap. */
  height: calc(var(--sys-size-19) + var(--sys-size-6));
}

.video {
  display: flex;
  flex-flow: row wrap;
  gap: var(--sys-size-9);
}

devtools-link {
  color: var(--sys-color-primary);
  text-decoration-line: underline;
}

devtools-link.quick-start-link {
  font-size: var(--sys-typescale-body2-size);
  line-height: var(--sys-size-10);
  letter-spacing: 0.04em;
}

.video-description {
  min-width: min-content;
  flex-basis: min-content;
  flex-grow: 1;
}

@media (forced-colors: active) {
  devtools-link {
    color: linktext;
  }
}

/*# sourceURL=${import.meta.resolve("./panelFeedback.css")} */`;

// ../../front_end/ui/components/panel_feedback/PanelFeedback.ts
var UIStrings2 = {
  /**
   * @description Introduction sentence to convey the feature is being actively worked on and we are looking for feedback.
   */
  previewText: "Our team is actively working on this feature and we would love to know what you think",
  /**
   * @description Link text the user can click to provide feedback to the team.
   */
  previewTextFeedbackLink: "Send us your feedback",
  /**
   * @description Title of the UI section that shows the user that this feature is in preview. Used as the main heading. Not a verb.
   */
  previewFeature: "Preview feature",
  /**
   * @description Title of the section to the quick start video and documentation on experimental panels.
   */
  videoAndDocumentation: "Video and documentation"
};
var str_2 = i18n3.i18n.registerUIStrings("ui/components/panel_feedback/PanelFeedback.ts", UIStrings2);
var i18nString2 = i18n3.i18n.getLocalizedString.bind(void 0, str_2);
var videoThumbnailUrl = new URL("../../../Images/preview_feature_video_thumbnail.svg", import.meta.url).toString();
var PanelFeedback = class extends HTMLElement {
  #shadow = this.attachShadow({ mode: "open" });
  #props = {
    feedbackUrl: Platform2.DevToolsPath.EmptyUrlString,
    quickStartUrl: Platform2.DevToolsPath.EmptyUrlString,
    quickStartLinkText: ""
  };
  set data(data) {
    this.#props = data;
    this.#render();
  }
  #render() {
    render2(html2`
      <style>${panelFeedback_css_default}</style>
      <div class="preview">
        <h2 class="flex">
          <devtools-icon name="experiment" class="extra-large" style="color: var(--icon-primary);"></devtools-icon> ${i18nString2(UIStrings2.previewFeature)}
        </h2>
        <p>${i18nString2(UIStrings2.previewText)} <devtools-link href=${this.#props.feedbackUrl} .jslogContext=${"feedback"}>${i18nString2(UIStrings2.previewTextFeedbackLink)}</devtools-link></p>
        <div class="video">
          <div class="thumbnail">
            <img src=${videoThumbnailUrl} role="presentation" />
          </div>
          <div class="video-description">
            <h3>${i18nString2(UIStrings2.videoAndDocumentation)}</h3>
            <devtools-link class="quick-start-link" href=${this.#props.quickStartUrl} jslogcontext="css-overview.quick-start">${this.#props.quickStartLinkText}</devtools-link>
          </div>
        </div>
      </div>
      `, this.#shadow, { host: this });
  }
};
customElements.define("devtools-panel-feedback", PanelFeedback);
export {
  FeedbackButton_exports as FeedbackButton,
  PanelFeedback_exports as PanelFeedback
};
//# sourceMappingURL=panel_feedback.js.map
