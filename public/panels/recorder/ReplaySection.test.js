// Copyright 2023 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { afterEach, describe, it } from 'mocha';
import sinon from 'sinon';
import { setupActionRegistry, setupGlobalTestUniverseHooks } from '../../testing/GlobalUniverseHelpers.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { createViewFunctionStub, } from '../../testing/ViewFunctionHelpers.js';
import * as Models from './models/models.js';
import { ReplaySection } from './recorder.js';
describe('ReplaySection', () => {
    setupLocaleHooks();
    setupGlobalTestUniverseHooks();
    setupActionRegistry();
    let settings;
    const views = [];
    afterEach(() => {
        settings.speed = "normal" /* Models.RecordingPlayer.PlayRecordingSpeed.NORMAL */;
        for (const view of views) {
            view.willHide();
        }
    });
    async function createReplaySection(speed = "normal" /* Models.RecordingPlayer.PlayRecordingSpeed.NORMAL */) {
        settings = new Models.RecorderSettings.RecorderSettings();
        settings.speed = speed;
        const view = createViewFunctionStub(ReplaySection.ReplaySection);
        const component = new ReplaySection.ReplaySection(undefined, view);
        component.settings = settings;
        component.replayExtensions = [];
        component.onStartReplay = () => { };
        component.wasShown();
        views.push(component);
        return [view, component];
    }
    it('should change the button value when another option is selected in select menu', async () => {
        const [view] = await createReplaySection();
        assert.strictEqual(view.input.selectedItem.value, "normal" /* Models.RecordingPlayer.PlayRecordingSpeed.NORMAL */);
        view.input.onItemSelected("slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
        assert.strictEqual(view.input.selectedItem.value, "slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
    });
    it('should call onStartReplay on selectbuttonclick event', async () => {
        const [view, component] = await createReplaySection();
        const onStartReplay = sinon.stub();
        component.settings = settings;
        component.replayExtensions = [];
        component.onStartReplay = onStartReplay;
        view.input.onItemSelected("slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
        view.input.onButtonClick();
        sinon.assert.calledWith(onStartReplay, "slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
    });
    it('should save the changed button when option is selected in select menu', async () => {
        const [view] = await createReplaySection();
        view.input.onItemSelected("slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
        assert.strictEqual(settings.speed, "slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
    });
    it('should load the saved button on initial render', async () => {
        const [view] = await createReplaySection("slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
        assert.strictEqual(view.input.selectedItem.value, "slow" /* Models.RecordingPlayer.PlayRecordingSpeed.SLOW */);
    });
    it('should call onStartReplay with extension when extension is selected by origin prefixed with REPLAY_EXTENSION_PREFIX', async () => {
        const [view, component] = await createReplaySection();
        const onStartReplay = sinon.stub();
        const extension = {
            getName: () => 'Test Extension',
            getOrigin: () => 'chrome-extension://test',
            getDescriptor: () => ({}),
            install: () => { },
            uninstall: () => { },
        };
        component.settings = settings;
        component.replayExtensions = [extension];
        component.onStartReplay = onStartReplay;
        view.input.onItemSelected('extensionchrome-extension://test');
        view.input.onButtonClick();
        sinon.assert.calledWith(onStartReplay, "normal" /* Models.RecordingPlayer.PlayRecordingSpeed.NORMAL */, extension);
    });
    it('should fallback to default speed mode when selected extension format does not match', async () => {
        const [view, component] = await createReplaySection();
        const onStartReplay = sinon.stub();
        const extension = {
            getName: () => 'Test Extension',
            getOrigin: () => 'chrome-extension://test',
            getDescriptor: () => ({}),
            install: () => { },
            uninstall: () => { },
        };
        component.settings = settings;
        component.replayExtensions = [extension];
        component.onStartReplay = onStartReplay;
        view.input.onItemSelected('extension0');
        view.input.onButtonClick();
        sinon.assert.calledWith(onStartReplay, "normal" /* Models.RecordingPlayer.PlayRecordingSpeed.NORMAL */);
    });
});
//# sourceMappingURL=ReplaySection.test.js.map