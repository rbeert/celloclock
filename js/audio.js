// Cute lightweight Web Audio API sound effects (muted by default)
export class SoundFX {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureCtx();
      this.playPop(580);
    }
    return this.enabled;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 0.1, type = 'sine', gainVal = 0.08, endFreq = null) {
    if (!this.enabled) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playPop(freq = 520) {
    this.playTone(freq, 0.09, 'sine', 0.08, freq * 1.45);
  }

  playZap() {
    this.playTone(760, 0.08, 'triangle', 0.05, 420);
  }

  playCheer() {
    this.playTone(523, 0.1, 'sine', 0.07, 659);
    setTimeout(() => this.playTone(784, 0.12, 'sine', 0.07, 880), 80);
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.09), i * 110);
    });
  }

  playGermWin() {
    const notes = [440, 392, 349, 293];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.18, 'sawtooth', 0.05), i * 120);
    });
  }
}
