var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../front_end/panels/recorder/models/ConverterIds.ts
var ConverterIds_exports = {};
__export(ConverterIds_exports, {
  ConverterIds: () => ConverterIds
});
var ConverterIds = /* @__PURE__ */ ((ConverterIds2) => {
  ConverterIds2["JSON"] = "json";
  ConverterIds2["PUPPETEER"] = "puppeteer";
  ConverterIds2["PUPPETEER_FIREFOX"] = "puppeteer-firefox";
  ConverterIds2["REPLAY"] = "@puppeteer/replay";
  ConverterIds2["LIGHTHOUSE"] = "lighthouse";
  return ConverterIds2;
})(ConverterIds || {});

// ../../front_end/panels/recorder/models/NavigationGuard.ts
var NavigationGuard_exports = {};
__export(NavigationGuard_exports, {
  NavigationGuard: () => NavigationGuard,
  collectAllowedNavigations: () => collectAllowedNavigations,
  hasSubframeSteps: () => hasSubframeSteps,
  isDevToolsUrl: () => isDevToolsUrl,
  isNavigationAllowed: () => isNavigationAllowed
});
import * as Common from "../../../core/common/common.js";

// ../../front_end/panels/recorder/models/Schema.ts
var Schema_exports = {};
__export(Schema_exports, {
  AssertedEventType: () => AssertedEventType,
  SelectorType: () => SelectorType,
  StepType: () => StepType
});
import { AssertedEventType, SelectorType, StepType } from "../../../third_party/puppeteer-replay/puppeteer-replay.js";

