// The screenshot scenes behind ?shot=start|play|frenzy|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot (chase the lowest catchable ember, keep clear of ash),
// so the frame is what a short game really looks like and the same seed
// always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { KIND_ASH, KIND_WILD } from './embers.js';
import { EVENT_OVER, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, reset, step } from './world.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const END_LIMIT_SECONDS = 600;
const FRENZY_LIMIT_SECONDS = 40;
/**
 * How far ahead, in seconds, the autopilot checks each way it could move: the
 * play scene's pilot looks well ahead and keeps all its lives; the end
 * scene's looks only a moment ahead, so it is caught out once the ash
 * thickens, as a hurried player is.
 */
const HORIZON_PLAY = 0.7;
const HORIZON_END = 0.25;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];

function fakeInput(direction) {
  return {
    left: direction < 0,
    right: direction > 0,
    mouseX: null,
    startPressed: () => false,
    restartPressed: () => false,
    pausePressed: () => false,
  };
}

/** Seconds until moving in `direction` runs the lantern into an ash-bomb. */
function timeToAsh(world, direction, horizon) {
  const player = world.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - player.width, Math.max(0, player.x + direction * PLAYER.speed * t));
    const centreX = x + player.width / 2;
    for (const ember of world.embers) {
      if (!ember.active || ember.kind !== KIND_ASH) continue;
      const y = ember.y + ember.speed * t;
      if (Math.abs(ember.x - centreX) < PLAYER.catchRadius && y > player.y - 30 && y < player.y + 30) return t;
    }
  }
  return Infinity;
}

/** Of the safe ways to move, the one toward the lowest catchable ember. */
function autopilot(world, horizon) {
  const player = world.player;
  let target = null;
  for (const ember of world.embers) {
    if (!ember.active || ember.kind === KIND_ASH) continue;
    if (target === null || ember.y > target.y) target = ember;
  }
  const centreX = player.x + player.width / 2;
  const wanted = target === null ? 0 : target.x > centreX + 10 ? 1 : target.x < centreX - 10 ? -1 : 0;
  const order = [wanted, 0, -1, 1];
  let best = 0;
  let bestTime = -1;
  for (const direction of order) {
    const time = timeToAsh(world, direction, horizon);
    if (time === Infinity) return direction;
    if (time > bestTime) {
      bestTime = time;
      best = direction;
    }
  }
  return best;
}

function startPlaying(world) {
  // The title screen's start is a real input edge; fake it here.
  step(world, STEP, {
    left: false,
    right: false,
    mouseX: null,
    startPressed: () => true,
    restartPressed: () => false,
    pausePressed: () => false,
  });
}

/**
 * Set `world` to the named scene and return the screen to draw. Unknown
 * names stage the title.
 */
export function stageShot(name, world) {
  reset(world, 1);
  if (name !== 'play' && name !== 'end' && name !== 'frenzy') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) step(world, STEP, fakeInput(0));
    return SCREEN_TITLE;
  }
  startPlaying(world);
  if (name === 'frenzy') {
    // Jump to wave 3, where wildfire spawns, and drop one right above the
    // lantern so the pilot catches it and the frenzy banner lights up.
    world.wave = 3;
    world.spawned = 0;
    const wild = { kind: KIND_WILD, x: world.player.x + 48, y: 120, radius: 13, speed: 200, sway: 10, phase: 0, spin: 0, active: true, splitAt: 0, splitDone: false };
    world.embers.push(wild);
    for (let i = 0; i < FRENZY_LIMIT_SECONDS / STEP; i += 1) {
      step(world, STEP, fakeInput(autopilot(world, HORIZON_PLAY)));
      if (world.frenzy > 0) break;
      if (world.screen === SCREEN_OVER) break;
    }
    if (world.frenzy > 0) {
      // Let the sky fill up again — the two fresh ash-bombs and the next
      // embers falling — so the frame shows the frenzy mid-flight, not the
      // empty instant the wildfire was caught.
      for (let i = 0; i < 4 / STEP; i += 1) {
        step(world, STEP, fakeInput(autopilot(world, HORIZON_PLAY)));
        if (world.screen === SCREEN_OVER) break;
      }
    }
    return world.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (step(world, STEP, fakeInput(autopilot(world, horizon))) & EVENT_OVER) break;
    if (name === 'end' && world.time > 300 && world.screen !== SCREEN_OVER) {
      // Safety net: a cautious pilot that will not die gets one life and an
      // ash-bomb dropped on its head, so the end scene always ends.
      world.lives = 1;
      const ash = { kind: KIND_ASH, x: world.player.x + 48, y: world.player.y - 60, radius: 13, speed: 200, sway: 0, phase: 0, spin: 0, active: true, splitAt: 0, splitDone: false };
      world.embers.push(ash);
    }
  }
  return world.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
}
