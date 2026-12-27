// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import sinon from 'sinon';
import * as SDK from '../../core/sdk/sdk.js';
import * as ComputedStyle from '../../models/computed_style/computed_style.js';
import { renderElementIntoDOM } from '../../testing/DOMHelpers.js';
import { createTarget } from '../../testing/EnvironmentHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import * as Elements from './elements.js';
class TestSidebarPane extends Elements.ElementsSidebarPane.ElementsSidebarPane {
    onCSSModelChangedSpy = sinon.spy();
    onComputedStyleChangedSpy = sinon.spy();
    constructor(model) {
        super(model, {});
    }
    onCSSModelChanged() {
        this.onCSSModelChangedSpy();
    }
    onComputedStyleChanged() {
        this.onComputedStyleChangedSpy();
    }
}
describe('ElementsSidebarPane', () => {
    setupGlobalTestUniverseHooks();
    it('detaches listeners on hide, ignores hidden mutations, and requests update on re-show', () => {
        const model = new ComputedStyle.ComputedStyleModel.ComputedStyleModel();
        const pane = new TestSidebarPane(model);
        const requestUpdateSpy = sinon.spy(pane, 'requestUpdate');
        model.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        sinon.assert.notCalled(pane.onCSSModelChangedSpy);
        renderElementIntoDOM(pane);
        sinon.assert.notCalled(requestUpdateSpy);
        model.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        model.dispatchEventToListeners("ComputedStyleChanged" /* ComputedStyle.ComputedStyleModel.Events.COMPUTED_STYLE_CHANGED */);
        sinon.assert.calledOnce(pane.onCSSModelChangedSpy);
        sinon.assert.calledOnce(pane.onComputedStyleChangedSpy);
        pane.detach();
        model.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        model.dispatchEventToListeners("ComputedStyleChanged" /* ComputedStyle.ComputedStyleModel.Events.COMPUTED_STYLE_CHANGED */);
        sinon.assert.calledOnce(pane.onCSSModelChangedSpy);
        sinon.assert.calledOnce(pane.onComputedStyleChangedSpy);
        requestUpdateSpy.resetHistory();
        renderElementIntoDOM(pane);
        sinon.assert.calledOnce(requestUpdateSpy);
        model.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        sinon.assert.calledTwice(pane.onCSSModelChangedSpy);
    });
    it('moves listeners and requests update when sharedModel changes', () => {
        const modelA = new ComputedStyle.ComputedStyleModel.ComputedStyleModel();
        const modelB = new ComputedStyle.ComputedStyleModel.ComputedStyleModel();
        const pane = new TestSidebarPane(modelA);
        renderElementIntoDOM(pane);
        const requestUpdateSpy = sinon.spy(pane, 'requestUpdate');
        pane.sharedModel = modelB;
        assert.strictEqual(pane.computedStyleModel(), modelB);
        sinon.assert.calledOnce(requestUpdateSpy);
        modelA.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        sinon.assert.notCalled(pane.onCSSModelChangedSpy);
        modelB.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        sinon.assert.calledOnce(pane.onCSSModelChangedSpy);
        // Swapping while hidden should not attach listeners until shown again.
        pane.detach();
        pane.sharedModel = modelA;
        modelA.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        modelB.dispatchEventToListeners("CSSModelChanged" /* ComputedStyle.ComputedStyleModel.Events.CSS_MODEL_CHANGED */, null);
        sinon.assert.calledOnce(pane.onCSSModelChangedSpy);
    });
    it('requests update on first show if model node changed after construction', () => {
        const target = createTarget();
        const domModel = target.model(SDK.DOMModel.DOMModel);
        assert.exists(domModel);
        const node = SDK.DOMModel.DOMNode.create(domModel, null, false, {
            nodeId: 1,
            backendNodeId: 2,
            nodeType: 1 /* SDK.DOMModel.NodeType.ELEMENT_NODE */,
            nodeName: 'DIV',
            localName: 'div',
            nodeValue: '',
        });
        const model = new ComputedStyle.ComputedStyleModel.ComputedStyleModel();
        const pane = new TestSidebarPane(model);
        const requestUpdateSpy = sinon.spy(pane, 'requestUpdate');
        model.node = node;
        renderElementIntoDOM(pane);
        sinon.assert.calledOnce(requestUpdateSpy);
    });
});
//# sourceMappingURL=ElementsSidebarPane.test.js.map