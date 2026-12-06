var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/services/puppeteer/PuppeteerConnection.ts
var PuppeteerConnection_exports = {};
__export(PuppeteerConnection_exports, {
  PuppeteerConnectionAdapter: () => PuppeteerConnectionAdapter,
  PuppeteerConnectionHelper: () => PuppeteerConnectionHelper
});
import * as ProtocolClient from "../../core/protocol_client/protocol_client.js";
import * as puppeteer from "../../third_party/puppeteer/puppeteer.js";
var ProtocolError = class extends Error {
  constructor(message, code, data) {
    super(message);
    this.code = code;
    this.data = data;
    this.name = "ProtocolError";
  }
  code;
  data;
};
var PAGE_INPUT_COMMANDS = /* @__PURE__ */ new Set([
  "DOM.focus",
  "DOM.scrollIntoViewIfNeeded",
  "DOM.setFileInputFiles",
  "Page.navigate",
  "Page.navigateToHistoryEntry",
  "Page.reload",
  "Runtime.callFunctionOn",
  "Runtime.evaluate",
  "Runtime.getProperties"
]);
function isPageInputCommand(method) {
  return method.startsWith("Input.") || PAGE_INPUT_COMMANDS.has(method);
}
function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}
function isValidTargetInfo(targetInfo) {
  if (!targetInfo || typeof targetInfo !== "object" || Array.isArray(targetInfo)) {
    return false;
  }
  const { targetId, type, url } = targetInfo;
  return isNonEmptyString(targetId) && isNonEmptyString(type) && typeof url === "string";
}
var PuppeteerConnectionAdapter = class extends puppeteer.Connection {
  #connection;
  #sessionId;
  #pageInputError;
  constructor(connection, sessionId) {
    if (!sessionId) {
      throw new Error("PuppeteerConnectionAdapter requires a non-empty sessionId");
    }
    super(
      "",
      { close: () => void 0 },
      void 0,
      void 0,
      void 0,
      void 0,
      () => void 0
    );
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
  _rawSend(_callbacks, method, params, sessionId, _options) {
    if (this.#pageInputError && typeof method === "string" && isPageInputCommand(method)) {
      return Promise.reject(this.#pageInputError);
    }
    if (this._closed) {
      return Promise.reject(new ProtocolError(
        `Session with given id not found: ${sessionId ?? this.#sessionId}`,
        ProtocolClient.CDPConnection.CDPErrorStatus.SESSION_NOT_FOUND
      ));
    }
    if (sessionId !== void 0 && (!sessionId || sessionId === this.#sessionId || !this._sessions.has(sessionId))) {
      return Promise.reject(new ProtocolError(
        `Session with given id not found: ${sessionId}`,
        ProtocolClient.CDPConnection.CDPErrorStatus.SESSION_NOT_FOUND
      ));
    }
    const targetSessionId = sessionId === void 0 ? this.#sessionId : sessionId;
    return this.#connection.send(
      method,
      params,
      targetSessionId
    ).then((response) => {
      if ("error" in response) {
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
      forwardedEvent = { ...event, sessionId: void 0 };
    } else if (!sessionId || !this._sessions.has(sessionId)) {
      return;
    }
    if (forwardedEvent.method === "Target.attachedToTarget") {
      const attachedParams = forwardedEvent.params;
      if (!this.#isValidChildSessionId(attachedParams?.sessionId, sessionId) || !isValidTargetInfo(attachedParams?.targetInfo)) {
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
    void this.#connection.send("Target.detachFromTarget", { sessionId: this.#sessionId }, this.#sessionId);
  }
};
var PuppeteerConnectionHelper = class {
  static async connectPuppeteerToConnectionViaTab(options) {
    const { connection, targetId, sessionId, isPageTargetCallback } = options;
    const puppeteerConnection = new PuppeteerConnectionAdapter(connection, sessionId);
    const browserPromise = puppeteer.Browser._create(
      puppeteerConnection,
      [],
      false,
      void 0,
      void 0,
      void 0,
      void 0,
      void 0,
      (target) => isPageTargetCallback(
        target._getTargetInfo()
      ),
      false,
      void 0,
      void 0,
      void 0,
      void 0,
      void 0,
      () => void 0
    );
    const [, browser] = await Promise.all([
      puppeteerConnection._createSession(
        { targetId },
        /* emulateAutoAttach= */
        true
      ),
      browserPromise
    ]);
    await browser.waitForTarget((t) => t.type() === "page" && !t.subtype());
    const pages = await browser.pages();
    return { page: pages[0], browser, puppeteerConnection };
  }
};
export {
  PuppeteerConnection_exports as PuppeteerConnection
};
//# sourceMappingURL=puppeteer.js.map
