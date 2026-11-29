import * as Common from '../../../core/common/common.js';
import type * as Platform from '../../../core/platform/platform.js';
import * as PuppeteerService from '../../../services/puppeteer/puppeteer.js';
import type * as puppeteer from '../../../third_party/puppeteer/puppeteer.js';
import type { Step, UserFlow } from './Schema.js';
export declare const enum PlayRecordingSpeed {
    NORMAL = "normal",
    SLOW = "slow",
    VERY_SLOW = "very_slow",
    EXTREMELY_SLOW = "extremely_slow"
}
export declare const enum ReplayResult {
    FAILURE = "Failure",
    SUCCESS = "Success"
}
export declare const defaultTimeout = 5000;
export declare class RecordingPlayer extends Common.ObjectWrapper.ObjectWrapper<EventTypes> {
    #private;
    userFlow: UserFlow;
    speed: PlayRecordingSpeed;
    timeout: number;
    breakpointIndexes: Set<number>;
    steppingOver: boolean;
    aborted: boolean;
    constructor(userFlow: UserFlow, { speed, breakpointIndexes, }: {
        speed: PlayRecordingSpeed;
        breakpointIndexes?: Set<number>;
    });
    static connectPuppeteer(): Promise<{
        page: puppeteer.Page;
        browser: puppeteer.Browser;
        connection: Pick<PuppeteerService.PuppeteerConnection.PuppeteerConnectionAdapter, 'blockPageInput'>;
        /**
         * The URL of the inspected page from Target.getTargetInfo. The browser
         * process sends this value. Use it for security checks, and not
         * `page.url()`: Puppeteer sets that value from CDP messages that the
         * renderer writes (Page.frameNavigated, Page.navigatedWithinDocument and
         * the Page.getFrameTree reply), and a compromised renderer can forge them.
         */
        targetUrl: Platform.DevToolsPath.UrlString;
    }>;
    static disconnectPuppeteer(browser: puppeteer.Browser): Promise<void>;
    stop(): Promise<void>;
    get abortPromise(): Promise<void>;
    abort(): void;
    disposeForTesting(): void;
    continue(): void;
    stepOver(): void;
    updateBreakpointIndexes(breakpointIndexes: Set<number>): void;
    play(): Promise<void>;
}
export declare const enum Events {
    ABORT = "Abort",
    DONE = "Done",
    STEP = "Step",
    STOP = "Stop",
    ERROR = "Error",
    CONTINUE = "Continue"
}
interface EventTypes {
    [Events.ABORT]: void;
    [Events.DONE]: void;
    [Events.STEP]: {
        step: Step;
        resolve: () => void;
    };
    [Events.STOP]: void;
    [Events.CONTINUE]: void;
    [Events.ERROR]: Error;
}
export {};
