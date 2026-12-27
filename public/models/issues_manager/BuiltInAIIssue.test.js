// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import sinon from 'sinon';
import { expectConsoleLogs } from '../../testing/EnvironmentHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockIssuesModel } from '../../testing/MockIssuesModel.js';
import * as IssuesManager from './issues_manager.js';
describe('BuiltInAIIssue', () => {
    setupLocaleHooks();
    expectConsoleLogs({
        warn: ['Built-in AI issue without details received.'],
    });
    const mockModel = new MockIssuesModel([]);
    const sourceCodeLocation = {
        url: 'https://example.com/app.js',
        lineNumber: 10,
        columnNumber: 4,
    };
    for (const [reason, descriptionFile] of [
        ["UnsupportedLanguage" /* Protocol.Audits.BuiltInAIIssueReason.UnsupportedLanguage */, 'builtInAIUnsupportedLanguage.md'],
        ["UnsupportedDevice" /* Protocol.Audits.BuiltInAIIssueReason.UnsupportedDevice */, 'builtInAIUnsupportedDevice.md'],
        ["DisallowedByPolicy" /* Protocol.Audits.BuiltInAIIssueReason.DisallowedByPolicy */, 'builtInAIDisallowedByPolicy.md'],
        ["InvalidStoragePartition" /* Protocol.Audits.BuiltInAIIssueReason.InvalidStoragePartition */, 'builtInAIInvalidStoragePartition.md'],
        ["Offline" /* Protocol.Audits.BuiltInAIIssueReason.Offline */, 'builtInAIOffline.md'],
        ["DataSaverEnabled" /* Protocol.Audits.BuiltInAIIssueReason.DataSaverEnabled */, 'builtInAIDataSaverEnabled.md'],
        ["MeteredConnectionBlocked" /* Protocol.Audits.BuiltInAIIssueReason.MeteredConnectionBlocked */, 'builtInAIMeteredConnectionBlocked.md'],
        ["DownloadFailed" /* Protocol.Audits.BuiltInAIIssueReason.DownloadFailed */, 'builtInAIDownloadFailed.md'],
        ["InsufficientDiskSpace" /* Protocol.Audits.BuiltInAIIssueReason.InsufficientDiskSpace */, 'builtInAIInsufficientDiskSpace.md'],
        ["LanguagePackLimitExceeded" /* Protocol.Audits.BuiltInAIIssueReason.LanguagePackLimitExceeded */, 'builtInAILanguagePackLimitExceeded.md'],
        ["ServiceLimitExceeded" /* Protocol.Audits.BuiltInAIIssueReason.ServiceLimitExceeded */, 'builtInAIServiceLimitExceeded.md'],
        ["InitializationFailed" /* Protocol.Audits.BuiltInAIIssueReason.InitializationFailed */, 'builtInAIInitializationFailed.md'],
        ["DisabledByUserSetting" /* Protocol.Audits.BuiltInAIIssueReason.DisabledByUserSetting */, 'builtInAIDisabledByUserSetting.md'],
        ["ModelNotAvailable" /* Protocol.Audits.BuiltInAIIssueReason.ModelNotAvailable */, 'builtInAIModelNotAvailable.md'],
    ]) {
        it(`creates an issue for ${reason}`, () => {
            const details = {
                api: "LanguageModel" /* Protocol.Audits.BuiltInAIApi.LanguageModel */,
                reason,
                sourceCodeLocation,
            };
            const inspectorIssue = {
                code: "BuiltInAIIssue" /* Protocol.Audits.InspectorIssueCode.BuiltInAIIssue */,
                details: { builtInAIIssueDetails: details },
            };
            const issues = IssuesManager.BuiltInAIIssue.BuiltInAIIssue.fromInspectorIssue(mockModel, inspectorIssue);
            assert.lengthOf(issues, 1);
            assert.strictEqual(issues[0].code(), `BuiltInAIIssue::${reason}`);
            assert.strictEqual(issues[0].getCategory(), "Other" /* IssuesManager.Issue.IssueCategory.OTHER */);
            assert.strictEqual(issues[0].getKind(), "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */);
            const description = issues[0].getDescription();
            assert.exists(description);
            assert.strictEqual(description.file, descriptionFile);
            assert.lengthOf(description.links, 1);
            assert.strictEqual(description.links[0].link, 'https://developer.chrome.com/docs/ai/built-in');
            assert.deepEqual(issues[0].sources(), [sourceCodeLocation]);
        });
    }
    it('omits sources when sourceCodeLocation is absent', () => {
        const details = {
            api: "Summarizer" /* Protocol.Audits.BuiltInAIApi.Summarizer */,
            reason: "DisabledByUserSetting" /* Protocol.Audits.BuiltInAIIssueReason.DisabledByUserSetting */,
        };
        const issue = new IssuesManager.BuiltInAIIssue.BuiltInAIIssue(details, mockModel);
        assert.deepEqual(issue.sources(), []);
        assert.strictEqual(issue.primaryKey(), JSON.stringify(details));
    });
    it('uses distinct primary keys for different APIs or reasons and equal keys for identical details', () => {
        const languageModelPolicy = new IssuesManager.BuiltInAIIssue.BuiltInAIIssue({
            api: "LanguageModel" /* Protocol.Audits.BuiltInAIApi.LanguageModel */,
            reason: "DisallowedByPolicy" /* Protocol.Audits.BuiltInAIIssueReason.DisallowedByPolicy */,
        }, mockModel);
        const summarizerPolicy = new IssuesManager.BuiltInAIIssue.BuiltInAIIssue({
            api: "Summarizer" /* Protocol.Audits.BuiltInAIApi.Summarizer */,
            reason: "DisallowedByPolicy" /* Protocol.Audits.BuiltInAIIssueReason.DisallowedByPolicy */,
        }, mockModel);
        const languageModelUserSetting = new IssuesManager.BuiltInAIIssue.BuiltInAIIssue({
            api: "LanguageModel" /* Protocol.Audits.BuiltInAIApi.LanguageModel */,
            reason: "DisabledByUserSetting" /* Protocol.Audits.BuiltInAIIssueReason.DisabledByUserSetting */,
        }, mockModel);
        assert.notStrictEqual(languageModelPolicy.primaryKey(), summarizerPolicy.primaryKey());
        assert.notStrictEqual(languageModelPolicy.primaryKey(), languageModelUserSetting.primaryKey());
        assert.strictEqual(languageModelPolicy.primaryKey(), new IssuesManager.BuiltInAIIssue
            .BuiltInAIIssue({
            api: "LanguageModel" /* Protocol.Audits.BuiltInAIApi.LanguageModel */,
            reason: "DisallowedByPolicy" /* Protocol.Audits.BuiltInAIIssueReason.DisallowedByPolicy */,
        }, mockModel)
            .primaryKey());
    });
    it('rejects an issue without details', () => {
        const inspectorIssue = {
            code: "BuiltInAIIssue" /* Protocol.Audits.InspectorIssueCode.BuiltInAIIssue */,
            details: {},
        };
        assert.deepEqual(IssuesManager.BuiltInAIIssue.BuiltInAIIssue.fromInspectorIssue(mockModel, inspectorIssue), []);
    });
    it('returns null description for an unknown reason', () => {
        const consoleWarn = sinon.stub(console, 'warn');
        const inspectorIssue = {
            code: "BuiltInAIIssue" /* Protocol.Audits.InspectorIssueCode.BuiltInAIIssue */,
            details: {
                builtInAIIssueDetails: {
                    api: "LanguageModel" /* Protocol.Audits.BuiltInAIApi.LanguageModel */,
                    reason: 'UnknownReason',
                },
            },
        };
        const issues = IssuesManager.BuiltInAIIssue.BuiltInAIIssue.fromInspectorIssue(mockModel, inspectorIssue);
        assert.lengthOf(issues, 1);
        assert.isNull(issues[0].getDescription());
        sinon.assert.calledOnceWithExactly(consoleWarn, 'Unknown BuiltInAIIssueReason:', 'UnknownReason');
    });
    it('is registered as a supported issue code in IssuesManager', () => {
        assert.isTrue(IssuesManager.IssuesManager.isIssueCodeSupported("BuiltInAIIssue" /* Protocol.Audits.InspectorIssueCode.BuiltInAIIssue */));
    });
});
//# sourceMappingURL=BuiltInAIIssue.test.js.map