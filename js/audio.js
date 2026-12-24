/**
 * Zero-dependency Web Audio synthesizer for Orbital Racer (Phase 18).
 * Generates subtle futuristic ambient music, dynamic engine hum, boost/brake
 * cues, collision impacts, lap chimes, and victory fanfare.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.enabled = true;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended' && this.enabled) {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 0.35 : 0;
    this.master.connect(this.ctx.destination);

    // Continuous subtle spaceship engine oscillator
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;

    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 180;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.engineOsc.connect(engineFilter);
    engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.master);
    this.engineOsc.start();

    this.startMusicLoop();
    this.unlocked = true;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.enabled ? 0.35 : 0, now, 0.04);
    }
    return this.enabled;
  }

  toggle() {
    if (!this.unlocked) this.unlock();
    return this.setEnabled(!this.enabled);
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    // Soft futuristic minor arpeggio notes (Hz)
    const notes = [110, 130.81, 164.81, 196, 164.81, 130.81, 146.83, 196];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = notes[this.musicStep % notes.length];
      this.musicStep += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.6);
    }, 620);
  }

  updateEngine(speedRatio, isBoosting, isBraking, isRunning) {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    const now = this.ctx.currentTime;
    if (!isRunning || !this.enabled) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const baseFreq = 52 + speedRatio * 78 + (isBoosting ? 18 : 0) - (isBraking ? 12 : 0);
    const targetGain = 0.04 + speedRatio * 0.06 + (isBoosting ? 0.035 : 0);
    this.engineOsc.frequency.setTargetAtTime(Math.max(36, baseFreq), now, 0.06);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
  }

  playCollision(heavy = true) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = heavy ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(heavy ? 150 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + (heavy ? 0.24 : 0.12));

    gain.gain.setValueAtTime(heavy ? 0.26 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (heavy ? 0.26 : 0.14));

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + (heavy ? 0.28 : 0.15));
  }

  playLapChime() {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.26);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.3);
    });
  }

  playVictory(isChampionship = false) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const notes = isChampionship
      ? [392, 523.25, 659.25, 783.99, 1046.5]
      : [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      const start = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }
}
