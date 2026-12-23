import { CONFIG } from './config.js';
import { Renderer } from './renderer.js';

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ fpsEl?: HTMLElement|null, stateEl?: HTMLElement|null }} hud
   */
  constructor(canvas, hud = {}) {
    this.renderer = new Renderer(canvas);
    this.hud = hud;

    this.rafId = null;
    this.lastTimestamp = 0;
    this.isRunning = false;

    // FPS tracking
    this.frameCount = 0;
    this.fpsTimer = 0;

    // Phase 1 simulation state
    this.state = {
      time: 0,
      shipAngle: -Math.PI * 0.5,
      stars: this.createStarfield(CONFIG.STAR_COUNT),
    };

    this.loop = this.loop.bind(this);
  }

  createStarfield(count) {
    const stars = [];
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        radius: 0.6 + Math.random() * 1.6,
        alpha: 0.35 + Math.random() * 0.65,
        speed: 0.8 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return stars;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.updateStateReadout('RUNNING');
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.updateStateReadout('PAUSED');
  }

  resize() {
    this.renderer.resize();
    if (!this.isRunning) {
      this.renderer.render(this.state);
    }
  }

  /**
   * @param {number} timestamp
   */
  loop(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DELTA_TIME);

    this.update(dt);
    this.renderer.render(this.state);
    this.trackFps(rawDt);

    this.rafId = requestAnimationFrame(this.loop);
  }

  /**
   * @param {number} dt Delta time in seconds (clamped)
   */
  update(dt) {
    this.state.time += dt;
    this.state.shipAngle =
      (this.state.shipAngle + CONFIG.ORBIT.shipAngularSpeed * dt) % (Math.PI * 2);
  }

  trackFps(rawDt) {
    this.frameCount += 1;
    this.fpsTimer += rawDt;
    if (this.fpsTimer >= 0.5) {
      const fps = Math.round(this.frameCount / this.fpsTimer);
      if (this.hud.fpsEl) {
        this.hud.fpsEl.textContent = `FPS: ${fps}`;
      }
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  updateStateReadout(label) {
    if (this.hud.stateEl) {
      this.hud.stateEl.textContent = `STATE: ${label}`;
    }
  }
}
