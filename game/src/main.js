// Emberfall's wiring: the canvas, the world, the input, the sound, and the
// fixed-step loop. With ?shot=start|play|frenzy|end it stages one deterministic
// scene, renders a single frame, and stops — that frame is the screenshot.
import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { makeWorld, reset, step } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

const world = makeWorld(seed);
world.audio = createAudio();
const input = createInput(canvas);
const status = document.getElementById('status');

function announce() {
  if (!status) return;
  const text = world.screen === 'title'
    ? 'Emberfall. Press space or click to begin.'
    : world.screen === 'over'
      ? `Game over. Final score ${world.score}. Best ${world.best}. Press R to play again.`
      : `Score ${world.score}. Lives ${world.lives}. Wave ${world.wave}.`;
  if (status.textContent !== text) status.textContent = text;
}

if (shot) {
  stageShot(shot, world);
  draw(ctx, world);
  announce();
  document.title = `Emberfall — ${shot}`;
} else {
  reset(world, seed);
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      step(world, STEP, input);
      acc -= STEP;
    }
    draw(ctx, world);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
