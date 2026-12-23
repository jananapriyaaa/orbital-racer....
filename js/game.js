import { CONFIG } from './config.js';
import { createEnvironment, updateEnvironment } from './environment.js';
import { InputController } from './input.js';
import { Renderer } from './renderer.js';
import { createPlayerShip, updatePlayerShip } from './ship.js';
import { getTrackLevel } from './tracks.js';

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ fpsEl?: HTMLElement|null, stateEl?: HTMLElement|null, trackEl?: HTMLElement|null, speedEl?: HTMLElement|null }} hud
   */
  constructor(canvas, hud = {}) {
    this.renderer = new Renderer(canvas);
    this.input = new InputController();
    this.hud = hud;

    this.rafId = null;
    this.lastTimestamp = 0;
    this.isRunning = false;

    // FPS tracking
    this.frameCount = 0;
    this.fpsTimer = 0;

    // Game state
    const initialTrack = getTrackLevel(1);
    this.state = {
      time: 0,
      ship: createPlayerShip(-Math.PI * 0.5),
      track: initialTrack,
      env: createEnvironment(),
    };

    this.updateTrackReadout();
    this.loop = this.loop.bind(this);
  }

  /**
   * Switches to a track level (1..5).
   * @param {number} levelId
   */
  setLevel(levelId) {
    this.state.track = getTrackLevel(levelId);
    this.updateTrackReadout();
    if (!this.isRunning) {
      this.renderer.render(this.state);
    }
  }

  /**
   * Toggles between running and paused states.
   */
  togglePause() {
    if (this.isRunning) {
      this.stop();
    } else {
      this.start();
    }
    return this.isRunning;
  }

  /**
   * Resets the spaceship to the starting line on the current level.
   */
  resetShip() {
    this.state.ship = createPlayerShip(-Math.PI * 0.5);
    this.updateSpeedReadout();
    if (!this.isRunning) {
      this.renderer.render(this.state);
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.input.attach();
    this.lastTimestamp = performance.now();
    this.updateStateReadout('RUNNING');
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    this.input.detach();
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
    const inputState = this.input.getState();
    updatePlayerShip(this.state.ship, this.state.track, inputState, dt);
    updateEnvironment(this.state.env, dt);
    this.updateSpeedReadout();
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

  updateTrackReadout() {
    if (this.hud.trackEl) {
      const { id, name, subtitle } = this.state.track;
      this.hud.trackEl.textContent = `TRACK ${id}/5 · ${name.toUpperCase()} (${subtitle})`;
    }
  }

  updateSpeedReadout() {
    if (this.hud.speedEl) {
      const { ship } = this.state;
      const pct = Math.round((ship.speed / ship.maxSpeed) * 100);
      const mode = ship.isBoosting ? 'BOOST' : ship.isBraking ? 'BRAKE' : 'GLIDE';
      this.hud.speedEl.textContent = `SPEED: ${pct}% [${mode}]`;
    }
  }
}
