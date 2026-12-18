// GRAND EXPRESS — Procedural WebAudio foley & musical flourish synthesizer.
// Zero external audio files: linen card riffle, snap slap, brass coupler clink,
// firebox sizzle, steam whistle victory chord, and muted brass defeat toll.

export function createAudioEngine() {
  let ctx = null;
  let noiseBuf = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playNoise(freqStart, freqEnd, q, dur, peak, filterType = 'bandpass') {
    const ac = ensureContext();
    if (!ac || !noiseBuf) return;
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ac.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
    }
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function playTone(type, freqStart, freqEnd, dur, peak, delaySec = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + dur);
    }
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  return {
    setMuted(v) {
      muted = Boolean(v);
    },
    isMuted() {
      return muted;
    },
    hoverBrush() {
      playNoise(3100, 2600, 3.0, 0.022, 0.035);
    },
    dealSlide() {
      playNoise(1900, 860, 1.6, 0.075, 0.11);
    },
    cardSnap() {
      playNoise(2400, 1800, 1.0, 0.026, 0.12, 'highpass');
      playTone('sine', 152, 54, 0.06, 0.19);
    },
    cardFlip() {
      playNoise(800, 2200, 2.0, 0.13, 0.085);
    },
    couplerClink(chainLen = 2) {
      const mult = Math.pow(2, (Math.min(5, chainLen) - 2) / 12);
      playTone('sine', 1480 * mult, 1460 * mult, 0.18, 0.09);
      playTone('sine', 2460 * mult, 2420 * mult, 0.14, 0.055);
    },
    stokeCoal() {
      playNoise(1200, 420, 1.1, 0.16, 0.13);
      playTone('triangle', 240, 130, 0.12, 0.12);
    },
    clashHit() {
      playTone('triangle', 124, 48, 0.14, 0.22);
      playNoise(900, 280, 1.2, 0.12, 0.14);
    },
    victoryFlourish() {
      const notes = [261.6, 329.6, 392.0, 493.9, 587.3, 784.0];
      notes.forEach((n, idx) => {
        playTone('triangle', n, n, 0.46, 0.1, idx * 0.055);
        playTone('sine', n * 2, n * 2, 0.34, 0.04, idx * 0.055);
      });
    },
    defeatToll() {
      playTone('sine', 196.0, 185.0, 0.72, 0.16);
      playTone('triangle', 293.7, 277.2, 0.6, 0.08, 0.06);
    },
  };
}
