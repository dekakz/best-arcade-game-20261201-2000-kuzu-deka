// The things that fall from the sky: embers to catch, gold to chase, splitters
// that burst, wildfire that pays double and calls down ash, and ash-bombs
// that cost a life. Each one is a plain record; this file only makes them,
// picks their kind, and moves them.
import { EMBER, FIELD } from './config.js';

export const KIND_EMBER = 'ember';
export const KIND_GOLD = 'gold';
export const KIND_SPLIT = 'split';
export const KIND_SHARD = 'shard';
export const KIND_WILD = 'wild';
export const KIND_ASH = 'ash';

export function makeEmber(random, kind, x) {
  const spec = EMBER[kind];
  return {
    kind,
    x,
    y: -20,
    radius: spec.radius,
    speed: spec.fallMin + random() * (spec.fallMax - spec.fallMin),
    sway: spec.sway * (0.5 + random()),
    phase: random() * Math.PI * 2,
    spin: random() * Math.PI * 2,
    active: true,
    splitAt: kind === KIND_SPLIT ? FIELD.height * (0.45 + random() * 0.25) : 0,
    splitDone: false,
  };
}

/** Roll one ember kind from the wave's chances. */
export function pickKind(random, tuning) {
  const roll = random();
  if (roll < tuning.ashChance) return KIND_ASH;
  if (roll < tuning.ashChance + tuning.wildChance) return KIND_WILD;
  if (roll < tuning.ashChance + tuning.wildChance + tuning.splitChance) return KIND_SPLIT;
  if (roll < tuning.ashChance + tuning.wildChance + tuning.splitChance + tuning.goldChance) return KIND_GOLD;
  return KIND_EMBER;
}

/**
 * Advance one ember a step. Returns 'split' when a splitter bursts at its
 * split height; the world then replaces it with three shards.
 */
export function stepEmber(ember, dt, time, wind, speedMul) {
  ember.y += ember.speed * speedMul * dt;
  ember.x += Math.sin(time * 1.6 + ember.phase) * ember.sway * dt + wind * dt * 0.4;
  ember.spin += dt * 2;
  if (ember.x < 8) ember.x = 8;
  if (ember.x > FIELD.width - 8) ember.x = FIELD.width - 8;
  if (ember.kind === KIND_SPLIT && !ember.splitDone && ember.y >= ember.splitAt) {
    ember.splitDone = true;
    return 'split';
  }
  return null;
}
