// Emberfall tuning: every number that shapes the game lives here, so a wave
// rebalance is one edit, never a hunt through the logic.
export const FIELD = { width: 960, height: 600 };
export const STEP = 1 / 60;
export const PLAYER = {
  width: 96,
  height: 30,
  speed: 620,
  y: FIELD.height - 52,
  catchRadius: 62,
};
export const GAME = {
  lives: 3,
  frenzySeconds: 6,
  waveClearBonus: 100,
  comboStep: 8,
  maxMultiplier: 5,
};
export const EMBER = {
  ember: { points: 10, radius: 11, fallMin: 130, fallMax: 190, sway: 26 },
  gold: { points: 50, radius: 12, fallMin: 240, fallMax: 300, sway: 70 },
  split: { points: 15, radius: 12, fallMin: 150, fallMax: 200, sway: 40 },
  shard: { points: 5, radius: 7, fallMin: 170, fallMax: 230, sway: 55 },
  wild: { points: 25, radius: 13, fallMin: 170, fallMax: 220, sway: 30 },
  ash: { points: 0, radius: 13, fallMin: 150, fallMax: 210, sway: 34 },
};
/**
 * Wave n (1-based): how fast embers arrive and how nasty they get. Each wave
 * falls faster, spawns denser, blows harder, and hides more ash.
 */
export function waveTuning(wave) {
  return {
    spawnEvery: Math.max(0.38, 0.85 - wave * 0.06),
    speedMul: 1 + (wave - 1) * 0.09,
    wind: Math.min(46, (wave - 1) * 7),
    ashChance: Math.min(0.22, 0.05 + wave * 0.015),
    goldChance: 0.12,
    splitChance: wave >= 2 ? 0.1 : 0,
    wildChance: wave >= 3 ? 0.06 : 0,
    toClear: 12 + wave * 4,
  };
}
