// Copyright 2020 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { afterEach, beforeEach, describe, it } from 'mocha';
import sinon from 'sinon';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { MockCDPConnection } from '../../testing/MockCDPConnection.js';
import { FRAME, MAIN_FRAME_ID } from '../../testing/ResourceHelpers.js';
import { setupRuntimeHooks } from '../../testing/RuntimeHelpers.js';
import { TestUniverse } from '../../testing/TestUniverse.js';
import * as Platform from '../platform/platform.js';
import * as SDK from './sdk.js';
const { urlString } = Platform.DevToolsPath;
const SCRIPT_ID_ONE = '1';
const SCRIPT_ID_TWO = '2';
describe('DebuggerModel', () => {
    setupRuntimeHooks();
    let universe;
    beforeEach(() => {
        universe = new TestUniverse();
        // Eagerly initialize DebuggerWorkspaceBinding to register its observer on TargetManager.
        // This sets up the before-paused callback needed for auto-stepping checks.
        void universe.debuggerWorkspaceBinding;
    });
    afterEach(() => {
        universe.dispose();
    });
    describe('breakpoint activation', () => {
        it('deactivates breakpoints on construction with inactive breakpoints', async () => {
            const connection = new MockCDPConnection();
            let breakpointsDeactivated = false;
            connection.setSuccessHandler('Debugger.setBreakpointsActive', request => {
                if (request.active === false) {
                    breakpointsDeactivated = true;
                }
                return {};
            });
            universe.settings.resolve(SDK.SDKSettings.breakpointsActiveSettingDescriptor).set(false);
            universe.createTarget({ connection });
            assert.isTrue(breakpointsDeactivated);
        });
        it('deactivates breakpoints for suspended target', async () => {
            const connection = new MockCDPConnection();
            let breakpointsDeactivated = false;
            connection.setSuccessHandler('Debugger.setBreakpointsActive', request => {
                if (request.active === false) {
                    breakpointsDeactivated = true;
                }
                return {};
            });
            const target = universe.createTarget({ connection });
            await target.suspend();
            // Deactivate breakpoints while suspended.
            universe.settings.resolve(SDK.SDKSettings.breakpointsActiveSettingDescriptor).set(false);
            // Verify that the backend received the message.
            assert.isTrue(breakpointsDeactivated);
            // Resume and verify that the setBreakpointsActive(false) is called again when the target resumes.
            // This is only needed for older backends (before crbug.com/1357046 is fixed).
            breakpointsDeactivated = false;
            await target.resume();
            assert.isTrue(breakpointsDeactivated);
        });
        it('activates breakpoints for suspended target', async () => {
            const connection = new MockCDPConnection();
            let breakpointsDeactivated = false;
            let breakpointsActivated = false;
            connection.setSuccessHandler('Debugger.setBreakpointsActive', request => {
                if (request.active) {
                    breakpointsActivated = true;
                }
                else {
                    breakpointsDeactivated = true;
                }
                return {};
            });
            // Deactivate breakpoints before the target is created.
            universe.settings.resolve(SDK.SDKSettings.breakpointsActiveSettingDescriptor).set(false);
            const target = universe.createTarget({ connection });
            assert.isTrue(breakpointsDeactivated);
            await target.suspend();
            // Activate breakpoints while suspended.
            universe.settings.resolve(SDK.SDKSettings.breakpointsActiveSettingDescriptor).set(true);
            // Verify that the backend received the message.
            assert.isTrue(breakpointsActivated);
        });
    });
    describe('skipAllPauses', () => {
        it('skips all pauses on construction when setting is enabled', async () => {
            const connection = new MockCDPConnection();
            let skipAllPausesEnabled = false;
            connection.setSuccessHandler('Debugger.setSkipAllPauses', request => {
                if (request.skip === true) {
                    skipAllPausesEnabled = true;
                }
                return {};
            });
            universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(true);
            universe.createTarget({ connection });
            assert.isTrue(skipAllPausesEnabled);
        });
        it('updates skip all pauses when setting changes', async () => {
            const connection = new MockCDPConnection();
            const skipRequests = [];
            connection.setSuccessHandler('Debugger.setSkipAllPauses', request => {
                skipRequests.push(request.skip);
                return {};
            });
            universe.createTarget({ connection });
            universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(true);
            universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(false);
            assert.deepEqual(skipRequests, [true, false]);
        });
        it('skips all pauses for suspended target when resumed', async () => {
            const connection = new MockCDPConnection();
            let skipAllPausesEnabled = false;
            connection.setSuccessHandler('Debugger.setSkipAllPauses', request => {
                if (request.skip === true) {
                    skipAllPausesEnabled = true;
                }
                return {};
            });
            universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(true);
            const target = universe.createTarget({ connection });
            assert.isTrue(skipAllPausesEnabled);
            await target.suspend();
            skipAllPausesEnabled = false;
            await target.resume();
            assert.isTrue(skipAllPausesEnabled);
        });
        it('does not re-enable pauses on pause() when setting is enabled', async () => {
            const connection = new MockCDPConnection();
            const skipRequests = [];
            connection.setSuccessHandler('Debugger.setSkipAllPauses', request => {
                skipRequests.push(request.skip);
                return {};
            });
            connection.setSuccessHandler('Debugger.pause', () => ({}));
            universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(true);
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            assert.deepEqual(skipRequests, [true]);
            debuggerModel?.pause();
            assert.deepEqual(skipRequests, [true]);
        });
        it('does not re-enable pauses after timeout when setting is enabled', async () => {
            const clock = sinon.useFakeTimers();
            try {
                const connection = new MockCDPConnection();
                const skipRequests = [];
                connection.setSuccessHandler('Debugger.setSkipAllPauses', request => {
                    skipRequests.push(request.skip);
                    return {};
                });
                universe.settings.resolve(SDK.DebuggerModel.skipAllPausesSettingDescriptor).set(true);
                const target = universe.createTarget({ connection });
                const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
                assert.deepEqual(skipRequests, [true]);
                debuggerModel?.skipAllPausesUntilReloadOrTimeout(500);
                clock.tick(600);
                assert.deepEqual(skipRequests, [true]);
            }
            finally {
                clock.restore();
            }
        });
    });
    describe('createRawLocationFromURL', () => {
        it('yields correct location in the presence of multiple scripts with the same URL', async () => {
            const connection = new MockCDPConnection();
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const url = 'http://localhost/index.html';
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url,
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: undefined,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_TWO,
                url,
                startLine: 20,
                startColumn: 0,
                endLine: 21,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: undefined,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            assert.strictEqual(debuggerModel?.createRawLocationByURL(url, 0)?.scriptId, SCRIPT_ID_ONE);
            assert.strictEqual(debuggerModel?.createRawLocationByURL(url, 20, 1)?.scriptId, SCRIPT_ID_TWO);
            assert.isNull(debuggerModel?.createRawLocationByURL(url, 5, 5));
        });
    });
    const breakpointId1 = 'fs.js:1';
    const breakpointId2 = 'unsupported';
    describe('setBreakpointByURL', () => {
        it('correctly sets only a single breakpoint in Node.js internal scripts', async () => {
            const connection = new MockCDPConnection();
            connection.setSuccessHandler('Debugger.setBreakpointByUrl', ({ url }) => {
                if (url === 'fs.js') {
                    return {
                        breakpointId: breakpointId1,
                        locations: [],
                    };
                }
                return {
                    breakpointId: breakpointId2,
                    locations: [],
                };
            });
            const target = universe.createTarget({ connection });
            target.markAsNodeJSForTest();
            const model = new SDK.DebuggerModel.DebuggerModel(target);
            const { breakpointId } = await model.setBreakpointByURL(urlString `fs.js`, 1);
            assert.strictEqual(breakpointId, breakpointId1);
        });
    });
    describe('scriptsForSourceURL', () => {
        it('returns the latest script at the front of the result for scripts with the same URL', () => {
            const connection = new MockCDPConnection();
            const target = universe.createTarget({ connection });
            const url = 'http://localhost/index.html';
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url,
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: undefined,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_TWO,
                url,
                startLine: 20,
                startColumn: 0,
                endLine: 21,
                endColumn: 10,
                executionContextId: 1,
                buildId: '',
                hash: '',
                sourceMapURL: undefined,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const scripts = debuggerModel?.scriptsForSourceURL(url) || [];
            assert.strictEqual(scripts[0].scriptId, SCRIPT_ID_TWO);
            assert.strictEqual(scripts[1].scriptId, SCRIPT_ID_ONE);
        });
    });
    describe('Scope', () => {
        setupLocaleHooks();
        it('Scope.typeName covers every enum value', async () => {
            const target = universe.createTarget();
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const scriptUrl = urlString `https://script-host/script.js`;
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, scriptUrl, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            const scopeTypes = [
                "global" /* Protocol.Debugger.ScopeType.Global */,
                "local" /* Protocol.Debugger.ScopeType.Local */,
                "with" /* Protocol.Debugger.ScopeType.With */,
                "closure" /* Protocol.Debugger.ScopeType.Closure */,
                "catch" /* Protocol.Debugger.ScopeType.Catch */,
                "block" /* Protocol.Debugger.ScopeType.Block */,
                "script" /* Protocol.Debugger.ScopeType.Script */,
                "eval" /* Protocol.Debugger.ScopeType.Eval */,
                "module" /* Protocol.Debugger.ScopeType.Module */,
                "wasm-expression-stack" /* Protocol.Debugger.ScopeType.WasmExpressionStack */,
            ];
            for (const scopeType of scopeTypes) {
                const payload = {
                    callFrameId: '0',
                    functionName: 'test',
                    functionLocation: undefined,
                    location: {
                        scriptId: SCRIPT_ID_ONE,
                        lineNumber: 0,
                        columnNumber: 0,
                    },
                    url: 'test-url',
                    scopeChain: [{
                            type: scopeType,
                            object: { type: 'object' },
                        }],
                    this: { type: 'object' },
                    returnValue: undefined,
                    canBeRestarted: false,
                };
                const callFrame = new SDK.DebuggerModel.CallFrame(debuggerModel, script, payload, 0);
                const scope = new SDK.DebuggerModel.Scope(callFrame, 0);
                assert.notEqual('', scope.typeName());
            }
        });
        it('attaches extra properties to the local scope even if preceded by a block scope', async () => {
            const target = universe.createTarget();
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const scriptUrl = urlString `https://script-host/script.js`;
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, scriptUrl, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            const payload = {
                callFrameId: '0',
                functionName: 'test',
                location: {
                    scriptId: SCRIPT_ID_ONE,
                    lineNumber: 0,
                    columnNumber: 0,
                },
                url: 'test-url',
                scopeChain: [
                    {
                        type: "block" /* Protocol.Debugger.ScopeType.Block */,
                        object: { type: 'object' },
                    },
                    {
                        type: "local" /* Protocol.Debugger.ScopeType.Local */,
                        object: { type: 'object' },
                    },
                ],
                this: { type: 'object' },
                returnValue: { type: 'number', value: 42 },
                canBeRestarted: false,
            };
            const callFrame = new SDK.DebuggerModel.CallFrame(debuggerModel, script, payload, 0);
            const scopes = await callFrame.scopeChain();
            assert.lengthOf(scopes[0].extraProperties(), 0);
            assert.lengthOf(scopes[1].extraProperties(), 1);
            assert.strictEqual(scopes[1].extraProperties()[0].name, 'Return value');
        });
        it('exposes emptyReason and retains empty scopes in the scope chain', async () => {
            const target = universe.createTarget();
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const scriptUrl = urlString `https://script-host/script.js`;
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, scriptUrl, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            const payload = {
                callFrameId: '0',
                functionName: 'test',
                location: {
                    scriptId: SCRIPT_ID_ONE,
                    lineNumber: 0,
                    columnNumber: 0,
                },
                url: 'test-url',
                scopeChain: [
                    {
                        type: "block" /* Protocol.Debugger.ScopeType.Block */,
                        object: { type: 'object' },
                        emptyReason: "no-variables" /* Protocol.Debugger.ScopeEmptyReason.NoVariables */,
                    },
                    {
                        type: "local" /* Protocol.Debugger.ScopeType.Local */,
                        object: { type: 'object' },
                    },
                    {
                        type: "closure" /* Protocol.Debugger.ScopeType.Closure */,
                        object: { type: 'object' },
                        emptyReason: "all-unavailable" /* Protocol.Debugger.ScopeEmptyReason.AllUnavailable */,
                    },
                ],
                this: { type: 'object' },
                canBeRestarted: false,
            };
            const callFrame = new SDK.DebuggerModel.CallFrame(debuggerModel, script, payload, 0);
            const scopes = await callFrame.scopeChain();
            assert.lengthOf(scopes, 3);
            assert.strictEqual(scopes[0].emptyReason(), "no-variables" /* Protocol.Debugger.ScopeEmptyReason.NoVariables */);
            assert.isUndefined(scopes[1].emptyReason());
            assert.strictEqual(scopes[2].emptyReason(), "all-unavailable" /* Protocol.Debugger.ScopeEmptyReason.AllUnavailable */);
            assert.deepEqual(scopes.map(scope => scope.ordinal()), [0, 1, 2]);
        });
    });
    describe('CallFrame.scopeChain', () => {
        const scope = (objectId) => ({
            type: "local" /* Protocol.Debugger.ScopeType.Local */,
            object: { type: 'object', objectId },
        });
        function setup() {
            const connection = new MockCDPConnection();
            // V8 hands out new scope objects with every `Debugger.getScopeChain`.
            const getScopeChain = sinon.stub().callsFake(({ callFrameId }) => ({ result: { scopeChain: [scope(`${callFrameId}-refetched-${getScopeChain.callCount}`)] } }));
            connection.setHandler('Debugger.getScopeChain', getScopeChain);
            const debuggerModel = universe.createTarget({ connection }).model(SDK.DebuggerModel.DebuggerModel);
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, urlString `https://script-host/script.js`, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            const callFrame = new SDK.DebuggerModel.CallFrame(debuggerModel, script, {
                callFrameId: 'frame',
                functionName: 'test',
                location: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 0 },
                url: 'test-url',
                scopeChain: [scope('frame-paused')],
                this: { type: 'object' },
            });
            const objectIds = async (callFrame) => (await callFrame.scopeChain()).map(scope => String(scope.object().objectId));
            return { callFrame, getScopeChain, objectIds };
        }
        it('is the scope chain V8 reported with the pause as long as it is not marked stale', async () => {
            const { callFrame, getScopeChain, objectIds } = setup();
            assert.deepEqual(await objectIds(callFrame), ['frame-paused']);
            assert.strictEqual(await callFrame.scopeChain(), await callFrame.scopeChain());
            sinon.assert.notCalled(getScopeChain);
        });
        it('is re-fetched once after it was marked stale', async () => {
            const { callFrame, getScopeChain, objectIds } = setup();
            const pausedScopeChain = await callFrame.scopeChain();
            callFrame.markScopeChainStale();
            const [scopeChain1, scopeChain2] = await Promise.all([callFrame.scopeChain(), callFrame.scopeChain()]);
            assert.notStrictEqual(scopeChain1, pausedScopeChain);
            assert.strictEqual(scopeChain1, scopeChain2);
            assert.deepEqual(await objectIds(callFrame), ['frame-refetched-1']);
            sinon.assert.calledOnce(getScopeChain);
            callFrame.markScopeChainStale();
            assert.deepEqual(await objectIds(callFrame), ['frame-refetched-2']);
            sinon.assert.calledTwice(getScopeChain);
        });
        it('re-fetches again if marked stale while a re-fetch is in flight', async () => {
            const { callFrame, getScopeChain } = setup();
            const firstRequest = Promise.withResolvers();
            const secondRequest = Promise.withResolvers();
            const secondRequestStarted = Promise.withResolvers();
            getScopeChain.onFirstCall().returns(firstRequest.promise);
            getScopeChain.onSecondCall().callsFake(() => {
                secondRequestStarted.resolve();
                return secondRequest.promise;
            });
            callFrame.markScopeChainStale();
            const firstCaller = callFrame.scopeChain();
            let firstCallerSettled = false;
            void firstCaller.then(() => {
                firstCallerSettled = true;
            });
            sinon.assert.calledOnce(getScopeChain);
            // Marked stale again while the first request is still in flight; a concurrent caller also waits on it.
            callFrame.markScopeChainStale();
            const secondCaller = callFrame.scopeChain();
            callFrame.markScopeChainStale();
            sinon.assert.calledOnce(getScopeChain);
            firstRequest.resolve({ result: { scopeChain: [scope('frame-refetched-1')] } });
            await secondRequestStarted.promise;
            assert.isFalse(firstCallerSettled);
            secondRequest.resolve({ result: { scopeChain: [scope('frame-refetched-2')] } });
            const [firstResult, secondResult] = await Promise.all([firstCaller, secondCaller]);
            assert.strictEqual(firstResult, secondResult);
            assert.deepEqual(firstResult.map(s => String(s.object().objectId)), ['frame-refetched-2']);
            sinon.assert.calledTwice(getScopeChain);
        });
        it('is shared with virtual call frames', async () => {
            const { callFrame, getScopeChain, objectIds } = setup();
            // The call frame of an inlined function. It shares the payload with its physical call frame.
            const virtualCallFrame = callFrame.createVirtualCallFrame(1, 'inlined');
            callFrame.markScopeChainStale();
            assert.deepEqual(await objectIds(virtualCallFrame), ['frame-refetched-1']);
            assert.deepEqual(await objectIds(callFrame), ['frame-refetched-1']);
            assert.strictEqual((await virtualCallFrame.scopeChain())[0].callFrame(), virtualCallFrame);
            sinon.assert.calledOnce(getScopeChain);
        });
        it('stays as is if the backend does not support Debugger.getScopeChain', async () => {
            const consoleError = sinon.stub(console, 'error');
            const { callFrame, getScopeChain, objectIds } = setup();
            getScopeChain.callsFake(() => ({ error: { message: '\'Debugger.getScopeChain\' wasn\'t found', code: -32601 } }));
            callFrame.markScopeChainStale();
            assert.deepEqual(await objectIds(callFrame), ['frame-paused']);
            sinon.assert.calledOnceWithExactly(consoleError, sinon.match('Debugger.getScopeChain'));
        });
    });
    describe('CallFrame.setReturnValue', () => {
        function setup() {
            const connection = new MockCDPConnection();
            const evaluateOnCallFrame = sinon.stub().returns({
                result: { result: { type: "number" /* Protocol.Runtime.RemoteObjectType.Number */, value: 42 } },
            });
            const setReturnValue = sinon.stub().returns({ result: {} });
            connection.setHandler('Debugger.evaluateOnCallFrame', evaluateOnCallFrame);
            connection.setHandler('Debugger.setReturnValue', setReturnValue);
            const debuggerModel = universe.createTarget({ connection }).model(SDK.DebuggerModel.DebuggerModel);
            const invalidateScopeChains = sinon.stub(debuggerModel, 'invalidateScopeChains');
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, urlString `https://script-host/script.js`, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            const callFrame = new SDK.DebuggerModel.CallFrame(debuggerModel, script, {
                callFrameId: 'frame',
                functionName: 'test',
                location: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 0 },
                url: 'test-url',
                scopeChain: [],
                this: { type: 'object' },
                returnValue: { type: "number" /* Protocol.Runtime.RemoteObjectType.Number */, value: 1 },
            });
            return { callFrame, evaluateOnCallFrame, setReturnValue, invalidateScopeChains };
        }
        it('updates the return value before invalidating scope chains', async () => {
            const { callFrame, invalidateScopeChains } = setup();
            let returnValueDuringInvalidation;
            invalidateScopeChains.callsFake(() => {
                returnValueDuringInvalidation = callFrame.returnValue()?.value;
            });
            const updated = await callFrame.setReturnValue('42');
            assert.strictEqual(updated?.value, 42);
            assert.strictEqual(returnValueDuringInvalidation, 42);
            sinon.assert.calledOnce(invalidateScopeChains);
        });
        it('invalidates scope chains even when the expression throws', async () => {
            const { callFrame, evaluateOnCallFrame, invalidateScopeChains } = setup();
            evaluateOnCallFrame.returns({
                result: {
                    result: { type: "object" /* Protocol.Runtime.RemoteObjectType.Object */ },
                    exceptionDetails: { exceptionId: 1, text: 'Uncaught', lineNumber: 0, columnNumber: 0 },
                },
            });
            assert.isNull(await callFrame.setReturnValue('x = 2, boom()'));
            assert.strictEqual(callFrame.returnValue()?.value, 1);
            sinon.assert.calledOnce(invalidateScopeChains);
        });
        it('invalidates scope chains when Debugger.setReturnValue fails after evaluation', async () => {
            const { callFrame, setReturnValue, invalidateScopeChains } = setup();
            setReturnValue.returns({ error: { message: 'Failed', code: -32000 } });
            assert.isNull(await callFrame.setReturnValue('x = 2, 42'));
            assert.strictEqual(callFrame.returnValue()?.value, 1);
            sinon.assert.calledOnce(invalidateScopeChains);
        });
        it('does not invalidate scope chains on evaluation protocol error', async () => {
            const { callFrame, evaluateOnCallFrame, invalidateScopeChains } = setup();
            evaluateOnCallFrame.returns({ error: { message: 'Failed', code: -32000 } });
            assert.isNull(await callFrame.setReturnValue('42'));
            assert.strictEqual(callFrame.returnValue()?.value, 1);
            sinon.assert.notCalled(invalidateScopeChains);
        });
    });
    describe('CallFrame.evaluate', () => {
        function createCallFrame(connection) {
            const debuggerModel = universe.createTarget({ connection }).model(SDK.DebuggerModel.DebuggerModel);
            const script = new SDK.Script.Script(debuggerModel, SCRIPT_ID_ONE, urlString `https://script-host/script.js`, 0, 0, 0, 0, 0, '', false, undefined, false, 0, null, null, null, null, null, null, null);
            return new SDK.DebuggerModel.CallFrame(debuggerModel, script, {
                callFrameId: 'frame-0',
                functionName: 'testFunction',
                location: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 0 },
                url: 'test-url',
                scopeChain: [],
                this: { type: 'object' },
            });
        }
        it('forwards throwOnSideEffect true with popover options and returns side-effect exceptionDetails', async () => {
            const connection = new MockCDPConnection();
            let capturedRequest;
            connection.setSuccessHandler('Debugger.evaluateOnCallFrame', request => {
                capturedRequest = request;
                return {
                    result: { type: "undefined" /* Protocol.Runtime.RemoteObjectType.Undefined */ },
                    exceptionDetails: {
                        exceptionId: 1,
                        text: 'Uncaught',
                        lineNumber: 0,
                        columnNumber: 0,
                        exception: {
                            type: "object" /* Protocol.Runtime.RemoteObjectType.Object */,
                            subtype: "error" /* Protocol.Runtime.RemoteObjectSubtype.Error */,
                            className: 'EvalError',
                            description: 'EvalError: Possible side-effect in debug-evaluate\n    at testFunction (<anonymous>:1:1)',
                        },
                    },
                };
            });
            const callFrame = createCallFrame(connection);
            const result = await callFrame.evaluate({
                expression: '(async function(){ await 1; })()',
                objectGroup: 'popover',
                includeCommandLineAPI: false,
                silent: true,
                returnByValue: false,
                generatePreview: false,
                throwOnSideEffect: true,
            });
            assert.deepEqual(capturedRequest, {
                callFrameId: 'frame-0',
                expression: '(async function(){ await 1; })()',
                objectGroup: 'popover',
                includeCommandLineAPI: false,
                silent: true,
                returnByValue: false,
                generatePreview: false,
                throwOnSideEffect: true,
                timeout: undefined,
                scopeNumber: undefined,
            });
            if ('error' in result) {
                assert.fail(`Unexpected evaluation error: ${result.error}`);
            }
            assert.strictEqual(result.object.type, "undefined" /* Protocol.Runtime.RemoteObjectType.Undefined */);
            assert.strictEqual(result.exceptionDetails?.exception?.description, 'EvalError: Possible side-effect in debug-evaluate\n    at testFunction (<anonymous>:1:1)');
            assert.isTrue(SDK.RuntimeModel.RuntimeModel.isSideEffectFailure(result));
        });
        it('forwards throwOnSideEffect false with popover options and returns evaluated result', async () => {
            const connection = new MockCDPConnection();
            let capturedRequest;
            connection.setSuccessHandler('Debugger.evaluateOnCallFrame', request => {
                capturedRequest = request;
                return {
                    result: { type: "number" /* Protocol.Runtime.RemoteObjectType.Number */, value: 2, description: '2' },
                };
            });
            const callFrame = createCallFrame(connection);
            const result = await callFrame.evaluate({
                expression: '1 + 1',
                objectGroup: 'popover',
                includeCommandLineAPI: false,
                silent: true,
                returnByValue: false,
                generatePreview: false,
                throwOnSideEffect: false,
            });
            assert.deepEqual(capturedRequest, {
                callFrameId: 'frame-0',
                expression: '1 + 1',
                objectGroup: 'popover',
                includeCommandLineAPI: false,
                silent: true,
                returnByValue: false,
                generatePreview: false,
                throwOnSideEffect: false,
                timeout: undefined,
                scopeNumber: undefined,
            });
            if ('error' in result) {
                assert.fail(`Unexpected evaluation error: ${result.error}`);
            }
            assert.strictEqual(result.object.value, 2);
            assert.strictEqual(result.object.description, '2');
            assert.isUndefined(result.exceptionDetails);
            assert.isFalse(SDK.RuntimeModel.RuntimeModel.isSideEffectFailure(result));
        });
    });
    describe('pause', () => {
        it('with empty call frame list will invoke plain step-into', async () => {
            const connection = new MockCDPConnection();
            const target = universe.createTarget({ id: 'main', name: 'main', type: SDK.Target.Type.FRAME, connection });
            const stepIntoRequestPromise = new Promise(resolve => {
                connection.setSuccessHandler('Debugger.stepInto', () => {
                    resolve();
                    return {};
                });
            });
            connection.dispatchEvent('Debugger.paused', {
                callFrames: [],
                reason: "other" /* Protocol.Debugger.PausedEventReason.Other */,
            }, target.sessionId);
            await stepIntoRequestPromise;
        });
    });
    describe('step context', () => {
        const CALL_FRAME = {
            callFrameId: '0',
            functionName: 'foo',
            functionLocation: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 0 },
            location: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 5 },
            url: 'http://localhost/foo.js',
            scopeChain: [],
            this: { type: 'object' },
            canBeRestarted: false,
        };
        async function setUpTarget() {
            const connection = new MockCDPConnection();
            connection.setSuccessHandler('Debugger.enable', () => ({ debuggerId: 'debugger-id' }));
            const stepOver = sinon.stub().returns({});
            connection.setSuccessHandler('Debugger.stepOver', stepOver);
            const resume = sinon.stub().returns({});
            connection.setSuccessHandler('Debugger.resume', resume);
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(debuggerModel);
            if (!debuggerModel.isReadyToPause()) {
                await debuggerModel.once(SDK.DebuggerModel.Events.DebuggerIsReadyToPause);
            }
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url: 'http://localhost/foo.js',
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: undefined,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            debuggerModel.setComputeAutoStepCallback(null);
            const contexts = [];
            debuggerModel.setBeforePausedCallback(async (_details, context) => {
                contexts.push(context);
                return null;
            });
            const pause = async (reason) => {
                const paused = debuggerModel.once(SDK.DebuggerModel.Events.DebuggerPaused);
                connection.dispatchEvent('Debugger.paused', { callFrames: [CALL_FRAME], reason }, target.sessionId);
                await paused;
            };
            const pauseOnInstrumentation = async () => {
                const resumed = new Promise(resolve => resume.callsFake(() => {
                    resolve();
                    return {};
                }));
                connection.dispatchEvent('Debugger.paused', {
                    callFrames: [],
                    reason: "instrumentation" /* Protocol.Debugger.PausedEventReason.Instrumentation */,
                    data: { scriptId: SCRIPT_ID_TWO },
                }, target.sessionId);
                await resumed;
            };
            return { debuggerModel, stepOver, contexts, pause, pauseOnInstrumentation };
        }
        it('keeps the step context across instrumentation pauses', async () => {
            const { debuggerModel, stepOver, contexts, pause, pauseOnInstrumentation } = await setUpTarget();
            await pause("other" /* Protocol.Debugger.PausedEventReason.Other */);
            await debuggerModel.stepOver();
            sinon.assert.calledOnce(stepOver);
            await pauseOnInstrumentation();
            await pause("step" /* Protocol.Debugger.PausedEventReason.Step */);
            assert.lengthOf(contexts, 2);
            const [, context] = contexts;
            assert.strictEqual(context?.mode, "StepOver" /* SDK.DebuggerModel.StepMode.STEP_OVER */);
            assert.lengthOf(context?.callFrames ?? [], 1);
        });
        it('clears the step context when the user resumes', async () => {
            const { debuggerModel, contexts, pause } = await setUpTarget();
            await pause("other" /* Protocol.Debugger.PausedEventReason.Other */);
            await debuggerModel.stepOver();
            debuggerModel.resume();
            await pause("other" /* Protocol.Debugger.PausedEventReason.Other */);
            assert.deepEqual(contexts, [null, null]);
        });
    });
    describe('invalidateScopeChains', () => {
        const callFrame = (callFrameId) => ({
            callFrameId: callFrameId,
            functionName: 'foo',
            location: { scriptId: SCRIPT_ID_ONE, lineNumber: 0, columnNumber: 5 },
            url: 'http://localhost/foo.js',
            scopeChain: [],
            this: { type: 'object' },
        });
        async function setUpTarget() {
            const connection = new MockCDPConnection();
            connection.setSuccessHandler('Debugger.enable', () => ({ debuggerId: 'debugger-id' }));
            const getScopeChain = sinon.stub().returns({ scopeChain: [] });
            connection.setSuccessHandler('Debugger.getScopeChain', getScopeChain);
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(debuggerModel);
            if (!debuggerModel.isReadyToPause()) {
                await debuggerModel.once(SDK.DebuggerModel.Events.DebuggerIsReadyToPause);
            }
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url: 'http://localhost/foo.js',
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            debuggerModel.setComputeAutoStepCallback(null);
            debuggerModel.setBeforePausedCallback(null);
            const pause = async () => {
                const paused = debuggerModel.once(SDK.DebuggerModel.Events.DebuggerPaused);
                connection.dispatchEvent('Debugger.paused', { callFrames: [callFrame('top'), callFrame('caller')], reason: "other" /* Protocol.Debugger.PausedEventReason.Other */ }, target.sessionId);
                await paused;
                return debuggerModel.debuggerPausedDetails().callFrames;
            };
            const listener = sinon.stub();
            debuggerModel.addEventListener(SDK.DebuggerModel.Events.ScopeChainsInvalidated, listener);
            return { debuggerModel, getScopeChain, pause, listener };
        }
        it('marks the scope chains of all paused call frames stale and notifies listeners', async () => {
            const { debuggerModel, getScopeChain, pause, listener } = await setUpTarget();
            const [top, caller] = await pause();
            debuggerModel.invalidateScopeChains();
            sinon.assert.calledOnce(listener);
            assert.strictEqual(listener.firstCall.args[0].data, debuggerModel);
            // The scope chains are only re-fetched once somebody asks for them.
            sinon.assert.notCalled(getScopeChain);
            await top.scopeChain();
            await caller.scopeChain();
            assert.deepEqual(getScopeChain.getCalls().map(call => call.args[0]), [{ callFrameId: 'top' }, { callFrameId: 'caller' }]);
        });
        it('does nothing if the debugger is not paused', async () => {
            const { debuggerModel, listener } = await setUpTarget();
            debuggerModel.invalidateScopeChains();
            sinon.assert.notCalled(listener);
        });
    });
    describe('ignoring sourcemaps', () => {
        it('ignores sourcemaps when DWARF symbols are present', () => {
            const connection = new MockCDPConnection();
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const sourceMapManager = debuggerModel.sourceMapManager();
            const attachSourceMapSpy = sinon.spy(sourceMapManager, 'attachSourceMap');
            const url = 'http://localhost/index.html';
            const sourceMapUrl = 'http://localhost/index.html.map';
            const debugSymbols = [{
                    type: "ExternalDWARF" /* Protocol.Debugger.DebugSymbolsType.ExternalDWARF */,
                    externalURL: 'http://localhost/index.dwp',
                }];
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url,
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: sourceMapUrl,
                hasSourceURL: false,
                length: 10,
                debugSymbols,
            }, target.sessionId);
            sinon.assert.notCalled(attachSourceMapSpy);
        });
        it('attaches sourcemaps when DWARF symbols are not present', () => {
            const connection = new MockCDPConnection();
            const target = universe.createTarget({ connection });
            const debuggerModel = target.model(SDK.DebuggerModel.DebuggerModel);
            const sourceMapManager = debuggerModel.sourceMapManager();
            const attachSourceMapSpy = sinon.spy(sourceMapManager, 'attachSourceMap');
            const url = 'http://localhost/index.html';
            const sourceMapUrl = 'http://localhost/index.html.map';
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url,
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: sourceMapUrl,
                hasSourceURL: false,
                length: 10,
            }, target.sessionId);
            sinon.assert.called(attachSourceMapSpy);
        });
    });
    describe('dispose', () => {
        const SCRIPT_URL = urlString `http://example.com/worker.js`;
        const SOURCE_MAP_URL = `${SCRIPT_URL}.map`;
        const SOURCE_MAP_LOAD_RESULT = {
            success: true,
            content: JSON.stringify({ version: 3, file: 'worker.js', mappings: '', sources: ['worker.ts'] }),
            errorDescription: { message: '', statusCode: 0, netError: 0, netErrorName: '', urlValid: true },
        };
        function createWorkerTarget(loadOverride) {
            const testUniverse = new TestUniverse({ pageResourceLoaderOptions: { loadOverride } });
            // Mirror production, where the bindings observe all debugger models and their source maps.
            void testUniverse.debuggerWorkspaceBinding;
            const connection = new MockCDPConnection();
            connection.setSuccessHandler('Debugger.enable', () => ({ debuggerId: 'worker-debugger' }));
            const frameTarget = testUniverse.createTarget({ connection });
            const workerTarget = testUniverse.createTarget({ type: SDK.Target.Type.Worker, parentTarget: frameTarget });
            const debuggerModel = workerTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(debuggerModel);
            connection.dispatchEvent('Debugger.scriptParsed', {
                scriptId: SCRIPT_ID_ONE,
                url: SCRIPT_URL,
                startLine: 0,
                startColumn: 0,
                endLine: 1,
                endColumn: 10,
                executionContextId: 1,
                hash: '',
                buildId: '',
                sourceMapURL: SOURCE_MAP_URL,
                hasSourceURL: false,
                length: 10,
            }, workerTarget.sessionId);
            const script = debuggerModel.scriptForId(SCRIPT_ID_ONE);
            assert.exists(script);
            return { workerTarget, debuggerModel, script };
        }
        it('drops scripts and detaches their source maps when the target is disposed', async () => {
            const { workerTarget, debuggerModel, script } = createWorkerTarget(async () => SOURCE_MAP_LOAD_RESULT);
            const sourceMapManager = debuggerModel.sourceMapManager();
            const sourceMap = await sourceMapManager.sourceMapForClientPromise(script);
            assert.exists(sourceMap);
            assert.strictEqual(sourceMapManager.sourceMapForClient(script), sourceMap);
            assert.deepEqual(debuggerModel.scripts(), [script]);
            workerTarget.dispose('test');
            assert.isEmpty(debuggerModel.scripts());
            assert.isNull(debuggerModel.scriptForId(SCRIPT_ID_ONE));
            assert.isEmpty(debuggerModel.scriptsForSourceURL(SCRIPT_URL));
            assert.isUndefined(sourceMapManager.sourceMapForClient(script));
            assert.isUndefined(sourceMapManager.clientForSourceMap(sourceMap));
        });
        it('does not attach source maps that finish loading after the target is disposed', async () => {
            const { promise: loadPromise, resolve: resolveLoad } = Promise.withResolvers();
            const { workerTarget, debuggerModel, script } = createWorkerTarget(() => loadPromise);
            const sourceMapManager = debuggerModel.sourceMapManager();
            const sourceMapAttached = sinon.spy();
            sourceMapManager.addEventListener(SDK.SourceMapManager.Events.SourceMapAttached, sourceMapAttached);
            const sourceMapPromise = sourceMapManager.sourceMapForClientPromise(script);
            workerTarget.dispose('test');
            resolveLoad(SOURCE_MAP_LOAD_RESULT);
            // The load itself still completes, but the result must not be attached to the disposed script.
            assert.exists(await sourceMapPromise);
            sinon.assert.notCalled(sourceMapAttached);
            assert.isUndefined(sourceMapManager.sourceMapForClient(script));
        });
    });
    describe('modelForDebuggerId', () => {
        setupLocaleHooks();
        function dispatchFrameNavigated(connection, sessionId) {
            connection.dispatchEvent('Page.frameNavigated', {
                frame: { ...FRAME, id: MAIN_FRAME_ID },
                type: "Navigation" /* Protocol.Page.NavigationType.Navigation */,
            }, sessionId);
        }
        it('only resyncs debuggerId for targets whose frame navigated', async () => {
            const connection = new MockCDPConnection();
            let frameDebuggerId = 'frame-debugger-1';
            let frameEnableCalls = 0;
            let workerEnableCalls = 0;
            connection.setSuccessHandler('Debugger.enable', (_request, sessionId) => {
                if (sessionId === 'worker') {
                    workerEnableCalls++;
                    return { debuggerId: 'worker-debugger-1' };
                }
                frameEnableCalls++;
                return { debuggerId: frameDebuggerId };
            });
            const frameTarget = universe.createTarget({
                id: 'main',
                name: 'main',
                type: SDK.Target.Type.FRAME,
                connection,
            });
            const workerTarget = universe.createTarget({
                id: 'worker',
                name: 'worker',
                type: SDK.Target.Type.Worker,
                parentTarget: frameTarget,
            });
            const frameDebuggerModel = frameTarget.model(SDK.DebuggerModel.DebuggerModel);
            const workerDebuggerModel = workerTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(frameDebuggerModel);
            assert.exists(workerDebuggerModel);
            await frameDebuggerModel.syncDebuggerId();
            await workerDebuggerModel.syncDebuggerId();
            frameEnableCalls = 0;
            workerEnableCalls = 0;
            frameDebuggerId = 'frame-debugger-2';
            dispatchFrameNavigated(connection, frameTarget.sessionId);
            const resolvedModel = await SDK.DebuggerModel.DebuggerModel.modelForDebuggerId(frameDebuggerId);
            assert.strictEqual(resolvedModel, frameDebuggerModel);
            assert.strictEqual(frameEnableCalls, 1);
            assert.strictEqual(workerEnableCalls, 0);
            assert.isNull(await SDK.DebuggerModel.DebuggerModel.modelForDebuggerId('frame-debugger-1'));
        });
        it('awaits in-flight debuggerId resync across concurrent modelForDebuggerId calls', async () => {
            const connection = new MockCDPConnection();
            let enableCalls = 0;
            let pendingEnable = null;
            connection.setSuccessHandler('Debugger.enable', () => {
                enableCalls++;
                return pendingEnable ?? { debuggerId: 'frame-debugger-initial' };
            });
            const frameTarget = universe.createTarget({
                id: 'main',
                name: 'main',
                type: SDK.Target.Type.FRAME,
                connection,
            });
            const frameDebuggerModel = frameTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(frameDebuggerModel);
            await frameDebuggerModel.syncDebuggerId();
            enableCalls = 0;
            const { promise: enablePromise, resolve: resolveEnable } = Promise.withResolvers();
            pendingEnable = enablePromise;
            const newDebuggerId = 'frame-debugger-concurrent';
            let firstLookup;
            let secondLookup;
            try {
                dispatchFrameNavigated(connection, frameTarget.sessionId);
                firstLookup = SDK.DebuggerModel.DebuggerModel.modelForDebuggerId(newDebuggerId);
                secondLookup = SDK.DebuggerModel.DebuggerModel.modelForDebuggerId(newDebuggerId);
                assert.strictEqual(enableCalls, 1);
                resolveEnable({ debuggerId: newDebuggerId });
                const [firstModel, secondModel] = await Promise.all([firstLookup, secondLookup]);
                assert.strictEqual(firstModel, frameDebuggerModel);
                assert.strictEqual(secondModel, frameDebuggerModel);
                assert.strictEqual(enableCalls, 1);
            }
            finally {
                resolveEnable({ debuggerId: newDebuggerId });
                await Promise.allSettled([firstLookup, secondLookup]);
            }
        });
        it('returns already-registered debuggerIds without waiting for pending resyncs', async () => {
            const connection = new MockCDPConnection();
            let pendingEnable = null;
            connection.setSuccessHandler('Debugger.enable', (_request, sessionId) => {
                if (sessionId === 'worker') {
                    return { debuggerId: 'worker-debugger-fast-path' };
                }
                return pendingEnable ?? { debuggerId: 'frame-debugger-fast-path-init' };
            });
            const frameTarget = universe.createTarget({
                id: 'main',
                name: 'main',
                type: SDK.Target.Type.FRAME,
                connection,
            });
            const workerTarget = universe.createTarget({
                id: 'worker',
                name: 'worker',
                type: SDK.Target.Type.Worker,
                parentTarget: frameTarget,
            });
            const frameDebuggerModel = frameTarget.model(SDK.DebuggerModel.DebuggerModel);
            const workerDebuggerModel = workerTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(frameDebuggerModel);
            assert.exists(workerDebuggerModel);
            await frameDebuggerModel.syncDebuggerId();
            await workerDebuggerModel.syncDebuggerId();
            const { promise: enablePromise, resolve: resolveEnable } = Promise.withResolvers();
            pendingEnable = enablePromise;
            const newDebuggerId = 'frame-debugger-fast-path-next';
            let pendingLookup;
            try {
                dispatchFrameNavigated(connection, frameTarget.sessionId);
                pendingLookup = SDK.DebuggerModel.DebuggerModel.modelForDebuggerId(newDebuggerId);
                const fastPathModel = await SDK.DebuggerModel.DebuggerModel.modelForDebuggerId('worker-debugger-fast-path');
                assert.strictEqual(fastPathModel, workerDebuggerModel);
            }
            finally {
                resolveEnable({ debuggerId: newDebuggerId });
                await Promise.allSettled([pendingLookup]);
            }
        });
        it('re-runs debuggerId resync when FrameNavigated fires during an in-flight resync', async () => {
            const connection = new MockCDPConnection();
            let enableCalls = 0;
            let nextResponse = {
                debuggerId: 'frame-debugger-initial-loop',
            };
            connection.setSuccessHandler('Debugger.enable', () => {
                enableCalls++;
                return nextResponse;
            });
            const frameTarget = universe.createTarget({
                id: 'main',
                name: 'main',
                type: SDK.Target.Type.FRAME,
                connection,
            });
            const frameDebuggerModel = frameTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(frameDebuggerModel);
            await frameDebuggerModel.syncDebuggerId();
            enableCalls = 0;
            const firstResync = Promise.withResolvers();
            const secondDebuggerId = 'frame-debugger-after-second-nav';
            nextResponse = firstResync.promise;
            let lookupPromise;
            try {
                dispatchFrameNavigated(connection, frameTarget.sessionId);
                lookupPromise = SDK.DebuggerModel.DebuggerModel.modelForDebuggerId(secondDebuggerId);
                assert.strictEqual(enableCalls, 1);
                // Fire a second navigation while the first syncDebuggerId() is still in flight.
                dispatchFrameNavigated(connection, frameTarget.sessionId);
                nextResponse = { debuggerId: secondDebuggerId };
                firstResync.resolve({ debuggerId: 'frame-debugger-after-first-nav' });
                const resolvedModel = await lookupPromise;
                assert.strictEqual(resolvedModel, frameDebuggerModel);
                assert.strictEqual(enableCalls, 2);
            }
            finally {
                firstResync.resolve({ debuggerId: secondDebuggerId });
                await Promise.allSettled([lookupPromise]);
            }
        });
        it('removes disposed targets from pending debuggerId resyncs', async () => {
            const connection = new MockCDPConnection();
            connection.setSuccessHandler('Debugger.enable', () => ({ debuggerId: 'frame-debugger-disposed' }));
            const frameTarget = universe.createTarget({
                id: 'main',
                name: 'main',
                type: SDK.Target.Type.FRAME,
                connection,
            });
            const frameDebuggerModel = frameTarget.model(SDK.DebuggerModel.DebuggerModel);
            assert.exists(frameDebuggerModel);
            await frameDebuggerModel.syncDebuggerId();
            const syncSpy = sinon.spy(frameDebuggerModel, 'syncDebuggerId');
            dispatchFrameNavigated(connection, frameTarget.sessionId);
            frameTarget.dispose('test');
            const resolvedModel = await SDK.DebuggerModel.DebuggerModel.modelForDebuggerId('unknown-debugger-id');
            assert.isNull(resolvedModel);
            sinon.assert.notCalled(syncSpy);
        });
    });
});
describe('DebuggerModel', () => {
    describe('selectSymbolSource', () => {
        const embeddedDwarfSymbols = { type: "EmbeddedDWARF" /* Protocol.Debugger.DebugSymbolsType.EmbeddedDWARF */, externalURL: '' };
        const externalDwarfSymbols = { type: "ExternalDWARF" /* Protocol.Debugger.DebugSymbolsType.ExternalDWARF */, externalURL: 'abc' };
        const sourceMapSymbols = { type: "SourceMap" /* Protocol.Debugger.DebugSymbolsType.SourceMap */, externalURL: 'abc' };
        let targetManager;
        beforeEach(() => {
            const universe = new TestUniverse();
            targetManager = universe.targetManager;
        });
        function testSelectSymbolSource(debugSymbols, expectedSymbolType, expectedWarning) {
            const devToolsConsole = targetManager.getConsole();
            const selectedSymbol = SDK.DebuggerModel.DebuggerModel.selectSymbolSource(debugSymbols, devToolsConsole);
            assert.isNotNull(selectedSymbol);
            assert.strictEqual(selectedSymbol.type, expectedSymbolType);
            const consoleMessages = devToolsConsole.messages();
            if (!expectedWarning) {
                assert.lengthOf(consoleMessages, 0);
                return;
            }
            assert.lengthOf(consoleMessages, 1);
            assert.deepEqual(consoleMessages[0].text, expectedWarning);
        }
        it('prioritizes external DWARF over all types', () => {
            const debugSymbols = [embeddedDwarfSymbols, externalDwarfSymbols, sourceMapSymbols];
            const expectedSelectedSymbol = "ExternalDWARF" /* Protocol.Debugger.DebugSymbolsType.ExternalDWARF */;
            const expectedWarning = 'Multiple debug symbols for script were found. Using ExternalDWARF';
            testSelectSymbolSource(debugSymbols, expectedSelectedSymbol, expectedWarning);
        });
        it('prioritizes embedded DWARF if source maps and embedded DWARF exist', () => {
            const debugSymbols = [embeddedDwarfSymbols, sourceMapSymbols];
            const expectedSymbolType = "EmbeddedDWARF" /* Protocol.Debugger.DebugSymbolsType.EmbeddedDWARF */;
            const expectedWarning = 'Multiple debug symbols for script were found. Using EmbeddedDWARF';
            testSelectSymbolSource(debugSymbols, expectedSymbolType, expectedWarning);
        });
        it('picks source maps if no DWARF is available', () => {
            const debugSymbols = [sourceMapSymbols];
            const expectedSymbolType = "SourceMap" /* Protocol.Debugger.DebugSymbolsType.SourceMap */;
            testSelectSymbolSource(debugSymbols, expectedSymbolType);
        });
        it('returns null if nothing is available', () => {
            const devToolsConsole = targetManager.getConsole();
            const selectedSymbol = SDK.DebuggerModel.DebuggerModel.selectSymbolSource([], devToolsConsole);
            assert.isNull(selectedSymbol);
            const consoleMessages = devToolsConsole.messages();
            assert.lengthOf(consoleMessages, 0);
        });
    });
    describe('sortAndMergeRanges', () => {
        function createRange(scriptId, startLine, startColumn, endLine, endColumn) {
            return {
                scriptId,
                start: { lineNumber: startLine, columnNumber: startColumn },
                end: { lineNumber: endLine, columnNumber: endColumn },
            };
        }
        function sortAndMerge(locationRange) {
            return SDK.DebuggerModel.sortAndMergeRanges(locationRange.concat());
        }
        function assertIsMaximallyMerged(locationRange) {
            for (let i = 1; i < locationRange.length; ++i) {
                const prev = locationRange[i - 1];
                const curr = locationRange[i];
                assert.isTrue(prev.scriptId <= curr.scriptId);
                if (prev.scriptId === curr.scriptId) {
                    assert.isTrue(prev.end.lineNumber <= curr.start.lineNumber);
                    if (prev.end.lineNumber === curr.start.lineNumber) {
                        assert.isTrue(prev.end.columnNumber <= curr.start.columnNumber);
                    }
                }
            }
        }
        it('can be reduced if equal', () => {
            const testRange = createRange(SCRIPT_ID_ONE, 0, 3, 3, 3);
            const locationRangesToBeReduced = [
                testRange,
                testRange,
            ];
            const reduced = sortAndMerge(locationRangesToBeReduced);
            assert.deepEqual(reduced, [testRange]);
            assertIsMaximallyMerged(reduced);
        });
        it('can be reduced if overlapping (multiple ranges)', () => {
            const locationRangesToBeReduced = [
                createRange(SCRIPT_ID_ONE, 0, 5, 5, 3),
                createRange(SCRIPT_ID_ONE, 0, 3, 3, 3),
                createRange(SCRIPT_ID_ONE, 5, 3, 10, 10),
                createRange(SCRIPT_ID_TWO, 5, 4, 10, 10),
            ];
            const locationRangesExpected = [
                createRange(SCRIPT_ID_ONE, 0, 3, 10, 10),
                locationRangesToBeReduced[3],
            ];
            const reduced = sortAndMerge(locationRangesToBeReduced);
            assert.deepEqual(reduced, locationRangesExpected);
            assertIsMaximallyMerged(reduced);
        });
        it('can be reduced if overlapping (same start, different end)', () => {
            const locationRangesToBeReduced = [
                createRange(SCRIPT_ID_ONE, 0, 5, 5, 3),
                createRange(SCRIPT_ID_ONE, 0, 5, 3, 3),
            ];
            const locationRangesExpected = [
                createRange(SCRIPT_ID_ONE, 0, 5, 5, 3),
            ];
            const reduced = sortAndMerge(locationRangesToBeReduced);
            assert.deepEqual(reduced, locationRangesExpected);
            assertIsMaximallyMerged(reduced);
        });
        it('can be reduced if overlapping (different start, same end)', () => {
            const locationRangesToBeReduced = [
                createRange(SCRIPT_ID_ONE, 0, 3, 5, 3),
                createRange(SCRIPT_ID_ONE, 0, 5, 5, 3),
            ];
            const locationRangesExpected = [
                createRange(SCRIPT_ID_ONE, 0, 3, 5, 3),
            ];
            const reduced = sortAndMerge(locationRangesToBeReduced);
            assert.deepEqual(reduced, locationRangesExpected);
            assertIsMaximallyMerged(reduced);
        });
        it('can be reduced if overlapping (start == other.end)', () => {
            const locationRangesToBeReduced = [
                createRange(SCRIPT_ID_ONE, 0, 3, 5, 3),
                createRange(SCRIPT_ID_ONE, 5, 3, 10, 3),
            ];
            const locationRangesExpected = [
                createRange(SCRIPT_ID_ONE, 0, 3, 10, 3),
            ];
            const reduced = sortAndMerge(locationRangesToBeReduced);
            assert.deepEqual(reduced, locationRangesExpected);
            assertIsMaximallyMerged(reduced);
        });
    });
});
//# sourceMappingURL=DebuggerModel.test.js.map