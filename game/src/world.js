// The game itself: title, play, wave clears, game over. One step advances
// the clock, spawns the wave's embers, moves the keeper, and settles every
// catch, drop and bomb. Scoring pays for risk: chained catches raise the
// multiplier, gold is worth five embers, and wildfire doubles everything
// for six seconds — at the price of two fresh ash-bombs.
import { EMBER, FIELD, GAME, PLAYER, waveTuning } from './config.js';
import { makeRandom } from './random.js';
import {
  KIND_ASH,
  KIND_GOLD,
  KIND_SHARD,
  KIND_SPLIT,
  KIND_WILD,
  makeEmber,
  pickKind,
  stepEmber,
} from './embers.js';
import { catches, makePlayer, stepPlayer } from './player.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const EVENT_OVER = 1;

export function makeWorld(seed = 1) {
  const world = {
    seed,
    random: makeRandom(seed),
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    lives: GAME.lives,
    wave: 1,
    combo: 0,
    multiplier: 1,
    frenzy: 0,
    time: 0,
    spawnTimer: 0.6,
    spawned: 0,
    embers: [],
    floats: [],
    wind: 0,
    windTimer: 0,
    flash: 0,
    deathNote: '',
    deaths: 0,
    wavesCleared: 0,
    clearTimer: 0,
    clearBonus: 0,
    paused: false,
    newBest: false,
    player: makePlayer(),
    audio: null,
  };
  return world;
}

/** Back to the title screen, keeping the best score and the audio. */
export function reset(world, seed = 1) {
  const best = world.best;
  const audio = world.audio;
  const fresh = makeWorld(seed);
  Object.assign(world, fresh);
  world.best = best;
  world.audio = audio;
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, life: 1.1 });
}

function spawnOne(world, tuning, kind, x) {
  const ember = makeEmber(world.random, kind || pickKind(world.random, tuning), x === undefined
    ? 40 + world.random() * (FIELD.width - 80)
    : x);
  world.embers.push(ember);
  return ember;
}

function startGame(world) {
  world.screen = SCREEN_PLAY;
  world.spawnTimer = 0.6;
  if (world.audio) world.audio.unlock();
}

function endGame(world) {
  world.screen = SCREEN_OVER;
  world.newBest = world.score > world.best;
  if (world.newBest) world.best = world.score;
  if (world.audio) world.audio.over();
}

function catchEmber(world, ember) {
  ember.active = false;
  world.player.glow = 1;
  if (ember.kind === KIND_ASH) {
    world.lives -= 1;
    world.deaths += 1;
    world.combo = 0;
    world.multiplier = 1;
    world.flash = 0.5;
    world.deathNote = 'ASH-BOMB! −1 LIFE';
    addFloat(world, ember.x, ember.y, 'ASH-BOMB!', '#ff5a4e');
    if (world.audio) world.audio.bomb();
    if (world.lives <= 0) endGame(world);
    return;
  }
  if (ember.kind === KIND_WILD) {
    world.frenzy = GAME.frenzySeconds;
    const points = EMBER.wild.points * world.multiplier;
    world.score += points;
    addFloat(world, ember.x, ember.y, `WILDFIRE! +${points}`, '#ff9d2e');
    const tuning = waveTuning(world.wave);
    spawnOne(world, tuning, KIND_ASH);
    spawnOne(world, tuning, KIND_ASH);
    if (world.audio) world.audio.frenzy();
    return;
  }
  world.combo += 1;
  world.multiplier = 1 + Math.min(Math.floor(world.combo / GAME.comboStep), GAME.maxMultiplier - 1);
  const points = EMBER[ember.kind].points * world.multiplier * (world.frenzy > 0 ? 2 : 1);
  world.score += points;
  addFloat(world, ember.x, ember.y, `+${points}`, ember.kind === KIND_GOLD ? '#ffd94d' : '#ffb37a');
  if (world.audio) {
    if (ember.kind === KIND_GOLD) world.audio.gold();
    else world.audio.catchEmber(world.combo);
  }
}

/**
 * One fixed step. `input` answers left/right/mouseX and the edge-triggered
 * start/restart/pause presses. Returns EVENT_OVER on the step the game ends.
 */
export function step(world, dt, input) {
  if (world.paused) {
    if (input.pausePressed()) world.paused = false;
    return 0;
  }
  if (world.screen === SCREEN_TITLE) {
    world.time += dt;
    // Ambient embers drift behind the title, never scored, never dangerous.
    world.spawnTimer -= dt;
    if (world.spawnTimer <= 0) {
      spawnOne(world, waveTuning(1), world.random() < 0.85 ? 'ember' : 'gold');
      world.spawnTimer = 0.55;
    }
    for (const ember of world.embers) {
      if (ember.active) stepEmber(ember, dt, world.time, 0, 1);
    }
    world.embers = world.embers.filter((ember) => ember.active && ember.y < FIELD.height + 24);
    if (input.startPressed()) startGame(world);
    return 0;
  }
  if (world.screen === SCREEN_OVER) {
    if (input.restartPressed() || input.startPressed()) {
      reset(world, world.seed);
      startGame(world);
    }
    return 0;
  }
  if (input.pausePressed()) {
    world.paused = true;
    return 0;
  }
  world.time += dt;
  if (world.frenzy > 0) world.frenzy -= dt;
  if (world.flash > 0) world.flash -= dt;
  if (world.clearTimer > 0) world.clearTimer -= dt;
  const tuning = waveTuning(world.wave);
  world.windTimer -= dt;
  if (world.windTimer <= 0) {
    world.wind = (world.random() * 2 - 1) * tuning.wind;
    world.windTimer = 2 + world.random() * 3;
  }
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.spawned < tuning.toClear) {
    spawnOne(world, tuning);
    world.spawned += 1;
    world.spawnTimer = tuning.spawnEvery * (0.7 + world.random() * 0.6);
  }
  stepPlayer(world.player, input, dt);
  const freshShards = [];
  for (const ember of world.embers) {
    if (!ember.active) continue;
    const burst = stepEmber(ember, dt, world.time, world.wind, tuning.speedMul);
    if (burst === 'split') {
      ember.active = false;
      for (const offset of [-26, 0, 26]) {
        const shard = makeEmber(world.random, KIND_SHARD, ember.x + offset);
        shard.y = ember.y;
        freshShards.push(shard);
      }
      continue;
    }
    if (catches(world.player, ember)) {
      catchEmber(world, ember);
      if (world.screen === SCREEN_OVER) return EVENT_OVER;
      continue;
    }
    if (ember.y > FIELD.height + 20) {
      ember.active = false;
      if (ember.kind !== KIND_ASH) {
        world.combo = 0;
        world.multiplier = 1;
      }
    }
  }
  world.embers.push(...freshShards);
  world.embers = world.embers.filter((ember) => ember.active && ember.y < FIELD.height + 24);
  for (const float of world.floats) {
    float.y -= 30 * dt;
    float.life -= dt;
  }
  world.floats = world.floats.filter((float) => float.life > 0);
  if (world.spawned >= tuning.toClear && world.embers.length === 0) {
    world.clearBonus = GAME.waveClearBonus * world.wave;
    world.score += world.clearBonus;
    world.wavesCleared += 1;
    world.clearTimer = 2.2;
    world.wave += 1;
    world.spawned = 0;
    world.spawnTimer = 1.4;
    if (world.audio) world.audio.waveClear();
  }
  return 0;
}
