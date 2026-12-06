// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as SDK from '../../core/sdk/sdk.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockIssuesModel } from '../../testing/MockIssuesModel.js';
import { setupRuntimeHooks } from '../../testing/RuntimeHelpers.js';
import { TestUniverse } from '../../testing/TestUniverse.js';
import * as IssuesManager from './issues_manager.js';
describe('DOMIssuesManager', () => {
    setupLocaleHooks();
    setupRuntimeHooks();
    let universe;
    let target;
    let domModel;
    let node;
    let domIssuesManager;
    beforeEach(() => {
        universe = new TestUniverse();
        target = universe.createTarget();
        const maybeDomModel = target.model(SDK.DOMModel.DOMModel);
        assert.exists(maybeDomModel);
        domModel = maybeDomModel;
        domIssuesManager = universe.domIssuesManager;
        node = SDK.DOMModel.DOMNode.create(domModel, null, false, {
            nodeId: 2,
            backendNodeId: 2,
            nodeType: 1 /* SDK.DOMModel.NodeType.ELEMENT_NODE */,
            nodeName: 'DIV',
            localName: 'div',
            nodeValue: '',
        });
    });
    function createGenericIssue(backendNodeId, mockModel) {
        const inspectorIssue = {
            code: "GenericIssue" /* Protocol.Audits.InspectorIssueCode.GenericIssue */,
            details: {
                genericIssueDetails: {
                    errorType: "FormLabelForNameError" /* Protocol.Audits.GenericIssueErrorType.FormLabelForNameError */,
                    frameId: 'main',
                    violatingNodeId: backendNodeId,
                },
            },
        };
        return IssuesManager.GenericIssue.GenericIssue.fromInspectorIssue(mockModel, inspectorIssue)[0];
    }
    it('adds issue to node and dispatches event when issue is added', async () => {
        sinon.stub(SDK.DOMModel.DeferredDOMNode.prototype, 'resolvePromise').resolves(node);
        const mockModel = new MockIssuesModel([]);
        const issue = createGenericIssue(2, mockModel);
        const addedEvents = [];
        domIssuesManager.addEventListener("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */, event => addedEvents.push(event.data));
        assert.isEmpty(domIssuesManager.issuesForNode(node));
        const added = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        universe.issuesManager.dispatchEventToListeners("IssueAdded" /* IssuesManager.IssuesManager.Events.ISSUE_ADDED */, { issuesModel: mockModel, issue });
        await added;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue]);
        assert.deepEqual(addedEvents, [{ node, issue }]);
    });
    it('removes issue from node when issue is hidden and adds it back when unhidden', async () => {
        sinon.stub(SDK.DOMModel.DeferredDOMNode.prototype, 'resolvePromise').resolves(node);
        const mockModel = new MockIssuesModel([]);
        const issue = createGenericIssue(2, mockModel);
        const removedEvents = [];
        domIssuesManager.addEventListener("DOMIssueRemoved" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_REMOVED */, event => removedEvents.push(event.data));
        const added = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        universe.issuesManager.dispatchEventToListeners("IssueAdded" /* IssuesManager.IssuesManager.Events.ISSUE_ADDED */, { issuesModel: mockModel, issue });
        await added;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue]);
        issue.setHidden(true);
        const removed = domIssuesManager.once("DOMIssueRemoved" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_REMOVED */);
        universe.issuesManager.dispatchEventToListeners("IssueHiddenStatusUpdated" /* IssuesManager.IssuesManager.Events.ISSUE_HIDDEN_STATUS_UPDATED */, { issue });
        await removed;
        assert.isEmpty(domIssuesManager.issuesForNode(node));
        assert.deepEqual(removedEvents, [{ node, issue }]);
        issue.setHidden(false);
        const addedAgain = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        universe.issuesManager.dispatchEventToListeners("IssueHiddenStatusUpdated" /* IssuesManager.IssuesManager.Events.ISSUE_HIDDEN_STATUS_UPDATED */, { issue });
        await addedAgain;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue]);
    });
    it('adds issues on DocumentUpdated event', async () => {
        sinon.stub(SDK.DOMModel.DeferredDOMNode.prototype, 'resolvePromise').resolves(node);
        const mockModel = new MockIssuesModel([]);
        const issue = createGenericIssue(2, mockModel);
        sinon.stub(universe.issuesManager, 'issues').returns([issue]);
        assert.isEmpty(domIssuesManager.issuesForNode(node));
        const added = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        domModel.dispatchEventToListeners(SDK.DOMModel.Events.DocumentUpdated, domModel);
        await added;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue]);
    });
    it('updates issues on FULL_UPDATE_REQUIRED event', async () => {
        sinon.stub(SDK.DOMModel.DeferredDOMNode.prototype, 'resolvePromise').resolves(node);
        const mockModel = new MockIssuesModel([]);
        const issue1 = createGenericIssue(2, mockModel);
        const issue2 = createGenericIssue(2, mockModel);
        // Initially add issue1.
        const added = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        universe.issuesManager.dispatchEventToListeners("IssueAdded" /* IssuesManager.IssuesManager.Events.ISSUE_ADDED */, { issuesModel: mockModel, issue: issue1 });
        await added;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue1]);
        // When full update occurs with only issue2, issue1 should be removed and issue2 added.
        sinon.stub(universe.issuesManager, 'issues').returns([issue2]);
        const updated = Promise.all([
            domIssuesManager.once("DOMIssueRemoved" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_REMOVED */),
            domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */),
        ]);
        universe.issuesManager.dispatchEventToListeners("FullUpdateRequired" /* IssuesManager.IssuesManager.Events.FULL_UPDATE_REQUIRED */);
        await updated;
        assert.deepEqual(domIssuesManager.issuesForNode(node), [issue2]);
    });
    it('notifies subscribers registered via subscribeByNodeId and stops on unsubscribeByNodeId', async () => {
        sinon.stub(SDK.DOMModel.DeferredDOMNode.prototype, 'resolvePromise').resolves(node);
        const mockModel = new MockIssuesModel([]);
        const issue = createGenericIssue(2, mockModel);
        let callbackCount = 0;
        const callback = () => {
            callbackCount++;
        };
        domIssuesManager.subscribeByNodeId(node.id, callback);
        const added = domIssuesManager.once("DOMIssueAdded" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_ADDED */);
        universe.issuesManager.dispatchEventToListeners("IssueAdded" /* IssuesManager.IssuesManager.Events.ISSUE_ADDED */, { issuesModel: mockModel, issue });
        await added;
        assert.strictEqual(callbackCount, 1);
        domIssuesManager.unsubscribeByNodeId(node.id, callback);
        issue.setHidden(true);
        const removed = domIssuesManager.once("DOMIssueRemoved" /* IssuesManager.DOMIssuesManager.Events.DOM_ISSUE_REMOVED */);
        universe.issuesManager.dispatchEventToListeners("IssueHiddenStatusUpdated" /* IssuesManager.IssuesManager.Events.ISSUE_HIDDEN_STATUS_UPDATED */, { issue });
        await removed;
        assert.strictEqual(callbackCount, 1);
    });
});
//# sourceMappingURL=DOMIssuesManager.test.js.map