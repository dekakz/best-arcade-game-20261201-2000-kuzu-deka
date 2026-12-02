// Keyboard and mouse, in one place. Movement keys are held; start, restart
// and pause are edge-triggered, so holding a key never double-fires them.
export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  let mouseX = null;
  function key(event, isDown) {
    if (isDown) {
      if (!down.has(event.code)) pressed.add(event.code);
      down.add(event.code);
    } else {
      down.delete(event.code);
    }
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
      event.preventDefault();
    }
  }
  window.addEventListener('keydown', (event) => key(event, true));
  window.addEventListener('keyup', (event) => key(event, false));
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) / Math.max(1, rect.width);
  });
  canvas.addEventListener('pointerdown', () => pressed.add('Pointer'));
  return {
    get left() {
      return down.has('ArrowLeft') || down.has('KeyA');
    },
    get right() {
      return down.has('ArrowRight') || down.has('KeyD');
    },
    get mouseX() {
      return mouseX;
    },
    startPressed() {
      const hit = pressed.has('Space') || pressed.has('Enter') || pressed.has('Pointer');
      pressed.delete('Space');
      pressed.delete('Enter');
      pressed.delete('Pointer');
      return hit;
    },
    restartPressed() {
      const hit = pressed.has('KeyR');
      pressed.delete('KeyR');
      return hit;
    },
    pausePressed() {
      const hit = pressed.has('KeyP');
      pressed.delete('KeyP');
      return hit;
    },
  };
}
