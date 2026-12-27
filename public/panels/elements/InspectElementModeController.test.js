// Copyright 2023 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { afterEach, beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as Common from '../../core/common/common.js';
import * as Host from '../../core/host/host.js';
import * as SDK from '../../core/sdk/sdk.js';
import { createTarget } from '../../testing/EnvironmentHelpers.js';
import { expectCall } from '../../testing/ExpectStubCall.js';
import { registerNoopActions, setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../../testing/MockCDPConnection.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as VisualLogging from '../../ui/visual_logging/visual_logging.js';
import * as Elements from './elements.js';
const NODE_ID = 1;
describe('InspectElementModeController', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    let inScopeTarget;
    let inScopeSubTarget;
    let outOfScopeTarget;
    let outOfScopeSubTarget;
    let modeController;
    let tabTarget;
    let connection;
    function onModeToggle(target) {
        const model = target.model(SDK.OverlayModel.OverlayModel);
        return model.once("InspectModeWillBeToggled" /* SDK.OverlayModel.Events.INSPECT_MODE_WILL_BE_TOGGLED */);
    }
    function failOnModeToggle(target) {
        const model = target.model(SDK.OverlayModel.OverlayModel);
        model.addEventListener("InspectModeWillBeToggled" /* SDK.OverlayModel.Events.INSPECT_MODE_WILL_BE_TOGGLED */, () => assert.fail('Unexpected mode toggle on out of scope target'));
    }
    beforeEach(() => {
        registerNoopActions(['elements.toggle-element-search']);
        connection = new MockCDPConnection();
        tabTarget = createTarget({ type: SDK.Target.Type.TAB, connection });
        inScopeTarget = createTarget({ parentTarget: tabTarget });
        inScopeSubTarget = createTarget({ parentTarget: inScopeTarget });
        outOfScopeTarget = createTarget({ parentTarget: tabTarget });
        outOfScopeSubTarget = createTarget({ parentTarget: outOfScopeTarget });
        failOnModeToggle(outOfScopeTarget);
        failOnModeToggle(outOfScopeSubTarget);
        SDK.TargetManager.TargetManager.instance().setScopeTarget(inScopeTarget);
        modeController = Elements.InspectElementModeController.InspectElementModeController.instance({ forceNew: true });
        connection.setSuccessHandler('DOM.getDocument', () => ({ root: { nodeId: NODE_ID } }));
    });
    it('synchronises mode for in scope models', async () => {
        for (const target of SDK.TargetManager.TargetManager.instance().targets()) {
            assert.isFalse(Boolean(target.model(SDK.OverlayModel.OverlayModel)?.inspectModeEnabled()));
        }
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        const anotherInScopeSubTarget = createTarget({ parentTarget: inScopeTarget });
        await onModeToggle(anotherInScopeSubTarget);
        const anotherOutOfScopeSubTarget = createTarget({ parentTarget: outOfScopeTarget });
        failOnModeToggle(anotherOutOfScopeSubTarget);
        let expectToggle = false;
        const modeToggles = Promise.all([inScopeTarget, inScopeSubTarget, anotherInScopeSubTarget].map(t => onModeToggle(t).then(() => {
            assert.isTrue(expectToggle);
        })));
        outOfScopeTarget.model(SDK.OverlayModel.OverlayModel)
            ?.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
        });
        await new Promise(resolve => queueMicrotask(resolve));
        expectToggle = true;
        inScopeTarget.model(SDK.OverlayModel.OverlayModel)
            ?.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
        });
        await modeToggles;
    });
    it('keeps inspect mode active when Alt/Option modifier is held during node pick and exits on plain pick', async () => {
        const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
        const setInspectModeSpy = sinon.spy(overlayModel, 'setInspectMode');
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        assert.isTrue(overlayModel.inspectModeEnabled());
        // Alt+Click (bit 1) keeps inspect mode enabled.
        setInspectModeSpy.resetHistory();
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
            modifiers: 1,
        });
        assert.isTrue(overlayModel.inspectModeEnabled());
        sinon.assert.notCalled(setInspectModeSpy);
        // Alt+Shift+Click (bits 1 | 8) also keeps inspect mode enabled.
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
            modifiers: 9,
        });
        assert.isTrue(overlayModel.inspectModeEnabled());
        sinon.assert.notCalled(setInspectModeSpy);
        // A subsequent click without Alt exits inspect mode.
        const exited = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
            modifiers: 0,
        });
        await exited;
        assert.isFalse(overlayModel.inspectModeEnabled());
    });
    it('exits inspect mode on cancel after an Alt/Option pick', async () => {
        const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        assert.isTrue(overlayModel.inspectModeEnabled());
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
            modifiers: 1,
        });
        assert.isTrue(overlayModel.inspectModeEnabled());
        const exitedOnCancel = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "canceled" /* SDK.OverlayModel.InspectModeExitReason.CANCELED */,
        });
        await exitedOnCancel;
        assert.isFalse(overlayModel.inspectModeEnabled());
    });
    it('exits inspect mode on Escape after an Alt/Option pick', async () => {
        const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
            modifiers: 1,
        });
        assert.isTrue(overlayModel.inspectModeEnabled());
        const exitedOnEsc = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        document.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Escape',
            keyCode: UI.KeyboardShortcut.Keys.Esc.code,
            bubbles: true,
            cancelable: true,
        }));
        await exitedOnEsc;
        assert.isFalse(overlayModel.inspectModeEnabled());
    });
    it('exits inspect mode on screenshot', async () => {
        const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        assert.isTrue(overlayModel.inspectModeEnabled());
        const exitedOnScreenshot = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
            reason: "screenshot" /* SDK.OverlayModel.InspectModeExitReason.SCREENSHOT */,
        });
        await exitedOnScreenshot;
        assert.isFalse(overlayModel.inspectModeEnabled());
    });
    it('exits inspect mode when ReturnToPanelFlavor is set even with Alt held', async () => {
        const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
        modeController.toggleInspectMode();
        await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
        UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, new Common.ReturnToPanel.ReturnToPanelFlavor('freestyler'));
        try {
            const exitedForReturnToPanel = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
                reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
                modifiers: 1,
            });
            await exitedForReturnToPanel;
            assert.isFalse(overlayModel.inspectModeEnabled());
        }
        finally {
            UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, null);
        }
    });
    it('logs overlay impression, Alt+Click context, and resize on sticky inspect exit', async () => {
        const processingThrottler = new Common.Throttler.Throttler(1000000000);
        const clickLogThrottler = new Common.Throttler.Throttler(1000000000);
        const scheduleProcessing = sinon.stub(processingThrottler, 'schedule').resolves();
        const scheduleClick = sinon.stub(clickLogThrottler, 'schedule').resolves();
        const recordImpression = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordImpression');
        const recordClick = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordClick');
        const recordResize = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordResize');
        await VisualLogging.startLogging({ processingThrottler, clickLogThrottler });
        try {
            const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
            recordImpression.resetHistory();
            scheduleProcessing.resetHistory();
            modeController.toggleInspectMode();
            await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            sinon.assert.called(scheduleProcessing);
            await scheduleProcessing.lastCall.firstArg();
            const overlayImpression = recordImpression.getCalls()
                .flatMap(call => call.firstArg.impressions)
                .find(imp => imp.type === VisualLogging.VisualElements.Canvas);
            assert.exists(overlayImpression);
            scheduleClick.resetHistory();
            overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
                reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
                modifiers: 1,
            });
            sinon.assert.calledOnce(scheduleClick);
            await scheduleClick.firstCall.firstArg();
            sinon.assert.calledOnce(recordClick);
            assert.strictEqual(recordClick.firstCall.firstArg.veid, overlayImpression.id);
            assert.exists(recordClick.firstCall.firstArg.context);
            sinon.assert.notCalled(recordResize);
            const exited = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            modeController.toggleInspectMode();
            await exited;
            sinon.assert.calledOnceWithExactly(recordResize, { veid: overlayImpression.id, width: 0, height: 0 });
        }
        finally {
            await VisualLogging.stopLogging();
        }
    });
    it('logs click without modifier context and resizes overlay on normal pick', async () => {
        const processingThrottler = new Common.Throttler.Throttler(1000000000);
        const clickLogThrottler = new Common.Throttler.Throttler(1000000000);
        const scheduleProcessing = sinon.stub(processingThrottler, 'schedule').resolves();
        const scheduleClick = sinon.stub(clickLogThrottler, 'schedule').resolves();
        const recordImpression = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordImpression');
        const recordClick = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordClick');
        const recordResize = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordResize');
        await VisualLogging.startLogging({ processingThrottler, clickLogThrottler });
        try {
            const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
            recordImpression.resetHistory();
            scheduleProcessing.resetHistory();
            modeController.toggleInspectMode();
            await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            sinon.assert.called(scheduleProcessing);
            await scheduleProcessing.lastCall.firstArg();
            const overlayImpression = recordImpression.getCalls()
                .flatMap(call => call.firstArg.impressions)
                .find(imp => imp.type === VisualLogging.VisualElements.Canvas);
            assert.exists(overlayImpression);
            scheduleClick.resetHistory();
            const exited = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
                reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
                modifiers: 0,
            });
            await exited;
            sinon.assert.calledOnce(scheduleClick);
            await scheduleClick.firstCall.firstArg();
            sinon.assert.calledOnce(recordClick);
            assert.strictEqual(recordClick.firstCall.firstArg.veid, overlayImpression.id);
            assert.isUndefined(recordClick.firstCall.firstArg.context);
            sinon.assert.calledOnceWithExactly(recordResize, { veid: overlayImpression.id, width: 0, height: 0 });
        }
        finally {
            await VisualLogging.stopLogging();
        }
    });
    it('logs impression, click, and resize even when picked before processing runs', async () => {
        const processingThrottler = new Common.Throttler.Throttler(1000000000);
        const clickLogThrottler = new Common.Throttler.Throttler(1000000000);
        sinon.stub(processingThrottler, 'schedule').resolves();
        const scheduleClick = sinon.stub(clickLogThrottler, 'schedule').resolves();
        const recordImpression = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordImpression');
        const recordClick = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordClick');
        const recordResize = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordResize');
        await VisualLogging.startLogging({ processingThrottler, clickLogThrottler });
        try {
            const overlayModel = inScopeTarget.model(SDK.OverlayModel.OverlayModel);
            recordImpression.resetHistory();
            scheduleClick.resetHistory();
            modeController.toggleInspectMode();
            await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            const impressionLogged = expectCall(recordImpression);
            const clickScheduled = expectCall(scheduleClick);
            overlayModel.dispatchEventToListeners("InspectModeExited" /* SDK.OverlayModel.Events.EXITED_INSPECT_MODE */, {
                reason: "node-inspected" /* SDK.OverlayModel.InspectModeExitReason.NODE_INSPECTED */,
                modifiers: 1,
            });
            await impressionLogged;
            const overlayImpression = recordImpression.getCalls()
                .flatMap(call => call.firstArg.impressions)
                .find(imp => imp.type === VisualLogging.VisualElements.Canvas);
            assert.exists(overlayImpression);
            const [clickWork] = await clickScheduled;
            await clickWork();
            sinon.assert.calledOnce(recordClick);
            assert.strictEqual(recordClick.firstCall.firstArg.veid, overlayImpression.id);
            assert.exists(recordClick.firstCall.firstArg.context);
            const exited = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            modeController.toggleInspectMode();
            await exited;
            sinon.assert.calledOnceWithExactly(recordResize, { veid: overlayImpression.id, width: 0, height: 0 });
        }
        finally {
            await VisualLogging.stopLogging();
        }
    });
    it('does not register an inspect-overlay impression in capture screenshot mode', async () => {
        const processingThrottler = new Common.Throttler.Throttler(1000000000);
        const scheduleProcessing = sinon.stub(processingThrottler, 'schedule').resolves();
        const recordImpression = sinon.stub(Host.InspectorFrontendHost.InspectorFrontendHostInstance, 'recordImpression');
        await VisualLogging.startLogging({ processingThrottler });
        try {
            recordImpression.resetHistory();
            scheduleProcessing.resetHistory();
            modeController.captureScreenshotMode();
            await Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            if (scheduleProcessing.called) {
                await scheduleProcessing.lastCall.firstArg();
            }
            const overlayImpression = recordImpression.getCalls()
                .flatMap(call => call.firstArg.impressions)
                .find(imp => imp.type === VisualLogging.VisualElements.Canvas);
            assert.isUndefined(overlayImpression);
        }
        finally {
            // End the capture. The controller's keydown listener on `document` outlives
            // this test, and in capture mode it swallows the next Escape key press.
            const exited = Promise.all([onModeToggle(inScopeTarget), onModeToggle(inScopeSubTarget)]);
            modeController.toggleInspectMode();
            await exited;
            await VisualLogging.stopLogging();
        }
    });
});
describe('InspectElementModeController panel interactions', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    let elementsPanel;
    let node;
    let viewManager;
    let connection;
    beforeEach(() => {
        registerNoopActions(['elements.toggle-element-search']);
        connection = new MockCDPConnection();
        createTarget({ connection });
        connection.setSuccessHandler('DOM.getDocument', () => ({ root: { nodeId: NODE_ID } }));
        connection.setSuccessHandler('DOM.pushNodeByPathToFrontend', () => ({ nodeId: NODE_ID }));
        viewManager = sinon.createStubInstance(UI.ViewManager.ViewManager, {
            showView: Promise.resolve(),
        });
        sinon.stub(UI.ViewManager.ViewManager, 'instance').returns(viewManager);
        Elements.InspectElementModeController.InspectElementModeController.instance({ forceNew: true });
        elementsPanel =
            sinon.createStubInstance(Elements.ElementsPanel.ElementsPanel, { revealAndSelectNode: Promise.resolve() });
        sinon.stub(Elements.ElementsPanel.ElementsPanel, 'instance').returns(elementsPanel);
        node = sinon.createStubInstance(SDK.DOMModel.DOMNode);
    });
    afterEach(() => {
        UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, null);
    });
    it('node is selected and element panel shown when no return to panel flavor is present', async () => {
        UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, null);
        await SDK.OverlayModel.OverlayModel.inspectNodeHandler(node);
        sinon.assert.calledOnce(elementsPanel.revealAndSelectNode);
        sinon.assert.calledWith(elementsPanel.revealAndSelectNode.firstCall, node, sinon.match({
            showPanel: true,
            focusNode: true,
            highlightInOverlay: false,
        }));
        sinon.assert.notCalled(viewManager.showView);
    });
    it('node is selected and triggering panel is shown when return to panel flavor is present', async () => {
        UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, new Common.ReturnToPanel.ReturnToPanelFlavor('freestyler'));
        await SDK.OverlayModel.OverlayModel.inspectNodeHandler(node);
        sinon.assert.calledOnce(elementsPanel.revealAndSelectNode);
        sinon.assert.calledWith(elementsPanel.revealAndSelectNode.firstCall, node, sinon.match({
            showPanel: false,
            highlightInOverlay: false,
        }));
        sinon.assert.calledOnceWithExactly(viewManager.showView, 'freestyler', false, false);
    });
    it('elements panel is shown on second inspection if no flavor is set after the first inspection', async () => {
        UI.Context.Context.instance().setFlavor(Common.ReturnToPanel.ReturnToPanelFlavor, new Common.ReturnToPanel.ReturnToPanelFlavor('freestyler'));
        await SDK.OverlayModel.OverlayModel.inspectNodeHandler(node);
        sinon.assert.calledOnce(elementsPanel.revealAndSelectNode);
        sinon.assert.calledWith(elementsPanel.revealAndSelectNode.firstCall, node, sinon.match({
            showPanel: false,
            highlightInOverlay: false,
        }));
        await SDK.OverlayModel.OverlayModel.inspectNodeHandler(node);
        sinon.assert.calledTwice(elementsPanel.revealAndSelectNode);
        sinon.assert.calledWith(elementsPanel.revealAndSelectNode.secondCall, node, sinon.match({
            showPanel: true,
            focusNode: true,
            highlightInOverlay: false,
        }));
    });
});
//# sourceMappingURL=InspectElementModeController.test.js.map