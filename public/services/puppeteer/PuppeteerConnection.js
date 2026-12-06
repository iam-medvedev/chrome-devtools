// Copyright 2022 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
import * as ProtocolClient from '../../core/protocol_client/protocol_client.js';
import * as puppeteer from '../../third_party/puppeteer/puppeteer.js';
// Matches the ProtocolError found in node_modules/puppeteer-core/src/common/Errors.ts
class ProtocolError extends Error {
    code;
    data;
    constructor(message, code, data) {
        super(message);
        this.code = code;
        this.data = data;
        this.name = 'ProtocolError';
    }
}
/**
 * CDP commands that send input to a page, run script in a page, read objects
 * of a page, or navigate a page.
 */
const PAGE_INPUT_COMMANDS = new Set([
    'DOM.focus',
    'DOM.scrollIntoViewIfNeeded',
    'DOM.setFileInputFiles',
    'Page.navigate',
    'Page.navigateToHistoryEntry',
    'Page.reload',
    'Runtime.callFunctionOn',
    'Runtime.evaluate',
    'Runtime.getProperties',
]);
function isPageInputCommand(method) {
    return method.startsWith('Input.') || PAGE_INPUT_COMMANDS.has(method);
}
function isNonEmptyString(value) {
    return typeof value === 'string' && value.length > 0;
}
function isValidTargetInfo(targetInfo) {
    if (!targetInfo || typeof targetInfo !== 'object' || Array.isArray(targetInfo)) {
        return false;
    }
    const { targetId, type, url } = targetInfo;
    return isNonEmptyString(targetId) && isNonEmptyString(type) && typeof url === 'string';
}
/**
 * This class serves as a puppeteer.Connection while sending/receiving CDP messages
 * over DevTools' own SessionRouter.
 *
 * The only oddity is that we attached to a concrete target with a sessionId but make
 * it look to puppeteer like it's the default session (no session ID).
 *
 * Since we see all CDPEvents, we filter out the ones whose session we don't know about.
 */
export class PuppeteerConnectionAdapter extends puppeteer.Connection {
    #connection;
    #sessionId;
    #pageInputError;
    constructor(connection, sessionId) {
        if (!sessionId) {
            throw new Error('PuppeteerConnectionAdapter requires a non-empty sessionId');
        }
        // url is an empty string in this case parallel to:
        // https://github.com/puppeteer/puppeteer/blob/f63a123ecef86693e6457b07437a96f108f3e3c5/src/common/BrowserConnector.ts#L72
        // Pass a 'null' transport, it should never actually be used, otherwise we do something wrong overwriting connection.
        super('' /* url */, { close: () => undefined }, undefined /* delay */, undefined /* timeout */, undefined /* rawErrors */, undefined /* idGenerator */, () => undefined /* logger */);
        this.#connection = connection;
        this.#connection.observe(this);
        this.#sessionId = sessionId;
    }
    /**
     * Rejects with `error` all later commands that send input to a page, run
     * script in a page, or navigate a page. Other commands, for example the
     * commands that disable CDP domains, continue to work.
     */
    blockPageInput(error) {
        this.#pageInputError ??= error;
    }
    // eslint-disable-next-line @devtools/no-underscored-properties
    _rawSend(_callbacks, method, params, sessionId, 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    _options) {
        if (this.#pageInputError && typeof method === 'string' && isPageInputCommand(method)) {
            return Promise.reject(this.#pageInputError);
        }
        if (this._closed) {
            return Promise.reject(new ProtocolError(`Session with given id not found: ${sessionId ?? this.#sessionId}`, ProtocolClient.CDPConnection.CDPErrorStatus.SESSION_NOT_FOUND));
        }
        if (sessionId !== undefined && (!sessionId || sessionId === this.#sessionId || !this._sessions.has(sessionId))) {
            return Promise.reject(new ProtocolError(`Session with given id not found: ${sessionId}`, ProtocolClient.CDPConnection.CDPErrorStatus.SESSION_NOT_FOUND));
        }
        const targetSessionId = sessionId === undefined ? this.#sessionId : sessionId;
        return this.#connection
            .send(method, params, targetSessionId)
            .then(response => {
            if ('error' in response) {
                throw new ProtocolError(response.error.message, response.error.code, response.error.data);
            }
            return response.result;
        });
    }
    onEvent(event) {
        if (this._closed) {
            return;
        }
        const { sessionId } = event;
        let forwardedEvent = event;
        if (sessionId === this.#sessionId) {
            // Puppeteer is expecting to use the default session, but we give it a non-default session in #connection.
            // Replace that sessionId with undefined so Puppeteer treats it as default.
            forwardedEvent = { ...event, sessionId: undefined };
        }
        else if (!sessionId || !this._sessions.has(sessionId)) {
            // Ignore the root session, or sessions puppeteer doesn't know about.
            return;
        }
        if (forwardedEvent.method === 'Target.attachedToTarget') {
            const attachedParams = forwardedEvent.params;
            if (!this.#isValidChildSessionId(attachedParams?.sessionId, sessionId) ||
                !isValidTargetInfo(attachedParams?.targetInfo)) {
                return;
            }
        }
        void super.onMessage(JSON.stringify(forwardedEvent));
    }
    #isValidChildSessionId(childSessionId, parentSessionId) {
        if (!isNonEmptyString(childSessionId)) {
            return false;
        }
        if (childSessionId === this.#sessionId) {
            return false;
        }
        if (childSessionId === parentSessionId) {
            return false;
        }
        if (this._sessions.has(childSessionId)) {
            return false;
        }
        return true;
    }
    onDisconnect() {
        this.dispose();
    }
    dispose() {
        if (this._closed) {
            return;
        }
        super.dispose();
        this.#connection.unobserve(this);
        void this.#connection.send('Target.detachFromTarget', { sessionId: this.#sessionId }, this.#sessionId);
    }
}
export class PuppeteerConnectionHelper {
    static async connectPuppeteerToConnectionViaTab(options) {
        const { connection, targetId, sessionId, isPageTargetCallback } = options;
        const puppeteerConnection = new PuppeteerConnectionAdapter(connection, sessionId);
        const browserPromise = puppeteer.Browser._create(puppeteerConnection, [] /* contextIds */, false /* ignoreHTTPSErrors */, undefined /* defaultViewport */, undefined /* DownloadBehavior */, undefined /* process */, undefined /* closeCallback */, undefined /* targetFilterCallback */, target => isPageTargetCallback(target._getTargetInfo()), false /* waitForInitiallyDiscoveredTargets */, undefined /* networkEnabled */, undefined /* issuesEnabled */, undefined /* handleDevToolsAsPage */, undefined /* blocklist */, undefined /* allowlist */, () => undefined /* logger */);
        const [, browser] = await Promise.all([
            puppeteerConnection._createSession({ targetId }, /* emulateAutoAttach= */ true),
            browserPromise,
        ]);
        await browser.waitForTarget(t => t.type() === 'page' && !t.subtype());
        const pages = await browser.pages();
        return { page: pages[0], browser, puppeteerConnection };
    }
}
//# sourceMappingURL=PuppeteerConnection.js.map