// GRAND EXPRESS — Procedural WebAudio foley & musical flourish synthesizer.

export class ExpressSoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuf = null;
    this.muted = false;
  }

  setMuted(value) {
    this.muted = Boolean(value);
  }

  playHoverBrush() {
    this._noise(3100, 2600, 3.0, 0.022, 0.035);
  }

  playDealSlide() {
    this._noise(1900, 860, 1.6, 0.075, 0.11);
  }

  playCardFlip() {
    this._noise(800, 2200, 2.0, 0.13, 0.085);
  }

  playCardSnap() {
    this._noise(2400, 1800, 1.0, 0.026, 0.12, 'highpass');
    this._tone('sine', 152, 54, 0.06, 0.19);
  }

  playCouplerClink(chainLen = 2) {
    const mult = Math.pow(2, (Math.min(5, chainLen) - 2) / 12);
    this._tone('sine', 1480 * mult, 1460 * mult, 0.18, 0.09);
    this._tone('sine', 2460 * mult, 2420 * mult, 0.14, 0.055);
  }

  playStokeCoal() {
    this._noise(1200, 420, 1.1, 0.16, 0.13);
    this._tone('triangle', 240, 130, 0.12, 0.12);
  }

  playClashImpact() {
    this._tone('triangle', 124, 48, 0.14, 0.22);
    this._noise(900, 280, 1.2, 0.12, 0.14);
  }

  playVictoryFlourish() {
    const notes = [261.6, 329.6, 392.0, 493.9, 587.3, 784.0];
    notes.forEach((n, idx) => {
      this._tone('triangle', n, n, 0.46, 0.1, idx * 0.055);
      this._tone('sine', n * 2, n * 2, 0.34, 0.04, idx * 0.055);
    });
  }

  playDefeatToll() {
    this._tone('sine', 196.0, 185.0, 0.72, 0.16);
    this._tone('triangle', 293.7, 277.2, 0.6, 0.08, 0.06);
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const len = Math.floor(this.ctx.sampleRate * 0.25);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  _noise(f0, f1, q, dur, peak, type = 'bandpass') {
    const ac = this._ensure();
    if (!ac || !this.noiseBuf) return;
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ac.createBiquadFilter();
    flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt).connect(gain).connect(ac.destination);
    src.start(now); src.stop(now + dur + 0.02);
  }

  _tone(type, f0, f1, dur, peak, delaySec = 0) {
    const ac = this._ensure();
    if (!ac) return;
    const now = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + dur);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }
}
