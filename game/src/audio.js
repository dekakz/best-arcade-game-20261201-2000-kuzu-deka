// A tiny WebAudio synth: every sound is a few oscillators, no audio files,
// no network. It stays silent until the first gesture unlocks it, and any
// failure leaves the game running — sound is garnish, never load-bearing.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      gain.gain.setValueAtTime(vol, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + dur);
    } catch {
      // Sound is garnish; never break the game.
    }
  }
  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    },
    catchEmber(combo) {
      tone(660 + Math.min(combo, 24) * 18, 0.09, 'sine', 0.12);
    },
    gold() {
      tone(880, 0.08, 'triangle', 0.14);
      setTimeout(() => tone(1320, 0.1, 'triangle', 0.12), 60);
    },
    bomb() {
      tone(160, 0.3, 'sawtooth', 0.2, 55);
    },
    frenzy() {
      tone(440, 0.35, 'square', 0.08, 1760);
    },
    waveClear() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.12), i * 90));
    },
    over() {
      [392, 311, 233].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.14), i * 160));
    },
  };
}
