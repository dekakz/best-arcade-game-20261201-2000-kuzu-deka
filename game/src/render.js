// Everything the eye sees: the night sky, the falling fire, the lantern, the
// HUD, and the title and game-over screens. All art is drawn here from code —
// no image files, no fonts to fetch, nothing the page must download.
import { FIELD, GAME, PLAYER } from './config.js';
import { makeRandom } from './random.js';
import { KIND_ASH, KIND_GOLD, KIND_SHARD, KIND_SPLIT, KIND_WILD } from './embers.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const starRandom = makeRandom(7);
const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({
    x: starRandom() * FIELD.width,
    y: starRandom() * FIELD.height * 0.7,
    r: 0.6 + starRandom() * 1.4,
    phase: starRandom() * Math.PI * 2,
  });
}

function glowCircle(ctx, x, y, radius, inner, outer) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1a1440');
  sky.addColorStop(1, '#2a1a3e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of STARS) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(time * 0.8 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  glowCircle(ctx, 830, 92, 66, 'rgba(255, 244, 200, 0.9)', 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(830, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141233';
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, 528);
  ctx.quadraticCurveTo(240, 488, 480, 524);
  ctx.quadraticCurveTo(720, 556, FIELD.width, 512);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawEmber(ctx, ember) {
  const { x, y, radius } = ember;
  if (ember.kind === KIND_ASH) {
    glowCircle(ctx, x, y, radius + 10, 'rgba(255, 60, 40, 0.55)', 'rgba(255, 60, 40, 0)');
    ctx.fillStyle = '#3a0d0d';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff5a4e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2 + ember.spin * 0.2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * (radius - 3), y + Math.sin(angle) * (radius - 3));
      ctx.lineTo(x + Math.cos(angle) * (radius + 5), y + Math.sin(angle) * (radius + 5));
      ctx.stroke();
    }
    ctx.fillStyle = '#ffb0a8';
    ctx.beginPath();
    ctx.arc(x - 3, y - 3, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 4, y + 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (ember.kind === KIND_GOLD) {
    glowCircle(ctx, x, y, radius + 16, 'rgba(255, 217, 77, 0.75)', 'rgba(255, 217, 77, 0)');
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.arc(x - 3, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (ember.kind === KIND_WILD) {
    glowCircle(ctx, x, y, radius + 18, 'rgba(255, 110, 30, 0.8)', 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = '#ff6e1e';
    ctx.beginPath();
    ctx.moveTo(x, y - radius - 6);
    ctx.quadraticCurveTo(x + radius, y, x, y + radius);
    ctx.quadraticCurveTo(x - radius, y, x, y - radius - 6);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, y + 2, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (ember.kind === KIND_SPLIT || ember.kind === KIND_SHARD) {
    glowCircle(ctx, x, y, radius + 10, 'rgba(80, 220, 255, 0.6)', 'rgba(80, 220, 255, 0)');
    ctx.fillStyle = '#50dcff';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8f6ff';
    ctx.beginPath();
    ctx.arc(x - 2, y - 3, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  glowCircle(ctx, x, y, radius + 12, 'rgba(255, 157, 46, 0.7)', 'rgba(255, 157, 46, 0)');
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe1b0';
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanternIcon(ctx, x, y, lit) {
  ctx.save();
  ctx.globalAlpha = lit ? 1 : 0.25;
  glowCircle(ctx, x, y, 12, 'rgba(255, 217, 77, 0.8)', 'rgba(255, 217, 77, 0)');
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(x - 6, y - 7, 12, 14);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x - 4, y - 4, 8, 8);
  ctx.restore();
}

function drawPlayer(ctx, player, time) {
  const centreX = player.x + player.width / 2;
  const top = player.y;
  const flicker = 0.85 + 0.15 * Math.sin(time * 9 + player.x * 0.05);
  ctx.save();
  ctx.globalAlpha = 0.28 * flicker * (0.6 + player.glow * 0.4);
  ctx.fillStyle = '#ffcf5e';
  ctx.beginPath();
  ctx.ellipse(centreX, top + 8, PLAYER.catchRadius + 14, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 217, 77, 0.35)';
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.ellipse(centreX, top + 8, PLAYER.catchRadius, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(centreX - 3, top - 26, 6, 26);
  glowCircle(ctx, centreX, top + 2, 34, 'rgba(255, 217, 77, 0.9)', 'rgba(255, 217, 77, 0)');
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(centreX - 20, top - 8);
  ctx.lineTo(centreX + 20, top - 8);
  ctx.lineTo(centreX + 15, top + 22);
  ctx.lineTo(centreX - 15, top + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(centreX - 12, top - 2, 24, 18);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(centreX - 22, top - 12, 44, 5);
  ctx.fillRect(centreX - 17, top + 22, 34, 4);
}

function drawHud(ctx, world) {
  ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < GAME.lives; i += 1) {
    drawLanternIcon(ctx, 28 + i * 30, 26, i < world.lives);
  }
  ctx.fillStyle = '#ff5a4e';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 16, 52);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8fa0d8';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('S C O R E', FIELD.width / 2, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(String(world.score).padStart(6, '0'), FIELD.width / 2, 48);
  if (world.combo >= 2) {
    ctx.fillStyle = world.multiplier >= 3 ? '#ffd94d' : '#ffb37a';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(`COMBO x${world.multiplier}  ·  ${world.combo} IN A ROW`, FIELD.width / 2, 70);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa0d8';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('W A V E', FIELD.width - 16, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(String(world.wave), FIELD.width - 16, 48);
  if (Math.abs(world.wind) > 10) {
    ctx.fillStyle = '#9fd8ff';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(world.wind > 0 ? 'WIND →' : '← WIND', FIELD.width - 16, 70);
  }
  if (world.frenzy > 0) {
    const width = 220;
    const x = FIELD.width / 2 - width / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9d2e';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText('FRENZY! 2x POINTS', FIELD.width / 2, 100);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x, 108, width, 6);
    ctx.fillStyle = '#ff9d2e';
    ctx.fillRect(x, 108, width * Math.max(0, world.frenzy / GAME.frenzySeconds), 6);
  }
  if (world.clearTimer > 0) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, world.clearTimer);
    ctx.fillStyle = '#7dff9e';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(`WAVE ${world.wave - 1} CLEAR!  +${world.clearBonus}`, FIELD.width / 2, 150);
    ctx.globalAlpha = 1;
  }
}

function drawFloats(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = '800 17px system-ui, sans-serif';
  for (const float of world.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, float.life));
    ctx.fillStyle = float.color;
    ctx.fillText(float.text, float.x, float.y);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(6, 8, 26, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 76px system-ui, sans-serif';
  ctx.shadowColor = '#ff9d2e';
  ctx.shadowBlur = 34;
  ctx.fillText('EMBERFALL', FIELD.width / 2, 218);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('Catch the falling fire. Dodge the ash.', FIELD.width / 2, 262);
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText('Move the lantern with the mouse or the arrow keys.', FIELD.width / 2, 316);
  ctx.fillText('Gold embers are worth 50. Wildfire doubles everything —', FIELD.width / 2, 342);
  ctx.fillText('but it calls down ash-bombs. Three lives. Good luck.', FIELD.width / 2, 368);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 22px system-ui, sans-serif';
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('CLICK OR PRESS SPACE TO BEGIN', FIELD.width / 2, 436);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = '#8fa0d8';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`BEST  ${world.best}`, FIELD.width / 2, 472);
  }
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(6, 8, 26, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a4e';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.shadowColor = '#ff5a4e';
  ctx.shadowBlur = 26;
  ctx.fillText('THE FIRE DIES', FIELD.width / 2, 200);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(world.deathNote || 'The lantern goes dark.', FIELD.width / 2, 244);
  ctx.fillStyle = '#8fa0d8';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('F I N A L   S C O R E', FIELD.width / 2, 296);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(String(world.score), FIELD.width / 2, 352);
  if (world.newBest) {
    ctx.fillStyle = '#7dff9e';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText('NEW BEST!', FIELD.width / 2, 388);
  }
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText(`Best ${world.best}  ·  Waves cleared ${world.wavesCleared}  ·  Ash-bombs caught ${world.deaths}`, FIELD.width / 2, 430);
  const blink = 0.65 + 0.35 * Math.sin(world.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd94d';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', FIELD.width / 2, 486);
  ctx.globalAlpha = 1;
}

/** Draw one frame of the world on the canvas context. */
export function draw(ctx, world) {
  drawSky(ctx, world.time);
  for (const ember of world.embers) {
    if (ember.active) drawEmber(ctx, ember);
  }
  if (world.screen !== SCREEN_TITLE) drawPlayer(ctx, world.player, world.time);
  drawFloats(ctx, world);
  drawHud(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (world.screen === SCREEN_OVER) drawOver(ctx, world);
  if (world.paused) {
    ctx.fillStyle = 'rgba(6, 8, 26, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
    ctx.font = '500 17px system-ui, sans-serif';
    ctx.fillText('Press P to keep playing', FIELD.width / 2, FIELD.height / 2 + 34);
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 40, 20, ${Math.min(0.35, world.flash * 0.5)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}
