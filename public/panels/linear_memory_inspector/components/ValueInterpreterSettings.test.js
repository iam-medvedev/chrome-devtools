// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { describe, it } from 'mocha';
import { assertScreenshot, renderElementIntoDOM, } from '../../../testing/DOMHelpers.js';
import { setupGlobalTestUniverseHooks } from '../../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../../testing/LocaleHelpers.js';
import * as LinearMemoryInspectorComponents from './components.js';
describe('ValueInterpreterSettings', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    it('renders the settings', async () => {
        const target = document.createElement('div');
        target.style.width = 'var(--sys-size-30)';
        target.style.height = 'var(--sys-size-30)';
        renderElementIntoDOM(target, { includeCommonStyles: true });
        const valueTypes = new Set([
            "Integer 8-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.INT8 */,
            "Integer 16-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.INT16 */,
            "Integer 32-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.INT32 */,
            "Integer 64-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.INT64 */,
            "Float 32-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.FLOAT32 */,
            "Float 64-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.FLOAT64 */,
            "Pointer 32-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.POINTER32 */,
            "Pointer 64-bit" /* LinearMemoryInspectorComponents.ValueInterpreterDisplayUtils.ValueType.POINTER64 */,
        ]);
        LinearMemoryInspectorComponents.ValueInterpreterSettings.DEFAULT_VIEW({ valueTypes, onToggle: () => { } }, undefined, target);
        await assertScreenshot('linear_memory_inspector/value-interpreter-settings.png');
    });
});
//# sourceMappingURL=ValueInterpreterSettings.test.js.map