// ../../front_end/panels/recorder/models/NavigationGuard.ts
var SESSION_ATTACHED = "sessionattached";
var NON_INTERACTIVE_STEP_TYPES = /* @__PURE__ */ new Set(["setViewport", "emulateNetworkConditions"]);
var REDIRECT_STATUS_CODES = /* @__PURE__ */ new Set([301, 302, 303, 307, 308]);
function isDevToolsUrl(url) {
  return Common.ParsedURL.schemeIs(url, "devtools:");
}
function addAllowedNavigation(allowed, url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  if (parsed.origin === "null") {
    allowed.urls.add(parsed.href);
  } else {
    allowed.origins.add(parsed.origin);
  }
}
function shouldAllowCurrentUrl(flow, currentUrl) {
  if (isDevToolsUrl(currentUrl)) {
    return true;
  }
  for (const step of flow.steps) {
    if ("target" in step && step.target && step.target !== "main") {
      continue;
    }
    if (step.type === "navigate") {
      return false;
    }
    if (!NON_INTERACTIVE_STEP_TYPES.has(step.type)) {
      return true;
    }
  }
  return true;
}
function hasOtherTargetStepBeforeNavigate(flow) {
  for (const step of flow.steps) {
    if ("target" in step && step.target && step.target !== "main") {
      return true;
    }
    if (step.type === StepType.Navigate) {
      return false;
    }
  }
  return false;
}
function isRedirectResponse(event) {
  if (event.responseStatusCode === void 0 || !REDIRECT_STATUS_CODES.has(event.responseStatusCode)) {
    return false;
  }
  const locationHeader = event.responseHeaders?.find((header) => header.name.toLowerCase() === "location");
  const locationValue = locationHeader?.value.trim();
  if (!locationValue) {
    return false;
  }
  try {
    new URL(locationValue, event.request.url);
    return true;
  } catch {
    return false;
  }
}
function isAttachmentResponse(event) {
  const status = event.responseStatusCode;
  if (status === void 0 || status < 200 || status > 299) {
    return false;
  }
  const dispositions = event.responseHeaders?.filter((header) => header.name.toLowerCase() === "content-disposition") ?? [];
  return dispositions.length === 1 && /^[ \t]*attachment[ \t]*(?:;|$)/i.test(dispositions[0].value);
}
function isSessionClosedError(err) {
  if (!(err instanceof Error)) {
    return false;
  }
  return err.name === "TargetCloseError" || err.message.includes("Session closed") || err.message.includes("Target closed") || err.message.includes("Session with given id not found");
}
function canHaveFrames(session) {
  try {
    const type = session.target()._getTargetInfo().type;
    return type === "iframe" || type === "page";
  } catch {
    return true;
  }
}
function oopifTargetUrl(frame, guardedPage) {
  if (frame.client === guardedPage.mainFrame().client) {
    return void 0;
  }
  try {
    const targetInfo = frame.client.target()._getTargetInfo();
    return targetInfo.type === "iframe" && targetInfo.targetId === frame._id ? targetInfo.url : void 0;
  } catch {
    return void 0;
  }
}
function collectAllowedNavigations(flow, currentUrl) {
  const allowed = { origins: /* @__PURE__ */ new Set(), urls: /* @__PURE__ */ new Set() };
  if (shouldAllowCurrentUrl(flow, currentUrl)) {
    addAllowedNavigation(allowed, currentUrl);
  }
  for (const step of flow.steps) {
    if (step.type === "navigate") {
      addAllowedNavigation(allowed, step.url);
    }
    if ("target" in step && typeof step.target === "string" && step.target !== "main") {
      addAllowedNavigation(allowed, step.target);
    }
    for (const event of step.assertedEvents ?? []) {
      if (event.url) {
        addAllowedNavigation(allowed, event.url);
      }
    }
  }
  return allowed;
}
function hasSubframeSteps(flow) {
  return flow.steps.some((step) => {
    const hasFrame = "frame" in step && Boolean(step.frame?.length);
    const hasTarget = "target" in step && Boolean(step.target) && step.target !== "main";
    return hasFrame || hasTarget;
  });
}
function isNavigationAllowed(url, allowed) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.origin === "null") {
    return allowed.urls.has(parsed.href);
  }
  return allowed.origins.has(parsed.origin);
}
var NavigationGuard = class {
  #allowedNavigations;
  #checkSubframes;
  /**
   * True if a step can send input to the page, or to a frame of the page,
   * before the page navigates.
   */
  #replayUsesCurrentPage;
  #onError;
  #guardedPages = /* @__PURE__ */ new Set();
  /** The pages for which the guard checked the documents from before the guard. */
  #checkedPages = /* @__PURE__ */ new Set();
  #guardedClients = /* @__PURE__ */ new Set();
  #prerenderClients = /* @__PURE__ */ new Set();
  #cleanups = [];
  #error;
  #disposed = false;
  /** Aborted when the guard has an error or is disposed. */
  #abortController = new AbortController();
  #stepTargetUrls = /* @__PURE__ */ new Set();
  #watchedBrowsers = /* @__PURE__ */ new Set();
  #errorOrDispose = Promise.withResolvers();
  /**
   * @param currentUrl The URL of the inspected page. It must come from the
   * target info of the browser process. Do not use `page.url()`, because
   * Puppeteer sets that value from CDP messages that the renderer writes.
   * @param onError The guard calls it each time it blocks a navigation or
   * cannot enable the interception.
   */
  constructor(flow, currentUrl, onError) {
    this.#allowedNavigations = collectAllowedNavigations(flow, currentUrl);
    this.#checkSubframes = hasSubframeSteps(flow);
    this.#replayUsesCurrentPage = shouldAllowCurrentUrl(flow, currentUrl) || hasOtherTargetStepBeforeNavigate(flow);
    this.#onError = onError;
  }
  /** The first error of the guard, if a navigation was blocked. */
  get error() {
    return this.#error;
  }
  /**
   * Resolves when the guard has an error or when `dispose()` is called. Use
   * it to stop a wait for an operation that the guard blocked.
   */
  get errorOrDisposePromise() {
    return this.#errorOrDispose.promise;
  }
  #block(url) {
    this.#error ??= new Error(`Navigation to ${url} is not allowed, because the recording does not contain its origin`);
    this.#abortController.abort();
    this.#errorOrDispose.resolve();
    this.#onError();
  }
  #failGuard(err) {
    const message = err instanceof Error ? err.message : String(err);
    this.#error ??= new Error(`Could not enable the navigation guard: ${message}`);
    this.#abortController.abort();
    this.#errorOrDispose.resolve();
    this.#onError();
  }
  /**
   * A failure to enable the interception on the session of `frame` can be
   * ignored if the session is closed, or if the frame is a subframe and the
   * guard does not check subframes.
   */
  #canIgnoreFailure(frame, guardedPage, err) {
    if (frame.client.detached || isSessionClosedError(err)) {
      return true;
    }
    return frame !== guardedPage.mainFrame() && !this.#checkSubframes;
  }
  async #guardClient(client, guardedPage) {
    if (this.#disposed || this.#guardedClients.has(client)) {
      return;
    }
    this.#guardedClients.add(client);
    const onRequestPaused = (event) => {
      const isInactivePrerender = this.#prerenderClients.has(client) && guardedPage.mainFrame().client !== client;
      const isSubframe = !isInactivePrerender && event.frameId !== guardedPage.mainFrame()._id;
      if (isSubframe && !this.#checkSubframes || isRedirectResponse(event) || isAttachmentResponse(event) || isNavigationAllowed(event.request.url, this.#allowedNavigations)) {
        void client.send("Fetch.continueRequest", { requestId: event.requestId }).catch(() => {
        });
        return;
      }
      this.#block(event.request.url);
      void client.send("Fetch.failRequest", { requestId: event.requestId, errorReason: "BlockedByClient" }).catch(() => {
      });
    };
    const onSessionAttached = (session) => {
      void this.#guardClient(session, guardedPage).catch((err) => {
        if (!this.#checkSubframes || session.detached || isSessionClosedError(err)) {
          return;
        }
        if (canHaveFrames(session)) {
          this.#failGuard(err);
        }
      });
    };
    client.on("Fetch.requestPaused", onRequestPaused);
    client.on(SESSION_ATTACHED, onSessionAttached);
    const cleanup = async () => {
      client.off(SESSION_ATTACHED, onSessionAttached);
      await client.send("Fetch.disable").catch(() => {
      });
      client.off("Fetch.requestPaused", onRequestPaused);
    };
    this.#cleanups.push(cleanup);
    try {
      await client.send(
        "Fetch.enable",
        { patterns: [{ urlPattern: "*", resourceType: "Document", requestStage: "Response" }] }
      );
    } catch (err) {
      this.#guardedClients.delete(client);
      const index = this.#cleanups.indexOf(cleanup);
      if (index !== -1) {
        this.#cleanups.splice(index, 1);
      }
      client.off(SESSION_ATTACHED, onSessionAttached);
      client.off("Fetch.requestPaused", onRequestPaused);
      throw err;
    }
  }
  // Finds the documents that loaded without a paused response.
  #checkFrameUrl(frame, guardedPage) {
    const isSubframe = frame !== guardedPage.mainFrame();
    if (isSubframe && !this.#checkSubframes) {
      return;
    }
    const url = this.#disallowedFrameUrl(frame, guardedPage);
    if (url !== void 0) {
      this.#block(url);
    }
  }
  /**
   * Returns a URL of `frame` that is from an origin that is not in the
   * recording, or undefined if there is no such URL. For the root frame of
   * an OOPIF, the guard checks `frame.url()` and the URL from the target
   * info, because a compromised renderer can forge `frame.url()`.
   */
  #disallowedFrameUrl(frame, guardedPage) {
    const urls = [frame.url(), oopifTargetUrl(frame, guardedPage)];
    return urls.find((url) => url !== void 0 && this.#isDisallowedUrl(url));
  }
  /**
   * Checks the document of a prerendered page from before the replay. A
   * response can arrive before the interception is on and commit later, and
   * Puppeteer does not report the navigations of a prerendered page. Thus the
   * guard reads the URL of the main frame from the session, now and for each
   * later commit. The URL of the target is empty until the page commits.
   */
  async #checkExistingPrerender(session, targetUrl) {
    const checkUrl = (url) => {
      if (!url || url.startsWith("about:") || url.startsWith("chrome-error:")) {
        return;
      }
      if (!isNavigationAllowed(url, this.#allowedNavigations)) {
        this.#block(url);
      }
    };
    const onFrameNavigated = (event) => {
      if (!event.frame.parentId) {
        checkUrl(event.frame.url);
      }
    };
    session.on("Page.frameNavigated", onFrameNavigated);
    this.#cleanups.push(async () => {
      session.off("Page.frameNavigated", onFrameNavigated);
    });
    try {
      await session.send("Page.enable");
      const tree = await session.send("Page.getFrameTree");
      checkUrl(tree?.frameTree?.frame.url ?? targetUrl);
    } catch (err) {
      if (!session.detached && !isSessionClosedError(err)) {
        this.#failGuard(err);
      }
    }
  }
  /**
   * Returns the prerendered pages of `guardedPage` that have a session. The
   * session of a prerendered page is a child of the tab session.
   * `browser.targets()` does not contain prerender targets, thus use the
   * child targets of the tab target.
   */
  #prerenderTargets(guardedPage) {
    const pageSession = guardedPage.mainFrame().client;
    const tabSession = pageSession.parentSession();
    if (!tabSession || tabSession === pageSession) {
      return [];
    }
    const tabTarget = tabSession.target();
    const result = [];
    for (const prerenderTarget of tabTarget._childTargets()) {
      const session = prerenderTarget._session();
      if (prerenderTarget._subtype() === "prerender" && session) {
        result.push({ session, url: prerenderTarget.url() });
      }
    }
    return result;
  }
  /**
   * Checks the documents that `guardedPage` has now: the frames and the
   * prerendered pages. They loaded without a check, and a step can send input
   * to them before they navigate. Checks each page one time only.
   */
  async #checkExistingDocuments(guardedPage) {
    if (this.#checkedPages.has(guardedPage)) {
      return;
    }
    this.#checkedPages.add(guardedPage);
    for (const frame of guardedPage.frames()) {
      this.#checkFrameUrl(frame, guardedPage);
    }
    for (const { session, url } of this.#prerenderTargets(guardedPage)) {
      if (this.#guardedClients.has(session)) {
        await this.#checkExistingPrerender(session, url);
      }
    }
  }
  /**
   * Enables the guard on all frames of `guardedPage`. The guard also checks
   * the URLs that the frames have now, if `checkExistingFrames` is true or if
   * a step can send input to the inspected page, or to a frame of the page,
   * before the page navigates.
   * A later call with `checkExistingFrames` set to true does this check for a
   * page that has the guard already.
   */
  async guardPage(guardedPage, checkExistingFrames) {
    if (this.#guardedPages.has(guardedPage)) {
      if (checkExistingFrames) {
        await this.#checkExistingDocuments(guardedPage);
      }
      return;
    }
    this.#guardedPages.add(guardedPage);
    const onFrameNavigated = (frame) => {
      void this.#guardClient(frame.client, guardedPage).catch((err) => {
        if (!this.#canIgnoreFailure(frame, guardedPage, err)) {
          this.#failGuard(err);
        }
      });
      this.#checkFrameUrl(frame, guardedPage);
    };
    guardedPage.on("framenavigated", onFrameNavigated);
    this.#cleanups.push(async () => {
      guardedPage.off("framenavigated", onFrameNavigated);
    });
    const pageSession = guardedPage.mainFrame().client;
    const tabSession = pageSession.parentSession();
    if (tabSession && tabSession !== pageSession) {
      const onPageSessionAttached = (session) => {
        this.#prerenderClients.add(session);
        void this.#guardClient(session, guardedPage).catch((err) => {
          if (!session.detached && !isSessionClosedError(err)) {
            this.#failGuard(err);
          }
        });
      };
      tabSession.on(SESSION_ATTACHED, onPageSessionAttached);
      this.#cleanups.push(async () => {
        tabSession.off(SESSION_ATTACHED, onPageSessionAttached);
      });
      for (const { session } of this.#prerenderTargets(guardedPage)) {
        this.#prerenderClients.add(session);
        try {
          await this.#guardClient(session, guardedPage);
        } catch (err) {
          if (!session.detached && !isSessionClosedError(err)) {
            this.#failGuard(err);
          }
        }
      }
    }
    for (const frame of guardedPage.frames()) {
      try {
        await this.#guardClient(frame.client, guardedPage);
      } catch (err) {
        if (frame === guardedPage.mainFrame() || !this.#canIgnoreFailure(frame, guardedPage, err)) {
          throw err;
        }
      }
    }
    if (checkExistingFrames || this.#replayUsesCurrentPage) {
      await this.#checkExistingDocuments(guardedPage);
    }
    await this.#removeHistory(
      guardedPage,
      /* navigateAwayIfDisallowed= */
      !checkExistingFrames
    );
  }
  /**
   * Returns true if the URL of a frame is from an origin that is not in the
   * recording. about: pages and the Chrome error page do not come from the
   * network.
   */
  #isDisallowedUrl(url) {
    if (!url || url.startsWith("about:") || url.startsWith("chrome-error:")) {
      return false;
    }
    return !isNavigationAllowed(url, this.#allowedNavigations);
  }
  /**
   * Removes the session history of `guardedPage`, if it can contain a
   * document with an origin that is not in the recording. Chrome does not
   * pause a response for a back/forward cache restore, thus `history.back()`
   * could show such a document from before the replay.
   *
   * The history reports only the URLs of main frames, and a restore reports
   * no navigation for subframes. Thus, if the guard checks subframes, it
   * always removes the history.
   *
   * If `navigateAwayIfDisallowed` is true and the current document has such
   * an origin, the page first navigates to about:blank, so that the history
   * does not contain this document. The guard does not change the page if it
   * has an error or is disposed, because the replay does not run then.
   *
   * The URL of the current document comes from the session history of the
   * browser process. `page.url()` and `frame.url()` come from CDP messages
   * that the renderer writes, and a compromised renderer can forge them:
   * - The guard does not use `page.url()`. A current document with an unknown
   *   URL is not allowed.
   * - If a step can send input to the current document, the guard stops the
   *   replay for a current document that is not allowed.
   *   `#checkExistingDocuments` cannot find this document if the renderer
   *   forges the URL of the main frame.
   * - If the guard checks subframes and no step uses the current page before
   *   the page navigates, the page always navigates to about:blank.
   * - If a step uses a frame of the current page first, the page must stay.
   *   The history does not report the URLs of subframes. In this case, the
   *   guard uses the target info for out-of-process iframes and `frame.url()`
   *   for the other subframes. See `#disallowedFrameUrl`.
   */
  async #removeHistory(guardedPage, navigateAwayIfDisallowed) {
    if (this.#error || this.#disposed) {
      return;
    }
    const client = guardedPage.mainFrame().client;
    const history = await client.send("Page.getNavigationHistory");
    if (this.#error || this.#disposed) {
      return;
    }
    const entries = history?.entries ?? [];
    const currentUrl = entries[history?.currentIndex ?? -1]?.url;
    if (currentUrl !== void 0 && isDevToolsUrl(currentUrl)) {
      return;
    }
    if (!navigateAwayIfDisallowed || this.#replayUsesCurrentPage) {
      if (currentUrl === void 0) {
        this.#failGuard(new Error("The session history has no current entry"));
        return;
      }
      if (this.#isDisallowedUrl(currentUrl)) {
        this.#block(currentUrl);
        return;
      }
    }
    if (!this.#checkSubframes && entries.length > 0 && entries.every((entry) => isNavigationAllowed(entry.url, this.#allowedNavigations))) {
      return;
    }
    const hasDisallowedDocument = currentUrl === void 0 || this.#isDisallowedUrl(currentUrl) || this.#checkSubframes && (!this.#replayUsesCurrentPage || guardedPage.frames().some((frame) => this.#disallowedFrameUrl(frame, guardedPage) !== void 0));
    if (navigateAwayIfDisallowed && hasDisallowedDocument) {
      await guardedPage.goto("about:blank");
      if (this.#error || this.#disposed) {
        return;
      }
    }
    await client.send("Page.resetNavigationHistory");
  }
  /**
   * Enables the guard on a page that a step targets. A page that is closed
   * cannot receive input, thus the guard ignores a failure for such a page.
   */
  async #guardStepTargetPage(targetPage) {
    try {
      await this.guardPage(
        targetPage,
        /* checkExistingFrames= */
        true
      );
    } catch (err) {
      if (!targetPage.isClosed() && !isSessionClosedError(err)) {
        throw err;
      }
    }
  }
  /**
   * Enables the guard on the page of `target`, and on each page that contains
   * a frame with the URL of `target` (for example, an OOPIF in a popup).
   */
  async #guardPagesOfTarget(browser, target) {
    const targetUrl = target.url();
    const targetPage = await target.page();
    if (targetPage) {
      await this.#guardStepTargetPage(targetPage);
    }
    for (const candidatePage of await browser.pages()) {
      if (candidatePage.url() === targetUrl || candidatePage.frames().some((frame) => frame.url() === targetUrl)) {
        await this.#guardStepTargetPage(candidatePage);
      }
    }
  }
  /**
   * Replay finds the target of a step separately, after `guardStepTarget`. In
   * the time between, a page can open a new target with the same URL. Thus
   * the guard also enables itself on each target that gets one of the step
   * target URLs later.
   */
  #watchStepTargets(browser) {
    if (this.#watchedBrowsers.has(browser)) {
      return;
    }
    this.#watchedBrowsers.add(browser);
    const onTarget = (target) => {
      if (this.#disposed || !this.#stepTargetUrls.has(target.url())) {
        return;
      }
      void this.#guardPagesOfTarget(browser, target).catch((err) => this.#failGuard(err));
    };
    browser.on("targetcreated", onTarget);
    browser.on("targetchanged", onTarget);
    this.#cleanups.push(async () => {
      browser.off("targetcreated", onTarget);
      browser.off("targetchanged", onTarget);
    });
  }
  /**
   * Enables the guard on each page that has the URL `targetUrl` or that
   * contains a frame with this URL (for example, an OOPIF in a popup). Waits
   * for a target with this URL for `timeout` milliseconds at most. The wait
   * stops when the guard has an error or is disposed.
   */
  async guardStepTarget(browser, targetUrl, timeout) {
    this.#stepTargetUrls.add(targetUrl);
    this.#watchStepTargets(browser);
    const signal = this.#abortController.signal;
    let target;
    try {
      target = await browser.waitForTarget((t) => t.url() === targetUrl, { timeout, signal });
    } catch (err) {
      if (signal.aborted) {
        return;
      }
      throw err;
    }
    await this.#guardPagesOfTarget(browser, target);
  }
  /** Disables the interception and removes all listeners. */
  async dispose() {
    this.#disposed = true;
    this.#abortController.abort();
    this.#errorOrDispose.resolve();
    for (const cleanup of this.#cleanups.splice(0)) {
      await cleanup();
    }
  }
};

