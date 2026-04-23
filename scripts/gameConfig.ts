/**
 * All tunable game parameters.
 *
 * Units:
 * - Time: seconds (float)
 * - Vertical distance: screen heights (float). 1.0 = one full screen height.
 * - Horizontal distance: screen widths (float). 1.0 = one full screen width.
 * - Speed (vertical): screen heights per second (float).
 * - Speed (horizontal): screen widths per second (float).
 * - Percentage: 0–100 (float).
 * - Damping: 0–1 (float). Lower = floatier / smoother, higher = snappier.
 */

export const gameConfig = {
  // ── Casting Phase ───────────────────────────────
  castAnimationDuration: 2.0,

  // ── Diving Phase ────────────────────────────────
  divingDepth: 4.0,
  divingDuration: 3.0,

  // ── Fishing Phase: Creature Spawning ────────────
  creatureCountMin: 3,
  creatureCountMax: 8,
  creatureSpawnHeightMinPct: 20,
  creatureSpawnHeightMaxPct: 80,
  creatureSwimSpeedMin: 0.25,
  creatureSwimSpeedMax: 0.55,
  creatureBaseSizePct: 10,

  // ── Fishing Phase: Bite Mechanics ───────────────
  biteProbabilityMinPct: 20,
  biteProbabilityMaxPct: 50,
  biteDistancePct: 7,
  reactionWindowMin: 1,
  reactionWindowMax: 2,

  // ── Fishing Phase: Sinker ───────────────────────
  sinkerHorizontalRangePct: 30,
  sinkerHorizontalDriftSpeed: 0.08,
  sinkerRiseSpeed: 0.4,
  sinkerSinkSpeed: 0.25,
  sinkerDamping: 0.12,

  // ── Reeling In Phase ────────────────────────────
  reelingDepth: 4.0,
  reelingDuration: 6.0,
  reelingCreatureCount: 15,
  maxCatchCount: 10,
  maxCatchSpeedUpDuration: 1.5,
};
