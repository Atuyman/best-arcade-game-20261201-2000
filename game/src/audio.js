// Synthesised sound effects (WebAudio, no audio files). One clear job: every
// beep and sweep the game makes, behind a mute flag the loop can poll.
export function createSfx() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    get muted() {
      return muted;
    },
    setMuted(m) {
      muted = m;
    },
    unlock() {
      ensure();
    },
    pickup(mult) {
      tone(620 + mult * 60, 0.09, 'sine', 0.07, 940 + mult * 60);
    },
    nearMiss() {
      tone(300, 0.12, 'triangle', 0.06, 520);
    },
    hit() {
      tone(220, 0.3, 'sawtooth', 0.1, 60);
    },
    waveClear() {
      tone(523, 0.12, 'sine', 0.08, 523);
      setTimeout(() => tone(659, 0.12, 'sine', 0.08, 659), 90);
      setTimeout(() => tone(784, 0.2, 'sine', 0.08, 784), 180);
    },
    gameOver() {
      tone(392, 0.25, 'triangle', 0.09, 196);
      setTimeout(() => tone(311, 0.4, 'triangle', 0.09, 155), 220);
    },
    start() {
      tone(440, 0.1, 'sine', 0.08, 660);
      setTimeout(() => tone(660, 0.14, 'sine', 0.08, 880), 100);
    },
  };
}
