// Copyright 2022 The Chromium Authors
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
import { beforeEach, describe, it } from 'mocha';
import * as Platform from '../../core/platform/platform.js';
import * as SDK from '../../core/sdk/sdk.js';
import { setupLocaleHooks } from '../../testing/LocaleHelpers.js';
import { activate, getMainFrame, LOADER_ID, navigate } from '../../testing/ResourceTreeHelpers.js';
import { TestUniverse } from '../../testing/TestUniverse.js';
import * as Logs from '../logs/logs.js';
const { urlString } = Platform.DevToolsPath;
function url(input) {
    return urlString `${input}`;
}
describe('NetworkLog', () => {
    describe('initiatorInfoForRequest', () => {
        const { initiatorInfoForRequest } = Logs.NetworkLog.NetworkLog;
        it('uses the passed in initiator info if it exists', () => {
            const request = {
                initiator() {
                    return null;
                },
                redirectSource() {
                    return null;
                },
            };
            const existingInfo = {
                info: null,
                chain: null,
                request: undefined,
            };
            const info = initiatorInfoForRequest(request, existingInfo);
            assert.deepEqual(info, {
                type: "other" /* SDK.NetworkRequest.InitiatorType.OTHER */,
                url: Platform.DevToolsPath.EmptyUrlString,
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
            assert.deepEqual(info, existingInfo.info);
        });
        it('returns "other" if there is no initiator or redirect', () => {
            const request = {
                initiator() {
                    return null;
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "other" /* SDK.NetworkRequest.InitiatorType.OTHER */,
                url: Platform.DevToolsPath.EmptyUrlString,
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the redirect info if the request has a redirect', () => {
            const request = {
                initiator() {
                    return null;
                },
                redirectSource() {
                    return {
                        url() {
                            return url('http://localhost:3000/example.js');
                        },
                    };
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "redirect" /* SDK.NetworkRequest.InitiatorType.REDIRECT */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the initiator info if the initiator is the parser', () => {
            const request = {
                initiator() {
                    return {
                        type: "parser" /* Protocol.Network.InitiatorType.Parser */,
                        url: url('http://localhost:3000/example.js'),
                        lineNumber: 5,
                        columnNumber: 6,
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "parser" /* SDK.NetworkRequest.InitiatorType.PARSER */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: 5,
                columnNumber: 6,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the initiator info if the initiator is a script with a stack', () => {
            const request = {
                initiator() {
                    return {
                        type: "script" /* Protocol.Network.InitiatorType.Script */,
                        url: url('http://localhost:3000/example.js'),
                        stack: {
                            callFrames: [{
                                    functionName: 'foo',
                                    url: url('http://localhost:3000/example.js'),
                                    scriptId: 'script-id-1',
                                    lineNumber: 5,
                                    columnNumber: 6,
                                }],
                        },
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "script" /* SDK.NetworkRequest.InitiatorType.SCRIPT */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: 5,
                columnNumber: 6,
                scriptId: 'script-id-1',
                stack: {
                    callFrames: [{
                            functionName: 'foo',
                            url: url('http://localhost:3000/example.js'),
                            scriptId: 'script-id-1',
                            lineNumber: 5,
                            columnNumber: 6,
                        }],
                },
                initiatorRequest: null,
            });
        });
        it('deals with a nested stack and finds the top frame to use for the script-id', () => {
            const request = {
                initiator() {
                    return {
                        type: "script" /* Protocol.Network.InitiatorType.Script */,
                        url: url('http://localhost:3000/example.js'),
                        stack: {
                            parent: {
                                callFrames: [{
                                        functionName: 'foo',
                                        url: url('http://localhost:3000/example.js'),
                                        scriptId: 'script-id-1',
                                        lineNumber: 5,
                                        columnNumber: 6,
                                    }],
                            },
                            callFrames: [],
                        },
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "script" /* SDK.NetworkRequest.InitiatorType.SCRIPT */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: 5,
                columnNumber: 6,
                scriptId: 'script-id-1',
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the initiator info if the initiator is a script without a stack', () => {
            const request = {
                initiator() {
                    return {
                        type: "script" /* Protocol.Network.InitiatorType.Script */,
                        url: url('http://localhost:3000/example.js'),
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "script" /* SDK.NetworkRequest.InitiatorType.SCRIPT */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the info for a Preload request', () => {
            const request = {
                initiator() {
                    return {
                        type: "preload" /* Protocol.Network.InitiatorType.Preload */,
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "preload" /* SDK.NetworkRequest.InitiatorType.PRELOAD */,
                url: Platform.DevToolsPath.EmptyUrlString,
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
        it('returns the info for a Preflight request', () => {
            const PREFLIGHT_INITIATOR_REQUEST = {};
            const request = {
                initiator() {
                    return {
                        type: "preflight" /* Protocol.Network.InitiatorType.Preflight */,
                    };
                },
                preflightInitiatorRequest() {
                    return PREFLIGHT_INITIATOR_REQUEST;
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "preflight" /* SDK.NetworkRequest.InitiatorType.PREFLIGHT */,
                url: Platform.DevToolsPath.EmptyUrlString,
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: PREFLIGHT_INITIATOR_REQUEST,
            });
        });
        it('returns the info for a signed exchange request', () => {
            const request = {
                initiator() {
                    return {
                        type: "SignedExchange" /* Protocol.Network.InitiatorType.SignedExchange */,
                        url: url('http://localhost:3000/example.js'),
                    };
                },
                redirectSource() {
                    return null;
                },
            };
            const info = initiatorInfoForRequest(request);
            assert.deepEqual(info, {
                type: "signedExchange" /* SDK.NetworkRequest.InitiatorType.SIGNED_EXCHANGE */,
                url: url('http://localhost:3000/example.js'),
                lineNumber: undefined,
                columnNumber: undefined,
                scriptId: null,
                stack: null,
                initiatorRequest: null,
            });
        });
    });
});
describe('NetworkLog', () => {
    setupLocaleHooks();
    it('clears on main frame navigation', () => {
        const universe = new TestUniverse();
        const networkLog = universe.networkLog;
        const tabTarget = universe.createTarget({ type: SDK.Target.Type.TAB });
        const mainFrameTarget = universe.createTarget({ parentTarget: tabTarget });
        const mainFrame = getMainFrame(mainFrameTarget);
        const subframe = getMainFrame(universe.createTarget({ parentTarget: mainFrameTarget }));
        let networkLogResetEvents = 0;
        networkLog.addEventListener(Logs.NetworkLog.Events.Reset, () => ++networkLogResetEvents);
        navigate(subframe);
        assert.strictEqual(networkLogResetEvents, 0);
        navigate(mainFrame);
        assert.strictEqual(networkLogResetEvents, 1);
    });
    describe('on primary page changed', () => {
        let networkLog;
        let target;
        beforeEach(() => {
            const universe = new TestUniverse();
            universe.settings.resolve(SDK.SDKSettings.preserveNetworkLogSettingDescriptor).set(false);
            target = universe.createTarget();
            const networkManager = target.model(SDK.NetworkManager.NetworkManager);
            assert.exists(networkManager);
            networkLog = universe.networkLog;
            const networkDispatcher = new SDK.NetworkManager.NetworkDispatcher(networkManager);
            const requestWillBeSentEvent1 = { requestId: 'mockId1', request: { url: 'example.com' }, loaderId: LOADER_ID };
            networkDispatcher.requestWillBeSent(requestWillBeSentEvent1);
            const requestWillBeSentEvent2 = { requestId: 'mockId2', request: { url: 'foo.com' }, loaderId: 'OTHER_LOADER_ID' };
            networkDispatcher.requestWillBeSent(requestWillBeSentEvent2);
            assert.lengthOf(networkLog.requests(), 2);
        });
        it('discards requests with mismatched loaderId on navigation', () => {
            navigate(getMainFrame(target));
            assert.deepEqual(networkLog.requests().map(request => request.requestId()), ['mockId1']);
        });
        it('does not discard requests on prerender activation', () => {
            activate(target);
            assert.deepEqual(networkLog.requests().map(request => request.requestId()), ['mockId1', 'mockId2']);
        });
    });
    it('logs MessageGenerated warnings to ConsoleModel and associates them with the request', () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const universe = __addDisposableResource(env_1, new TestUniverse(), false);
            const target = universe.createTarget();
            const networkManager = target.model(SDK.NetworkManager.NetworkManager);
            const consoleModel = target.model(SDK.ConsoleModel.ConsoleModel);
            assert.exists(networkManager);
            assert.exists(consoleModel);
            assert.exists(universe.networkLog);
            const requestUrl = 'http://127.0.0.1:8000/inspector-protocol/network/resources/set-long-cookie.php?length=4097';
            const requestId = 'request-single';
            networkManager.dispatcher.requestWillBeSent({
                requestId,
                request: { url: requestUrl },
            });
            networkManager.dispatcher.responseReceivedExtraInfo({
                requestId,
                blockedCookies: [{
                        blockedReasons: ["NameValuePairExceedsMaxSize" /* Protocol.Network.SetCookieBlockedReason.NameValuePairExceedsMaxSize */],
                        cookieLine: 'a'.repeat(4097),
                    }],
                headers: {},
                resourceIPAddressSpace: "Loopback" /* Protocol.Network.IPAddressSpace.Loopback */,
                statusCode: 200,
            });
            networkManager.dispatcher.responseReceived({
                requestId,
                type: "Document" /* Protocol.Network.ResourceType.Document */,
                response: { url: requestUrl, headers: {} },
                hasExtraInfo: true,
            });
            const request = networkManager.dispatcher.requestForId(requestId);
            assert.exists(request);
            const messages = consoleModel.messages();
            assert.lengthOf(messages, 1);
            assert.strictEqual(messages[0].source, "network" /* Protocol.Log.LogEntrySource.Network */);
            assert.strictEqual(messages[0].level, "warning" /* Protocol.Log.LogEntryLevel.Warning */);
            assert.strictEqual(messages[0].messageText, '"Set-Cookie" header is ignored in response from URL: http://127.0.0.1:8000/inspector-protocol/network/resources/set-long-cookie.php?length=4097. The combined size of the name and value must be less than or equal to 4096 characters.');
            assert.strictEqual(Logs.NetworkLog.NetworkLog.requestForConsoleMessage(messages[0]), request);
        }
        catch (e_1) {
            env_1.error = e_1;
            env_1.hasError = true;
        }
        finally {
            __disposeResources(env_1);
        }
    });
});
//# sourceMappingURL=NetworkLog.test.js.map