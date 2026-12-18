import type { DatasetMode, EquityPolicy } from '../types';

export interface RpiInput {
  D: number;
  U: number;
  X: number;
  travelMedianMin: number | null;
}

export type RpiStatus = 'scored' | 'no-intervention' | 'evidence-review';

export interface RpiResult {
  status: RpiStatus;
  /** Unrounded RPI (0–100) when scored. */
  value: number | null;
  components: { V: number; G: number; T: number } | null;
  smallSample: boolean;
  reason: 'ok' | 'no-unmet-demand' | 'no-known-denominator' | 'travel-unknown';
}

export const DEFAULT_EQUITY_POLICY: EquityPolicy = {
  weights: { volume: 0.45, gap: 0.35, travel: 0.2 },
  volumeSaturation: 30,
  travelSaturationMin: 90,
  smallSampleThreshold: 5,
};

/**
 * Regional Priority Index:
 *   RPI = 100 × [wV·min(U/30,1) + wG·U/(D−X) + wT·min(medianTravel/90,1)]
 * No priority when U = 0. Missing denominator or travel → evidence review (never a zero score).
 */
export function computeRpi(input: RpiInput, policy: EquityPolicy = DEFAULT_EQUITY_POLICY): RpiResult {
  const known = input.D - input.X;
  const smallSample = known > 0 && known < policy.smallSampleThreshold;
  if (known <= 0) return { status: 'evidence-review', value: null, components: null, smallSample: false, reason: 'no-known-denominator' };
  if (input.U === 0) return { status: 'no-intervention', value: null, components: null, smallSample, reason: 'no-unmet-demand' };
  if (input.travelMedianMin === null || !Number.isFinite(input.travelMedianMin)) {
    return { status: 'evidence-review', value: null, components: null, smallSample, reason: 'travel-unknown' };
  }
  const V = Math.min(input.U / policy.volumeSaturation, 1);
  const G = input.U / known;
  const T = Math.min(input.travelMedianMin / policy.travelSaturationMin, 1);
  const w = policy.weights;
  const value = 100 * (w.volume * V + w.gap * G + w.travel * T);
  return { status: 'scored', value, components: { V, G, T }, smallSample, reason: 'ok' };
}

/**
 * Disclosure control: in real (reported) analytics, suppress non-zero cells below the threshold.
 * Synthetic demo groups may display exact counts with a label.
 */
export function discloseCount(count: number, mode: DatasetMode, threshold = 5): { value: number | null; suppressed: boolean } {
  if (mode === 'reported' && count > 0 && count < threshold) return { value: null, suppressed: true };
  return { value: count, suppressed: false };
}

export interface RankedPriority<T> {
  item: T;
  rpi: RpiResult;
  rank: number | null;
}

/** Rank scored groups by unrounded RPI (desc), then by stable key. Unscored groups receive no rank. */
export function rankPriorities<T>(items: readonly T[], rpiOf: (t: T) => RpiResult, keyOf: (t: T) => string): RankedPriority<T>[] {
  const all = items.map((item) => ({ item, rpi: rpiOf(item), rank: null as number | null }));
  const scored = all
    .filter((x) => x.rpi.status === 'scored')
    .sort((a, b) => (b.rpi.value as number) - (a.rpi.value as number) || keyOf(a.item).localeCompare(keyOf(b.item)));
  scored.forEach((x, i) => (x.rank = i + 1));
  const unscored = all.filter((x) => x.rpi.status !== 'scored').sort((a, b) => keyOf(a.item).localeCompare(keyOf(b.item)));
  return [...scored, ...unscored];
}
