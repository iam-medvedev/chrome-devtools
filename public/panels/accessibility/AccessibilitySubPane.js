// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import objectValueStyles from '../../ui/legacy/components/object_ui/objectValue.css.js';
import * as UI from '../../ui/legacy/legacy.js';
import { Directives, html, nothing, render } from '../../ui/lit/lit.js';
import accessibilityNodeStyles from './accessibilityNode.css.js';
import accessibilityPropertiesStyles from './accessibilityProperties.css.js';
const { widget } = UI.Widget;
export function renderInfo(textContent, ...classNames) {
    const classes = { 'info-message-overflow': true };
    for (const className of classNames.length === 0 ? ['gray-info-message'] : classNames) {
        classes[className] = true;
    }
    // clang-format off
    return html `
    <devtools-widget
      ${widget(UI.EmptyWidget.EmptyWidget, { text: textContent })}
      class=${Directives.classMap(classes)}></devtools-widget>
  `;
    // clang-format on
}
export function renderTreeOutline(items) {
    // clang-format off
    return html `
    <devtools-tree
      hide-overflow
      .template=${html `
        <style>${accessibilityNodeStyles}</style>
        <style>${accessibilityPropertiesStyles}</style>
        <style>${objectValueStyles}</style>
        <ul role="tree">
          ${items}
        </ul>
      `}></devtools-tree>
  `;
    // clang-format on
}
export const DEFAULT_VIEW = (input, _output, target) => {
    // clang-format off
    render(html `
        <style>${accessibilityPropertiesStyles}</style>
        ${input.infoText !== undefined
        ? renderInfo(input.infoText, ...(input.infoClassNames ?? []))
        : nothing}
      `, target);
    // clang-format on
};
export class AccessibilitySubPane extends UI.View.SimpleView {
    axNodeInternal = null;
    nodeInternal = null;
    #view;
    #infoText;
    #infoClassNames = [];
    constructor(element, options, view = DEFAULT_VIEW) {
        if (element) {
            super(element, options);
        }
        else {
            super(options);
        }
        this.#view = view;
    }
    wasShown() {
        super.wasShown();
        this.requestUpdate();
    }
    get axNode() {
        return this.axNodeInternal;
    }
    set axNode(axNode) {
        this.setAXNode(axNode);
    }
    setAXNode(axNode) {
        if (this.axNodeInternal === axNode) {
            return;
        }
        this.axNodeInternal = axNode;
        this.requestUpdate();
    }
    get node() {
        return this.nodeInternal;
    }
    set node(node) {
        this.setNode(node);
    }
    setNode(node) {
        if (this.nodeInternal === node) {
            return;
        }
        this.nodeInternal = node;
        this.requestUpdate();
    }
    setInfo(textContent, ...classNames) {
        if (this.#infoText === textContent && this.#infoClassNames.length === classNames.length &&
            this.#infoClassNames.every((cls, index) => cls === classNames[index])) {
            return;
        }
        this.#infoText = textContent;
        this.#infoClassNames = classNames;
        this.requestUpdate();
    }
    performUpdate() {
        this.#view({
            infoText: this.#infoText,
            infoClassNames: this.#infoClassNames,
        }, undefined, this.contentElement);
    }
}
//# sourceMappingURL=AccessibilitySubPane.js.map