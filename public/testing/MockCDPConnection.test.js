// Copyright 2026 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import { assert } from 'chai';
import { describe, it } from 'mocha';
import * as ProtocolClient from '../core/protocol_client/protocol_client.js';
import { MockCDPConnection } from './MockCDPConnection.js';
describe('MockCDPConnection', () => {
    it('handles sync success results', async () => {
        const connection = new MockCDPConnection();
        connection.setSuccessHandler('Runtime.evaluate', params => {
            return { result: { type: 'number', value: params.expression.length } };
        });
        const response = await connection.send('Runtime.evaluate', { expression: '1 + 1' }, undefined);
        if ('error' in response) {
            throw new Error('Expected success, got error');
        }
        assert.deepEqual(response.result, { result: { type: 'number', value: 5 } });
    });
    it('handles async success results', async () => {
        const connection = new MockCDPConnection();
        const { promise: handlerCanFinish, resolve: finishHandler } = Promise.withResolvers();
        connection.setSuccessHandler('Runtime.evaluate', async (params) => {
            await handlerCanFinish;
            return { result: { type: 'number', value: params.expression.length } };
        });
        const responsePromise = connection.send('Runtime.evaluate', { expression: '1 + 1' }, undefined);
        finishHandler();
        const response = await responsePromise;
        if ('error' in response) {
            throw new Error('Expected success, got error');
        }
        assert.deepEqual(response.result, { result: { type: 'number', value: 5 } });
    });
    it('handles sync failure results', async () => {
        const connection = new MockCDPConnection();
        connection.setFailureHandler('Runtime.evaluate', _params => {
            return {
                code: ProtocolClient.CDPConnection.CDPErrorStatus.INVALID_REQUEST,
                message: 'Sync error',
            };
        });
        const response = await connection.send('Runtime.evaluate', { expression: '1 + 1' }, undefined);
        if ('result' in response) {
            throw new Error('Expected error, got success');
        }
        assert.strictEqual(response.error.message, 'Sync error');
        assert.strictEqual(response.error.code, ProtocolClient.CDPConnection.CDPErrorStatus.INVALID_REQUEST);
    });
    it('handles async failure results', async () => {
        const connection = new MockCDPConnection();
        const { promise: handlerCanFinish, resolve: finishHandler } = Promise.withResolvers();
        connection.setFailureHandler('Runtime.evaluate', async (_params) => {
            await handlerCanFinish;
            return {
                code: ProtocolClient.CDPConnection.CDPErrorStatus.INVALID_REQUEST,
                message: 'Async error',
            };
        });
        const responsePromise = connection.send('Runtime.evaluate', { expression: '1 + 1' }, undefined);
        finishHandler();
        const response = await responsePromise;
        if ('result' in response) {
            throw new Error('Expected error, got success');
        }
        assert.strictEqual(response.error.message, 'Async error');
        assert.strictEqual(response.error.code, ProtocolClient.CDPConnection.CDPErrorStatus.INVALID_REQUEST);
    });
    it('throws when overwriting a handler', () => {
        const connection = new MockCDPConnection();
        connection.setSuccessHandler('Runtime.evaluate', () => ({}));
        assert.throws(() => {
            connection.setSuccessHandler('Runtime.evaluate', () => ({}));
        }, 'MockCDPConnection already has a handler for Runtime.evaluate');
    });
    it('can clear a handler', async () => {
        const connection = new MockCDPConnection();
        connection.setSuccessHandler('Runtime.evaluate', () => ({}));
        connection.setHandler('Runtime.evaluate', null);
        const response = await connection.send('Runtime.evaluate', { expression: '1 + 1' }, undefined);
        if ('result' in response) {
            throw new Error('Expected error, got success');
        }
        assert.include(response.error.message, 'not stubbed');
    });
});
//# sourceMappingURL=MockCDPConnection.test.js.map