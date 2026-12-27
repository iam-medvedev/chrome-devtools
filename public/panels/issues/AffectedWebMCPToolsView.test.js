// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as Common from '../../core/common/common.js';
import * as SDK from '../../core/sdk/sdk.js';
import * as IssuesManager from '../../models/issues_manager/issues_manager.js';
import * as WebMCP from '../../models/web_mcp/web_mcp.js';
import { assertScreenshot, dispatchClickEvent, raf, renderElementIntoDOM } from '../../testing/DOMHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../../testing/MockCDPConnection.js';
import { getInitializedResourceTreeModel, mockResourceTree } from '../../testing/ResourceTreeHelpers.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Issues from './issues.js';
import issuesTreeStyles from './issuesTree.css.js';
const { AffectedWebMCPToolsView, DEFAULT_VIEW } = Issues.AffectedWebMCPToolsView;
const AGGREGATION_KEY = {
    toString: () => 'key',
    aggregationKeyTag: undefined,
};
function createIssue(issuesModel, frameId, toolNames, reason = "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */, frameManager = null) {
    const [issue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, {
        code: "WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */,
        details: {
            webMCPToolRejectionIssueDetails: {
                reason,
                toolNames,
                frameId,
            },
        },
    }, frameManager);
    assert.exists(issue);
    return issue;
}
function createProtocolTool(name, frameId, toolId = `${frameId}-${name}`) {
    return {
        toolId,
        name,
        description: `Description for ${name}`,
        inputSchema: { type: 'object' },
        frameId,
    };
}
function navigateFrame(target, frameId, url, parentId, loaderId = `loader-${frameId}`) {
    const resourceTreeModel = target.model(SDK.ResourceTreeModel.ResourceTreeModel);
    assert.exists(resourceTreeModel);
    if (parentId && !resourceTreeModel.frameForId(frameId)) {
        resourceTreeModel.frameAttached(frameId, parentId);
    }
    resourceTreeModel.frameNavigated({
        id: frameId,
        parentId,
        loaderId,
        url,
        domainAndRegistry: '',
        securityOrigin: new URL(url).origin,
        mimeType: 'text/html',
        secureContextType: "Secure" /* Protocol.Page.SecureContextType.Secure */,
        crossOriginIsolatedContextType: "NotIsolated" /* Protocol.Page.CrossOriginIsolatedContextType.NotIsolated */,
        gatedAPIFeatures: [],
    }, undefined);
    const frame = resourceTreeModel.frameForId(frameId);
    assert.exists(frame);
    return frame;
}
describe('AffectedWebMCPToolsView', () => {
    describe('DEFAULT_VIEW', () => {
        setupLocaleHooks();
        function createFrameCell(url, hasFrame) {
            return {
                url,
                hasFrame,
                onReveal: () => { },
                onMouseEnter: () => { },
                onMouseLeave: () => { },
            };
        }
        function renderView(input) {
            const target = document.createElement('table');
            renderElementIntoDOM(target);
            DEFAULT_VIEW(input, undefined, target);
            return target;
        }
        it('renders column headers, linked and unlinked tools, and frame cells', () => {
            const onRevealTool = sinon.stub();
            const target = renderView({
                rows: [
                    {
                        toolName: 'search_docs',
                        frame: createFrameCell('https://example.com/', true),
                        onRevealTool,
                    },
                    {
                        toolName: 'removed_tool',
                        frame: createFrameCell('Unknown', false),
                    },
                ],
            });
            const headers = target.querySelectorAll('td.affected-resource-header');
            assert.lengthOf(headers, 2);
            assert.strictEqual(headers[0].textContent, 'Tool');
            assert.strictEqual(headers[1].textContent, 'Frame');
            const rows = target.querySelectorAll('tr.affected-resource-row');
            assert.lengthOf(rows, 2);
            const toolButton = rows[0].cells[0].querySelector('button');
            assert.exists(toolButton);
            assert.strictEqual(toolButton.textContent, 'search_docs');
            assert.strictEqual(toolButton.title, 'Reveal in Application panel');
            assert.strictEqual(toolButton.getAttribute('jslog'), 'Link; context: issues.reveal-webmcp-tool; track: click');
            dispatchClickEvent(toolButton);
            sinon.assert.calledOnce(onRevealTool);
            assert.exists(rows[0].cells[1].querySelector('devtools-button.elements-panel'));
            assert.include(rows[0].cells[1].textContent ?? '', 'https://example.com/');
            assert.isNull(rows[1].cells[0].querySelector('button'));
            assert.strictEqual(rows[1].cells[0].textContent, 'removed_tool');
            assert.isNull(rows[1].cells[1].querySelector('devtools-button.elements-panel'));
            assert.strictEqual(rows[1].cells[1].textContent?.trim(), 'Unknown');
        });
        it('re-renders in place without duplicating rows', () => {
            const target = renderView({
                rows: [{
                        toolName: 'first_tool',
                        frame: createFrameCell('https://example.com/', false),
                    }],
            });
            assert.lengthOf(target.querySelectorAll('tr.affected-resource-row'), 1);
            DEFAULT_VIEW({
                rows: [{
                        toolName: 'second_tool',
                        frame: createFrameCell('https://example.com/', false),
                    }],
            }, undefined, target);
            const rows = target.querySelectorAll('tr.affected-resource-row');
            assert.lengthOf(rows, 1);
            assert.strictEqual(rows[0].cells[0].textContent, 'second_tool');
        });
        it('escapes invisible and control characters and renders blank tool names as plain text', () => {
            const target = renderView({
                rows: [
                    {
                        toolName: 'pay\u200B\x07\u202E',
                        frame: createFrameCell('https://example.com/', false),
                        onRevealTool: sinon.stub(),
                    },
                    {
                        toolName: '   ',
                        frame: createFrameCell('https://example.com/', false),
                        onRevealTool: sinon.stub(),
                    },
                ],
            });
            const rows = target.querySelectorAll('tr.affected-resource-row');
            assert.lengthOf(rows, 2);
            const escapedButton = rows[0].cells[0].querySelector('button');
            assert.exists(escapedButton);
            assert.strictEqual(escapedButton.type, 'button');
            assert.strictEqual(escapedButton.textContent, 'pay\\u200B\uFFFD\\u202E');
            assert.isNull(rows[1].cells[0].querySelector('button'));
            assert.strictEqual(rows[1].cells[0].textContent, '   ');
        });
    });
    describe('presenter', () => {
        setupLocaleHooks();
        const env = setupGlobalTestUniverseHooks();
        let target;
        let issuesModel;
        let webMCPModel;
        beforeEach(async () => {
            void env.universe.frameManager;
            const connection = new MockCDPConnection();
            mockResourceTree(connection);
            target = env.universe.createTarget({ connection });
            await getInitializedResourceTreeModel(target);
            const model = target.model(SDK.IssuesModel.IssuesModel);
            assert.exists(model);
            issuesModel = model;
            const mcpModel = target.model(WebMCP.WebMCPModel.WebMCPModel);
            assert.exists(mcpModel);
            webMCPModel = mcpModel;
        });
        function createPresenter(issues) {
            const code = `${"WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */}::${"Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */}`;
            const aggregatedIssue = new IssuesManager.IssueAggregator.AggregatedIssue(code, AGGREGATION_KEY);
            for (const issue of issues) {
                aggregatedIssue.addInstance(issue);
            }
            const mockIssueView = sinon.createStubInstance(Issues.IssueView.IssueView);
            const view = sinon.stub();
            const presenter = new AffectedWebMCPToolsView(mockIssueView, aggregatedIssue, 'webmcp-tool-rejection-details', view);
            return { presenter, view };
        }
        function getCounterText(presenter) {
            return presenter.listItemElement.querySelector('.affected-resource-label')?.textContent ?? '';
        }
        it('sorts tool names in issues and across aggregated issues, deduplicating by frame and name', () => {
            const mainFrameId = 'frame-main';
            const childFrameId = 'frame-child';
            navigateFrame(target, mainFrameId, 'https://b.example/');
            navigateFrame(target, childFrameId, 'https://a.example/', mainFrameId);
            const mainIssue = createIssue(issuesModel, mainFrameId, ['zeta_tool', 'alpha_tool']);
            const childIssue = createIssue(issuesModel, childFrameId, ['beta_tool', 'alpha_tool']);
            const duplicateMainIssue = createIssue(issuesModel, mainFrameId, ['alpha_tool']);
            const { presenter, view } = createPresenter([mainIssue, childIssue, duplicateMainIssue]);
            presenter.update();
            sinon.assert.calledOnce(view);
            const { rows } = view.lastCall.args[0];
            assert.deepEqual(rows.map(row => ({ toolName: row.toolName, url: row.frame.url })), [
                { toolName: 'alpha_tool', url: 'https://a.example/' },
                { toolName: 'alpha_tool', url: 'https://b.example/' },
                { toolName: 'beta_tool', url: 'https://a.example/' },
                { toolName: 'zeta_tool', url: 'https://b.example/' },
            ]);
            assert.strictEqual(getCounterText(presenter), '4 tools');
            assert.isFalse(presenter.hidden);
        });
        it('is hidden when there are no issues or no tool names', () => {
            const emptyPresenter = createPresenter([]);
            emptyPresenter.presenter.update();
            assert.deepEqual(emptyPresenter.view.lastCall.args[0], { rows: [] });
            assert.isTrue(emptyPresenter.presenter.isEmpty());
            assert.isTrue(emptyPresenter.presenter.hidden);
            const issueWithNoTools = createIssue(issuesModel, 'frame-empty', []);
            const noToolsPresenter = createPresenter([issueWithNoTools]);
            noToolsPresenter.presenter.update();
            assert.deepEqual(noToolsPresenter.view.lastCall.args[0], { rows: [] });
            assert.isTrue(noToolsPresenter.presenter.isEmpty());
            assert.isTrue(noToolsPresenter.presenter.hidden);
        });
        it('links tools registered on the same frame and reveals them on click', () => {
            const mainFrameId = 'frame-main';
            const otherFrameId = 'frame-other';
            navigateFrame(target, mainFrameId, 'https://example.com/');
            navigateFrame(target, otherFrameId, 'https://other.example/', mainFrameId);
            const matchedProtocolTool = createProtocolTool('matched_tool', mainFrameId);
            const otherFrameProtocolTool = createProtocolTool('other_frame_tool', otherFrameId);
            webMCPModel.toolsAdded({ tools: [matchedProtocolTool, otherFrameProtocolTool] });
            const issue = createIssue(issuesModel, mainFrameId, ['matched_tool', 'other_frame_tool', 'missing_tool']);
            const { presenter, view } = createPresenter([issue]);
            const revealStub = sinon.stub(Common.Revealer.RevealerRegistry.instance(), 'reveal').resolves();
            presenter.update();
            const { rows } = view.lastCall.args[0];
            assert.lengthOf(rows, 3);
            assert.strictEqual(rows[0].toolName, 'matched_tool');
            assert.exists(rows[0].onRevealTool);
            assert.strictEqual(rows[1].toolName, 'missing_tool');
            assert.isUndefined(rows[1].onRevealTool);
            assert.strictEqual(rows[2].toolName, 'other_frame_tool');
            assert.isUndefined(rows[2].onRevealTool);
            rows[0].onRevealTool();
            const expectedTool = webMCPModel.toolForId(matchedProtocolTool.toolId);
            assert.exists(expectedTool);
            sinon.assert.calledOnceWithExactly(revealStub, expectedTool, false);
        });
        it('updates tool links when WebMCP tools are added or removed and detaches listeners on unbind', () => {
            const frameId = 'frame-main';
            navigateFrame(target, frameId, 'https://example.com/');
            const issue = createIssue(issuesModel, frameId, ['dynamic_tool']);
            const { presenter, view } = createPresenter([issue]);
            const treeOutline = new UI.TreeOutline.TreeOutlineInShadow();
            treeOutline.appendChild(presenter);
            presenter.update();
            assert.strictEqual(getCounterText(presenter), '1 tool');
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
            const protocolTool = createProtocolTool('dynamic_tool', frameId);
            webMCPModel.toolsAdded({ tools: [protocolTool] });
            sinon.assert.calledTwice(view);
            assert.exists(view.lastCall.args[0].rows[0].onRevealTool);
            webMCPModel.toolsRemoved({ tools: [protocolTool] });
            sinon.assert.calledThrice(view);
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
            treeOutline.removeChild(presenter);
            const callCountAfterUnbind = view.callCount;
            webMCPModel.toolsAdded({ tools: [protocolTool] });
            sinon.assert.callCount(view, callCountAfterUnbind);
            presenter.clear();
            assert.deepEqual(view.lastCall.args[0], { rows: [] });
        });
        it('updates frame URL without linking when the frame resolves later', () => {
            const frameId = 'frame-late';
            const protocolTool = createProtocolTool('late_tool', frameId);
            webMCPModel.toolsAdded({ tools: [protocolTool] });
            const issue = createIssue(issuesModel, frameId, ['late_tool']);
            const { presenter, view } = createPresenter([issue]);
            presenter.update();
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'Unknown');
            assert.isFalse(view.lastCall.args[0].rows[0].frame.hasFrame);
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
            navigateFrame(target, frameId, 'https://late.example/');
            sinon.assert.calledTwice(view);
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'https://late.example/');
            assert.isTrue(view.lastCall.args[0].rows[0].frame.hasFrame);
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
        });
        it('drops tool link and preserves snapshotted frame URL after subframe navigation', () => {
            const mainFrameId = 'frame-main';
            const subFrameId = 'frame-sub';
            navigateFrame(target, mainFrameId, 'https://main.example/');
            navigateFrame(target, subFrameId, 'https://old.example/', mainFrameId, 'loader-old');
            webMCPModel.toolsAdded({ tools: [createProtocolTool('shared_tool', subFrameId)] });
            const issue = createIssue(issuesModel, subFrameId, ['shared_tool']);
            const { presenter, view } = createPresenter([issue]);
            const treeOutline = new UI.TreeOutline.TreeOutlineInShadow();
            treeOutline.appendChild(presenter);
            presenter.update();
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'https://old.example/');
            assert.isTrue(view.lastCall.args[0].rows[0].frame.hasFrame);
            assert.exists(view.lastCall.args[0].rows[0].onRevealTool);
            navigateFrame(target, subFrameId, 'https://new.example/', mainFrameId, 'loader-new');
            sinon.assert.calledTwice(view);
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'https://old.example/');
            assert.isFalse(view.lastCall.args[0].rows[0].frame.hasFrame);
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
        });
        it('does not link ambiguous tools sharing the same frame and name', () => {
            const frameId = 'frame-main';
            navigateFrame(target, frameId, 'https://example.com/');
            const tool1 = createProtocolTool('dup_tool', frameId, 'id-1');
            const tool2 = createProtocolTool('dup_tool', frameId, 'id-2');
            webMCPModel.toolsAdded({ tools: [tool1, tool2] });
            const issue = createIssue(issuesModel, frameId, ['dup_tool']);
            const { presenter, view } = createPresenter([issue]);
            const treeOutline = new UI.TreeOutline.TreeOutlineInShadow();
            treeOutline.appendChild(presenter);
            presenter.update();
            const initialRow = view.lastCall.args[0].rows[0];
            assert.isUndefined(initialRow.onRevealTool);
            webMCPModel.toolsRemoved({ tools: [tool1] });
            const revealStub = sinon.stub(Common.Revealer.RevealerRegistry.instance(), 'reveal').resolves();
            const updatedRow = view.lastCall.args[0].rows[0];
            assert.exists(updatedRow.onRevealTool);
            updatedRow.onRevealTool();
            const remainingTool = webMCPModel.toolForId(tool2.toolId);
            assert.exists(remainingTool);
            sinon.assert.calledOnceWithExactly(revealStub, remainingTool, false);
        });
        it('unlinks tools when their target is disposed', async () => {
            const oopifTarget = env.universe.createTarget({ parentTarget: target });
            await getInitializedResourceTreeModel(oopifTarget);
            const oopifIssuesModel = oopifTarget.model(SDK.IssuesModel.IssuesModel);
            assert.exists(oopifIssuesModel);
            const oopifWebMCPModel = oopifTarget.model(WebMCP.WebMCPModel.WebMCPModel);
            assert.exists(oopifWebMCPModel);
            const oopifFrameId = 'frame-oopif';
            navigateFrame(oopifTarget, oopifFrameId, 'https://oopif.example/');
            oopifWebMCPModel.toolsAdded({ tools: [createProtocolTool('oopif_tool', oopifFrameId)] });
            const issue = createIssue(oopifIssuesModel, oopifFrameId, ['oopif_tool'], "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */, env.universe.frameManager);
            const { presenter, view } = createPresenter([issue]);
            const treeOutline = new UI.TreeOutline.TreeOutlineInShadow();
            treeOutline.appendChild(presenter);
            presenter.update();
            assert.exists(view.lastCall.args[0].rows[0].onRevealTool);
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'https://oopif.example/');
            oopifTarget.dispose('test');
            assert.isUndefined(view.lastCall.args[0].rows[0].onRevealTool);
            assert.strictEqual(view.lastCall.args[0].rows[0].frame.url, 'https://oopif.example/');
            assert.isFalse(view.lastCall.args[0].rows[0].frame.hasFrame);
        });
        it('renders sorted linked and unlinked affected tools', async () => {
            const mainFrameId = 'frame-main';
            const childFrameId = 'frame-child';
            const unknownFrameId = 'frame-unknown';
            navigateFrame(target, mainFrameId, 'https://example.com/app');
            navigateFrame(target, childFrameId, 'https://sub.example.com/', mainFrameId);
            webMCPModel.toolsAdded({
                tools: [
                    createProtocolTool('search_catalog', mainFrameId),
                    createProtocolTool('book_flight', childFrameId),
                ],
            });
            const code = `${"WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */}::${"Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */}`;
            const aggregatedIssue = new IssuesManager.IssueAggregator.AggregatedIssue(code, AGGREGATION_KEY);
            aggregatedIssue.addInstance(createIssue(issuesModel, mainFrameId, ['search_catalog', 'legacy_action']));
            aggregatedIssue.addInstance(createIssue(issuesModel, childFrameId, ['book_flight']));
            aggregatedIssue.addInstance(createIssue(issuesModel, unknownFrameId, ['unloaded_tool']));
            const mockIssueView = sinon.createStubInstance(Issues.IssueView.IssueView);
            const view = new AffectedWebMCPToolsView(mockIssueView, aggregatedIssue, 'webmcp-tool-rejection-details');
            const treeOutline = new UI.TreeOutline.TreeOutlineInShadow();
            treeOutline.registerRequiredCSS(issuesTreeStyles);
            treeOutline.contentElement.classList.add('issues');
            const affectedResources = new UI.TreeOutline.TreeElement();
            affectedResources.listItemElement.hidden = true;
            affectedResources.childrenListElement.classList.add('affected-resources');
            treeOutline.appendChild(affectedResources);
            affectedResources.appendChild(view);
            renderElementIntoDOM(treeOutline.element, {
                includeCommonStyles: true,
                width: 600,
                height: 160,
            });
            affectedResources.expand();
            view.update();
            view.expand();
            await UI.Widget.Widget.allUpdatesComplete;
            await raf();
            await assertScreenshot('issues/affected-webmcp-tools.png');
        });
    });
});
//# sourceMappingURL=AffectedWebMCPToolsView.test.js.map