// ../../front_end/panels/recorder/models/RecorderSettings.ts
var RecorderSettings_exports = {};
__export(RecorderSettings_exports, {
  RecorderSettings: () => RecorderSettings
});
import * as Common3 from "../../../core/common/common.js";
import * as i18n from "../../../core/i18n/i18n.js";

// ../../front_end/panels/recorder/models/RecordingPlayer.ts
var RecordingPlayer_exports = {};
__export(RecordingPlayer_exports, {
  Events: () => Events,
  PlayRecordingSpeed: () => PlayRecordingSpeed,
  RecordingPlayer: () => RecordingPlayer,
  ReplayResult: () => ReplayResult,
  defaultTimeout: () => defaultTimeout
});
import * as Common2 from "../../../core/common/common.js";
import * as SDK from "../../../core/sdk/sdk.js";
import * as PuppeteerService from "../../../services/puppeteer/puppeteer.js";
import * as PuppeteerReplay from "../../../third_party/puppeteer-replay/puppeteer-replay.js";
var PlayRecordingSpeed = /* @__PURE__ */ ((PlayRecordingSpeed2) => {
  PlayRecordingSpeed2["NORMAL"] = "normal";
  PlayRecordingSpeed2["SLOW"] = "slow";
  PlayRecordingSpeed2["VERY_SLOW"] = "very_slow";
  PlayRecordingSpeed2["EXTREMELY_SLOW"] = "extremely_slow";
  return PlayRecordingSpeed2;
})(PlayRecordingSpeed || {});
var speedDelayMap = {
  ["normal" /* NORMAL */]: 0,
  ["slow" /* SLOW */]: 500,
  ["very_slow" /* VERY_SLOW */]: 1e3,
  ["extremely_slow" /* EXTREMELY_SLOW */]: 2e3
};
var ReplayResult = /* @__PURE__ */ ((ReplayResult2) => {
  ReplayResult2["FAILURE"] = "Failure";
  ReplayResult2["SUCCESS"] = "Success";
  return ReplayResult2;
})(ReplayResult || {});
var defaultTimeout = 5e3;
function isPageTarget(target) {
  return isDevToolsUrl(target.url) || target.type === "page" || target.type === "background_page" || target.type === "webview";
}
function checkNavigationUrl(url) {
  const allowedSchemes = ["http:", "https:", "data:"];
  const isAllowed = allowedSchemes.some((scheme) => Common2.ParsedURL.schemeIs(url, scheme));
  if (!isAllowed && url !== "about:blank") {
    throw new Error(`Navigation to ${url} is not allowed, due to blocked schema`);
  }
}
var RecordingPlayer = class _RecordingPlayer extends Common2.ObjectWrapper.ObjectWrapper {
  userFlow;
  speed;
  timeout;
  breakpointIndexes;
  steppingOver = false;
  aborted = false;
  #stopResolver = Promise.withResolvers();
  #abortResolver = Promise.withResolvers();
  #runner;
  constructor(userFlow, {
    speed,
    breakpointIndexes = /* @__PURE__ */ new Set()
  }) {
    super();
    this.userFlow = userFlow;
    this.speed = speed;
    this.timeout = userFlow.timeout || defaultTimeout;
    this.breakpointIndexes = breakpointIndexes;
  }
  #resolveAndRefreshStopPromise() {
    this.#stopResolver.resolve();
    this.#stopResolver = Promise.withResolvers();
  }
  static async connectPuppeteer() {
    const rootTarget = SDK.TargetManager.TargetManager.instance().rootTarget();
    if (!rootTarget) {
      throw new Error("Could not find the root target");
    }
    const primaryPageTarget = SDK.TargetManager.TargetManager.instance().primaryPageTarget();
    if (!primaryPageTarget) {
      throw new Error("Could not find the primary page target");
    }
    const childTargetManager = primaryPageTarget.model(
      SDK.ChildTargetManager.ChildTargetManager
    );
    if (!childTargetManager) {
      throw new Error("Could not get childTargetManager");
    }
    const resourceTreeModel = primaryPageTarget.model(
      SDK.ResourceTreeModel.ResourceTreeModel
    );
    if (!resourceTreeModel) {
      throw new Error("Could not get resource tree model");
    }
    const mainFrame = resourceTreeModel.mainFrame;
    if (!mainFrame) {
      throw new Error("Could not find main frame");
    }
    const rootChildTargetManager = rootTarget.model(SDK.ChildTargetManager.ChildTargetManager);
    if (!rootChildTargetManager) {
      throw new Error("Could not find the child target manager class for the root target");
    }
    const connection = rootTarget.router()?.connection;
    if (!connection) {
      throw new Error("Expected root target to have a router");
    }
    const targetInfo = await childTargetManager.getTargetInfo();
    if (!targetInfo) {
      throw new Error("Could not get the target info of the primary page target");
    }
    const mainTargetId = targetInfo.targetId;
    const rootTargetId = await rootChildTargetManager.getParentTargetId();
    const { sessionId } = await rootTarget.targetAgent().invoke_attachToTarget({ targetId: rootTargetId, flatten: true });
    const { page, browser, puppeteerConnection } = await PuppeteerService.PuppeteerConnection.PuppeteerConnectionHelper.connectPuppeteerToConnectionViaTab(
      {
        connection,
        targetId: rootTargetId,
        sessionId,
        isPageTargetCallback: isPageTarget
      }
    );
    if (!page) {
      throw new Error("could not find main page!");
    }
    browser.on("targetdiscovered", (targetInfo2) => {
      if (targetInfo2.type !== "page") {
        return;
      }
      if (targetInfo2.targetId === mainTargetId) {
        return;
      }
      if (targetInfo2.openerId !== mainTargetId) {
        return;
      }
      void puppeteerConnection._createSession(
        targetInfo2,
        /* emulateAutoAttach= */
        true
      );
    });
    return {
      page,
      browser,
      connection: puppeteerConnection,
      targetUrl: targetInfo.url
    };
  }
  static async disconnectPuppeteer(browser) {
    try {
      const pages = await browser.pages();
      for (const page of pages) {
        const client = page._client();
        await client.send("Network.disable");
        await client.send("Page.disable");
        await client.send("Log.disable");
        await client.send("Performance.disable");
        await client.send("Runtime.disable");
        await client.send("Emulation.clearDeviceMetricsOverride");
        await client.send("Emulation.setAutomationOverride", { enabled: false });
        for (const frame of page.frames()) {
          const client2 = frame.client;
          await client2.send("Network.disable");
          await client2.send("Page.disable");
          await client2.send("Log.disable");
          await client2.send("Performance.disable");
          await client2.send("Runtime.disable");
          await client2.send("Emulation.setAutomationOverride", { enabled: false });
        }
      }
    } catch (err) {
      console.error("Error disconnecting Puppeteer", err.message);
    } finally {
      try {
        await browser.disconnect();
      } catch (err) {
        console.error("Error disconnecting Puppeteer", err.message);
      }
    }
  }
  async stop() {
    await Promise.race([this.#stopResolver.promise, this.#abortResolver.promise]);
  }
  get abortPromise() {
    return this.#abortResolver.promise;
  }
  abort() {
    this.aborted = true;
    this.#abortResolver.resolve();
    this.#runner?.abort();
  }
  disposeForTesting() {
    this.#stopResolver.resolve();
    this.#abortResolver.resolve();
  }
  continue() {
    this.steppingOver = false;
    this.#resolveAndRefreshStopPromise();
  }
  stepOver() {
    this.steppingOver = true;
    this.#resolveAndRefreshStopPromise();
  }
  updateBreakpointIndexes(breakpointIndexes) {
    this.breakpointIndexes = breakpointIndexes;
  }
  async play() {
    const { page, browser, connection, targetUrl } = await _RecordingPlayer.connectPuppeteer();
    const isDevToolsTarget = isDevToolsUrl(targetUrl);
    this.aborted = false;
    const player = this;
    const guard = new NavigationGuard(this.userFlow, targetUrl, () => {
      if (guard.error) {
        connection.blockPageInput(guard.error);
      }
      this.abort();
    });
    class ExtensionWithBreak extends PuppeteerReplay.PuppeteerRunnerExtension {
      #speed;
      constructor(browser2, page2, {
        timeout,
        speed
      }) {
        super(browser2, page2, { timeout });
        this.#speed = speed;
      }
      async beforeEachStep(step, flow) {
        const { resolve, promise } = Promise.withResolvers();
        player.dispatchEventToListeners("Step" /* STEP */, {
          step,
          resolve
        });
        await promise;
        const currentStepIndex = flow.steps.indexOf(step);
        const shouldStopAtCurrentStep = player.steppingOver || player.breakpointIndexes.has(currentStepIndex);
        const shouldWaitForSpeed = step.type !== "setViewport" && step.type !== "navigate" && !player.aborted;
        if (shouldStopAtCurrentStep) {
          player.dispatchEventToListeners("Stop" /* STOP */);
          await player.stop();
          player.dispatchEventToListeners("Continue" /* CONTINUE */);
        } else if (shouldWaitForSpeed) {
          await Promise.race([
            new Promise(
              (resolve2) => setTimeout(resolve2, speedDelayMap[this.#speed])
            ),
            player.abortPromise
          ]);
        }
      }
      async runStep(step, flow) {
        if (guard.error) {
          return;
        }
        if (isDevToolsTarget && (step.type === "setViewport" || step.type === "navigate")) {
          return;
        }
        if (step.type === "navigate") {
          checkNavigationUrl(step.url);
        }
        await this.page.bringToFront();
        if ("target" in step && step.target && step.target !== "main") {
          const timeout = step.timeout || flow?.timeout || this.timeout;
          await guard.guardStepTarget(this.browser, step.target, timeout);
        }
        if (guard.error || player.aborted) {
          return;
        }
        const stepPromise = super.runStep(step, flow);
        stepPromise.catch(() => {
        });
        await Promise.race([stepPromise, guard.errorOrDisposePromise]);
      }
    }
    const extension = new ExtensionWithBreak(browser, page, {
      timeout: this.timeout,
      speed: this.speed
    });
    let error;
    try {
      await guard.guardPage(
        page,
        /* checkExistingFrames= */
        false
      );
      this.#runner = await PuppeteerReplay.createRunner(this.userFlow, extension);
      if (!guard.error && !this.aborted) {
        await this.#runner.run();
      }
    } catch (err) {
      error = err;
    } finally {
      await guard.dispose();
      error = guard.error ?? error;
      if (error) {
        console.error("Replay error", error.message);
      }
      await _RecordingPlayer.disconnectPuppeteer(browser);
    }
    if (guard.error) {
      this.dispatchEventToListeners("Error" /* ERROR */, guard.error);
    } else if (this.aborted) {
      this.dispatchEventToListeners("Abort" /* ABORT */);
    } else if (error) {
      this.dispatchEventToListeners("Error" /* ERROR */, error);
    } else {
      this.dispatchEventToListeners("Done" /* DONE */);
    }
  }
};
var Events = /* @__PURE__ */ ((Events3) => {
  Events3["ABORT"] = "Abort";
  Events3["DONE"] = "Done";
  Events3["STEP"] = "Step";
  Events3["STOP"] = "Stop";
  Events3["ERROR"] = "Error";
  Events3["CONTINUE"] = "Continue";
  return Events3;
})(Events || {});

// ../../front_end/panels/recorder/models/RecorderSettings.ts
var UIStrings = {
  /**
   * @description This string is used to generate the default name for the create recording form in the Recorder panel.
   * The format is similar to the one used by macOS to generate names for screenshots. Both {DATE} and {TIME} are localized
   * using the current locale.
   * @example {2022-08-04} DATE
   * @example {10:32:48} TIME
   */
  defaultRecordingName: "Recording {DATE} at {TIME}"
};
var str_ = i18n.i18n.registerUIStrings(
  "panels/recorder/models/RecorderSettings.ts",
  UIStrings
);
var i18nString = i18n.i18n.getLocalizedString.bind(void 0, str_);
var RecorderSettings = class {
  #selectorAttribute = Common3.Settings.Settings.instance().createSetting(
    "recorder-selector-attribute",
    ""
  );
  #speed = Common3.Settings.Settings.instance().createSetting(
    "recorder-panel-replay-speed",
    "normal" /* NORMAL */
  );
  #replayExtension = Common3.Settings.Settings.instance().createSetting(
    "recorder-panel-replay-extension",
    ""
  );
  #selectorTypes = /* @__PURE__ */ new Map();
  #preferredCopyFormat = Common3.Settings.Settings.instance().createSetting(
    "recorder-preferred-copy-format",
    "json" /* JSON */
  );
  constructor() {
    for (const selectorType of Object.values(SelectorType)) {
      this.#selectorTypes.set(
        selectorType,
        Common3.Settings.Settings.instance().createSetting(
          `recorder-${selectorType}-selector-enabled`,
          true
        )
      );
    }
  }
  get selectorAttribute() {
    return this.#selectorAttribute.get();
  }
  set selectorAttribute(value) {
    this.#selectorAttribute.set(value);
  }
  get speed() {
    return this.#speed.get();
  }
  set speed(speed) {
    this.#speed.set(speed);
  }
  get replayExtension() {
    return this.#replayExtension.get();
  }
  set replayExtension(replayExtension) {
    this.#replayExtension.set(replayExtension);
  }
  get defaultTitle() {
    const now = /* @__PURE__ */ new Date();
    return i18nString(UIStrings.defaultRecordingName, {
      DATE: now.toLocaleDateString(),
      TIME: now.toLocaleTimeString()
    });
  }
  get defaultSelectors() {
    return Object.values(SelectorType).filter(
      (type) => this.getSelectorByType(type)
    );
  }
  getSelectorByType(type) {
    return this.#selectorTypes.get(type)?.get();
  }
  setSelectorByType(type, value) {
    this.#selectorTypes.get(type)?.set(value);
  }
  get preferredCopyFormat() {
    return this.#preferredCopyFormat.get();
  }
  set preferredCopyFormat(value) {
    this.#preferredCopyFormat.set(value);
  }
};

