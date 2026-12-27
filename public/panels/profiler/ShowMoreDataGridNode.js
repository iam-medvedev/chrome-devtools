// Copyright 2011 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as i18n from '../../core/i18n/i18n.js';
import * as Buttons from '../../ui/components/buttons/buttons.js';
import * as DataGrid from '../../ui/legacy/components/data_grid/data_grid.js';
import { html, nothing, render } from '../../ui/lit/lit.js';
const UIStrings = {
    /**
     * @description Button label in a datagrid to show more rows before the current position.
     * @example {5} PH1
     */
    showDBefore: 'Show {PH1} before',
    /**
     * @description Button label in a datagrid to show more rows after the current position.
     * @example {5} PH1
     */
    showDAfter: 'Show {PH1} after',
    /**
     * @description Button label in a datagrid to show all remaining hidden rows.
     * @example {50} PH1
     */
    showAllD: 'Show all {PH1}',
};
const str_ = i18n.i18n.registerUIStrings('panels/profiler/ShowMoreDataGridNode.ts', UIStrings);
const i18nString = i18n.i18n.getLocalizedString.bind(undefined, str_);
const showNextLabel = (chunkSize) => i18nString(UIStrings.showDBefore, { PH1: chunkSize });
const showAllLabel = (totalSize) => i18nString(UIStrings.showAllD, { PH1: totalSize });
const showLastLabel = (chunkSize) => i18nString(UIStrings.showDAfter, { PH1: chunkSize });
export const DEFAULT_VIEW = (input, _output, target) => {
    if (!input.showButtons) {
        render(nothing, target, { container: { classes: ['show-more'] } });
        return;
    }
    const attributes = input.indent ? { style: `padding-left: ${input.indent}px` } : {};
    const hasMultipleChunks = input.totalSize > input.chunkSize;
    // clang-format off
    render(html `
    <devtools-button
        .variant=${"outlined" /* Buttons.Button.Variant.OUTLINED */}
        .jslogContext=${'show-more'}
        ?hidden=${!hasMultipleChunks}
        @click=${input.onShowNextChunk}>
      ${showNextLabel(input.chunkSize)}
    </devtools-button>
    <devtools-button
        .variant=${"outlined" /* Buttons.Button.Variant.OUTLINED */}
        .jslogContext=${'show-all'}
        @click=${input.onShowAll}>
      ${showAllLabel(input.totalSize)}
    </devtools-button>
    <devtools-button
        .variant=${"outlined" /* Buttons.Button.Variant.OUTLINED */}
        .jslogContext=${'show-more'}
        ?hidden=${!hasMultipleChunks}
        @click=${input.onShowLastChunk}>
      ${showLastLabel(input.chunkSize)}
    </devtools-button>`, target, { container: { classes: ['show-more'], attributes } });
    // clang-format on
};
export class ShowMoreDataGridNode extends DataGrid.DataGrid.DataGridNode {
    #callback;
    #startPosition;
    #endPosition;
    #chunkSize;
    selectable;
    #view;
    #buttonsCell = null;
    constructor(callback, startPosition, endPosition, chunkSize, view = DEFAULT_VIEW) {
        super({ summaryRow: true }, false);
        this.#callback = callback;
        this.#startPosition = startPosition;
        this.#endPosition = endPosition;
        this.#chunkSize = chunkSize;
        this.#view = view;
        this.selectable = false;
    }
    get showNext() {
        return { textContent: showNextLabel(this.#chunkSize), click: () => this.#showNextChunk() };
    }
    get showAll() {
        return { textContent: showAllLabel(this.#endPosition - this.#startPosition), click: () => this.#showAll() };
    }
    get showLast() {
        return { textContent: showLastLabel(this.#chunkSize), click: () => this.#showLastChunk() };
    }
    #showNextChunk() {
        void this.#callback(this.#startPosition, this.#startPosition + this.#chunkSize);
    }
    #showAll() {
        void this.#callback(this.#startPosition, this.#endPosition);
    }
    #showLastChunk() {
        void this.#callback(this.#endPosition - this.#chunkSize, this.#endPosition);
    }
    #renderCell(cell, showButtons) {
        const input = {
            showButtons,
            indent: this.dataGrid ? this.depth * this.dataGrid.indentWidth : 0,
            chunkSize: this.#chunkSize,
            totalSize: this.#endPosition - this.#startPosition,
            onShowNextChunk: this.#showNextChunk.bind(this),
            onShowAll: this.#showAll.bind(this),
            onShowLastChunk: this.#showLastChunk.bind(this),
        };
        this.#view(input, undefined, cell);
    }
    #updateLabels() {
        if (this.#buttonsCell) {
            this.#renderCell(this.#buttonsCell, true);
        }
    }
    createCells(element) {
        this.#buttonsCell = null;
        super.createCells(element);
    }
    createCell(columnIdentifier) {
        const cell = this.createTD(columnIdentifier);
        const showButtons = !this.#buttonsCell;
        if (showButtons) {
            this.#buttonsCell = cell;
        }
        this.#renderCell(cell, showButtons);
        return cell;
    }
    setStartPosition(from) {
        this.#startPosition = from;
        this.#updateLabels();
    }
    setEndPosition(to) {
        this.#endPosition = to;
        this.#updateLabels();
    }
    nodeSelfHeight() {
        return 40;
    }
    dispose() {
    }
}
//# sourceMappingURL=ShowMoreDataGridNode.js.map