// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import sinon from 'sinon';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import * as IssuesManager from './issues_manager.js';
describe('ViewportFitCoverMissingSafeAreaInsetTopIssue', () => {
    setupLocaleHooks();
    const frameId = 'frame-id-1';
    it('creates an issue from valid details', () => {
        const inspectorIssue = {
            code: "ViewportFitCoverMissingSafeAreaInsetTopIssue" /* Protocol.Audits.InspectorIssueCode.ViewportFitCoverMissingSafeAreaInsetTopIssue */,
            details: { viewportFitCoverMissingSafeAreaInsetTopIssueDetails: { frameId } },
        };
        const issues = IssuesManager.ViewportFitCoverMissingSafeAreaInsetTopIssue
            .ViewportFitCoverMissingSafeAreaInsetTopIssue.fromInspectorIssue(null, inspectorIssue);
        assert.lengthOf(issues, 1);
        assert.strictEqual(issues[0].primaryKey(), `${"ViewportFitCoverMissingSafeAreaInsetTopIssue" /* Protocol.Audits.InspectorIssueCode.ViewportFitCoverMissingSafeAreaInsetTopIssue */}-(${frameId})`);
        assert.strictEqual(issues[0].getCategory(), "Other" /* IssuesManager.Issue.IssueCategory.OTHER */);
        assert.strictEqual(issues[0].getKind(), "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */);
        const description = issues[0].getDescription();
        assert.exists(description);
        assert.strictEqual(description.file, 'viewportFitCoverMissingSafeAreaInsetTop.md');
    });
    it('rejects an issue without details and warns', () => {
        const consoleWarn = sinon.stub(console, 'warn');
        const inspectorIssue = {
            code: "ViewportFitCoverMissingSafeAreaInsetTopIssue" /* Protocol.Audits.InspectorIssueCode.ViewportFitCoverMissingSafeAreaInsetTopIssue */,
            details: {},
        };
        const issues = IssuesManager.ViewportFitCoverMissingSafeAreaInsetTopIssue
            .ViewportFitCoverMissingSafeAreaInsetTopIssue.fromInspectorIssue(null, inspectorIssue);
        assert.deepEqual(issues, []);
        sinon.assert.calledOnce(consoleWarn);
    });
});
//# sourceMappingURL=ViewportFitCoverMissingSafeAreaInsetTopIssue.test.js.map