// ../../front_end/panels/recorder/models/RecorderShortcutHelper.ts
var RecorderShortcutHelper_exports = {};
__export(RecorderShortcutHelper_exports, {
  RecorderShortcutHelper: () => RecorderShortcutHelper
});
import * as UI from "../../../ui/legacy/legacy.js";
var RecorderShortcutHelper = class {
  #abortController;
  #timeoutId = null;
  #timeout;
  constructor(timeout = 200) {
    this.#timeout = timeout;
    this.#abortController = new AbortController();
  }
  #cleanInternals() {
    this.#abortController.abort();
    if (this.#timeoutId) {
      clearTimeout(this.#timeoutId);
    }
    this.#abortController = new AbortController();
  }
  #handleCallback(callback) {
    this.#cleanInternals();
    void callback();
  }
  handleShortcut(callback) {
    this.#cleanInternals();
    document.addEventListener(
      "keyup",
      (event) => {
        if (UI.KeyboardShortcut.KeyboardShortcut.eventHasCtrlEquivalentKey(event)) {
          this.#handleCallback(callback);
        }
      },
      { signal: this.#abortController.signal }
    );
    this.#timeoutId = setTimeout(
      () => this.#handleCallback(callback),
      this.#timeout
    );
  }
};

// ../../front_end/panels/recorder/models/RecordingSession.ts
var RecordingSession_exports = {};
__export(RecordingSession_exports, {
  Events: () => Events2,
  RecordingSession: () => RecordingSession
});
import * as Common4 from "../../../core/common/common.js";
import * as Platform from "../../../core/platform/platform.js";
import * as SDK3 from "../../../core/sdk/sdk.js";
import * as UI2 from "../../../ui/legacy/legacy.js";
import * as Util from "../util/util.js";

