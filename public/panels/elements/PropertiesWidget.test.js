// Copyright 2023 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { afterEach, beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import * as Host from '../../core/host/host.js';
import * as SDK from '../../core/sdk/sdk.js';
import { assertNoAxeViolations } from '../../testing/AxeHelpers.js';
import { assertScreenshot, doubleRaf, renderElementIntoDOM } from '../../testing/DOMHelpers.js';
import { createTarget } from '../../testing/EnvironmentHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../../testing/MockCDPConnection.js';
import { setupRuntimeHooks } from '../../testing/RuntimeHelpers.js';
import { createViewFunctionStub } from '../../testing/ViewFunctionHelpers.js';
import * as ObjectUI from '../../ui/legacy/components/object_ui/object_ui.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Elements from './elements.js';
const NODE_ID = 1;
describe('PropertiesWidget', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    let target;
    let connection;
    beforeEach(() => {
        connection = new MockCDPConnection();
        target = createTarget({ connection });
        connection.setSuccessHandler('DOM.getDocument', () => ({ root: { nodeId: NODE_ID } }));
        connection.setSuccessHandler('DOM.getNodesForSubtreeByStyle', () => ({ nodeIds: [] }));
    });
    afterEach(async () => {
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, null);
        await UI.Widget.Widget.allUpdatesComplete;
    });
    const updatesUiOnEvent = (event, inScope) => async () => {
        SDK.TargetManager.TargetManager.instance().setScopeTarget(inScope ? target : null);
        const model = target.model(SDK.DOMModel.DOMModel);
        assert.exists(model);
        const node = new SDK.DOMModel.DOMNode(model);
        sinon.stub(node, 'resolveToObject')
            .withArgs('properties-sidebar-pane')
            .resolves(SDK.RemoteObject.RemoteObject.fromLocalObject({}));
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
        const view = new Elements.PropertiesWidget.PropertiesWidget();
        renderElementIntoDOM(view);
        await view.updateComplete;
        const performUpdate = sinon.spy(view, 'performUpdate');
        model.dispatchEventToListeners(event, ...[node]);
        await UI.Widget.Widget.allUpdatesComplete;
        assert.strictEqual(performUpdate.called, inScope);
    };
    it('updates UI on in scope attribute modified event', updatesUiOnEvent(SDK.DOMModel.Events.AttrModified, true));
    it('does not update UI on out of scope attribute modified event', updatesUiOnEvent(SDK.DOMModel.Events.AttrModified, false));
    it('updates UI on in scope attribute removed event', updatesUiOnEvent(SDK.DOMModel.Events.AttrRemoved, true));
    it('does not update UI on out of scope attribute removed event', updatesUiOnEvent(SDK.DOMModel.Events.AttrModified, false));
    it('updates UI on in scope charachter data modified event', updatesUiOnEvent(SDK.DOMModel.Events.CharacterDataModified, true));
    it('does not update UI on out of scope charachter data modified event', updatesUiOnEvent(SDK.DOMModel.Events.CharacterDataModified, false));
    it('updates UI on in scope child node count updated event', updatesUiOnEvent(SDK.DOMModel.Events.ChildNodeCountUpdated, true));
    it('does not update UI on out of scope child node count updated event', updatesUiOnEvent(SDK.DOMModel.Events.ChildNodeCountUpdated, false));
    it('invokes a getter when clicking on the invoke button', async () => {
        SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
        const model = target.model(SDK.DOMModel.DOMModel);
        assert.exists(model);
        const runtimeModel = target.model(SDK.RuntimeModel.RuntimeModel);
        assert.exists(runtimeModel);
        const node = new SDK.DOMModel.DOMNode(model);
        const object = runtimeModel.createRemoteObject({
            type: "object" /* Protocol.Runtime.RemoteObjectType.Object */,
            subtype: "null" /* Protocol.Runtime.RemoteObjectSubtype.Null */,
            objectId: '1',
        });
        connection.setSuccessHandler('Runtime.getProperties', () => ({
            result: [
                {
                    name: 'myGetter',
                    isOwn: true,
                    enumerable: true,
                    configurable: true,
                    get: {
                        type: "function" /* Protocol.Runtime.RemoteObjectType.Function */,
                        objectId: '2',
                        className: 'Function',
                        description: 'get myGetter()',
                    },
                },
            ],
        }));
        const callFunctionOn = sinon.stub().resolves({
            result: {
                type: "object" /* Protocol.Runtime.RemoteObjectType.Object */,
                subtype: "null" /* Protocol.Runtime.RemoteObjectSubtype.Null */,
                value: null,
            },
        });
        connection.setHandler('Runtime.callFunctionOn', callFunctionOn);
        sinon.stub(node, 'resolveToObject').withArgs('properties-sidebar-pane').resolves(object);
        const widget = new Elements.PropertiesWidget.PropertiesWidget();
        renderElementIntoDOM(widget);
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
        await UI.Widget.Widget.allUpdatesComplete;
        const tree = widget.contentElement.querySelector('devtools-tree');
        const invokeButton = tree?.shadowRoot?.querySelector('.object-value-calculate-value-button');
        assert.exists(invokeButton);
        invokeButton.click();
        sinon.assert.calledWith(callFunctionOn, sinon.match({
            objectId: '1',
            arguments: sinon.match([{ objectId: '2' }]),
        }));
        await Promise.all(callFunctionOn.returnValues);
        await UI.Widget.Widget.allUpdatesComplete;
    });
    it('creates a read-only object tree', async () => {
        SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
        const model = target.model(SDK.DOMModel.DOMModel);
        assert.exists(model);
        const node = new SDK.DOMModel.DOMNode(model);
        const object = SDK.RemoteObject.RemoteObject.fromLocalObject({});
        sinon.stub(node, 'resolveToObject').withArgs('properties-sidebar-pane').resolves(object);
        const viewFunction = createViewFunctionStub(Elements.PropertiesWidget.PropertiesWidget);
        new Elements.PropertiesWidget.PropertiesWidget(viewFunction);
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
        const { objectTree } = await viewFunction.nextInput;
        assert.exists(objectTree);
        assert.isTrue(objectTree.readOnly);
    });
    describe('regex filter toggle', () => {
        it('passes isRegex=false to the view by default', async () => {
            SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
            const model = target.model(SDK.DOMModel.DOMModel);
            assert.exists(model);
            const node = new SDK.DOMModel.DOMNode(model);
            sinon.stub(node, 'resolveToObject')
                .withArgs('properties-sidebar-pane')
                .resolves(SDK.RemoteObject.RemoteObject.fromLocalObject({}));
            UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
            const viewFunction = createViewFunctionStub(Elements.PropertiesWidget.PropertiesWidget);
            const view = new Elements.PropertiesWidget.PropertiesWidget(viewFunction);
            renderElementIntoDOM(view);
            await viewFunction.nextInput;
            await UI.Widget.Widget.allUpdatesComplete;
            assert.isFalse(viewFunction.input.isRegex);
        });
        it('toggles isRegex when onRegexToggled is called', async () => {
            SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
            const model = target.model(SDK.DOMModel.DOMModel);
            assert.exists(model);
            const node = new SDK.DOMModel.DOMNode(model);
            sinon.stub(node, 'resolveToObject')
                .withArgs('properties-sidebar-pane')
                .resolves(SDK.RemoteObject.RemoteObject.fromLocalObject({}));
            UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
            const viewFunction = createViewFunctionStub(Elements.PropertiesWidget.PropertiesWidget);
            const view = new Elements.PropertiesWidget.PropertiesWidget(viewFunction);
            renderElementIntoDOM(view);
            await viewFunction.nextInput;
            await UI.Widget.Widget.allUpdatesComplete;
            assert.isFalse(viewFunction.input.isRegex);
            viewFunction.input.onRegexToggled();
            await viewFunction.nextInput;
            assert.isTrue(viewFunction.input.isRegex);
            viewFunction.input.onRegexToggled();
            await viewFunction.nextInput;
            assert.isFalse(viewFunction.input.isRegex);
            await UI.Widget.Widget.allUpdatesComplete;
        });
    });
    it('correctly filters properties and shows the "No matching property" message', async () => {
        SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
        const model = target.model(SDK.DOMModel.DOMModel);
        assert.exists(model);
        const node = new SDK.DOMModel.DOMNode(model);
        const object = SDK.RemoteObject.RemoteObject.fromLocalObject({
            firstProperty: 'firstValue',
            secondProperty: 'secondValue',
        });
        sinon.stub(node, 'resolveToObject').withArgs('properties-sidebar-pane').resolves(object);
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
        const viewFunction = createViewFunctionStub(Elements.PropertiesWidget.PropertiesWidget);
        const view = new Elements.PropertiesWidget.PropertiesWidget(viewFunction);
        renderElementIntoDOM(view);
        await viewFunction.nextInput;
        // Wait for the property widgets to update
        await UI.Widget.Widget.allUpdatesComplete;
        // a) No filter
        assert.isFalse(viewFunction.input.allChildrenFiltered, 'allChildrenFiltered should be false without a filter');
        assert.isFalse(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'firstProperty')?.isFiltered, 'firstProperty should not be filtered');
        assert.isFalse(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'secondProperty')?.isFiltered, 'secondProperty should not be filtered');
        // b) Partial filter match
        viewFunction.input.onFilterChanged(new CustomEvent('filter', { detail: 'first' }));
        await viewFunction.nextInput;
        await UI.Widget.Widget.allUpdatesComplete;
        assert.isFalse(viewFunction.input.allChildrenFiltered, 'allChildrenFiltered should be false with a partial match');
        assert.isFalse(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'firstProperty')?.isFiltered, 'firstProperty should not be filtered');
        assert.isTrue(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'secondProperty')?.isFiltered, 'secondProperty should be filtered');
        // c) No filter match
        viewFunction.input.onFilterChanged(new CustomEvent('filter', { detail: 'third' }));
        await viewFunction.nextInput;
        await UI.Widget.Widget.allUpdatesComplete;
        assert.isTrue(viewFunction.input.allChildrenFiltered, 'allChildrenFiltered should be true with no matches');
        assert.isTrue(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'firstProperty')?.isFiltered, 'firstProperty should be filtered');
        assert.isTrue(viewFunction.input.objectTree?.children?.properties?.find(p => p.name === 'secondProperty')?.isFiltered, 'secondProperty should be filtered');
    });
    it('records DOMPropertiesExpanded when expanding a property', async () => {
        SDK.TargetManager.TargetManager.instance().setScopeTarget(target);
        const model = target.model(SDK.DOMModel.DOMModel);
        assert.exists(model);
        const node = new SDK.DOMModel.DOMNode(model);
        const object = SDK.RemoteObject.RemoteObject.fromLocalObject({ nested: { child: 1 } });
        sinon.stub(node, 'resolveToObject').withArgs('properties-sidebar-pane').resolves(object);
        const actionTaken = sinon.spy(Host.userMetrics, 'actionTaken');
        const widget = new Elements.PropertiesWidget.PropertiesWidget();
        renderElementIntoDOM(widget);
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, node);
        await UI.Widget.Widget.allUpdatesComplete;
        assert.isFalse(actionTaken.calledWith(Host.UserMetrics.Action.DOMPropertiesExpanded));
        const tree = widget.contentElement.querySelector('devtools-tree');
        assert.exists(tree);
        const nestedItem = tree.getInternalTreeOutlineForTest().rootElement().children().find(item => item.listItemElement.textContent?.includes('nested'));
        assert.exists(nestedItem);
        nestedItem.expand();
        await UI.Widget.Widget.allUpdatesComplete;
        sinon.assert.calledWith(actionTaken, Host.UserMetrics.Action.DOMPropertiesExpanded);
    });
});
describe('PropertiesWidget DEFAULT_VIEW', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    async function setUpView(filter) {
        const container = document.createElement('div');
        renderElementIntoDOM(container, { includeCommonStyles: true });
        const object = SDK.RemoteObject.RemoteObject.fromLocalObject({
            firstProperty: 'firstValue',
            secondProperty: 'secondValue',
        });
        const objectTree = new ObjectUI.ObjectPropertiesSection.ObjectTree(object, {
            propertiesMode: 1 /* ObjectUI.ObjectPropertiesSection.ObjectPropertiesMode.OWN_AND_INTERNAL_AND_INHERITED */,
            readOnly: true,
        });
        objectTree.expanded = true;
        if (filter) {
            objectTree.setFilter({ includeNullOrUndefinedValues: false, regex: new RegExp(filter, 'i') });
        }
        await objectTree.populateChildrenIfNeeded();
        return { container, objectTree };
    }
    it('renders the view without filter', async () => {
        const { container, objectTree } = await setUpView();
        Elements.PropertiesWidget.DEFAULT_VIEW({
            onFilterChanged: () => { },
            objectTree,
            allChildrenFiltered: false,
            onRegexToggled: function () {
                throw new Error('Function not implemented.');
            },
            isRegex: false,
        }, undefined, container);
        await UI.Widget.Widget.allUpdatesComplete;
        await assertScreenshot('elements/properties_widget_no_filter.png');
    });
    it('renders a selected element', async () => {
        const { container, objectTree } = await setUpView();
        Elements.PropertiesWidget.DEFAULT_VIEW({
            onFilterChanged: () => { },
            objectTree,
            allChildrenFiltered: false,
            onRegexToggled: function () {
                throw new Error('Function not implemented.');
            },
            isRegex: false,
        }, undefined, container);
        await UI.Widget.Widget.allUpdatesComplete;
        const tree = container.querySelector('devtools-tree');
        assert.exists(tree);
        const treeOutline = tree.getInternalTreeOutlineForTest();
        const child = treeOutline.rootElement().childAt(0);
        assert.exists(child);
        child.select();
        await assertScreenshot('elements/properties_widget_selected_element.png');
    });
    it('renders the view with a partial filter match', async () => {
        const { container, objectTree } = await setUpView('first');
        Elements.PropertiesWidget.DEFAULT_VIEW({
            onFilterChanged: () => { },
            objectTree,
            allChildrenFiltered: false,
            onRegexToggled: function () {
                throw new Error('Function not implemented.');
            },
            isRegex: false,
        }, undefined, container);
        await UI.Widget.Widget.allUpdatesComplete;
        await assertScreenshot('elements/properties_widget_partial_filter.png');
    });
    it('renders the view with no filter matches', async () => {
        const { container, objectTree } = await setUpView('third');
        Elements.PropertiesWidget.DEFAULT_VIEW({
            onFilterChanged: () => { },
            objectTree,
            allChildrenFiltered: true,
            onRegexToggled: function () {
                throw new Error('Function not implemented.');
            },
            isRegex: false,
        }, undefined, container);
        await UI.Widget.Widget.allUpdatesComplete;
        await assertScreenshot('elements/properties_widget_no_matches.png');
    });
});
describe('PropertiesWidget accessibility', () => {
    setupLocaleHooks();
    setupRuntimeHooks();
    setupGlobalTestUniverseHooks();
    let widget;
    afterEach(() => {
        widget?.detach(true);
        widget = undefined;
    });
    it('has no axe accessibility violations when populated with node properties', async () => {
        const connection = new MockCDPConnection([
            ['DOM.enable', () => ({ result: {} })],
            ['DOM.disable', () => ({ result: {} })],
            [
                'DOM.getDocument',
                () => ({
                    result: {
                        root: {
                            nodeId: 1,
                            backendNodeId: 1,
                            nodeType: Node.DOCUMENT_NODE,
                            nodeName: '#document',
                            localName: '',
                            nodeValue: '',
                            childNodeCount: 2,
                            children: [
                                {
                                    nodeId: 2,
                                    parentId: 1,
                                    backendNodeId: 2,
                                    nodeType: Node.ELEMENT_NODE,
                                    nodeName: 'DIV',
                                    localName: 'div',
                                    nodeValue: '',
                                    childNodeCount: 0,
                                    attributes: ['id', 'inspected'],
                                },
                                {
                                    nodeId: 3,
                                    parentId: 1,
                                    backendNodeId: 3,
                                    nodeType: Node.ELEMENT_NODE,
                                    nodeName: 'SPAN',
                                    localName: 'span',
                                    nodeValue: '',
                                    childNodeCount: 0,
                                    attributes: ['class', 'details'],
                                },
                            ],
                        },
                    },
                }),
            ],
            ['Runtime.releaseObjectGroup', () => ({ result: {} })],
        ]);
        connection.setHandler('DOM.resolveNode', params => {
            const nodeId = params?.nodeId;
            return {
                result: {
                    object: {
                        type: "object" /* Protocol.Runtime.RemoteObjectType.Object */,
                        className: nodeId === 3 ? 'HTMLSpanElement' : 'HTMLDivElement',
                        description: nodeId === 3 ? 'span.details' : 'div#inspected',
                        objectId: (nodeId === 3 ? 'span-object-1' : 'div-object-1'),
                    },
                },
            };
        });
        connection.setHandler('Runtime.getProperties', params => {
            const objectId = params?.objectId;
            if (objectId === 'proto-object-1') {
                return {
                    result: {
                        result: [
                            {
                                name: 'tagName',
                                value: { type: "string" /* Protocol.Runtime.RemoteObjectType.String */, value: 'DIV' },
                                configurable: true,
                                enumerable: true,
                                isOwn: true,
                            },
                        ],
                        internalProperties: [],
                    },
                };
            }
            return {
                result: {
                    result: [
                        {
                            name: objectId === 'span-object-1' ? 'className' : 'id',
                            value: {
                                type: "string" /* Protocol.Runtime.RemoteObjectType.String */,
                                value: objectId === 'span-object-1' ? 'details' : 'inspected',
                            },
                            configurable: true,
                            enumerable: true,
                            isOwn: true,
                        },
                        {
                            name: 'title',
                            value: {
                                type: "string" /* Protocol.Runtime.RemoteObjectType.String */,
                                value: objectId === 'span-object-1' ? 'Span details' : 'Example title',
                            },
                            configurable: true,
                            enumerable: true,
                            isOwn: true,
                        },
                    ],
                    internalProperties: [
                        {
                            name: '[[Prototype]]',
                            value: {
                                type: "object" /* Protocol.Runtime.RemoteObjectType.Object */,
                                className: 'HTMLDivElement',
                                description: 'HTMLDivElement',
                                objectId: 'proto-object-1',
                            },
                        },
                    ],
                },
            };
        });
        const target = createTarget({ connection });
        const domModel = target.model(SDK.DOMModel.DOMModel);
        assert.exists(domModel);
        const documentNode = await domModel.requestDocument();
        assert.exists(documentNode?.children()?.[0]);
        assert.exists(documentNode?.children()?.[1]);
        const firstNode = documentNode.children()[0];
        const secondNode = documentNode.children()[1];
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, firstNode);
        widget = new Elements.PropertiesWidget.PropertiesWidget();
        renderElementIntoDOM(widget, { includeCommonStyles: true, width: 800, height: 600 });
        function collectTreeItemTexts(element) {
            return [
                element.listItemElement.textContent ?? '',
                ...element.children().flatMap(collectTreeItemTexts),
            ];
        }
        function getRenderedTreeItems() {
            const tree = widget?.contentElement.querySelector('devtools-tree');
            if (!tree) {
                return [];
            }
            return tree.getInternalTreeOutlineForTest().rootElement().children().flatMap(collectTreeItemTexts);
        }
        async function waitForTreeItems(expectedText) {
            for (let i = 0; i < 40; ++i) {
                await widget.updateComplete;
                await UI.Widget.Widget.allUpdatesComplete;
                await doubleRaf();
                const items = getRenderedTreeItems();
                if (items.some(item => item.includes(expectedText))) {
                    return items;
                }
            }
            return getRenderedTreeItems();
        }
        const firstTreeItems = await waitForTreeItems('inspected');
        const firstTreeText = firstTreeItems.join('\n');
        assert.include(firstTreeText, 'inspected');
        assert.include(firstTreeText, 'Example title');
        // Switch flavor to a second node so PropertiesWidget cleans up and replaces its existing object tree.
        UI.Context.Context.instance().setFlavor(SDK.DOMModel.DOMNode, secondNode);
        const secondTreeItems = await waitForTreeItems('Span details');
        const secondTreeText = secondTreeItems.join('\n');
        assert.include(secondTreeText, 'details');
        assert.include(secondTreeText, 'Span details');
        assert.notInclude(secondTreeText, 'inspected');
        assert.isAbove(secondTreeItems.length, 0);
        const filterInput = widget.contentElement.querySelector('devtools-toolbar-input');
        const showAllCheckbox = widget.contentElement.querySelector('devtools-checkbox');
        assert.isNotNull(filterInput);
        assert.isNotNull(showAllCheckbox);
        const rect = widget.element.getBoundingClientRect();
        assert.isAbove(rect.width, 0);
        assert.isAbove(rect.height, 0);
        await assertNoAxeViolations(widget.element);
    });
});
//# sourceMappingURL=PropertiesWidget.test.js.map