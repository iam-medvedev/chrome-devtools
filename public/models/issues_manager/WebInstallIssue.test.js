// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import sinon from 'sinon';
import { expectConsoleLogs } from '../../testing/EnvironmentHelpers.js';
import { MockIssuesModel } from '../../testing/MockIssuesModel.js';
import * as IssuesManager from './issues_manager.js';
describe('WebInstallIssue', () => {
    expectConsoleLogs({
        warn: ['Web install issue without details received.'],
    });
    const mockModel = new MockIssuesModel([]);
    const manifestUrl = 'https://example.com/manifest.json';
    for (const [reason, descriptionFile] of [
        [
            "ManifestParsingOrNetworkError" /* Protocol.Audits.WebInstallIssueReason.ManifestParsingOrNetworkError */,
            'webInstallManifestParsingOrNetworkError.md',
        ],
        [
            "ManifestNetworkError" /* Protocol.Audits.WebInstallIssueReason.ManifestNetworkError */,
            'webInstallManifestNetworkError.md',
        ],
        [
            "ManifestParsingError" /* Protocol.Audits.WebInstallIssueReason.ManifestParsingError */,
            'webInstallManifestParsingError.md',
        ],
        [
            "ManifestInvalidContentType" /* Protocol.Audits.WebInstallIssueReason.ManifestInvalidContentType */,
            'webInstallManifestInvalidContentType.md',
        ],
        [
            "ManifestRedirectNotAllowed" /* Protocol.Audits.WebInstallIssueReason.ManifestRedirectNotAllowed */,
            'webInstallManifestRedirectNotAllowed.md',
        ],
        ["StartUrlInvalid" /* Protocol.Audits.WebInstallIssueReason.StartUrlInvalid */, 'webInstallStartUrlInvalid.md'],
        [
            "ManifestMissingNameOrShortName" /* Protocol.Audits.WebInstallIssueReason.ManifestMissingNameOrShortName */,
            'webInstallManifestMissingNameOrShortName.md',
        ],
        ["ManifestMissingId" /* Protocol.Audits.WebInstallIssueReason.ManifestMissingId */, 'webInstallManifestMissingId.md'],
    ]) {
        it(`creates an issue for ${reason}`, () => {
            const inspectorIssue = {
                code: "WebInstallIssue" /* Protocol.Audits.InspectorIssueCode.WebInstallIssue */,
                details: { webInstallIssueDetails: { manifestUrl, reason } },
            };
            const issues = IssuesManager.WebInstallIssue.WebInstallIssue.fromInspectorIssue(mockModel, inspectorIssue);
            assert.lengthOf(issues, 1);
            assert.strictEqual(issues[0].getCategory(), "Other" /* IssuesManager.Issue.IssueCategory.OTHER */);
            assert.strictEqual(issues[0].getKind(), "PageError" /* IssuesManager.Issue.IssueKind.PAGE_ERROR */);
            const description = issues[0].getDescription();
            assert.exists(description);
            assert.strictEqual(description.file, descriptionFile);
            assert.deepEqual(issues[0].requests(), [{ url: manifestUrl }]);
        });
    }
    it('creates a no-manifest issue without an affected request', () => {
        const inspectorIssue = {
            code: "WebInstallIssue" /* Protocol.Audits.InspectorIssueCode.WebInstallIssue */,
            details: {
                webInstallIssueDetails: {
                    reason: "NoManifest" /* Protocol.Audits.WebInstallIssueReason.NoManifest */,
                },
            },
        };
        const issues = IssuesManager.WebInstallIssue.WebInstallIssue.fromInspectorIssue(mockModel, inspectorIssue);
        assert.lengthOf(issues, 1);
        assert.strictEqual(issues[0].getDescription()?.file, 'webInstallNoManifest.md');
        assert.deepEqual(issues[0].requests(), []);
        assert.strictEqual(issues[0].primaryKey(), JSON.stringify({ reason: "NoManifest" /* Protocol.Audits.WebInstallIssueReason.NoManifest */ }));
    });
    it('uses distinct primary keys for the same URL with different reasons and equal keys for repeated details', () => {
        const create = (reason) => new IssuesManager.WebInstallIssue.WebInstallIssue({ manifestUrl, reason }, mockModel);
        const network = create("ManifestNetworkError" /* Protocol.Audits.WebInstallIssueReason.ManifestNetworkError */);
        const parsing = create("ManifestParsingError" /* Protocol.Audits.WebInstallIssueReason.ManifestParsingError */);
        const contentType = create("ManifestInvalidContentType" /* Protocol.Audits.WebInstallIssueReason.ManifestInvalidContentType */);
        const redirect = create("ManifestRedirectNotAllowed" /* Protocol.Audits.WebInstallIssueReason.ManifestRedirectNotAllowed */);
        assert.notStrictEqual(network.primaryKey(), parsing.primaryKey());
        assert.notStrictEqual(network.primaryKey(), contentType.primaryKey());
        assert.notStrictEqual(parsing.primaryKey(), contentType.primaryKey());
        assert.notStrictEqual(redirect.primaryKey(), network.primaryKey());
        assert.notStrictEqual(redirect.primaryKey(), parsing.primaryKey());
        assert.notStrictEqual(redirect.primaryKey(), contentType.primaryKey());
        assert.strictEqual(network.primaryKey(), create("ManifestNetworkError" /* Protocol.Audits.WebInstallIssueReason.ManifestNetworkError */).primaryKey());
        assert.strictEqual(network.primaryKey(), JSON.stringify({ manifestUrl, reason: "ManifestNetworkError" /* Protocol.Audits.WebInstallIssueReason.ManifestNetworkError */ }));
    });
    it('rejects an issue without details', () => {
        const inspectorIssue = {
            code: "WebInstallIssue" /* Protocol.Audits.InspectorIssueCode.WebInstallIssue */,
            details: {},
        };
        assert.deepEqual(IssuesManager.WebInstallIssue.WebInstallIssue.fromInspectorIssue(mockModel, inspectorIssue), []);
    });
    it('rejects an issue with an unknown reason', () => {
        const consoleWarn = sinon.stub(console, 'warn');
        const inspectorIssue = {
            code: "WebInstallIssue" /* Protocol.Audits.InspectorIssueCode.WebInstallIssue */,
            details: {
                webInstallIssueDetails: {
                    manifestUrl,
                    reason: 'UnknownReason',
                },
            },
        };
        const issues = IssuesManager.WebInstallIssue.WebInstallIssue.fromInspectorIssue(mockModel, inspectorIssue);
        assert.lengthOf(issues, 1);
        assert.isNull(issues[0].getDescription());
        sinon.assert.calledOnceWithExactly(consoleWarn, 'Unknown WebInstallIssueReason:', 'UnknownReason');
    });
});
//# sourceMappingURL=WebInstallIssue.test.js.map