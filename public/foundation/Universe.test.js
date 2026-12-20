// Copyright 2025 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
import { assert } from 'chai';
import { describe, it } from 'mocha';
import sinon from 'sinon';
import * as Common from '../core/common/common.js';
import * as Host from '../core/host/host.js';
import * as Root from '../core/root/root.js';
import * as SDK from '../core/sdk/sdk.js';
import * as DevToolsState from '../models/devtools_state/devtools_state.js';
import * as Persistence from '../models/persistence/persistence.js';
import { setupLocaleHooks } from '../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../testing/MockCDPConnection.js';
import { setupRuntimeHooks } from '../testing/RuntimeHelpers.js';
import { createTarget } from '../testing/TargetHelpers.js';
import { TestUniverse } from '../testing/TestUniverse.js';
import * as Foundation from './foundation.js';
describe('Universe', () => {
    setupLocaleHooks();
    setupRuntimeHooks();
    function createSettingsCreationOptions() {
        return {
            syncedStorage: new Common.Settings.SettingsStorage({}),
            globalStorage: new Common.Settings.SettingsStorage({}),
            localStorage: new Common.Settings.SettingsStorage({}),
        };
    }
    it('can be instantiated', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        universe.dispose();
    });
    it('returns DeviceModeModel when emulation is supported', () => {
        const settingsOptions = createSettingsCreationOptions();
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: settingsOptions,
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: true,
        });
        assert.isNotNull(universe.deviceModeModel);
        universe.dispose();
    });
    it('returns null for DeviceModeModel when emulation is not supported', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        assert.isNull(universe.deviceModeModel);
        universe.dispose();
    });
    it('returns ProjectSettingsModel when initAutomaticFilesystem is true', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
            initAutomaticFilesystem: true,
        });
        assert.isNotNull(universe.projectSettingsModel);
        assert.isNotNull(universe.automaticFileSystemManager);
        assert.isNotNull(universe.automaticFileSystemWorkspaceBinding);
        universe.dispose();
    });
    it('returns null for ProjectSettingsModel and throws for automatic file system when initAutomaticFilesystem is false', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
            initAutomaticFilesystem: false,
        });
        assert.isNull(universe.projectSettingsModel);
        assert.throws(() => universe.automaticFileSystemManager);
        assert.throws(() => universe.automaticFileSystemWorkspaceBinding);
        universe.dispose();
    });
    it('handles initAutomaticFilesystem in TestUniverse', () => {
        const defaultUniverse = new TestUniverse();
        assert.isNotNull(defaultUniverse.projectSettingsModel);
        assert.isNotNull(defaultUniverse.automaticFileSystemManager);
        assert.isNotNull(defaultUniverse.automaticFileSystemWorkspaceBinding);
        defaultUniverse.dispose();
        const disabledUniverse = new TestUniverse({ initAutomaticFilesystem: false });
        assert.throws(() => disabledUniverse.projectSettingsModel);
        assert.throws(() => disabledUniverse.automaticFileSystemManager);
        assert.throws(() => disabledUniverse.automaticFileSystemWorkspaceBinding);
        disabledUniverse.dispose();
    });
    it('retrieves registered services via universe.get(...)', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        assert.strictEqual(universe.get(SDK.TargetManager.TargetManager), universe.targetManager);
        assert.strictEqual(universe.get(Common.Settings.Settings), universe.settings);
        universe.dispose();
    });
    it('does not produce unexpected CDP traffic during target bootstrapping', async () => {
        const settingsCreationOptions = createSettingsCreationOptions();
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions,
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        // Let the enable calls succeed.
        const connection = new MockCDPConnection();
        connection.setSuccessHandler('CSS.enable', () => ({}));
        connection.setSuccessHandler('Debugger.enable', () => ({ debuggerId: '42' }));
        connection.setSuccessHandler('DOM.enable', () => ({}));
        connection.setSuccessHandler('Overlay.enable', () => ({}));
        connection.setSuccessHandler('Page.enable', () => ({}));
        const sendSpy = sinon.spy(connection, 'send');
        const tabTarget = createTarget({
            type: SDK.Target.Type.TAB,
            targetManager: universe.targetManager,
            connection,
        });
        const mainFrameTarget = createTarget({
            type: SDK.Target.Type.FRAME,
            parentTarget: tabTarget,
            targetManager: universe.targetManager,
        });
        createTarget({
            type: SDK.Target.Type.FRAME,
            subtype: 'iframe',
            parentTarget: mainFrameTarget,
            targetManager: universe.targetManager,
        });
        createTarget({
            type: SDK.Target.Type.Worker,
            parentTarget: mainFrameTarget,
            targetManager: universe.targetManager,
        });
        // The only async bootstrapping work that sends CDP commands is the OverlayModel wiring its agent to the
        // settings. Wait for it to finish on every target.
        await Promise.all(universe.targetManager.models(SDK.OverlayModel.OverlayModel).map(m => m.wireAgentToSettingsPromiseForTest()));
        // CDP commands that are currently called during bootstrapping. Ideally we reduce this to near 0.
        // TODO(crbug.com/493763857): Clean these up so bootstrapping doesn't produce CDP traffic.
        const toleratedCommands = [
            // ResourceTreeModel
            'Page.enable',
            'Page.getResourceTree',
            // NetworkManager
            'Network.enable',
            'Network.setAttachDebugStack',
            'Network.setBlockedURLs',
            'Network.emulateNetworkConditionsByRule',
            'Network.overrideNetworkState',
            'Network.clearAcceptedEncodingsOverride',
            // RuntimeModel
            'Runtime.enable',
            'Runtime.getIsolateId',
            // DOMModel
            'DOM.enable',
            // CSSModel
            'CSS.enable',
            // DebuggerModel
            'Debugger.enable',
            'Debugger.setPauseOnExceptions',
            'Debugger.setAsyncCallStackDepth',
            'Debugger.setBlackboxPatterns',
            // OverlayModel
            'Overlay.enable',
            'Overlay.setShowViewportSizeOnResize',
            'Overlay.setShowGridOverlays',
            'Overlay.setShowFlexOverlays',
            'Overlay.setShowScrollSnapOverlays',
            'Overlay.setShowContainerQueryOverlays',
            'Overlay.setShowIsolatedElements',
            // AnimationModel
            'Animation.enable',
            // AutofillModel
            'Autofill.enable',
            'Autofill.setAddresses',
            // ProfilerModel
            'Profiler.enable',
            // LogModel
            'Log.enable',
            'Log.startViolationsReport',
            // EmulationModel
            'Emulation.setEmulatedMedia',
            // AuditsModel
            'Audits.enable',
            // ServiceWorkerManager
            'ServiceWorker.enable',
            // DOMDebuggerModel
            'DOMDebugger.setBreakOnCSPViolation',
            // TargetDetachedDialog,
            'Inspector.enable',
            // ChildTargetManager
            'Target.setAutoAttach',
            'Target.setDiscoverTargets',
            'Target.setRemoteLocations',
            // WebMCP,
            'WebMCP.enable',
        ];
        for (const call of sendSpy.getCalls()) {
            const method = call.args[0];
            assert.isTrue(toleratedCommands.includes(method), `Unexpected CDP command '${method}' was called during target bootstrapping.`);
        }
        universe.dispose();
    });
    it('cleans up IsolatedFileSystemManager on dispose', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const disposeSpy = sinon.spy(universe.isolatedFileSystemManager, Symbol.dispose);
        universe.dispose();
        sinon.assert.calledOnce(disposeSpy);
    });
    it('cleans up TargetManager on dispose', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const target = createTarget({ targetManager: universe.targetManager });
        const disposeSpy = sinon.spy(target, 'dispose');
        universe.dispose();
        sinon.assert.calledOnce(disposeSpy);
        assert.isEmpty(universe.targetManager.targets());
    });
    it('wires StateManager to settings changes', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const listener = sinon.spy();
        universe.stateManager.addEventListener("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */, listener);
        universe.settings.resolve(SDK.SDKSettings.cacheDisabledSettingDescriptor).set(true);
        sinon.assert.calledOnce(listener);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), [
            { kind: DevToolsState.State.StateKind.CACHE_DISABLED, value: true, isDefault: false },
        ]);
        universe.stateManager.reset(DevToolsState.State.StateKind.CACHE_DISABLED);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), []);
        universe.dispose();
        listener.resetHistory();
        universe.settings.resolve(SDK.SDKSettings.cacheDisabledSettingDescriptor).set(true);
        sinon.assert.notCalled(listener);
    });
    it('wires StateManager to CPU throttling changes', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const listener = sinon.spy();
        universe.stateManager.addEventListener("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */, listener);
        universe.cpuThrottlingManager.setCPUThrottlingRate(4);
        sinon.assert.calledOnce(listener);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), [
            { kind: DevToolsState.State.StateKind.CPU_THROTTLING, value: 4, isDefault: false },
        ]);
        universe.stateManager.reset(DevToolsState.State.StateKind.CPU_THROTTLING);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), []);
        universe.dispose();
        listener.resetHistory();
        universe.cpuThrottlingManager.setCPUThrottlingRate(4);
        sinon.assert.notCalled(listener);
    });
    it('wires StateManager to user agent changes', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const listener = sinon.spy();
        universe.stateManager.addEventListener("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */, listener);
        universe.get(SDK.NetworkManager.MultitargetNetworkManager).setCustomUserAgentOverride('CustomAgent');
        sinon.assert.calledOnce(listener);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), [
            { kind: DevToolsState.State.StateKind.USER_AGENT, value: 'CustomAgent', isDefault: false },
        ]);
        universe.stateManager.reset(DevToolsState.State.StateKind.USER_AGENT);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), []);
        universe.dispose();
        listener.resetHistory();
        universe.get(SDK.NetworkManager.MultitargetNetworkManager).setCustomUserAgentOverride('CustomAgent');
        sinon.assert.notCalled(listener);
    });
    it('wires StateManager to network throttling changes', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const listener = sinon.spy();
        universe.stateManager.addEventListener("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */, listener);
        universe.get(SDK.NetworkManager.MultitargetNetworkManager)
            .setNetworkConditions(SDK.NetworkManager.Slow3GConditions);
        sinon.assert.calledOnce(listener);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), [
            { kind: DevToolsState.State.StateKind.NETWORK_THROTTLING, value: '3G', isDefault: false },
        ]);
        universe.stateManager.reset(DevToolsState.State.StateKind.NETWORK_THROTTLING);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), []);
        universe.dispose();
    });
    it('wires StateManager to local overrides changes', async () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const enabledSetting = universe.settings.resolve(Persistence.NetworkPersistenceManager.persistenceNetworkOverridesEnabledSettingDescriptor);
        enabledSetting.set(false);
        const stateChanged = universe.stateManager.once("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */);
        enabledSetting.set(true);
        const state = await stateChanged;
        assert.strictEqual(state.kind, DevToolsState.State.StateKind.LOCAL_OVERRIDES);
        universe.stateManager.reset(DevToolsState.State.StateKind.LOCAL_OVERRIDES);
        assert.isFalse(enabledSetting.get());
        universe.dispose();
    });
    it('deterministically tears down TestUniverse via `using` (Symbol.dispose)', () => {
        function exerciseScopedTestUniverse() {
            const env_1 = { stack: [], error: void 0, hasError: false };
            try {
                const testUniverse = __addDisposableResource(env_1, new TestUniverse(), false);
                const target = testUniverse.createTarget();
                return {
                    targetDisposeSpy: sinon.spy(target, 'dispose'),
                    isolatedFsDisposeSpy: sinon.spy(testUniverse.isolatedFileSystemManager, Symbol.dispose),
                };
            }
            catch (e_1) {
                env_1.error = e_1;
                env_1.hasError = true;
            }
            finally {
                __disposeResources(env_1);
            }
        }
        const { targetDisposeSpy, isolatedFsDisposeSpy } = exerciseScopedTestUniverse();
        sinon.assert.calledOnce(targetDisposeSpy);
        sinon.assert.calledOnce(isolatedFsDisposeSpy);
    });
    it('deterministically tears down Universe via `using` (Symbol.dispose)', () => {
        function exerciseScopedUniverse() {
            const env_2 = { stack: [], error: void 0, hasError: false };
            try {
                const universe = __addDisposableResource(env_2, new Foundation.Universe.Universe({
                    settingsCreationOptions: createSettingsCreationOptions(),
                    hostConfig: {},
                    inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
                    supportsEmulation: false,
                }), false);
                const target = createTarget({ targetManager: universe.targetManager });
                return sinon.spy(target, 'dispose');
            }
            catch (e_2) {
                env_2.error = e_2;
                env_2.hasError = true;
            }
            finally {
                __disposeResources(env_2);
            }
        }
        const targetDisposeSpy = exerciseScopedUniverse();
        sinon.assert.calledOnce(targetDisposeSpy);
    });
    it('auto-registers Disposable services in WritableDevToolsContext and disposes them in LIFO order', () => {
        const order = [];
        class FirstService {
            [Symbol.dispose]() {
                order.push('first');
            }
        }
        class SecondService {
            [Symbol.dispose]() {
                order.push('second');
            }
        }
        class PlainService {
        }
        {
            const env_3 = { stack: [], error: void 0, hasError: false };
            try {
                const context = __addDisposableResource(env_3, new Root.DevToolsContext.WritableDevToolsContext(), false);
                context.set(FirstService, new FirstService());
                context.set(PlainService, new PlainService());
                context.set(SecondService, new SecondService());
            }
            catch (e_3) {
                env_3.error = e_3;
                env_3.hasError = true;
            }
            finally {
                __disposeResources(env_3);
            }
        }
        assert.deepEqual(order, ['second', 'first']);
    });
    it('does not dispose a Disposable service removed via delete()', () => {
        const firstDispose = sinon.spy();
        const secondDispose = sinon.spy();
        class FirstService {
            [Symbol.dispose] = firstDispose;
        }
        class SecondService {
            [Symbol.dispose] = secondDispose;
        }
        {
            const env_4 = { stack: [], error: void 0, hasError: false };
            try {
                const context = __addDisposableResource(env_4, new Root.DevToolsContext.WritableDevToolsContext(), false);
                context.set(FirstService, new FirstService());
                context.set(SecondService, new SecondService());
                context.delete(FirstService);
            }
            catch (e_4) {
                env_4.error = e_4;
                env_4.hasError = true;
            }
            finally {
                __disposeResources(env_4);
            }
        }
        sinon.assert.notCalled(firstDispose);
        sinon.assert.calledOnce(secondDispose);
    });
    it('does not dispose replaced instances or double-dispose re-set instances in WritableDevToolsContext', () => {
        const replacedDispose = sinon.spy();
        const activeDispose = sinon.spy();
        class Service {
            onDispose;
            constructor(onDispose) {
                this.onDispose = onDispose;
            }
            [Symbol.dispose]() {
                this.onDispose();
            }
        }
        {
            const env_5 = { stack: [], error: void 0, hasError: false };
            try {
                const context = __addDisposableResource(env_5, new Root.DevToolsContext.WritableDevToolsContext(), false);
                const replaced = new Service(replacedDispose);
                const active = new Service(activeDispose);
                context.set(Service, replaced);
                context.set(Service, active);
                context.set(Service, active);
            }
            catch (e_5) {
                env_5.error = e_5;
                env_5.hasError = true;
            }
            finally {
                __disposeResources(env_5);
            }
        }
        sinon.assert.notCalled(replacedDispose);
        sinon.assert.calledOnce(activeDispose);
    });
    it('makes WritableDevToolsContext[Symbol.dispose]() idempotent', () => {
        const onDispose = sinon.spy();
        class Service {
            [Symbol.dispose] = onDispose;
        }
        const context = new Root.DevToolsContext.WritableDevToolsContext();
        context.set(Service, new Service());
        context[Symbol.dispose]();
        context[Symbol.dispose]();
        sinon.assert.calledOnce(onDispose);
    });
    it('disposes Disposable singletons registered on testUniverse.globalContextForTest', () => {
        const onDispose = sinon.spy();
        class ExtraSingleton {
            [Symbol.dispose] = onDispose;
        }
        {
            const env_6 = { stack: [], error: void 0, hasError: false };
            try {
                const testUniverse = __addDisposableResource(env_6, new TestUniverse(), false);
                testUniverse.globalContextForTest.set(ExtraSingleton, new ExtraSingleton());
            }
            catch (e_6) {
                env_6.error = e_6;
                env_6.hasError = true;
            }
            finally {
                __disposeResources(env_6);
            }
        }
        sinon.assert.calledOnce(onDispose);
    });
    it('wires StateManager to rendering setting changes', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: {},
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
        });
        const listener = sinon.spy();
        universe.stateManager.addEventListener("StateChanged" /* DevToolsState.State.Events.STATE_CHANGED */, listener);
        universe.settings.resolve(SDK.SDKSettings.emulatedCSSMediaFeaturePrefersColorSchemeSettingDescriptor).set('dark');
        sinon.assert.calledOnce(listener);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), [
            { kind: DevToolsState.State.StateKind.PREFERS_COLOR_SCHEME, value: 'dark', isDefault: false },
        ]);
        universe.stateManager.reset(DevToolsState.State.StateKind.PREFERS_COLOR_SCHEME);
        assert.deepEqual(universe.stateManager.nonDefaultStates(), []);
        universe.dispose();
    });
    it('disposes all context-managed Disposable services when Universe is disposed', () => {
        const universe = new Foundation.Universe.Universe({
            settingsCreationOptions: createSettingsCreationOptions(),
            hostConfig: { devToolsComments: { enabled: true } },
            inspectorFrontendHost: Host.InspectorFrontendHost.InspectorFrontendHostInstance,
            supportsEmulation: false,
            initAutomaticFilesystem: true,
        });
        assert.isNotNull(universe.cd4aBridge);
        assert.isNotNull(universe.automaticFileSystemManager);
        const hostConfigTrackerSpy = sinon.spy(universe.hostConfigTracker, Symbol.dispose);
        const cd4aBridgeSpy = sinon.spy(universe.cd4aBridge, Symbol.dispose);
        const stateManagerSpy = sinon.spy(universe.stateManager, Symbol.dispose);
        const isolatedFsSpy = sinon.spy(universe.isolatedFileSystemManager, Symbol.dispose);
        const autoFsSpy = sinon.spy(universe.automaticFileSystemManager, Symbol.dispose);
        const fileManagerSpy = sinon.spy(universe.fileManager, Symbol.dispose);
        universe[Symbol.dispose]();
        sinon.assert.calledOnce(hostConfigTrackerSpy);
        sinon.assert.calledOnce(cd4aBridgeSpy);
        sinon.assert.calledOnce(stateManagerSpy);
        sinon.assert.calledOnce(isolatedFsSpy);
        sinon.assert.calledOnce(autoFsSpy);
        sinon.assert.calledOnce(fileManagerSpy);
    });
});
//# sourceMappingURL=Universe.test.js.map