// ../../front_end/panels/recorder/models/SchemaUtils.ts
var SchemaUtils_exports = {};
__export(SchemaUtils_exports, {
  areSelectorsEqual: () => areSelectorsEqual,
  createEmulateNetworkConditionsStep: () => createEmulateNetworkConditionsStep,
  createViewportStep: () => createViewportStep,
  maxTimeout: () => maxTimeout,
  minTimeout: () => minTimeout,
  parse: () => parse2,
  parseStep: () => parseStep2
});
import * as PuppeteerReplay2 from "../../../third_party/puppeteer-replay/puppeteer-replay.js";
function createViewportStep(viewport) {
  return {
    type: StepType.SetViewport,
    width: viewport.clientWidth,
    height: viewport.clientHeight,
    // TODO read real parameters here
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    isLandscape: false
  };
}
function createEmulateNetworkConditionsStep(conditions) {
  return {
    type: StepType.EmulateNetworkConditions,
    download: conditions.download,
    upload: conditions.upload,
    latency: conditions.latency
  };
}
function areSelectorsEqual(stepA, stepB) {
  if ("selectors" in stepA && "selectors" in stepB) {
    return JSON.stringify(stepA.selectors) === JSON.stringify(stepB.selectors);
  }
  return !("selectors" in stepA) && !("selectors" in stepB);
}
var minTimeout = 1;
var maxTimeout = 3e4;
var parse2 = PuppeteerReplay2.parse;
var parseStep2 = PuppeteerReplay2.parseStep;

// ../../front_end/panels/recorder/models/SDKUtils.ts
var SDKUtils_exports = {};
__export(SDKUtils_exports, {
  evaluateInAllFrames: () => evaluateInAllFrames,
  findFrameIdByExecutionContext: () => findFrameIdByExecutionContext,
  findTargetByExecutionContext: () => findTargetByExecutionContext,
  getTargetFrameContext: () => getTargetFrameContext,
  getTargetName: () => getTargetName,
  isFrameTargetInfo: () => isFrameTargetInfo
});
import * as SDK2 from "../../../core/sdk/sdk.js";
function getTargetName(target) {
  if (SDK2.TargetManager.TargetManager.instance().primaryPageTarget() === target) {
    return "main";
  }
  return target.id() === "main" ? "main" : target.inspectedURL();
}
function getTargetFrameContext(target, frame) {
  const path = [];
  while (frame) {
    const parentFrame = frame.sameTargetParentFrame();
    if (!parentFrame) {
      break;
    }
    const childFrames = parentFrame.childFrames;
    const index = childFrames.indexOf(frame);
    path.unshift(index);
    frame = parentFrame;
  }
  return { target: getTargetName(target), frame: path };
}
async function evaluateInAllFrames(worldName, target, expression) {
  const runtimeModel = target.model(
    SDK2.RuntimeModel.RuntimeModel
  );
  const executionContexts = runtimeModel.executionContexts();
  const resourceTreeModel = target.model(
    SDK2.ResourceTreeModel.ResourceTreeModel
  );
  for (const frame of resourceTreeModel.frames()) {
    const executionContext = executionContexts.find(
      (context) => context.frameId === frame.id
    );
    if (!executionContext) {
      continue;
    }
    const { executionContextId } = await target.pageAgent().invoke_createIsolatedWorld({ frameId: frame.id, worldName });
    await target.runtimeAgent().invoke_evaluate({
      expression,
      includeCommandLineAPI: true,
      contextId: executionContextId
    });
  }
}
function findTargetByExecutionContext(targets, executionContextId) {
  for (const target of targets) {
    const runtimeModel = target.model(SDK2.RuntimeModel.RuntimeModel);
    if (!runtimeModel) {
      continue;
    }
    for (const context of runtimeModel.executionContexts()) {
      if (context.id === executionContextId) {
        return target;
      }
    }
  }
  return;
}
function findFrameIdByExecutionContext(targets, executionContextId) {
  for (const target of targets) {
    const runtimeModel = target.model(SDK2.RuntimeModel.RuntimeModel);
    if (!runtimeModel) {
      continue;
    }
    for (const context of runtimeModel.executionContexts()) {
      if (context.id === executionContextId && context.frameId !== void 0) {
        return context.frameId;
      }
    }
  }
  return;
}
var isFrameTargetInfo = (target) => {
  return target.type === "page" || target.type === "iframe";
};

