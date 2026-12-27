// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as Common from '../../core/common/common.js';
import * as i18n from '../../core/i18n/i18n.js';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as WebMCP from '../../models/web_mcp/web_mcp.js';
import { html, render } from '../../ui/lit/lit.js';
import * as VisualLogging from '../../ui/visual_logging/visual_logging.js';
import { AffectedResourcesView, renderFrameCell } from './AffectedResourcesView.js';
const UIStrings = {
    /**
     * @description Label in the Issues panel for the number of affected WebMCP tools.
     */
    nTools: '{n, plural, =1 {# tool} other {# tools}}',
    /**
     * @description Column header in the Issues panel for tool names in the WebMCP
     * tool rejection affected resources table.
     */
    tool: 'Tool',
    /**
     * @description Column header in the Issues panel for frames in the WebMCP
     * tool rejection affected resources table.
     */
    frame: 'Frame',
    /**
     * @description Tooltip in the Issues panel for the link to reveal a WebMCP
     * tool in the Application panel.
     */
    revealToolInApplicationPanel: 'Reveal in Application panel',
    /**
     * @description Fallback text in the Issues panel when a frame URL is unknown in the WebMCP
     * tool rejection affected resources table.
     */
    unknown: 'Unknown',
};
const str_ = i18n.i18n.registerUIStrings('panels/issues/AffectedWebMCPToolsView.ts', UIStrings);
const i18nString = i18n.i18n.getLocalizedString.bind(undefined, str_);
export const DEFAULT_VIEW = (input, _output, target) => {
    // clang-format off
    render(html `
    <tr>
      <td class="affected-resource-header">${i18nString(UIStrings.tool)}</td>
      <td class="affected-resource-header">${i18nString(UIStrings.frame)}</td>
    </tr>
    ${input.rows.map(row => {
        const toolName = Platform.StringUtilities.escapeUnicodeAsText(Platform.StringUtilities.replaceControlCharacters(row.toolName));
        return html `
        <tr class="affected-resource-row">
          <td class="affected-resource-cell code-example">${row.onRevealTool && toolName.trim() ? html `
            <button
              type="button"
              class="link devtools-link code-example"
              title=${i18nString(UIStrings.revealToolInApplicationPanel)}
              jslog=${VisualLogging.link('issues.reveal-webmcp-tool').track({ click: true })}
              @click=${row.onRevealTool}
            >${toolName}</button>` : toolName}</td>
          ${renderFrameCell(row.frame)}
        </tr>
      `;
    })}
  `, target);
    // clang-format on
};
export class AffectedWebMCPToolsView extends AffectedResourcesView {
    #view;
    #subscriptions = [];
    #frameListeners = [];
    #frameIds = new Set();
    constructor(parent, issue, jslogContext, view = DEFAULT_VIEW) {
        super(parent, issue, jslogContext);
        this.#view = view;
    }
    getResourceNameWithCount(count) {
        return i18nString(UIStrings.nTools, { n: count });
    }
    onbind() {
        super.onbind();
        if (!this.isEmpty()) {
            this.update();
        }
    }
    onunbind() {
        this.#setListeners(false);
        super.onunbind();
    }
    #findTool(frameId, toolName, expectedLoaderId) {
        if (!expectedLoaderId) {
            return undefined;
        }
        const frame = SDK.FrameManager.FrameManager.instance().getFrame(frameId);
        if (!frame || frame.loaderId !== expectedLoaderId) {
            return undefined;
        }
        const target = frame.resourceTreeModel().target();
        if (target.isDisposed()) {
            return undefined;
        }
        const webMCPModel = target.model(WebMCP.WebMCPModel.WebMCPModel);
        if (!webMCPModel) {
            return undefined;
        }
        let matchedTool;
        for (const tool of webMCPModel.tools) {
            if (tool.frameId === frameId && tool.name === toolName) {
                if (matchedTool) {
                    return undefined;
                }
                matchedTool = tool;
            }
        }
        return matchedTool;
    }
    #createFrameCellDataForIssue(issue, issueCategory) {
        const { frameId } = issue.details();
        const expectedLoaderId = issue.loaderId();
        const liveFrame = SDK.FrameManager.FrameManager.instance().getFrame(frameId);
        if (expectedLoaderId && (!liveFrame || liveFrame.loaderId !== expectedLoaderId)) {
            return {
                url: issue.frameUrl() || i18nString(UIStrings.unknown),
                hasFrame: false,
                onReveal: () => { },
                onMouseEnter: () => { },
                onMouseLeave: () => { },
            };
        }
        return this.createFrameCellData(frameId, issueCategory);
    }
    #onWebMCPToolsChanged() {
        this.update();
    }
    #onFrameNavigated(event) {
        if (this.#frameIds.has(event.data.frame.id)) {
            this.update();
        }
    }
    #onFrameRemoved(event) {
        if (this.#frameIds.has(event.data.frameId)) {
            this.update();
        }
    }
    #setListeners(enabled) {
        const isListening = this.#subscriptions.length > 0 || this.#frameListeners.length > 0;
        if (isListening === enabled) {
            return;
        }
        if (enabled) {
            const targetManager = SDK.TargetManager.TargetManager.instance();
            this.#subscriptions = [
                targetManager.addModelListener(WebMCP.WebMCPModel.WebMCPModel, "ToolsAdded" /* WebMCP.WebMCPModel.Events.TOOLS_ADDED */, this.#onWebMCPToolsChanged, this, { scoped: true }),
                targetManager.addModelListener(WebMCP.WebMCPModel.WebMCPModel, "ToolsRemoved" /* WebMCP.WebMCPModel.Events.TOOLS_REMOVED */, this.#onWebMCPToolsChanged, this, { scoped: true }),
                targetManager.observeModels(WebMCP.WebMCPModel.WebMCPModel, {
                    modelAdded: () => { },
                    modelRemoved: () => {
                        this.update();
                    },
                }, { scoped: true }),
            ];
            const frameManager = SDK.FrameManager.FrameManager.instance();
            this.#frameListeners = [
                frameManager.addEventListener("FrameNavigated" /* SDK.FrameManager.Events.FRAME_NAVIGATED */, this.#onFrameNavigated, this),
                frameManager.addEventListener("FrameRemoved" /* SDK.FrameManager.Events.FRAME_REMOVED */, this.#onFrameRemoved, this),
            ];
        }
        else {
            for (const subscription of this.#subscriptions) {
                subscription[Symbol.dispose]();
            }
            this.#subscriptions = [];
            Common.EventTarget.removeEventListeners(this.#frameListeners);
            this.#frameListeners = [];
        }
    }
    #appendAffectedWebMCPTools(issues) {
        const entries = [];
        const seen = new Set();
        const frameIds = new Set();
        const issueCategory = this.issue.getCategory();
        for (const issue of issues) {
            const { frameId, toolNames } = issue.details();
            if (toolNames.length === 0) {
                continue;
            }
            frameIds.add(frameId);
            const loaderId = issue.loaderId();
            const frame = this.#createFrameCellDataForIssue(issue, issueCategory);
            for (const toolName of toolNames) {
                const key = `${frameId}\0${loaderId ?? ''}\0${toolName}`;
                if (seen.has(key)) {
                    continue;
                }
                seen.add(key);
                const tool = this.#findTool(frameId, toolName, loaderId);
                entries.push({
                    frameId,
                    loaderId,
                    row: {
                        toolName,
                        frame,
                        onRevealTool: tool ?
                            () => {
                                const currentTool = this.#findTool(frameId, toolName, loaderId);
                                if (currentTool) {
                                    void Common.Revealer.reveal(currentTool);
                                }
                            } :
                            undefined,
                    },
                });
            }
        }
        entries.sort((a, b) => a.row.toolName.localeCompare(b.row.toolName) ||
            a.row.frame.url.localeCompare(b.row.frame.url) || a.frameId.localeCompare(b.frameId) ||
            (a.loaderId ?? '').localeCompare(b.loaderId ?? ''));
        const rows = entries.map(entry => entry.row);
        this.#frameIds = frameIds;
        this.#setListeners(Boolean(this.treeOutline) && rows.length > 0);
        this.#view({ rows }, undefined, this.affectedResources);
        this.updateAffectedResourceCount(rows.length);
    }
    clear() {
        this.#setListeners(false);
        this.#frameIds.clear();
        this.requestResolver.clear();
        this.#view({ rows: [] }, undefined, this.affectedResources);
    }
    update() {
        this.requestResolver.clear();
        this.#appendAffectedWebMCPTools(this.issue.getWebMCPToolRejectionIssues());
    }
}
//# sourceMappingURL=AffectedWebMCPToolsView.js.map