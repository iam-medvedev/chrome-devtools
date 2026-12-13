// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import * as IssuesManager from '../../models/issues_manager/issues_manager.js';
import { raf } from '../../testing/DOMHelpers.js';
import { createTarget } from '../../testing/EnvironmentHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockIssuesModel } from '../../testing/MockIssuesModel.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Issues from './issues.js';
describe('AffectedLazyLoadImagesView', () => {
    setupLocaleHooks();
    const env = setupGlobalTestUniverseHooks();
    const mockModel = new MockIssuesModel([]);
    let target;
    beforeEach(() => {
        void env.universe.debuggerWorkspaceBinding;
        target = createTarget();
        mockModel.target = () => target;
    });
    function createProtocolIssueWithDetails(lazyLoadImageIssueDetails) {
        return {
            code: "LazyLoadImageIssue" /* Protocol.Audits.InspectorIssueCode.LazyLoadImageIssue */,
            details: { lazyLoadImageIssueDetails },
        };
    }
    const issueDetails = {
        nodeId: 42,
        url: 'https://example.com/image.png',
        frameId: 'main',
    };
    it('appends affected element details correctly', async () => {
        const issue = createProtocolIssueWithDetails(issueDetails);
        const lazyLoadIssues = IssuesManager.LazyLoadImageIssue.LazyLoadImageIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(lazyLoadIssues, 1);
        const lazyLoadIssue = lazyLoadIssues[0];
        const aggregationKey = 'key';
        const aggregatedIssue = new IssuesManager.IssueAggregator.AggregatedIssue(lazyLoadIssue.code(), aggregationKey);
        aggregatedIssue.addInstance(lazyLoadIssue);
        const mockIssueView = {
            updateAffectedResourceVisibility: () => { },
        };
        const view = new Issues.AffectedLazyLoadImagesView.AffectedLazyLoadImagesView(mockIssueView, aggregatedIssue, 'js-log-context');
        const treeOutline = new UI.TreeOutline.TreeOutline();
        treeOutline.appendChild(view);
        view.update();
        await raf();
        const resourceRows = view.affectedResources.querySelectorAll('tr');
        assert.lengthOf(resourceRows, 1);
        const row = resourceRows[0];
        assert.exists(row.cells[0]);
    });
    it('re-renders correctly without duplicating rows on multiple updates', async () => {
        const issue = createProtocolIssueWithDetails(issueDetails);
        const lazyLoadIssues = IssuesManager.LazyLoadImageIssue.LazyLoadImageIssue.fromInspectorIssue(mockModel, issue);
        const lazyLoadIssue = lazyLoadIssues[0];
        const aggregationKey = 'key';
        const aggregatedIssue = new IssuesManager.IssueAggregator.AggregatedIssue(lazyLoadIssue.code(), aggregationKey);
        aggregatedIssue.addInstance(lazyLoadIssue);
        const mockIssueView = {
            updateAffectedResourceVisibility: () => { },
        };
        const view = new Issues.AffectedLazyLoadImagesView.AffectedLazyLoadImagesView(mockIssueView, aggregatedIssue, 'js-log-context');
        const treeOutline = new UI.TreeOutline.TreeOutline();
        treeOutline.appendChild(view);
        // First update
        view.update();
        await raf();
        let resourceRows = view.affectedResources.querySelectorAll('tr');
        assert.lengthOf(resourceRows, 1);
        // Second update
        view.update();
        await raf();
        resourceRows = view.affectedResources.querySelectorAll('tr');
        assert.lengthOf(resourceRows, 1);
    });
});
//# sourceMappingURL=AffectedLazyLoadImagesView.test.js.map