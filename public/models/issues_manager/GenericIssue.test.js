// Copyright 2021 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import { expectConsoleLogs } from '../../testing/EnvironmentHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockIssuesModel } from '../../testing/MockIssuesModel.js';
import * as IssuesManager from '../issues_manager/issues_manager.js';
describe('GenericIssue', () => {
    setupLocaleHooks();
    expectConsoleLogs({
        warn: ['Generic issue without details received.'],
    });
    const mockModel = new MockIssuesModel([]);
    function createProtocolIssueWithoutDetails() {
        return {
            code: "GenericIssue" /* Protocol.Audits.InspectorIssueCode.GenericIssue */,
            details: {},
        };
    }
    function createProtocolIssueWithDetails(genericIssueDetails) {
        return {
            code: "GenericIssue" /* Protocol.Audits.InspectorIssueCode.GenericIssue */,
            details: { genericIssueDetails },
        };
    }
    it('adds an incorrect form label use issue with valid details', () => {
        const issueDetails = {
            errorType: "FormLabelForNameError" /* Protocol.Audits.GenericIssueErrorType.FormLabelForNameError */,
            frameId: 'main',
            violatingNodeId: 1,
            violatingNodeAttribute: 'attribute',
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), `GenericIssue::FormLabelForNameError-(${'main'})-(1)-(attribute)-(no-request)`);
        assert.strictEqual(genericIssue.getKind(), "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */);
        assert.isNotNull(genericIssue.getDescription());
        const elements = Array.from(genericIssue.elements());
        assert.lengthOf(elements, 1);
        assert.strictEqual(elements[0].backendNodeId, 1);
    });
    it('adds an incorrect form label use issue without details', () => {
        const inspectorIssueWithoutGenericDetails = createProtocolIssueWithoutDetails();
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, inspectorIssueWithoutGenericDetails);
        assert.isEmpty(genericIssues);
    });
    it('adds a CORB/ORB issue with valid details', () => {
        const issueDetails = {
            errorType: "ResponseWasBlockedByORB" /* Protocol.Audits.GenericIssueErrorType.ResponseWasBlockedByORB */,
            request: { requestId: 'blabla' },
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), 'GenericIssue::ResponseWasBlockedByORB-(undefined)-(undefined)-(undefined)-(blabla)');
        assert.strictEqual(genericIssue.getKind(), "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */);
        assert.isNotNull(genericIssue.getDescription());
    });
    it('adds a skippable navigation entry issue with valid details', () => {
        const issueDetails = {
            errorType: "NavigationEntryMarkedSkippable" /* Protocol.Audits.GenericIssueErrorType.NavigationEntryMarkedSkippable */,
            request: { requestId: 'blabla', url: 'https://skippablePage.com' },
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), 'GenericIssue::NavigationEntryMarkedSkippable-(undefined)-(undefined)-(undefined)-(blabla)');
        assert.strictEqual(genericIssue.getKind(), "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */);
        assert.isNotNull(genericIssue.getDescription());
        const requests = Array.from(genericIssue.requests());
        assert.strictEqual(requests[0].url, 'https://skippablePage.com');
    });
    it('adds a back-to-ad navigation entry issue with valid details', () => {
        const issueDetails = {
            errorType: "BackUINavigationWouldSkipAd" /* Protocol.Audits.GenericIssueErrorType.BackUINavigationWouldSkipAd */,
            request: { requestId: 'blabla', url: 'https://skippablePage.com' },
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), 'GenericIssue::BackUINavigationWouldSkipAd-(undefined)-(undefined)-(undefined)-(blabla)');
        assert.strictEqual(genericIssue.getKind(), "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */);
        assert.isNotNull(genericIssue.getDescription());
        const requests = Array.from(genericIssue.requests());
        assert.strictEqual(requests[0].url, 'https://skippablePage.com');
    });
    it('adds a geolocation requested without user gesture issue with valid details', () => {
        const issueDetails = {
            errorType: "GeolocationPromptWithoutUserGesture" /* Protocol.Audits.GenericIssueErrorType.GeolocationPromptWithoutUserGesture */,
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), 'GenericIssue::GeolocationPromptWithoutUserGesture-(undefined)-(undefined)-(undefined)-(no-request)');
        assert.strictEqual(genericIssue.getKind(), "Improvement" /* IssuesManager.Issue.IssueKind.IMPROVEMENT */);
        assert.isNotNull(genericIssue.getDescription());
        assert.isEmpty(Array.from(genericIssue.sources()));
    });
    it('adds an ad script main frame navigation issue with valid details', () => {
        const sourceCodeLocation = {
            url: 'https://ad.example/script.js',
            lineNumber: 41,
            columnNumber: 9,
        };
        const issueDetails = {
            errorType: "AdScriptMainFrameNavigationWithoutUserGesture" /* Protocol.Audits.GenericIssueErrorType.AdScriptMainFrameNavigationWithoutUserGesture */,
            frameId: 'ad-frame',
            sourceCodeLocation,
        };
        const issue = createProtocolIssueWithDetails(issueDetails);
        const genericIssues = IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, issue);
        assert.lengthOf(genericIssues, 1);
        const genericIssue = genericIssues[0];
        assert.strictEqual(genericIssue.getCategory(), "Generic" /* IssuesManager.Issue.IssueCategory.GENERIC */);
        assert.strictEqual(genericIssue.primaryKey(), 'GenericIssue::AdScriptMainFrameNavigationWithoutUserGesture-(ad-frame)-(undefined)-(undefined)-(no-request)-(https://ad.example/script.js:41:9)');
        assert.strictEqual(genericIssue.getKind(), "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */);
        assert.isNotNull(genericIssue.getDescription());
        assert.deepEqual(Array.from(genericIssue.sources()), [sourceCodeLocation]);
    });
});
//# sourceMappingURL=GenericIssue.test.js.map