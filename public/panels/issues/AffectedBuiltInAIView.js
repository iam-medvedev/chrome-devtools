// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as i18n from '../../core/i18n/i18n.js';
import { html, nothing, render } from '../../ui/lit/lit.js';
import { AffectedResourcesView } from './AffectedResourcesView.js';
const UIStrings = {
    /**
     * @description Label in the Issues panel for the number of affected Built-in AI API calls.
     */
    nApiCalls: '{n, plural, =1 {# API call} other {# API calls}}',
    /**
     * @description Column header in the Issues panel for the Built-in AI API name.
     */
    api: 'API',
    /**
     * @description Column header in the Issues panel for the requested source language tag.
     */
    sourceLanguage: 'Source language',
    /**
     * @description Column header in the Issues panel for the requested target language tag.
     */
    targetLanguage: 'Target language',
};
const str_ = i18n.i18n.registerUIStrings('panels/issues/AffectedBuiltInAIView.ts', UIStrings);
const i18nString = i18n.i18n.getLocalizedString.bind(undefined, str_);
export const DEFAULT_VIEW = (input, _output, target) => {
    // clang-format off
    render(html `
    <tr>
      <td class="affected-resource-header">${i18nString(UIStrings.api)}</td>
      ${input.showSourceLanguage ?
        html `<td class="affected-resource-header">${i18nString(UIStrings.sourceLanguage)}</td>` : nothing}
      ${input.showTargetLanguage ?
        html `<td class="affected-resource-header">${i18nString(UIStrings.targetLanguage)}</td>` : nothing}
    </tr>
    ${input.rows.map(row => html `
      <tr class="affected-resource-directive">
        <td>${row.api}</td>
        ${input.showSourceLanguage ? html `<td>${row.sourceLanguage ?? ''}</td>` : nothing}
        ${input.showTargetLanguage ? html `<td>${row.targetLanguage ?? ''}</td>` : nothing}
      </tr>
    `)}
  `, target);
    // clang-format on
};
export class AffectedBuiltInAIView extends AffectedResourcesView {
    #view;
    constructor(parent, issue, jslogContext, view = DEFAULT_VIEW) {
        super(parent, issue, jslogContext);
        this.#view = view;
    }
    getResourceNameWithCount(count) {
        return i18nString(UIStrings.nApiCalls, { n: count });
    }
    update() {
        const rows = Array.from(this.issue.getBuiltInAIIssues(), (issue) => {
            const details = issue.details();
            return {
                api: details.api,
                sourceLanguage: details.sourceLanguage,
                targetLanguage: details.targetLanguage,
            };
        });
        const showSourceLanguage = rows.some(row => Boolean(row.sourceLanguage));
        const showTargetLanguage = rows.some(row => Boolean(row.targetLanguage));
        this.#view({ rows, showSourceLanguage, showTargetLanguage }, undefined, this.affectedResources);
        this.updateAffectedResourceCount(rows.length);
    }
}
//# sourceMappingURL=AffectedBuiltInAIView.js.map