// ../../front_end/panels/recorder/models/RecordingSession.ts
var formatAsJSLiteral = Platform.StringUtilities.formatAsJSLiteral;
var unrelatedNavigationTypes = /* @__PURE__ */ new Set([
  "typed",
  "address_bar",
  "auto_bookmark",
  "auto_subframe",
  "generated",
  "auto_toplevel",
  "reload",
  "keyword",
  "keyword_generated"
]);
var createShortcuts = (descriptors) => {
  const shortcuts = [];
  for (const shortcut of descriptors) {
    for (const key of shortcut) {
      const shortcutBase = { meta: false, ctrl: false, shift: false, alt: false, keyCode: -1 };
      const { keyCode, modifiers } = UI2.KeyboardShortcut.KeyboardShortcut.keyCodeAndModifiersFromKey(key);
      shortcutBase.keyCode = keyCode;
      const modifiersMap = UI2.KeyboardShortcut.Modifiers;
      shortcutBase.ctrl = Boolean(modifiers & modifiersMap.Ctrl.value);
      shortcutBase.meta = Boolean(modifiers & modifiersMap.Meta.value);
      shortcutBase.shift = Boolean(modifiers & modifiersMap.Shift.value);
      shortcutBase.shift = Boolean(modifiers & modifiersMap.Alt.value);
      if (shortcutBase.keyCode !== -1) {
        shortcuts.push(shortcutBase);
      }
    }
  }
  return shortcuts;
};
var evaluateInAllTargets = async (worldName, targets, expression) => {
  await Promise.all(targets.map((target) => evaluateInAllFrames(worldName, target, expression)));
};
var RecorderBinding = Object.freeze({
  addStep: "addStep",
  stopShortcut: "stopShortcut"
});
var RecordingSession = class _RecordingSession extends Common4.ObjectWrapper.ObjectWrapper {
  #target;
  #pageAgent;
  #targetAgent;
  #networkManager;
  #resourceTreeModel;
  #targets = /* @__PURE__ */ new Map();
  #lastNavigationEntryIdByTarget = /* @__PURE__ */ new Map();
  #lastNavigationHistoryByTarget = /* @__PURE__ */ new Map();
  #scriptIdentifiers = /* @__PURE__ */ new Map();
  #runtimeEventDescriptors = /* @__PURE__ */ new Map();
  #childTargetEventDescriptors = /* @__PURE__ */ new Map();
  #mutex = new Common4.Mutex.Mutex();
  #userFlow;
  #stepsPendingNavigationByTargetId = /* @__PURE__ */ new Map();
  #started = false;
  #selectorTypesToRecord = [];
  constructor(target, opts) {
    super();
    this.#target = target;
    this.#pageAgent = target.pageAgent();
    this.#targetAgent = target.targetAgent();
    this.#networkManager = SDK3.NetworkManager.MultitargetNetworkManager.instance();
    const resourceTreeModel = target.model(SDK3.ResourceTreeModel.ResourceTreeModel);
    if (!resourceTreeModel) {
      throw new Error("ResourceTreeModel is missing for the target: " + target.id());
    }
    this.#resourceTreeModel = resourceTreeModel;
    this.#target = target;
    this.#userFlow = { title: opts.title, selectorAttribute: opts.selectorAttribute, steps: [] };
    this.#selectorTypesToRecord = opts.selectorTypesToRecord;
  }
  /**
   * @returns - A deep copy of the session's current user flow.
   */
  cloneUserFlow() {
    return structuredClone(this.#userFlow);
  }
  /**
   * Overwrites the session's current user flow with the given one.
   *
   * This method will not dispatch an `recordingupdated` event.
   */
  overwriteUserFlow(flow) {
    this.#userFlow = structuredClone(flow);
  }
  async start() {
    if (this.#started) {
      throw new Error("The session has started");
    }
    this.#started = true;
    this.#networkManager.addEventListener(
      SDK3.NetworkManager.MultitargetNetworkManager.Events.CONDITIONS_CHANGED,
      this.#appendCurrentNetworkStep,
      this
    );
    await this.#appendInitialSteps();
    await this.#pageAgent.invoke_bringToFront();
    await this.#setUpTarget(this.#target);
  }
  async stop() {
    await this.#dispatchRecordingUpdate();
    void this.#mutex.acquire();
    await Promise.all([...this.#targets.values()].map(this.#tearDownTarget));
    this.#networkManager.removeEventListener(
      SDK3.NetworkManager.MultitargetNetworkManager.Events.CONDITIONS_CHANGED,
      this.#appendCurrentNetworkStep,
      this
    );
  }
  async #appendInitialSteps() {
    const mainFrame = this.#resourceTreeModel.mainFrame;
    if (!mainFrame) {
      throw new Error("Could not find mainFrame.");
    }
    if (this.#networkManager.networkConditions() !== SDK3.NetworkManager.NoThrottlingConditions) {
      this.#appendCurrentNetworkStep();
    }
    const { cssLayoutViewport } = await this.#target.pageAgent().invoke_getLayoutMetrics();
    this.#appendStep(createViewportStep(cssLayoutViewport));
    const history = await this.#resourceTreeModel.navigationHistory();
    if (history) {
      const entry = history.entries[history.currentIndex];
      this.#lastNavigationEntryIdByTarget.set(this.#target.id(), entry.id);
      this.#lastNavigationHistoryByTarget.set(this.#target.id(), history.entries.map((entry2) => entry2.id));
      this.#userFlow.steps.push({
        type: StepType.Navigate,
        url: entry.url,
        assertedEvents: [{ type: AssertedEventType.Navigation, url: entry.url, title: entry.title }]
      });
    } else {
      this.#userFlow.steps.push({
        type: StepType.Navigate,
        url: mainFrame.url,
        assertedEvents: [
          { type: AssertedEventType.Navigation, url: mainFrame.url, title: await this.#getDocumentTitle(this.#target) }
        ]
      });
    }
    void this.#dispatchRecordingUpdate();
  }
  async #getDocumentTitle(target) {
    const response = await target.runtimeAgent().invoke_evaluate({ expression: "document.title" });
    return response.result?.value || "";
  }
  #appendCurrentNetworkStep() {
    const networkConditions = this.#networkManager.networkConditions();
    this.#appendStep(createEmulateNetworkConditionsStep(networkConditions));
  }
  #updateTimeout;
  #updateListeners = [];
  #dispatchRecordingUpdate() {
    if (this.#updateTimeout) {
      clearTimeout(this.#updateTimeout);
    }
    this.#updateTimeout = setTimeout(() => {
      this.dispatchEventToListeners("recordingupdated" /* RECORDING_UPDATED */, structuredClone(this.#userFlow));
      this.#updateTimeout = void 0;
      for (const resolve of this.#updateListeners) {
        resolve();
      }
      this.#updateListeners.length = 0;
    }, 100);
    return new Promise((resolve) => {
      this.#updateListeners.push(resolve);
    });
  }
  get #previousStep() {
    return this.#userFlow.steps.slice(-1)[0];
  }
  /**
   * Contains keys that are pressed related to a change step.
   */
  #pressedChangeKeys = /* @__PURE__ */ new Set();
  /**
   * Shift-reduces a given step into the user flow.
   */
  #appendStep(step) {
    switch (step.type) {
      case "doubleClick": {
        for (let j = this.#userFlow.steps.length - 1; j > 0; j--) {
          const previousStep = this.#userFlow.steps[j];
          if (previousStep.type === "click") {
            step.selectors = previousStep.selectors;
            this.#userFlow.steps.splice(j, 1);
            break;
          }
        }
        break;
      }
      case "change": {
        const previousStep = this.#previousStep;
        if (!previousStep) {
          break;
        }
        switch (previousStep.type) {
          // Merging changes.
          case "change":
            if (!areSelectorsEqual(step, previousStep)) {
              break;
            }
            this.#userFlow.steps[this.#userFlow.steps.length - 1] = step;
            void this.#dispatchRecordingUpdate();
            return;
          // Ignore key downs resulting in inputs.
          case "keyDown":
            this.#pressedChangeKeys.add(previousStep.key);
            this.#userFlow.steps.pop();
            this.#appendStep(step);
            return;
        }
        break;
      }
      case "keyDown": {
        if (this.#pressedChangeKeys.has(step.key)) {
          return;
        }
        break;
      }
      case "keyUp": {
        if (this.#pressedChangeKeys.has(step.key)) {
          this.#pressedChangeKeys.delete(step.key);
          return;
        }
        break;
      }
    }
    this.#userFlow.steps.push(step);
    void this.#dispatchRecordingUpdate();
  }
  #handleBeforeUnload(context, sdkTarget) {
    const lastStep = this.#userFlow.steps[this.#userFlow.steps.length - 1];
    if (lastStep && !lastStep.assertedEvents?.find((event) => event.type === AssertedEventType.Navigation)) {
      const target = context.target || "main";
      const frameSelector = (context.frame || []).join(",");
      const lastStepTarget = lastStep.target || "main";
      const lastStepFrameSelector = (("frame" in lastStep ? lastStep.frame : []) || []).join(",");
      if (target === lastStepTarget && frameSelector === lastStepFrameSelector) {
        lastStep.assertedEvents = [{ type: AssertedEventType.Navigation }];
        this.#stepsPendingNavigationByTargetId.set(sdkTarget.id(), lastStep);
        void this.#dispatchRecordingUpdate();
      }
    }
  }
  #replaceUnloadWithNavigation(target, event) {
    const stepPendingNavigation = this.#stepsPendingNavigationByTargetId.get(target.id());
    if (!stepPendingNavigation) {
      return;
    }
    const step = stepPendingNavigation;
    if (!step.assertedEvents) {
      return;
    }
    const navigationEvent = step.assertedEvents.find((event2) => event2.type === AssertedEventType.Navigation);
    if (!navigationEvent || navigationEvent.url) {
      return;
    }
    navigationEvent.url = event.url;
    navigationEvent.title = event.title;
    void this.#dispatchRecordingUpdate();
  }
  #handleStopShortcutBinding(event) {
    const shortcutLength = Number(event.data.payload);
    for (let index = 0; index < shortcutLength - 1; index++) {
      this.#userFlow.steps.pop();
    }
    this.dispatchEventToListeners("recordingstopped" /* RECORDING_STOPPED */, structuredClone(this.#userFlow));
  }
  #receiveBindingCalled(target, event) {
    switch (event.data.name) {
      case RecorderBinding.stopShortcut:
        this.#handleStopShortcutBinding(event);
        return;
      case RecorderBinding.addStep:
        this.#handleAddStepBinding(target, event);
        return;
      default:
        return;
    }
  }
  #handleAddStepBinding(target, event) {
    const executionContextId = event.data.executionContextId;
    let frameId;
    const runtimeModel = target.model(SDK3.RuntimeModel.RuntimeModel);
    if (runtimeModel) {
      for (const context2 of runtimeModel.executionContexts()) {
        if (context2.id === executionContextId) {
          frameId = context2.frameId;
          break;
        }
      }
    }
    if (!frameId) {
      throw new Error("No execution context found for the binding call + " + JSON.stringify(event.data));
    }
    const step = JSON.parse(event.data.payload);
    const resourceTreeModel = target.model(SDK3.ResourceTreeModel.ResourceTreeModel);
    const frame = resourceTreeModel.frameForId(frameId);
    if (!frame) {
      throw new Error("Could not find frame.");
    }
    const context = getTargetFrameContext(target, frame);
    if (step.type === "beforeUnload") {
      this.#handleBeforeUnload(context, target);
      return;
    }
    switch (step.type) {
      case "change": {
        this.#appendStep({
          type: "change",
          value: step.value,
          selectors: step.selectors,
          frame: context.frame.length ? context.frame : void 0,
          target: context.target
        });
        break;
      }
      case "doubleClick": {
        this.#appendStep({
          type: "doubleClick",
          target: context.target,
          selectors: step.selectors,
          offsetY: step.offsetY,
          offsetX: step.offsetX,
          frame: context.frame.length ? context.frame : void 0,
          deviceType: step.deviceType,
          button: step.button
        });
        break;
      }
      case "click": {
        this.#appendStep({
          type: "click",
          target: context.target,
          selectors: step.selectors,
          offsetY: step.offsetY,
          offsetX: step.offsetX,
          frame: context.frame.length ? context.frame : void 0,
          duration: step.duration,
          deviceType: step.deviceType,
          button: step.button
        });
        break;
      }
      case "keyUp": {
        this.#appendStep({
          type: "keyUp",
          key: step.key,
          frame: context.frame.length ? context.frame : void 0,
          target: context.target
        });
        break;
      }
      case "keyDown": {
        this.#appendStep({
          type: "keyDown",
          frame: context.frame.length ? context.frame : void 0,
          target: context.target,
          key: step.key
        });
        break;
      }
      default:
        throw new Error("Unhandled client event");
    }
  }
  #getStopShortcuts() {
    const descriptors = UI2.ShortcutRegistry.ShortcutRegistry.instance().shortcutsForAction("chrome-recorder.start-recording").map((key) => key.descriptors.map((press) => press.key));
    return createShortcuts(descriptors);
  }
  static get #allowUntrustedEvents() {
    try {
      Common4.Settings.Settings.instance().settingForTest("untrusted-recorder-events");
      return true;
    } catch {
    }
    return false;
  }
  #setUpTarget = async (target) => {
    if (target.type() !== SDK3.Target.Type.FRAME) {
      return;
    }
    this.#targets.set(target.id(), target);
    const a11yModel = target.model(SDK3.AccessibilityModel.AccessibilityModel);
    Platform.assertNotNullOrUndefined(a11yModel);
    await a11yModel.resumeModel();
    await this.#addBindings(target);
    await this.#injectApplicationScript(target);
    const childTargetManager = target.model(SDK3.ChildTargetManager.ChildTargetManager);
    Platform.assertNotNullOrUndefined(childTargetManager);
    this.#childTargetEventDescriptors.set(target, [
      childTargetManager.addEventListener(
        SDK3.ChildTargetManager.Events.TARGET_CREATED,
        this.#receiveTargetCreated.bind(this, target)
      ),
      childTargetManager.addEventListener(
        SDK3.ChildTargetManager.Events.TARGET_DESTROYED,
        this.#receiveTargetClosed.bind(this, target)
      ),
      childTargetManager.addEventListener(
        SDK3.ChildTargetManager.Events.TARGET_INFO_CHANGED,
        this.#receiveTargetInfoChanged.bind(this, target)
      )
    ]);
    await Promise.all(childTargetManager.childTargets().map(this.#setUpTarget));
  };
  #tearDownTarget = async (target) => {
    const descriptors = this.#childTargetEventDescriptors.get(target);
    if (descriptors) {
      Common4.EventTarget.removeEventListeners(descriptors);
    }
    await this.#injectCleanUpScript(target);
    await this.#removeBindings(target);
  };
  async #addBindings(target) {
    const runtimeModel = target.model(SDK3.RuntimeModel.RuntimeModel);
    Platform.assertNotNullOrUndefined(runtimeModel);
    this.#runtimeEventDescriptors.set(
      target,
      [runtimeModel.addEventListener(
        SDK3.RuntimeModel.Events.BindingCalled,
        this.#receiveBindingCalled.bind(this, target)
      )]
    );
    await Promise.all(
      Object.values(RecorderBinding).map((name) => runtimeModel.addBinding({ name, executionContextName: Util.DEVTOOLS_RECORDER_WORLD_NAME }))
    );
  }
  async #removeBindings(target) {
    await Promise.all(Object.values(RecorderBinding).map((name) => target.runtimeAgent().invoke_removeBinding({ name })));
    const descriptors = this.#runtimeEventDescriptors.get(target);
    if (descriptors) {
      Common4.EventTarget.removeEventListeners(descriptors);
    }
  }
  async #injectApplicationScript(target) {
    const injectedScript = await Util.InjectedScript.get();
    const script = `
      ${injectedScript};DevToolsRecorder.startRecording({getAccessibleName, getAccessibleRole}, {
        debug: ${Util.isDebugBuild},
        allowUntrustedEvents: ${_RecordingSession.#allowUntrustedEvents},
        selectorTypesToRecord: ${JSON.stringify(this.#selectorTypesToRecord)},
        selectorAttribute: ${this.#userFlow.selectorAttribute ? formatAsJSLiteral(this.#userFlow.selectorAttribute) : void 0},
        stopShortcuts: ${JSON.stringify(this.#getStopShortcuts())},
      });
    `;
    const [{ identifier }] = await Promise.all([
      target.pageAgent().invoke_addScriptToEvaluateOnNewDocument(
        { source: script, worldName: Util.DEVTOOLS_RECORDER_WORLD_NAME, includeCommandLineAPI: true }
      ),
      evaluateInAllFrames(Util.DEVTOOLS_RECORDER_WORLD_NAME, target, script)
    ]);
    this.#scriptIdentifiers.set(target.id(), identifier);
  }
  async #injectCleanUpScript(target) {
    const scriptId = this.#scriptIdentifiers.get(target.id());
    if (!scriptId) {
      return;
    }
    await target.pageAgent().invoke_removeScriptToEvaluateOnNewDocument({ identifier: scriptId });
    await evaluateInAllTargets(
      Util.DEVTOOLS_RECORDER_WORLD_NAME,
      [...this.#targets.values()],
      "DevToolsRecorder.stopRecording()"
    );
  }
  #receiveTargetCreated(target, event) {
    void this.#handleEvent({ type: "targetCreated", event, target });
  }
  #receiveTargetClosed(_eventTarget, event) {
    const childTarget = this.#targets.get(event.data);
    if (childTarget) {
      void this.#handleEvent({ type: "targetClosed", event, target: childTarget });
    }
  }
  #receiveTargetInfoChanged(eventTarget, event) {
    const target = this.#targets.get(event.data.targetId) || eventTarget;
    void this.#handleEvent({ type: "targetInfoChanged", event, target });
  }
  #handleEvent(event) {
    return this.#mutex.run(async () => {
      try {
        if (Util.isDebugBuild) {
          console.time(`Processing ${JSON.stringify(event)}`);
        }
        switch (event.type) {
          case "targetClosed":
            await this.#handleTargetClosed(event);
            break;
          case "targetCreated":
            await this.#handleTargetCreated(event);
            break;
          case "targetInfoChanged":
            await this.#handleTargetInfoChanged(event);
            break;
        }
        if (Util.isDebugBuild) {
          console.timeEnd(`Processing ${JSON.stringify(event)}`);
        }
      } catch (err) {
        console.error("Error happened while processing recording events: ", err.message, err.stack);
      }
    });
  }
  async #handleTargetCreated(event) {
    if (event.event.data.type !== "page" && event.event.data.type !== "iframe") {
      return;
    }
    await this.#targetAgent.invoke_attachToTarget({ targetId: event.event.data.targetId, flatten: true });
    const target = SDK3.TargetManager.TargetManager.instance().targets().find((t) => t.id() === event.event.data.targetId);
    if (!target) {
      throw new Error("Could not find target.");
    }
    await this.#setUpTarget(target);
    window.dispatchEvent(new Event("recorderAttachedToTarget"));
  }
  async #handleTargetClosed(event) {
    const stepPendingNavigation = this.#stepsPendingNavigationByTargetId.get(event.target.id());
    if (stepPendingNavigation) {
      delete stepPendingNavigation.assertedEvents;
      this.#stepsPendingNavigationByTargetId.delete(event.target.id());
    }
  }
  async #handlePageNavigation(resourceTreeModel, target) {
    const history = await resourceTreeModel.navigationHistory();
    if (!history) {
      return false;
    }
    const entry = history.entries[history.currentIndex];
    const prevId = this.#lastNavigationEntryIdByTarget.get(target.id());
    if (prevId === entry.id) {
      return true;
    }
    this.#lastNavigationEntryIdByTarget.set(target.id(), entry.id);
    const lastHistory = this.#lastNavigationHistoryByTarget.get(target.id()) || [];
    this.#lastNavigationHistoryByTarget.set(target.id(), history.entries.map((entry2) => entry2.id));
    if (unrelatedNavigationTypes.has(entry.transitionType) || lastHistory.includes(entry.id)) {
      const stepPendingNavigation = this.#stepsPendingNavigationByTargetId.get(target.id());
      if (stepPendingNavigation) {
        delete stepPendingNavigation.assertedEvents;
        this.#stepsPendingNavigationByTargetId.delete(target.id());
      }
      this.#appendStep({
        type: StepType.Navigate,
        url: entry.url,
        assertedEvents: [{ type: AssertedEventType.Navigation, url: entry.url, title: entry.title }]
      });
    } else {
      this.#replaceUnloadWithNavigation(
        target,
        { type: AssertedEventType.Navigation, url: entry.url, title: entry.title }
      );
    }
    return true;
  }
  async #handleTargetInfoChanged(event) {
    if (event.event.data.type !== "page" && event.event.data.type !== "iframe") {
      return;
    }
    const target = event.target;
    const resourceTreeModel = target.model(SDK3.ResourceTreeModel.ResourceTreeModel);
    if (!resourceTreeModel) {
      throw new Error("ResourceTreeModel is missing in handleNavigation");
    }
    if (event.event.data.type === "iframe") {
      this.#replaceUnloadWithNavigation(
        target,
        { type: AssertedEventType.Navigation, url: event.event.data.url, title: await this.#getDocumentTitle(target) }
      );
    } else if (event.event.data.type === "page") {
      if (await this.#handlePageNavigation(resourceTreeModel, target)) {
        return;
      }
      await this.#waitForDOMContentLoadedWithTimeout(resourceTreeModel, 500);
      this.#replaceUnloadWithNavigation(
        target,
        { type: AssertedEventType.Navigation, url: event.event.data.url, title: await this.#getDocumentTitle(target) }
      );
    }
  }
  async #waitForDOMContentLoadedWithTimeout(resourceTreeModel, timeout) {
    const { resolve: resolver, promise: contentLoadedPromise } = Promise.withResolvers();
    const onDomContentLoaded = () => {
      resourceTreeModel.removeEventListener(SDK3.ResourceTreeModel.Events.DOMContentLoaded, onDomContentLoaded);
      resolver();
    };
    resourceTreeModel.addEventListener(SDK3.ResourceTreeModel.Events.DOMContentLoaded, onDomContentLoaded);
    await Promise.any([
      contentLoadedPromise,
      new Promise(
        (resolve) => setTimeout(
          () => {
            resourceTreeModel.removeEventListener(
              SDK3.ResourceTreeModel.Events.DOMContentLoaded,
              onDomContentLoaded
            );
            resolve();
          },
          timeout
        )
      )
    ]);
  }
};
var Events2 = /* @__PURE__ */ ((Events3) => {
  Events3["RECORDING_UPDATED"] = "recordingupdated";
  Events3["RECORDING_STOPPED"] = "recordingstopped";
  return Events3;
})(Events2 || {});

