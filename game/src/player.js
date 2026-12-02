// The Lantern Keeper: a brass lantern sliding along the bottom of the field.
// The mouse answers in the same frame; the arrow keys drive it at full speed.
// Its glow reaches wider than its body, and that glow is the catch zone.
import { FIELD, PLAYER } from './config.js';

export function makePlayer() {
  return {
    x: FIELD.width / 2 - PLAYER.width / 2,
    width: PLAYER.width,
    height: PLAYER.height,
    y: PLAYER.y,
    glow: 0,
  };
}

export function stepPlayer(player, input, dt) {
  if (input.mouseX !== null && input.mouseX !== undefined) {
    const target = input.mouseX * FIELD.width - player.width / 2;
    const diff = target - player.x;
    const maxStep = PLAYER.speed * 1.6 * dt;
    player.x += Math.max(-maxStep, Math.min(maxStep, diff));
  }
  if (input.left) player.x -= PLAYER.speed * dt;
  if (input.right) player.x += PLAYER.speed * dt;
  if (player.x < 0) player.x = 0;
  if (player.x > FIELD.width - player.width) player.x = FIELD.width - player.width;
  player.glow = Math.max(0, player.glow - dt * 3);
}

/** True when the ember's heart is inside the lantern's glow. */
export function catches(player, ember) {
  const centreX = player.x + player.width / 2;
  const centreY = player.y + 4;
  const dx = ember.x - centreX;
  const dy = ember.y - centreY;
  return Math.abs(dx) < PLAYER.catchRadius && dy > -30 && dy < 26;
}
