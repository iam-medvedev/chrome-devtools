import type * as Mocha from 'mocha';
export declare function createTestIdMap(suite: Mocha.Suite): Map<Mocha.Test, string>;
export declare function checkForDuplicateTests(testIdMap: ReadonlyMap<Mocha.Test, string>): void;
export interface PruneSuiteOptions {
    testIds?: ReadonlySet<string>;
    skippedTests?: readonly string[];
}
export declare function pruneSuite(suite: Mocha.Suite, testIdMap: ReadonlyMap<Mocha.Test, string>, options?: PruneSuiteOptions): void;
export declare function duplicateTests(suite: Mocha.Suite, repetitions: number): void;
/**
 * Recursively shuffles nested suites and tests within `suite` using a single
 * deterministic PRNG stream derived from `seed`.
 */
export declare function shuffleSuite(suite: Mocha.Suite, seed: number): void;
