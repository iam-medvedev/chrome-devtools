// Copyright 2019 The Chromium Authors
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
import sinon from 'sinon';
import * as Common from './common.js';
describe('ObjectWrapper', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let obj;
    beforeEach(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        obj = new Common.ObjectWrapper.ObjectWrapper();
    });
    describe('event listeners', () => {
        it('adds event listeners', done => {
            obj.addEventListener('foo', () => {
                done();
            });
            obj.dispatchEventToListeners('foo');
        });
        it('reports event listeners correctly', () => {
            const callback = () => { };
            obj.addEventListener('foo', callback);
            assert.isTrue(obj.hasEventListeners('foo'));
            obj.removeEventListener('foo', callback);
            assert.isFalse(obj.hasEventListeners('foo'));
        });
        it('fires event listeners once', async () => {
            const fireOnce = obj.once('foo');
            obj.dispatchEventToListeners('foo');
            await fireOnce;
            assert.isFalse(obj.hasEventListeners('foo'));
        });
        it('fires event listeners multiple times', () => {
            let count = 0;
            const callback = () => {
                count++;
            };
            obj.addEventListener('foo', callback);
            obj.dispatchEventToListeners('foo');
            obj.dispatchEventToListeners('foo');
            assert.strictEqual(count, 2);
        });
        it('fires event listeners with data', done => {
            const callback = (evt) => {
                assert.strictEqual(evt.data.bar, 'baz');
                done();
            };
            obj.addEventListener('foo', callback);
            obj.dispatchEventToListeners('foo', { bar: 'baz' });
        });
        it('fires event listeners with source', done => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const callback = (evt) => {
                assert.strictEqual(evt.source, obj);
                done();
            };
            obj.addEventListener('foo', callback);
            obj.dispatchEventToListeners('foo');
        });
        it('handles removal of non-existent listener', () => {
            assert.doesNotThrow(() => {
                obj.removeEventListener('foo', () => { });
            });
        });
        it('handles dispatch of events with zero listeners', () => {
            assert.doesNotThrow(() => {
                obj.dispatchEventToListeners('foo');
            });
        });
        it('handle errors in sync event handlers', () => {
            const consoleError = sinon.stub(console, 'error');
            const callback = sinon.stub();
            const throwCallback = sinon.stub().throws('Sync throw');
            const callbackTwo = sinon.stub();
            obj.addEventListener('foo', callback);
            obj.addEventListener('foo', throwCallback);
            obj.addEventListener('foo', callbackTwo);
            obj.dispatchEventToListeners('foo');
            sinon.assert.calledOnce(callback);
            sinon.assert.calledOnce(throwCallback);
            sinon.assert.calledOnce(callbackTwo);
            sinon.assert.calledOnce(consoleError);
        });
        it('removes listener on scope exit when bound with `using`', () => {
            const callback = sinon.stub();
            const thisObj = {};
            {
                const env_1 = { stack: [], error: void 0, hasError: false };
                try {
                    const listener = __addDisposableResource(env_1, obj.addEventListener('foo', callback, thisObj), false);
                    assert.isTrue(obj.hasEventListeners('foo'));
                    obj.dispatchEventToListeners('foo');
                    sinon.assert.calledOnce(callback);
                    sinon.assert.calledOn(callback, thisObj);
                }
                catch (e_1) {
                    env_1.error = e_1;
                    env_1.hasError = true;
                }
                finally {
                    __disposeResources(env_1);
                }
            }
            assert.isFalse(obj.hasEventListeners('foo'));
            obj.dispatchEventToListeners('foo');
            sinon.assert.calledOnce(callback);
        });
        it('removes listeners registered with `DisposableStack.prototype.use()`', () => {
            const callbackOne = sinon.stub();
            const callbackTwo = sinon.stub();
            const stack = new DisposableStack();
            stack.use(obj.addEventListener('foo', callbackOne));
            stack.use(obj.addEventListener('bar', callbackTwo));
            obj.dispatchEventToListeners('foo');
            obj.dispatchEventToListeners('bar');
            sinon.assert.calledOnce(callbackOne);
            sinon.assert.calledOnce(callbackTwo);
            stack.dispose();
            assert.isFalse(obj.hasEventListeners('foo'));
            assert.isFalse(obj.hasEventListeners('bar'));
            obj.dispatchEventToListeners('foo');
            obj.dispatchEventToListeners('bar');
            sinon.assert.calledOnce(callbackOne);
            sinon.assert.calledOnce(callbackTwo);
        });
        it('remains backward-compatible with `Common.EventTarget.removeEventListeners()`', () => {
            const callback = sinon.stub();
            const descriptors = [obj.addEventListener('foo', callback)];
            assert.isTrue(obj.hasEventListeners('foo'));
            Common.EventTarget.removeEventListeners(descriptors);
            assert.lengthOf(descriptors, 0);
            assert.isFalse(obj.hasEventListeners('foo'));
            obj.dispatchEventToListeners('foo');
            sinon.assert.notCalled(callback);
        });
    });
});
//# sourceMappingURL=Object.test.js.map