// ../../front_end/panels/recorder/models/RecordingSettings.ts
var RecordingSettings_exports = {};

// ../../front_end/panels/recorder/models/RecordingStorage.ts
var RecordingStorage_exports = {};
__export(RecordingStorage_exports, {
  RecordingStorage: () => RecordingStorage
});
import * as Common5 from "../../../core/common/common.js";
import * as Platform2 from "../../../core/platform/platform.js";
var instance = null;
var UUIDGenerator = class {
  next() {
    return crypto.randomUUID();
  }
};
var RecordingStorage = class _RecordingStorage {
  #recordingsSetting;
  #mutex = new Common5.Mutex.Mutex();
  #idGenerator = new UUIDGenerator();
  constructor() {
    this.#recordingsSetting = Common5.Settings.Settings.instance().createSetting(
      "recorder-recordings-ng",
      []
    );
  }
  clearForTest() {
    this.#recordingsSetting.set([]);
    this.#idGenerator = new UUIDGenerator();
  }
  setIdGeneratorForTest(idGenerator) {
    this.#idGenerator = idGenerator;
  }
  async upsertRecording(flow, storageName) {
    const release = await this.#mutex.acquire();
    try {
      const recordings = await this.#recordingsSetting.forceGet();
      flow.title = Platform2.StringUtilities.trimEndWithMaxLength(flow.title, 300);
      let recording = recordings.find(
        (recording2) => recording2.storageName === storageName
      );
      if (recording) {
        recording.flow = flow;
      } else {
        recording = {
          storageName: this.#idGenerator.next(),
          flow
        };
        recordings.push(recording);
      }
      this.#recordingsSetting.set(recordings);
      return recording;
    } finally {
      release();
    }
  }
  async deleteRecording(storageName) {
    const release = await this.#mutex.acquire();
    try {
      const recordings = await this.#recordingsSetting.forceGet();
      this.#recordingsSetting.set(
        recordings.filter((recording) => recording.storageName !== storageName)
      );
    } finally {
      release();
    }
  }
  getRecording(storageName) {
    const recordings = this.#recordingsSetting.get();
    return recordings.find(
      (recording) => recording.storageName === storageName
    );
  }
  getRecordings() {
    return this.#recordingsSetting.get();
  }
  static instance() {
    if (!instance) {
      instance = new _RecordingStorage();
    }
    return instance;
  }
};

