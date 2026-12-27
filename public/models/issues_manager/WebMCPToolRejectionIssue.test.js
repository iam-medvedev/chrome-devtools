// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as SDK from '../../core/sdk/sdk.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../../testing/MockCDPConnection.js';
import { getInitializedResourceTreeModel, mockResourceTree } from '../../testing/ResourceTreeHelpers.js';
import { setupRuntimeHooks } from '../../testing/RuntimeHelpers.js';
import { setupSettingsHooks } from '../../testing/SettingsHelpers.js';
import { TestUniverse } from '../../testing/TestUniverse.js';
import * as IssuesManager from './issues_manager.js';
function createProtocolIssue(details) {
    return {
        code: "WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */,
        details: { webMCPToolRejectionIssueDetails: details },
    };
}
function navigateFrame(target, frameId, url, loaderId) {
    const resourceTreeModel = target.model(SDK.ResourceTreeModel.ResourceTreeModel);
    assert.exists(resourceTreeModel);
    resourceTreeModel.frameNavigated({
        id: frameId,
        loaderId,
        url,
        domainAndRegistry: '',
        securityOrigin: new URL(url).origin,
        mimeType: 'text/html',
        secureContextType: "Secure" /* Protocol.Page.SecureContextType.Secure */,
        crossOriginIsolatedContextType: "NotIsolated" /* Protocol.Page.CrossOriginIsolatedContextType.NotIsolated */,
        gatedAPIFeatures: [],
    }, undefined);
}
describe('WebMCPToolRejectionIssue', () => {
    setupLocaleHooks();
    setupSettingsHooks();
    setupRuntimeHooks();
    let universe;
    let target;
    let issuesModel;
    beforeEach(async () => {
        universe = new TestUniverse();
        void universe.frameManager;
        const connection = new MockCDPConnection();
        mockResourceTree(connection);
        target = universe.createTarget({ connection });
        await getInitializedResourceTreeModel(target);
        const model = target.model(SDK.IssuesModel.IssuesModel);
        assert.exists(model);
        issuesModel = model;
    });
    const frameId = 'frame-1';
    for (const [reason, descriptionFile, expectedKind] of [[
            "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            'webMCPToolRejectionSecurity.md',
            "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */,
        ],
        [
            "Throttling" /* Protocol.Audits.WebMCPToolRejectionReason.Throttling */,
            'webMCPToolRejectionThrottling.md',
            "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */,
        ],
        [
            "Quality" /* Protocol.Audits.WebMCPToolRejectionReason.Quality */,
            'webMCPToolRejectionQuality.md',
            "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */,
        ],
        [
            "ScanPending" /* Protocol.Audits.WebMCPToolRejectionReason.ScanPending */,
            'webMCPToolRejectionScanPending.md',
            "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */,
        ],
        [
            "Unspecified" /* Protocol.Audits.WebMCPToolRejectionReason.Unspecified */,
            'webMCPToolRejectionUnspecified.md',
            "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */,
        ],
    ]) {
        it(`creates an issue for ${reason}`, () => {
            const inspectorIssue = createProtocolIssue({
                reason,
                toolNames: ['search_docs'],
                frameId,
            });
            const issues = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, inspectorIssue, universe.frameManager);
            assert.lengthOf(issues, 1);
            const issue = issues[0];
            assert.strictEqual(issue.code(), `${"WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */}::${reason}`);
            assert.strictEqual(issue.getCategory(), "Other" /* IssuesManager.Issue.IssueCategory.OTHER */);
            assert.strictEqual(issue.getKind(), expectedKind);
            const description = issue.getDescription();
            assert.exists(description);
            assert.strictEqual(description.file, descriptionFile);
            assert.deepEqual(description.links, [{
                    link: 'https://developer.chrome.com/docs/ai/webmcp/secure-tools',
                    linkTitle: 'WebMCP tool security',
                }]);
        });
    }
    it('sorts toolNames and produces identical primary keys regardless of input order', () => {
        const [issue1] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, createProtocolIssue({
            reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            toolNames: ['zeta_tool', 'alpha_tool'],
            frameId,
        }), universe.frameManager);
        const [issue2] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, createProtocolIssue({
            reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            toolNames: ['alpha_tool', 'zeta_tool'],
            frameId,
        }), universe.frameManager);
        assert.exists(issue1);
        assert.exists(issue2);
        assert.deepEqual(issue1.details().toolNames, ['alpha_tool', 'zeta_tool']);
        assert.strictEqual(issue1.primaryKey(), issue2.primaryKey());
    });
    it('snapshots loaderId and frameUrl from frameManager and distinguishes navigations in primaryKey', () => {
        const loader1 = 'loader-1';
        const loader2 = 'loader-2';
        navigateFrame(target, frameId, 'https://a.example/', loader1);
        const inspectorIssue = createProtocolIssue({
            reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            toolNames: ['book_flight'],
            frameId,
        });
        const [firstDocIssue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, inspectorIssue, universe.frameManager);
        assert.exists(firstDocIssue);
        assert.strictEqual(firstDocIssue.loaderId(), loader1);
        assert.strictEqual(firstDocIssue.frameUrl(), 'https://a.example/');
        navigateFrame(target, frameId, 'https://b.example/', loader2);
        const [secondDocIssue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, inspectorIssue, universe.frameManager);
        assert.exists(secondDocIssue);
        assert.strictEqual(secondDocIssue.loaderId(), loader2);
        assert.strictEqual(secondDocIssue.frameUrl(), 'https://b.example/');
        assert.notStrictEqual(firstDocIssue.primaryKey(), secondDocIssue.primaryKey());
    });
    it('snapshots loaderId and frameUrl from issuesModel when frameManager is omitted', () => {
        const loaderId = 'loader-direct';
        navigateFrame(target, frameId, 'https://direct.example/', loaderId);
        const [resolvedIssue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, createProtocolIssue({
            reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            toolNames: ['book_flight'],
            frameId,
        }));
        assert.exists(resolvedIssue);
        assert.strictEqual(resolvedIssue.loaderId(), loaderId);
        assert.strictEqual(resolvedIssue.frameUrl(), 'https://direct.example/');
        const [unresolvedIssue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, createProtocolIssue({
            reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
            toolNames: ['book_flight'],
            frameId: 'missing-frame',
        }));
        assert.exists(unresolvedIssue);
        assert.isUndefined(unresolvedIssue.loaderId());
        assert.isUndefined(unresolvedIssue.frameUrl());
    });
    it('returns an empty array when details are missing', () => {
        const consoleWarn = sinon.stub(console, 'warn');
        const issues = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, {
            code: "WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */,
            details: {},
        }, universe.frameManager);
        assert.deepEqual(issues, []);
        sinon.assert.calledOnceWithExactly(consoleWarn, 'WebMCP tool rejection issue without details received.');
    });
    it('returns null description for an unknown reason', () => {
        const consoleWarn = sinon.stub(console, 'warn');
        const [issue] = IssuesManager.WebMCPToolRejectionIssue.WebMCPToolRejectionIssue.fromInspectorIssue(issuesModel, createProtocolIssue({
            reason: 'UnknownReason',
            toolNames: ['search_docs'],
            frameId,
        }), universe.frameManager);
        assert.exists(issue);
        assert.isNull(issue.getDescription());
        sinon.assert.calledOnceWithExactly(consoleWarn, 'Unknown WebMCPToolRejectionReason:', 'UnknownReason');
    });
    it('registers with IssuesManager and aggregates separately by reason', () => {
        assert.isTrue(IssuesManager.IssuesManager.isIssueCodeSupported("WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */));
        const aggregator = new IssuesManager.IssueAggregator.IssueAggregator(universe.issuesManager);
        issuesModel.issueAdded({
            issue: createProtocolIssue({
                reason: "Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */,
                toolNames: ['tool_a'],
                frameId,
            }),
        });
        issuesModel.issueAdded({
            issue: createProtocolIssue({
                reason: "ScanPending" /* Protocol.Audits.WebMCPToolRejectionReason.ScanPending */,
                toolNames: ['tool_b'],
                frameId,
            }),
        });
        const aggregated = [...aggregator.aggregatedIssues()];
        assert.lengthOf(aggregated, 2);
        assert.deepEqual(aggregated
            .map(issue => ({
            code: issue.code(),
            rejectedTools: [...issue.getWebMCPToolRejectionIssues()].flatMap(i => i.details().toolNames),
        }))
            .sort((a, b) => a.code.localeCompare(b.code)), [
            {
                code: `${"WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */}::${"ScanPending" /* Protocol.Audits.WebMCPToolRejectionReason.ScanPending */}`,
                rejectedTools: ['tool_b'],
            },
            {
                code: `${"WebMCPToolRejectionIssue" /* Protocol.Audits.InspectorIssueCode.WebMCPToolRejectionIssue */}::${"Security" /* Protocol.Audits.WebMCPToolRejectionReason.Security */}`,
                rejectedTools: ['tool_a'],
            },
        ]);
    });
});
//# sourceMappingURL=WebMCPToolRejectionIssue.test.js.map