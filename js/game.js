import { SoundEngine } from './audio.js';
import { CONFIG } from './config.js';
import { createEnvironment, updateEnvironment } from './environment.js';
import {
  createHazards,
  createImpactParticles,
  resolveHazardCollisions,
  updateHazards,
} from './hazards.js';
import { InputController } from './input.js';
import { Renderer } from './renderer.js';
import { createPlayerShip, updatePlayerShip } from './ship.js';
import { getTrackLevel } from './tracks.js';

const TOTAL_LAPS = 3;
const START_ANGLE = -Math.PI * 0.5;

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} hud
   */
  constructor(canvas, hud = {}) {
    this.renderer = new Renderer(canvas);
    this.input = new InputController();
    this.audio = new SoundEngine();
    this.hud = hud;

    this.rafId = null;
    this.lastTimestamp = 0;
    this.isRunning = false;

    // FPS tracking
    this.frameCount = 0;
    this.fpsTimer = 0;

    // Session progression & records
    this.progression = {
      unlockedLevel: 1,
      bestScores: {},
      bestTimes: {},
    };

    // Game state
    const initialTrack = getTrackLevel(1);
    this.state = {
      time: 0,
      ship: createPlayerShip(START_ANGLE),
      track: initialTrack,
      hazards: createHazards(initialTrack.id),
      impacts: [],
      shake: 0,
      env: createEnvironment(),
      race: this.createRaceState(initialTrack),
    };

    this.updateTrackReadout();
    this.updateHudReadouts();
    this.loop = this.loop.bind(this);
  }

  createRaceState(track = this.state?.track) {
    const totalLaps = track?.totalLaps || TOTAL_LAPS;
    const timeLimit = track?.timeLimit || 90;
    return {
      score: 0,
      timer: 0,
      timeLimit,
      lap: 1,
      totalLaps,
      lapProgress: 0, // 0..1 within current lap
      totalProgress: 0, // 0..1 across all laps
      unwrappedAngle: 0, // Cumulative angle driven since race start
      lastAngle: START_ANGLE,
      complete: false,
      failed: false,
      rewardBonus: 0,
      tutorialStep: 0, // Tracks tutorial milestones on Level 1
      sawBoost: false,
      sawBrake: false,
      sawSteer: false,
      sawGlide: false,
    };
  }

  /**
   * Switches to a track level (1..5).
   * @param {number} levelId
   */
  setLevel(levelId) {
    if (levelId > this.progression.unlockedLevel) return false;
    this.state.track = getTrackLevel(levelId);
    this.state.hazards = createHazards(this.state.track.id);
    this.state.ship = createPlayerShip(START_ANGLE);
    this.state.race = this.createRaceState(this.state.track);
    this.state.impacts = [];
    this.state.shake = 0;
    this.updateTrackReadout();
    this.updateHudReadouts();
    if (this.hud.onRaceStateChange) this.hud.onRaceStateChange(this.state, this.progression);
    if (!this.isRunning) {
      this.renderer.render(this.state);
    }
    return true;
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
    this.state.ship = createPlayerShip(START_ANGLE);
    this.state.race = this.createRaceState(this.state.track);
    this.state.impacts = [];
    this.state.shake = 0;
    this.updateHudReadouts();
    if (this.hud.onRaceStateChange) this.hud.onRaceStateChange(this.state);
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
    this.audio.updateEngine(0, false, false, false);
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
    const prevRailScrape = this.state.ship.railScrape;

    updatePlayerShip(this.state.ship, this.state.track, inputState, dt);
    this.applyGravityZones(dt);
    updateHazards(this.state.hazards, dt);
    updateEnvironment(this.state.env, dt);

    // Track dimensions for accurate sprite-based collision checks
    const cx = this.renderer.width * 0.5;
    const cy = this.renderer.height * 0.5;
    const minDim = Math.min(this.renderer.width, this.renderer.height);
    const orbitRadius = minDim * this.state.track.radiusRatio;
    const trackWidth = Math.max(24, minDim * this.state.track.trackWidthRatio);

    // Hazard collision detection + separation + speed penalty
    const hit = resolveHazardCollisions(
      this.state.ship,
      this.state.hazards,
      cx,
      cy,
      orbitRadius,
      trackWidth
    );
    if (hit && hit.collided) {
      this.state.shake = Math.min(1, this.state.shake + 0.75);
      this.state.impacts.push(...createImpactParticles(hit.impactX, hit.impactY, hit.color, 14));
      this.state.race.score = Math.max(0, this.state.race.score - 25);
      this.audio.playCollision(true);
    }

    // Bonus points for cleanly threading close past hazards at speed
    if (this.state.track.id >= 3 && !this.state.race.complete && this.state.ship.speedRatio > 0.45) {
      const laneHalf = trackWidth * 0.36;
      const shipR = orbitRadius + this.state.ship.laneOffset * laneHalf;
      const sx = cx + Math.cos(this.state.ship.angle) * shipR;
      const sy = cy + Math.sin(this.state.ship.angle) * shipR;
      for (const h of this.state.hazards) {
        if (h.nearMissCooldown > 0 || h.hitFlash > 0.2) continue;
        const hr = orbitRadius + h.laneOffset * laneHalf;
        const hx = cx + Math.cos(h.angle) * hr;
        const hy = cy + Math.sin(h.angle) * hr;
        const dist = Math.hypot(sx - hx, sy - hy);
        if (dist > trackWidth * 0.38 && dist < trackWidth * 0.92) {
          h.nearMissCooldown = 2.0;
          this.state.race.score += 75;
          this.state.impacts.push(...createImpactParticles(sx, sy, '#34d399', 6));
        }
      }
    }

    // Visual feedback on fresh track-boundary scrape
    if (this.state.ship.railScrape > 0.9 && prevRailScrape < 0.7) {
      const laneHalf = trackWidth * 0.36;
      const r = orbitRadius + this.state.ship.laneOffset * laneHalf;
      const rx = cx + Math.cos(this.state.ship.angle) * r;
      const ry = cy + Math.sin(this.state.ship.angle) * r;
      this.state.shake = Math.min(1, this.state.shake + 0.32);
      this.state.impacts.push(...createImpactParticles(rx, ry, '#38e8ff', 7));
      this.state.race.score = Math.max(0, this.state.race.score - 5);
      this.audio.playCollision(false);
    }

    // Dynamic engine sound tied to speed & input
    this.audio.updateEngine(
      this.state.ship.speedRatio,
      this.state.ship.isBoosting,
      this.state.ship.isBraking,
      this.isRunning && !this.state.race.complete
    );

    // Update race telemetry (timer, score, lap counter, race progress)
    this.updateRaceTelemetry(inputState, dt);

    // Decay screen shake
    this.state.shake = Math.max(0, this.state.shake - dt * 3.8);

    // Championship victory fireworks animation on Level 5 completion
    if (this.state.race.complete && this.state.track.id === 5 && Math.random() < dt * 4.5) {
      const palette = ['#facc15', '#38e8ff', '#fb7185', '#34d399', '#c084fc'];
      const fx = this.renderer.width * (0.2 + Math.random() * 0.6);
      const fy = this.renderer.height * (0.2 + Math.random() * 0.5);
      const color = palette[Math.floor(Math.random() * palette.length)];
      this.state.impacts.push(...createImpactParticles(fx, fy, color, 16));
    }

    // Update impact spark particles
    for (let i = this.state.impacts.length - 1; i >= 0; i -= 1) {
      const p = this.state.impacts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-3.5 * dt);
      p.vy *= Math.exp(-3.5 * dt);
      p.life -= dt * 2.2;
      if (p.life <= 0) {
        this.state.impacts.splice(i, 1);
      }
    }

    this.updateHudReadouts();
  }

  applyGravityZones(dt) {
    const zones = this.state.track.gravityZones;
    if (!zones || zones.length === 0) return;

    const { ship } = this.state;
    const normAngle = ((ship.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

    for (const z of zones) {
      if (normAngle >= z.startAngle && normAngle <= z.endAngle) {
        ship.laneVelocity += z.radialForce * dt;
        const speedTarget = ship.speed * z.speedMult;
        ship.speed += (speedTarget - ship.speed) * (1 - Math.exp(-2.2 * dt));
        ship.speed = Math.max(ship.minSpeed, Math.min(ship.maxSpeed * 1.12, ship.speed));
      }
    }
  }

  updateRaceTelemetry(inputState, dt) {
    const { race, ship, track } = this.state;
    if (race.complete || race.failed) return;

    race.timer += dt;

    // Game-over condition: time limit expired before completing required laps
    if (race.timer >= race.timeLimit) {
      race.timer = race.timeLimit;
      race.failed = true;
      this.audio.playCollision(true);
      if (this.hud.onRaceStateChange) this.hud.onRaceStateChange(this.state, this.progression);
      return;
    }

    // Tutorial milestones on Level 1 (First Orbit)
    if (track.id === 1) {
      if (inputState.throttle > 0) race.sawBoost = true;
      if (inputState.throttle < 0) race.sawBrake = true;
      if (inputState.steer !== 0) race.sawSteer = true;
      if (race.sawBoost && inputState.throttle === 0 && ship.speed > 0.6) race.sawGlide = true;

      if (!race.sawBoost) race.tutorialStep = 0;
      else if (!race.sawSteer) race.tutorialStep = 1;
      else if (!race.sawGlide) race.tutorialStep = 2;
      else if (!race.sawBrake) race.tutorialStep = 3;
      else race.tutorialStep = 4;
    }

    // Accumulate forward angular distance cleanly across the 2*PI wrap
    let deltaAngle = ship.angle - race.lastAngle;
    if (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;
    if (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
    race.lastAngle = ship.angle;

    if (deltaAngle > 0) {
      race.unwrappedAngle += deltaAngle;
      // Continuous score based on speed and forward progress
      race.score += deltaAngle * (24 + ship.speedRatio * 36);
    }

    const lapFloat = race.unwrappedAngle / (Math.PI * 2);
    const completedLaps = Math.floor(lapFloat);

    if (completedLaps >= race.totalLaps) {
      race.lap = race.totalLaps;
      race.lapProgress = 1;
      race.totalProgress = 1;
      race.complete = true;
      // Reward bonus for completing the required laps
      race.rewardBonus = track.id === 1 ? 500 : 400 + track.id * 150;
      race.score += race.rewardBonus;

      // Update session progression & personal bests
      const finalScore = Math.floor(race.score);
      const prevBest = this.progression.bestScores[track.id] ?? -1;
      if (finalScore > prevBest) {
        this.progression.bestScores[track.id] = finalScore;
      }
      const prevTime = this.progression.bestTimes[track.id];
      if (prevTime === undefined || race.timer < prevTime) {
        this.progression.bestTimes[track.id] = race.timer;
      }
      if (track.id < 5) {
        this.progression.unlockedLevel = Math.max(this.progression.unlockedLevel, track.id + 1);
      }

      this.audio.playVictory(track.id === 5);
      if (this.hud.onRaceStateChange) this.hud.onRaceStateChange(this.state, this.progression);
      return;
    }

    const newLap = Math.min(race.totalLaps, completedLaps + 1);
    if (newLap > race.lap) {
      race.lap = newLap;
      race.score += 250; // Lap completion bonus
      this.audio.playLapChime();
    }

    race.lapProgress = lapFloat - Math.floor(lapFloat);
    race.totalProgress = Math.min(1, lapFloat / race.totalLaps);
    if (this.hud.onRaceStateChange) this.hud.onRaceStateChange(this.state);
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
      this.hud.trackEl.textContent = `LVL ${id}/5 · ${name.toUpperCase()} (${subtitle})`;
    }
    if (this.hud.levelEl) {
      this.hud.levelEl.textContent = `${this.state.track.id} / 5`;
    }
  }

  updateSpeedReadout() {
    this.updateHudReadouts();
  }

  formatTimer(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  }

  updateHudReadouts() {
    const { ship, race } = this.state;
    const speedPct = Math.round((ship.speed / ship.maxSpeed) * 100);
    const mode = ship.isBoosting ? 'BOOST' : ship.isBraking ? 'BRAKE' : 'GLIDE';
    const progressPct = Math.round(race.totalProgress * 100);

    if (this.hud.speedEl) {
      this.hud.speedEl.textContent = `${speedPct}%`;
    }
    if (this.hud.speedModeEl) {
      this.hud.speedModeEl.textContent = mode;
      this.hud.speedModeEl.dataset.mode = mode.toLowerCase();
    }
    if (this.hud.speedFillEl) {
      this.hud.speedFillEl.style.width = `${Math.min(100, Math.max(0, speedPct))}%`;
    }
    if (this.hud.scoreEl) {
      this.hud.scoreEl.textContent = Math.floor(race.score).toLocaleString();
    }
    if (this.hud.timerEl) {
      const remaining = Math.max(0, race.timeLimit - race.timer);
      this.hud.timerEl.textContent = this.formatTimer(remaining);
    }
    if (this.hud.lapEl) {
      this.hud.lapEl.textContent = `${race.lap} / ${race.totalLaps}`;
    }
    if (this.hud.progressEl) {
      this.hud.progressEl.textContent = `${progressPct}%`;
    }
    if (this.hud.progressFillEl) {
      this.hud.progressFillEl.style.width = `${progressPct}%`;
    }
  }
}
