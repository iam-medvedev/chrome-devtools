// Copyright 2023 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as Common from '../../core/common/common.js';
import * as Host from '../../core/host/host.js';
import * as AutofillManager from '../../models/autofill_manager/autofill_manager.js';
import { assertScreenshot, renderElementIntoDOM } from '../../testing/DOMHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { setupUserMetricHooks } from '../../testing/UserMetricsHelpers.js';
import { createViewFunctionStub } from '../../testing/ViewFunctionHelpers.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Autofill from './autofill.js';
describe('AutofillView', () => {
    setupLocaleHooks();
    const env = setupGlobalTestUniverseHooks();
    setupUserMetricHooks();
    let universe;
    beforeEach(() => {
        universe = env.universe;
    });
    const frameId = 'frame#1';
    it('renders nothing if there\'s no last filled address form', async () => {
        const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
        autofillManager.getLastFilledAddressForm.returns(null);
        renderElementIntoDOM(autofillView);
        const input = await view.nextInput;
        assert.isEmpty(input.address);
        assert.isEmpty(input.filledFields);
        assert.isEmpty(input.matches);
        assert.isEmpty(input.highlightedMatches);
    });
    it('correctly renders the last filled address form', async () => {
        const address = 'Max Mustermann\nMusterstrasse 4\n12345 Musterstadt';
        const filledFields = [
            {
                htmlType: 'text',
                id: 'name',
                name: 'name',
                value: 'Max Mustermann',
                autofillType: 'FULL_NAME',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 1,
            },
            {
                htmlType: 'text',
                id: 'street',
                name: 'street',
                value: 'Musterstrasse 4',
                autofillType: 'STREET',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 2,
            },
            {
                htmlType: 'text',
                id: 'city',
                name: 'city',
                value: 'Musterstadt',
                autofillType: 'FULL_NAME',
                fillingStrategy: "autocompleteAttribute" /* Protocol.Autofill.FillingStrategy.AutocompleteAttribute */,
                frameId,
                fieldId: 3,
            },
        ];
        const matches = [{
                startIndex: 0,
                endIndex: 14,
                filledFieldIndex: 0,
            }];
        const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
        autofillManager.getLastFilledAddressForm.returns({
            address,
            filledFields,
            matches,
        });
        renderElementIntoDOM(autofillView);
        const input = await view.nextInput;
        assert.strictEqual(input.address, address);
        assert.strictEqual(input.filledFields, filledFields);
        assert.strictEqual(input.matches, matches);
        assert.isEmpty(input.highlightedMatches);
    });
    it('correctly highlights matches in the address', async () => {
        const address = 'Max Mustermann\nMusterstadt';
        const filledFields = [
            {
                htmlType: 'text',
                id: 'firstname',
                name: 'firstname',
                value: 'Max',
                autofillType: 'FIRST_NAME',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 1,
            },
            {
                htmlType: 'text',
                id: 'lastname',
                name: 'lastname',
                value: 'Mustermann',
                autofillType: 'LAST_NAME',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 2,
            },
        ];
        const matches = [
            {
                startIndex: 0,
                endIndex: 3,
                filledFieldIndex: 0,
            },
            {
                startIndex: 4,
                endIndex: 14,
                filledFieldIndex: 1,
            },
        ];
        const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
        autofillManager.getLastFilledAddressForm.returns({
            address,
            filledFields,
            matches,
        });
        renderElementIntoDOM(autofillView);
        let input = await view.nextInput;
        input.onHighlightMatchesInAddress(5);
        input = await view.nextInput;
        assert.deepEqual(input.highlightedMatches, [{ startIndex: 4, endIndex: 14, filledFieldIndex: 1 }]);
        input.onClearHighlightedMatches();
        input = await view.nextInput;
        assert.isEmpty(input.highlightedMatches);
    });
    it('correctly rerenders upon AddressFormFilled events', async () => {
        sinon.stub(UI.ViewManager.ViewManager.instance(), 'showView').resolves();
        const address = 'Foo Bar';
        const filledFields = [];
        const matches = [];
        const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
        autofillManager.getLastFilledAddressForm.returns(null);
        renderElementIntoDOM(autofillView);
        await view.nextInput;
        Reflect.apply(autofillManager.addEventListener.lastCall.args[1], autofillView, [
            { data: { address, filledFields, matches } },
        ]);
        const input = await view.nextInput;
        assert.strictEqual(input.address, address);
    });
    it('correctly highlights DOM nodes for filled fields', async () => {
        const address = 'John\nDenver';
        const filledFields = [
            {
                htmlType: 'text',
                id: 'firstname',
                name: 'firstname',
                value: 'John',
                autofillType: 'FIRST_NAME',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 1,
            },
            {
                htmlType: 'text',
                id: 'city',
                name: 'city',
                value: 'Denver',
                autofillType: 'CITY',
                fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                frameId,
                fieldId: 2,
            },
        ];
        const matches = [
            {
                startIndex: 0,
                endIndex: 4,
                filledFieldIndex: 0,
            },
            {
                startIndex: 6,
                endIndex: 12,
                filledFieldIndex: 1,
            },
        ];
        const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
        autofillManager.getLastFilledAddressForm.returns({
            address,
            filledFields,
            matches,
        });
        renderElementIntoDOM(autofillView);
        let input = await view.nextInput;
        input.onHighlightMatchesInFilledFiels(1);
        sinon.assert.calledOnceWithExactly(autofillManager.highlightFilledField, filledFields[1]);
        input = await view.nextInput;
        assert.deepEqual(input.highlightedMatches, [{ startIndex: 6, endIndex: 12, filledFieldIndex: 1 }]);
        input.onClearHighlightedMatches();
        sinon.assert.calledOnce(autofillManager.clearHighlightedFilledFields);
        input = await view.nextInput;
        assert.isEmpty(input.highlightedMatches);
    });
    describe('onAddressFormFilled handling', () => {
        function dispatchFormFilledEvent(manager) {
            const filledFields = [
                {
                    htmlType: 'text',
                    id: 'input1',
                    name: '',
                    value: 'Crocodile',
                    autofillType: 'First name',
                    fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                    fieldId: 1,
                    frameId: '1',
                },
            ];
            manager.dispatchEventToListeners("AddressFormFilled" /* AutofillManager.AutofillManager.Events.ADDRESS_FORM_FILLED */, {
                address: '1 Test Road',
                filledFields,
                matches: [{ startIndex: 0, endIndex: 9, filledFieldIndex: 0 }],
            });
        }
        function setupView() {
            const viewManager = UI.ViewManager.ViewManager.instance({ forceNew: true });
            const showViewStub = sinon.stub(viewManager, 'showView').resolves();
            const actionTakenStub = sinon.stub(Host.userMetrics, 'actionTaken');
            const view = createViewFunctionStub(Autofill.AutofillView.AutofillView);
            const autofillManager = universe.autofillManager;
            const autofillView = new Autofill.AutofillView.AutofillView(autofillManager, view);
            renderElementIntoDOM(autofillView);
            return { manager: autofillManager, view: autofillView, showViewStub, actionTakenStub };
        }
        it('shows the autofill-view when an address form is filled', async () => {
            const { showViewStub, actionTakenStub, view, manager } = setupView();
            const setting = Common.Settings.Settings.instance().createSetting('auto-open-autofill-view-on-event', true);
            setting.set(true);
            dispatchFormFilledEvent(manager);
            await view.updateComplete;
            sinon.assert.calledOnce(showViewStub);
            sinon.assert.calledOnceWithExactly(actionTakenStub, Host.UserMetrics.Action.AutofillReceivedAndTabAutoOpened);
        });
        it('does not show the autofill view if the setting is false', async () => {
            const { showViewStub, actionTakenStub, view, manager } = setupView();
            const setting = Common.Settings.Settings.instance().createSetting('auto-open-autofill-view-on-event', true);
            setting.set(false);
            dispatchFormFilledEvent(manager);
            await view.updateComplete;
            sinon.assert.calledOnceWithExactly(actionTakenStub, Host.UserMetrics.Action.AutofillReceived);
            sinon.assert.notCalled(showViewStub);
        });
    });
    it('renders default view correctly when empty', async () => {
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        autofillManager.getLastFilledAddressForm.returns(null);
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager);
        renderElementIntoDOM(autofillView, { includeCommonStyles: true, width: 600, height: 400 });
        await UI.Widget.Widget.allUpdatesComplete;
        const main = autofillView.contentElement.querySelector('main');
        assert.isNotNull(main);
        assert.isAtMost(main.scrollHeight, main.clientHeight);
        assert.isNotNull(autofillView.contentElement.querySelector('.top-left-corner'));
        assert.isNotNull(autofillView.contentElement.querySelector('.placeholder-container'));
        await assertScreenshot('autofill/autofill_view_empty.png');
    });
    it('renders default view correctly with filled address form', async () => {
        const autofillManager = sinon.createStubInstance(AutofillManager.AutofillManager.AutofillManager);
        autofillManager.getLastFilledAddressForm.returns({
            address: 'Crocodile\n1 Test Road',
            filledFields: [
                {
                    htmlType: 'text',
                    id: 'input1',
                    name: '',
                    value: 'Crocodile',
                    autofillType: 'First name',
                    fillingStrategy: "autofillInferred" /* Protocol.Autofill.FillingStrategy.AutofillInferred */,
                    fieldId: 1,
                    frameId: '1',
                },
                {
                    htmlType: 'text',
                    id: 'street',
                    name: 'street',
                    value: '1 Test Road',
                    autofillType: 'Street address',
                    fillingStrategy: "autocompleteAttribute" /* Protocol.Autofill.FillingStrategy.AutocompleteAttribute */,
                    fieldId: 2,
                    frameId: '1',
                },
            ],
            matches: [
                { startIndex: 0, endIndex: 9, filledFieldIndex: 0 },
                { startIndex: 10, endIndex: 21, filledFieldIndex: 1 },
            ],
        });
        const autofillView = new Autofill.AutofillView.AutofillView(autofillManager);
        renderElementIntoDOM(autofillView, { includeCommonStyles: true, width: 600, height: 400 });
        await UI.Widget.Widget.allUpdatesComplete;
        assert.isNotNull(autofillView.contentElement.querySelector('.header'));
        assert.isNotNull(autofillView.contentElement.querySelector('.label-container'));
        assert.isNotNull(autofillView.contentElement.querySelector('.feedback'));
        assert.isNotNull(autofillView.contentElement.querySelector('.address'));
        assert.isNotNull(autofillView.contentElement.querySelector('.grid-wrapper'));
        await assertScreenshot('autofill/autofill_view_populated.png');
    });
});
//# sourceMappingURL=AutofillView.test.js.map