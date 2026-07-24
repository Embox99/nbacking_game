export const MODES = ['dual', 'triple', 'quad'] as const;
export type Mode = typeof MODES[number];

// Number of scored modalities per mode
export const MODE_MODALITIES: Record<Mode, number> = { dual: 2, triple: 3, quad: 4 };

export const isMode = (v: unknown): v is Mode =>
    typeof v === 'string' && (MODES as readonly string[]).includes(v);

// Non-negative integer within an inclusive upper bound
export const isCount = (v: unknown, max: number): v is number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;

// Score derived from raw counters, so the client cannot inflate it.
// Mirrors the client formula: hits / (hits + misses + falseAlarms).
// No matches to catch and no false alarms = perfect abstention.
export const modalityScore = (hits: number, misses: number, falseAlarms: number): number => {
    const denom = hits + misses + falseAlarms;
    return denom === 0 ? 100 : Math.round((hits / denom) * 100);
};

// Average of the active modalities for the given mode.
export const overallScore = (
    mode: Mode,
    position: number,
    audio: number,
    color: number,
    shape: number
): number => Math.round((position + audio + color + shape) / MODE_MODALITIES[mode]);
