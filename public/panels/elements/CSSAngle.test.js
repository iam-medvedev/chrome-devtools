// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import { assertScreenshot, renderElementIntoDOM } from '../../testing/DOMHelpers.js';
import * as UI from '../../ui/legacy/legacy.js';
import * as Elements from './elements.js';
const assertPopoverOpen = (root) => assert.exists(root.querySelector('.popover'));
const assertPopoverClosed = (root) => assert.notExists(root.querySelector('.popover'));
const assertAndGetSwatch = (root) => {
    const swatch = root.querySelector('.css-angle-swatch');
    assert.exists(swatch);
    return swatch;
};
const togglePopover = async (component) => {
    const swatch = assertAndGetSwatch(component.contentElement);
    swatch.click();
    await component.updateComplete;
};
const assertNewAngleFromEvent = (angle, event, approximateNewValue) => {
    const newAngle = Elements.CSSAngleUtils.getNewAngleFromEvent(angle, event);
    assert.exists(newAngle);
    assert.strictEqual(newAngle.unit, angle.unit);
    assert.approximately(newAngle.value, approximateNewValue, 0.1);
};
async function createAngleComponent(containingPane = document.createElement('div'), render = true) {
    const component = new Elements.CSSAngle.CSSAngle();
    component.angleText = '45deg';
    component.containingPane = containingPane;
    if (render) {
        renderElementIntoDOM(component);
        await component.updateComplete;
    }
    return component;
}
describe('CSSAngle', () => {
    it('can open and close a popover', async () => {
        const component = await createAngleComponent();
        assertPopoverClosed(component.contentElement);
        await togglePopover(component);
        assertPopoverOpen(component.contentElement);
        await togglePopover(component);
        assertPopoverClosed(component.contentElement);
    });
    it('can fire callbacks when toggling the popover', async () => {
        const component = await createAngleComponent();
        let isPopoverOpen = false;
        component.onPopoverToggled = open => {
            isPopoverOpen = open;
        };
        assertPopoverClosed(component.contentElement);
        await togglePopover(component);
        assertPopoverOpen(component.contentElement);
        assert.isTrue(isPopoverOpen, 'external isPopoverOpen flag not synced');
        await togglePopover(component);
        assertPopoverClosed(component.contentElement);
        assert.isFalse(isPopoverOpen, 'external isPopoverOpen flag not synced');
    });
    it('can change unit when the swatch is shift-clicked upon', async () => {
        const component = await createAngleComponent();
        let cssAngleText = '45deg';
        component.onUnitChanged = value => {
            cssAngleText = value;
        };
        const swatch = assertAndGetSwatch(component.contentElement);
        swatch.dispatchEvent(new MouseEvent('click', { shiftKey: true }));
        assert.strictEqual(cssAngleText, '50grad', 'angle unit should change to Grad from Deg');
    });
    it('can +/- angle values when pressing UP or DOWN keys', async () => {
        const component = await createAngleComponent();
        let cssAngleText = '45deg';
        component.onValueChanged = value => {
            cssAngleText = value;
        };
        await togglePopover(component);
        const angleContainer = component.contentElement.querySelector('.css-angle');
        assert.exists(angleContainer, 'angle container was not rendered');
        angleContainer.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
        assert.strictEqual(cssAngleText, '46deg', 'angle value should increase by 1 when ArrowUp is pressed');
        await component.updateComplete;
        angleContainer.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true }));
        assert.strictEqual(cssAngleText, '36deg', 'angle value should decrease by 10 when Shift+ArrowDown is pressed');
    });
    describe('screenshots', () => {
        async function renderForScreenshot(padding, opts) {
            const container = renderElementIntoDOM(document.createElement('div'), { includeCommonStyles: true, ...opts });
            container.style.padding = padding;
            const component = await createAngleComponent(container, false);
            component.markAsRoot();
            component.show(container);
            await UI.Widget.Widget.allUpdatesComplete;
            return component;
        }
        it('renders the swatch', async () => {
            await renderForScreenshot('8px');
            await assertScreenshot('inline_editor/css_angle_swatch.png');
        });
        it('renders the popover editor', async () => {
            const component = await renderForScreenshot('8px 70px', { width: 160, height: 140 });
            component.popOver();
            await UI.Widget.Widget.allUpdatesComplete;
            await assertScreenshot('inline_editor/css_angle_popover.png');
        });
    });
    describe('#CSSAngleUtils', () => {
        it('parses CSS properties with angles correctly', () => {
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotate(45deg)'), { value: 45, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotate(calc(45deg))'), { value: 45, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('skew(20deg)'), { value: 20, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotateX(20deg)'), { value: 20, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotateY(20deg)'), { value: 20, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotateZ(20deg)'), { value: 20, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotate3d(1, 1, 1, 20deg)'), { value: 20, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('linear-gradient(10.5grad, black, white)'), { value: 10.5, unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('conic-gradient(black 25%, white 10deg 50%, black 20deg 75%, white 30deg)'), { value: 10, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('rotate3d(2, -1, -1, -0.2rad);'), { value: -0.2, unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('hue-rotate(1.5turn)'), { value: 1.5, unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('oblique 25deg'), { value: 25, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.deepEqual(Elements.CSSAngleUtils.parseText('ray(20.8deg closest-side)'), { value: 20.8, unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */ });
            assert.isNull(Elements.CSSAngleUtils.parseText('rotate(12345)'));
            assert.isNull(Elements.CSSAngleUtils.parseText(''));
            assert.isNull(Elements.CSSAngleUtils.parseText('rotate(0)'));
        });
        it('converts angles in degree to other units correctly', () => {
            assert.deepEqual(Elements.CSSAngleUtils.getAngleFromRadians(Math.PI / 4, "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */), {
                value: 50,
                unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.getAngleFromRadians(Math.PI / 4, "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */), {
                value: Math.PI / 4,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.getAngleFromRadians(Math.PI / 4, "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */), {
                value: 0.125,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.getAngleFromRadians(Math.PI / 4, "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */), {
                value: 45,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            });
        });
        it('converts angles in other units to radians correctly', () => {
            assert.strictEqual(Elements.CSSAngleUtils.getRadiansFromAngle({
                value: 50,
                unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */,
            }), 0.7853981633974483);
            assert.strictEqual(Elements.CSSAngleUtils.getRadiansFromAngle({
                value: 45,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            }), 0.7853981633974483);
            assert.strictEqual(Elements.CSSAngleUtils.getRadiansFromAngle({
                value: 0.125,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            }), 0.7853981633974483);
            assert.strictEqual(Elements.CSSAngleUtils.getRadiansFromAngle({
                value: 1,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            }), 1);
        });
        it('gets 2D translations for angles correctly', () => {
            assert.deepEqual(Elements.CSSAngleUtils.get2DTranslationsForAngle({
                value: 45,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            }, 1), {
                translateX: 0.7071067811865475,
                translateY: -0.7071067811865476,
            });
        });
        it('rounds angles by units correctly', () => {
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.723,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            }), {
                value: 46,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.723,
                unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */,
            }), {
                value: 46,
                unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.723,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            }), {
                value: 45.723,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.723275,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            }), {
                value: 45.7233,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.723275,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            }), {
                value: 45.72,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.roundAngleByUnit({
                value: 45.8,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            }), {
                value: 45.8,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            });
        });
        it('cycles angle units correctly', () => {
            assert.strictEqual(Elements.CSSAngleUtils.getNextUnit("deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */), "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */);
            assert.strictEqual(Elements.CSSAngleUtils.getNextUnit("grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */), "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */);
            assert.strictEqual(Elements.CSSAngleUtils.getNextUnit("rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */), "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */);
            assert.strictEqual(Elements.CSSAngleUtils.getNextUnit("turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */), "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */);
        });
        it('converts angle units correctly', () => {
            assert.deepEqual(Elements.CSSAngleUtils.convertAngleUnit({
                value: 45,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            }, "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */), {
                value: 50,
                unit: "grad" /* Elements.CSSAngleUtils.AngleUnit.GRAD */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.convertAngleUnit({
                value: Math.PI / 180,
                unit: "rad" /* Elements.CSSAngleUtils.AngleUnit.RAD */,
            }, "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */), {
                value: 1,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            });
            assert.deepEqual(Elements.CSSAngleUtils.convertAngleUnit({
                value: 1,
                unit: "turn" /* Elements.CSSAngleUtils.AngleUnit.TURN */,
            }, "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */), {
                value: 360,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            });
        });
        it('gets new angles from events correctly', () => {
            const originalAngle = {
                value: 45,
                unit: "deg" /* Elements.CSSAngleUtils.AngleUnit.DEG */,
            };
            const arrowDown = new KeyboardEvent('keydown', { key: 'ArrowDown' });
            const arrowUpShift = new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true });
            const wheelUp = new WheelEvent('wheel', { deltaY: 1 });
            const wheelDownShift = new WheelEvent('wheel', { deltaX: -1, shiftKey: true });
            assertNewAngleFromEvent(originalAngle, arrowDown, 44);
            assertNewAngleFromEvent(originalAngle, arrowUpShift, 55);
            assertNewAngleFromEvent(originalAngle, wheelUp, 44);
            assertNewAngleFromEvent(originalAngle, wheelDownShift, 55);
            const otherEvent = new MouseEvent('mousedown');
            assert.notExists(Elements.CSSAngleUtils.getNewAngleFromEvent(originalAngle, otherEvent));
        });
    });
});
//# sourceMappingURL=CSSAngle.test.js.map