// ../../front_end/panels/recorder/models/ScreenshotStorage.ts
var ScreenshotStorage_exports = {};
__export(ScreenshotStorage_exports, {
  ScreenshotStorage: () => ScreenshotStorage
});
import * as Common6 from "../../../core/common/common.js";
var instance2 = null;
var DEFAULT_MAX_STORAGE_SIZE = 50 * 1024 * 1024;
var ScreenshotStorage = class _ScreenshotStorage {
  #screenshotSettings;
  #screenshots;
  #maxStorageSize;
  constructor(maxStorageSize = DEFAULT_MAX_STORAGE_SIZE) {
    this.#screenshotSettings = Common6.Settings.Settings.instance().createSetting(
      "recorder-screenshots",
      []
    );
    this.#screenshots = this.#loadFromSettings();
    this.#maxStorageSize = maxStorageSize;
  }
  clear() {
    this.#screenshotSettings.set([]);
    this.#screenshots = /* @__PURE__ */ new Map();
  }
  getScreenshotForSection(recordingName, index) {
    const screenshot = this.#screenshots.get(
      this.#calculateKey(recordingName, index)
    );
    if (!screenshot) {
      return null;
    }
    this.#syncWithSettings(screenshot);
    return screenshot.data;
  }
  storeScreenshotForSection(recordingName, index, data) {
    const screenshot = { recordingName, index, data };
    this.#screenshots.set(this.#calculateKey(recordingName, index), screenshot);
    this.#syncWithSettings(screenshot);
  }
  deleteScreenshotsForRecording(recordingName) {
    for (const [key, entry] of this.#screenshots) {
      if (entry.recordingName === recordingName) {
        this.#screenshots.delete(key);
      }
    }
    this.#syncWithSettings();
  }
  #calculateKey(recordingName, index) {
    return `${recordingName}:${index}`;
  }
  #loadFromSettings() {
    const screenshots = /* @__PURE__ */ new Map();
    const data = this.#screenshotSettings.get();
    for (const item of data) {
      screenshots.set(this.#calculateKey(item.recordingName, item.index), item);
    }
    return screenshots;
  }
  #syncWithSettings(modifiedScreenshot) {
    if (modifiedScreenshot) {
      const key = this.#calculateKey(
        modifiedScreenshot.recordingName,
        modifiedScreenshot.index
      );
      this.#screenshots.delete(key);
      this.#screenshots.set(key, modifiedScreenshot);
    }
    const screenshots = [];
    let currentStorageSize = 0;
    for (const [key, screenshot] of Array.from(
      this.#screenshots.entries()
    ).reverse()) {
      if (currentStorageSize < this.#maxStorageSize) {
        currentStorageSize += screenshot.data.length;
        screenshots.push(screenshot);
      } else {
        this.#screenshots.delete(key);
      }
    }
    this.#screenshotSettings.set(screenshots.reverse());
  }
  static instance(opts = { forceNew: null, maxStorageSize: DEFAULT_MAX_STORAGE_SIZE }) {
    const { forceNew, maxStorageSize } = opts;
    if (!instance2 || forceNew) {
      instance2 = new _ScreenshotStorage(maxStorageSize);
    }
    return instance2;
  }
};

// ../../front_end/panels/recorder/models/ScreenshotUtils.ts
var ScreenshotUtils_exports = {};
__export(ScreenshotUtils_exports, {
  resizeScreenshot: () => resizeScreenshot,
  takeScreenshot: () => takeScreenshot
});
import * as SDK4 from "../../../core/sdk/sdk.js";
var SCREENSHOT_WIDTH = 160;
var SCREENSHOT_MAX_HEIGHT = 240;
async function captureScreenshot() {
  const mainTarget = SDK4.TargetManager.TargetManager.instance().primaryPageTarget();
  if (!mainTarget) {
    throw new Error("Could not find main target");
  }
  const { data } = await mainTarget.pageAgent().invoke_captureScreenshot({});
  if (!data) {
    return "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  }
  return "data:image/png;base64," + data;
}
async function resizeScreenshot(data) {
  const img = new Image();
  const imageLoaded = new Promise((resolve) => {
    img.onload = resolve;
  });
  img.src = data;
  await imageLoaded;
  const aspectRatio = img.width / img.height;
  const canvas = new OffscreenCanvas(
    SCREENSHOT_WIDTH,
    Math.min(
      SCREENSHOT_MAX_HEIGHT,
      SCREENSHOT_WIDTH / aspectRatio
    )
  );
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Could not create context.");
  }
  const bitmap = await createImageBitmap(img, {
    resizeWidth: SCREENSHOT_WIDTH,
    resizeQuality: "high"
  });
  context.drawImage(bitmap, 0, 0);
  const blob = await canvas.convertToBlob({ type: "image/png" });
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  return dataUrl;
}
async function takeScreenshot() {
  const data = await captureScreenshot();
  return await resizeScreenshot(data);
}

// ../../front_end/panels/recorder/models/Section.ts
var Section_exports = {};
__export(Section_exports, {
  buildSections: () => buildSections
});
function startNewSection(step) {
  const navigationEvent = step.assertedEvents?.find(
    (event) => event.type === "navigation"
  );
  if (step.type === "navigate") {
    return {
      title: navigationEvent?.title || "",
      url: step.url,
      steps: [],
      causingStep: step
    };
  }
  if (navigationEvent) {
    return {
      title: navigationEvent.title || "",
      url: navigationEvent.url || "",
      steps: []
    };
  }
  return null;
}
function buildSections(steps) {
  let currentSection = null;
  const sections = [];
  for (const step of steps) {
    if (currentSection) {
      currentSection.steps.push(step);
    } else if (step.type === "navigate") {
      currentSection = startNewSection(step);
      continue;
    } else {
      currentSection = { title: "Current page", url: "", steps: [step] };
    }
    const nextSection = startNewSection(step);
    if (nextSection) {
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = nextSection;
    }
  }
  if (currentSection && (!sections.length || currentSection.steps.length)) {
    sections.push(currentSection);
  }
  return sections;
}

// ../../front_end/panels/recorder/models/Tooltip.ts
var Tooltip_exports = {};
__export(Tooltip_exports, {
  getTooltipForActions: () => getTooltipForActions
});
import * as UI3 from "../../../ui/legacy/legacy.js";
function getTooltipForActions(translation, action) {
  let title = translation;
  const shortcuts = UI3.ShortcutRegistry.ShortcutRegistry.instance().shortcutsForAction(action);
  for (const shortcut of shortcuts) {
    title += ` - ${shortcut.title()}`;
  }
  return title;
}
export {
  ConverterIds_exports as ConverterIds,
  NavigationGuard_exports as NavigationGuard,
  RecorderSettings_exports as RecorderSettings,
  RecorderShortcutHelper_exports as RecorderShortcutHelper,
  RecordingPlayer_exports as RecordingPlayer,
  RecordingSession_exports as RecordingSession,
  RecordingSettings_exports as RecordingSettings,
  RecordingStorage_exports as RecordingStorage,
  SDKUtils_exports as SDKUtils,
  Schema_exports as Schema,
  SchemaUtils_exports as SchemaUtils,
  ScreenshotStorage_exports as ScreenshotStorage,
  ScreenshotUtils_exports as ScreenshotUtils,
  Section_exports as Section,
  Tooltip_exports as Tooltip
};
//# sourceMappingURL=models.js.map
