// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import '../../ui/kit/kit.js';
import * as i18n from '../../core/i18n/i18n.js';
import * as UI from '../../ui/legacy/legacy.js';
import { Directives, html, nothing, render } from '../../ui/lit/lit.js';
import * as VisualLogging from '../../ui/visual_logging/visual_logging.js';
import playerMessagesViewStyles from './playerMessagesView.css.js';
const { classMap } = Directives;
const UIStrings = {
    /**
     * @description A context menu item in the Console view of the Console panel.
     */
    default: 'Default',
    /**
     * @description Text in Network throttling selector of the Network panel.
     */
    custom: 'Custom',
    /**
     * @description Text for everything.
     */
    all: 'All',
    /**
     * @description Text for errors.
     */
    error: 'Error',
    /**
     * @description Text to indicate an item is a warning.
     */
    warning: 'Warning',
    /**
     * @description Sdk console message level info in Console view of the Console panel.
     */
    info: 'Info',
    /**
     * @description Debug log level.
     */
    debug: 'Debug',
    /**
     * @description Label for selecting between the set of log levels to show.
     */
    logLevel: 'Log level:',
    /**
     * @description Default text for user text entry for searching log messages.
     */
    filterByLogMessages: 'Filter by log messages',
    /**
     * @description The label for the group name that this error belongs to.
     */
    errorGroupLabel: 'Error group:',
    /**
     * @description The label for the numeric code associated with this error.
     */
    errorCodeLabel: 'Error code:',
    /**
     * @description The label for extra data associated with an error.
     */
    errorDataLabel: 'Data:',
    /**
     * @description The label for the stack trace associated with the error.
     */
    errorStackLabel: 'Stack trace:',
    /**
     * @description The label for a root cause error associated with this error.
     */
    errorCauseLabel: 'Caused by:',
};
const str_ = i18n.i18n.registerUIStrings('panels/media/PlayerMessagesView.ts', UIStrings);
const i18nString = i18n.i18n.getLocalizedString.bind(undefined, str_);
const DEFAULT_LEVELS = [
    "error" /* Protocol.Media.PlayerMessageLevel.Error */,
    "warning" /* Protocol.Media.PlayerMessageLevel.Warning */,
    "info" /* Protocol.Media.PlayerMessageLevel.Info */,
];
const ALL_LEVELS = [
    "error" /* Protocol.Media.PlayerMessageLevel.Error */,
    "warning" /* Protocol.Media.PlayerMessageLevel.Warning */,
    "info" /* Protocol.Media.PlayerMessageLevel.Info */,
    "debug" /* Protocol.Media.PlayerMessageLevel.Debug */,
];
function levelLabel(level) {
    switch (level) {
        case "error" /* Protocol.Media.PlayerMessageLevel.Error */:
            return i18nString(UIStrings.error);
        case "warning" /* Protocol.Media.PlayerMessageLevel.Warning */:
            return i18nString(UIStrings.warning);
        case "info" /* Protocol.Media.PlayerMessageLevel.Info */:
            return i18nString(UIStrings.info);
        case "debug" /* Protocol.Media.PlayerMessageLevel.Debug */:
            return i18nString(UIStrings.debug);
    }
}
function renderLevelMenuButton(options) {
    const openMenu = (event) => {
        const buttonElement = event.currentTarget;
        const buttonRect = buttonElement.getBoundingClientRect();
        const contextMenu = new UI.ContextMenu.ContextMenu(event, {
            x: buttonRect.left,
            y: buttonRect.top + buttonElement.offsetHeight,
            onSoftMenuClosed: () => setTimeout(() => buttonElement.removeAttribute('aria-expanded'), 50),
        });
        contextMenu.headerSection().appendItem(i18nString(UIStrings.default), options.onSelectDefault, { jslogContext: 'default' });
        contextMenu.headerSection().appendItem(i18nString(UIStrings.all), options.onSelectAll, { jslogContext: 'all' });
        for (const level of ALL_LEVELS) {
            contextMenu.defaultSection().appendCheckboxItem(levelLabel(level), () => options.onToggleLevel(level), { checked: options.selectedLevels.has(level), jslogContext: level });
        }
        buttonElement.setAttribute('aria-expanded', 'true');
        void contextMenu.show();
    };
    // clang-format off
    return html `
    <button
        type="button"
        class="toolbar-button toolbar-item toolbar-has-dropdown"
        title=${options.levelSummaryText}
        aria-label=${`${i18nString(UIStrings.logLevel)} ${options.levelSummaryText}`}
        aria-haspopup="true"
        jslog=${VisualLogging.dropDown('log-level').track({ click: true })}
        @click=${openMenu}>
      <div class="toolbar-text">${options.levelSummaryText}</div>
      <devtools-icon name="triangle-down" class="toolbar-dropdown-arrow"></devtools-icon>
    </button>
  `;
    // clang-format on
}
export const DEFAULT_VIEW = (input, _output, target) => {
    const renderError = (error) => {
        // clang-format off
        return html `
      <div class="status-error-box">
        <div class="status-error-field-labeled">
          <span class="status-error-field-label">${i18nString(UIStrings.errorGroupLabel)}</span>
          <span>${error.errorType}</span>
        </div>
        <div class="status-error-field-labeled">
          <span class="status-error-field-label">${i18nString(UIStrings.errorCodeLabel)}</span>
          <span>${error.code}</span>
        </div>
        <div class="status-error-field-labeled">
          ${Object.keys(error.data).length !== 0 ? html `
            <span class="status-error-field-label">${i18nString(UIStrings.errorDataLabel)}</span>
            <div>
              ${Object.entries(error.data).map(([key, value]) => html `<div>${key}: ${value}</div>`)}
            </div>` : nothing}
        </div>
        <div class="status-error-field-labeled">
          ${error.stack.length !== 0 ? html `
            <span class="status-error-field-label">${i18nString(UIStrings.errorStackLabel)}</span>
            <div>
              ${error.stack.map(stackEntry => html `<div>${stackEntry.file}:${stackEntry.line}</div>`)}
            </div>` : nothing}
        </div>
        <div class="status-error-field-labeled">
          ${error.cause.length !== 0 ? html `
            <span class="status-error-field-label">${i18nString(UIStrings.errorCauseLabel)}</span>
            <div>
              ${error.cause.map(cause => renderError(cause))}
            </div>` : nothing}
        </div>
      </div>
    `;
        // clang-format on
    };
    // clang-format off
    render(html `
    <style>${playerMessagesViewStyles}</style>
    <div class="media-messages-header">
      <devtools-toolbar class="media-messages-toolbar">
        <div class="toolbar-text">${i18nString(UIStrings.logLevel)}</div>
        ${renderLevelMenuButton(input)}
        <div class="toolbar-divider"></div>
        <devtools-toolbar-input type="filter" placeholder=${i18nString(UIStrings.filterByLogMessages)}
            @change=${(event) => input.onFilterChanged(event.detail)}>
        </devtools-toolbar-input>
      </devtools-toolbar>
    </div>
    <div class="media-messages-body">
      ${input.items.map(({ item, levelHidden, textFiltered }) => {
        const classes = {
            'media-messages-message-container': true,
            [`media-message-${item.level}`]: true,
            'media-messages-message-unselected': levelHidden,
            'media-messages-message-filtered': textFiltered,
        };
        return html `
          <div class=${classMap(classes)}>
            ${item.type === 'message' ? item.message.message : renderError(item.error)}
          </div>
        `;
    })}
    </div>
  `, target, {
        container: {
            attributes: {
                jslog: `${VisualLogging.pane('messages')}`,
            },
        },
    });
    // clang-format on
};
export class PlayerMessagesView extends UI.Widget.VBox {
    #view;
    #items = [];
    #selectedLevels = new Set(DEFAULT_LEVELS);
    #filterString = '';
    constructor(element, view = DEFAULT_VIEW) {
        super(element);
        this.#view = view;
    }
    wasShown() {
        super.wasShown();
        this.requestUpdate();
    }
    performUpdate() {
        const viewInput = {
            items: this.#items.map(item => ({
                item,
                levelHidden: !this.#selectedLevels.has(item.level),
                textFiltered: this.#isItemFiltered(item),
            })),
            selectedLevels: new Set(this.#selectedLevels),
            levelSummaryText: this.#levelSummaryText(),
            onSelectDefault: this.#onSelectDefault,
            onSelectAll: this.#onSelectAll,
            onToggleLevel: this.#onToggleLevel,
            onFilterChanged: this.#onFilterChanged,
        };
        this.#view(viewInput, undefined, this.contentElement);
    }
    #levelSummaryText() {
        if (this.#selectedLevels.size === ALL_LEVELS.length) {
            return i18nString(UIStrings.all);
        }
        if (this.#selectedLevels.size === DEFAULT_LEVELS.length &&
            DEFAULT_LEVELS.every(level => this.#selectedLevels.has(level))) {
            return i18nString(UIStrings.default);
        }
        if (this.#selectedLevels.size === 1) {
            const [onlyLevel] = this.#selectedLevels;
            return levelLabel(onlyLevel);
        }
        return i18nString(UIStrings.custom);
    }
    #onSelectDefault = () => {
        this.#selectedLevels = new Set(DEFAULT_LEVELS);
        this.requestUpdate();
    };
    #onSelectAll = () => {
        this.#selectedLevels = new Set(ALL_LEVELS);
        this.requestUpdate();
    };
    #onToggleLevel = (level) => {
        if (this.#selectedLevels.has(level)) {
            this.#selectedLevels.delete(level);
        }
        else {
            this.#selectedLevels.add(level);
        }
        this.requestUpdate();
    };
    #onFilterChanged = (text) => {
        if (this.#filterString === text) {
            return;
        }
        this.#filterString = text;
        this.requestUpdate();
    };
    #isItemFiltered(item) {
        if (this.#filterString === '') {
            return false;
        }
        if (item.type === 'message') {
            return !item.message.message.includes(this.#filterString);
        }
        return !this.#errorMatchesFilter(item.error, this.#filterString);
    }
    #errorMatchesFilter(error, filter) {
        if (error.errorType.includes(filter) || error.code.toString().includes(filter)) {
            return true;
        }
        for (const [key, value] of Object.entries(error.data)) {
            if (`${key}: ${value}`.includes(filter)) {
                return true;
            }
        }
        for (const stackEntry of error.stack) {
            if (`${stackEntry.file}:${stackEntry.line}`.includes(filter)) {
                return true;
            }
        }
        for (const cause of error.cause) {
            if (this.#errorMatchesFilter(cause, filter)) {
                return true;
            }
        }
        return false;
    }
    addMessage(message) {
        this.#items.push({ type: 'message', level: message.level, message });
        this.requestUpdate();
    }
    addError(error) {
        this.#items.push({ type: 'error', level: "error" /* Protocol.Media.PlayerMessageLevel.Error */, error });
        this.requestUpdate();
    }
}
//# sourceMappingURL=PlayerMessagesView.js.map