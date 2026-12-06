/**
 * Returns a deterministic Mulberry32 PRNG producing floats in `[0, 1)`.
 */
export declare function createSeededRandom(seed: number): () => number;
/**
 * Shuffles `items` in place using Fisher-Yates and returns `items`.
 */
export declare function shuffleInPlace<T>(items: T[], random: () => number): T[];
/**
 * Derives an independent PRNG seed for suite shuffling from the user's `seed`
 * so file-order shuffling and suite-order shuffling do not cancel out. Uses
 * XOR rather than an additive offset because Mulberry32 advances its state by
 * a fixed additive step.
 */
export declare function deriveSuiteSeed(seed: number): number;
