/**
 * Per-level orbital hazards, racing objects, and sprite-based collision
 * detection for Phase 8.
 */

const HAZARD_LAYOUTS = {
  // Level 1 (First Orbit) is a beginner tutorial kept free from active hazards.
  1: [],
  // Level 2 (Hazardous Orbit) – predictable, competing hazard patterns
  2: [
    { angle: 0.35, laneOffset: 0.52, kind: 'drone', speed: -0.24, sizeRatio: 0.22, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 1.45, laneOffset: -0.48, kind: 'asteroid', speed: 0.16, sizeRatio: 0.24, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 2.65, laneOffset: 0.0, kind: 'drone', speed: 0.22, sizeRatio: 0.22, sweepAmp: 0.58, sweepSpeed: 1.4 },
    { angle: 3.9, laneOffset: -0.52, kind: 'asteroid', speed: -0.14, sizeRatio: 0.25, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 5.1, laneOffset: 0.0, kind: 'drone', speed: -0.2, sizeRatio: 0.21, sweepAmp: 0.54, sweepSpeed: 1.15 },
  ],
  // Level 3 (Asteroid Rush) – moving asteroid field with cross-lane sweeps
  3: [
    { angle: 0.25, laneOffset: -0.58, kind: 'asteroid', speed: 0.18, sizeRatio: 0.24, sweepAmp: 0.22, sweepSpeed: 0.9 },
    { angle: 1.15, laneOffset: 0.0, kind: 'asteroid', speed: -0.15, sizeRatio: 0.23, sweepAmp: 0.65, sweepSpeed: 1.25 },
    { angle: 2.05, laneOffset: 0.56, kind: 'asteroid', speed: 0.2, sizeRatio: 0.25, sweepAmp: 0.18, sweepSpeed: 1.1 },
    { angle: 3.0, laneOffset: -0.15, kind: 'drone', speed: -0.26, sizeRatio: 0.22, sweepAmp: 0.5, sweepSpeed: 1.45 },
    { angle: 3.95, laneOffset: 0.0, kind: 'asteroid', speed: 0.16, sizeRatio: 0.24, sweepAmp: 0.68, sweepSpeed: 1.05 },
    { angle: 4.9, laneOffset: -0.52, kind: 'asteroid', speed: -0.2, sizeRatio: 0.23, sweepAmp: 0.25, sweepSpeed: 1.2 },
  ],
  // Level 4 (Gravity Shift) – dense competing hazards paired with gravity zones
  4: [
    { angle: 0.2, laneOffset: 0.42, kind: 'drone', speed: -0.3, sizeRatio: 0.23, sweepAmp: 0.35, sweepSpeed: 1.3 },
    { angle: 1.15, laneOffset: -0.5, kind: 'asteroid', speed: 0.18, sizeRatio: 0.25, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 2.1, laneOffset: 0.0, kind: 'drone', speed: 0.32, sizeRatio: 0.22, sweepAmp: 0.62, sweepSpeed: 1.55 },
    { angle: 3.05, laneOffset: 0.48, kind: 'asteroid', speed: -0.16, sizeRatio: 0.24, sweepAmp: 0.2, sweepSpeed: 0.95 },
    { angle: 4.0, laneOffset: -0.45, kind: 'drone', speed: -0.28, sizeRatio: 0.22, sweepAmp: 0.45, sweepSpeed: 1.4 },
    { angle: 4.95, laneOffset: 0.1, kind: 'asteroid', speed: 0.2, sizeRatio: 0.24, sweepAmp: 0.35, sweepSpeed: 1.15 },
  ],
  // Level 5 (Galactic Championship) – final challenge combining asteroids & drones
  5: [
    { angle: 0.15, laneOffset: -0.55, kind: 'drone', speed: 0.36, sizeRatio: 0.23, sweepAmp: 0.45, sweepSpeed: 1.6 },
    { angle: 0.95, laneOffset: 0.45, kind: 'asteroid', speed: -0.2, sizeRatio: 0.25, sweepAmp: 0.25, sweepSpeed: 1.0 },
    { angle: 1.75, laneOffset: 0.0, kind: 'drone', speed: -0.34, sizeRatio: 0.23, sweepAmp: 0.65, sweepSpeed: 1.7 },
    { angle: 2.55, laneOffset: -0.45, kind: 'asteroid', speed: 0.22, sizeRatio: 0.24, sweepAmp: 0.35, sweepSpeed: 1.15 },
    { angle: 3.35, laneOffset: 0.55, kind: 'drone', speed: 0.38, sizeRatio: 0.23, sweepAmp: 0.5, sweepSpeed: 1.55 },
    { angle: 4.15, laneOffset: -0.1, kind: 'asteroid', speed: -0.18, sizeRatio: 0.24, sweepAmp: 0.6, sweepSpeed: 1.2 },
    { angle: 4.95, laneOffset: 0.35, kind: 'drone', speed: -0.35, sizeRatio: 0.22, sweepAmp: 0.45, sweepSpeed: 1.65 },
  ],
};

/**
 * Creates hazard instances for the given track level ID (1..5).
 * @param {number} levelId
 */
export function createHazards(levelId) {
  const layout = HAZARD_LAYOUTS[levelId] || HAZARD_LAYOUTS[1];
  return layout.map((item, idx) => ({
    id: idx,
    angle: item.angle,
    baseLaneOffset: item.laneOffset,
    laneOffset: item.laneOffset,
    sweepAmp: item.sweepAmp || 0,
    sweepSpeed: item.sweepSpeed || 0,
    sweepPhase: idx * 1.35,
    kind: item.kind,
    speed: item.speed,
    sizeRatio: item.sizeRatio,
    rotation: idx * 0.9,
    spinSpeed: item.kind === 'asteroid' ? (idx % 2 === 0 ? 0.65 : -0.55) : 1.4,
    pulsePhase: idx * 1.1,
    hitFlash: 0,
    nearMissCooldown: 0,
  }));
}

/**
 * Updates hazard orbital motion and visual flash decay.
 * @param {Array<object>} hazards
 * @param {number} dt
 */
export function updateHazards(hazards, dt) {
  for (const h of hazards) {
    h.angle = (h.angle + h.speed * dt) % (Math.PI * 2);
    if (h.angle < 0) h.angle += Math.PI * 2;
    if (h.sweepAmp > 0) {
      h.sweepPhase += h.sweepSpeed * dt;
      h.laneOffset = Math.max(-0.82, Math.min(0.82, h.baseLaneOffset + Math.sin(h.sweepPhase) * h.sweepAmp));
    }
    h.rotation += h.spinSpeed * dt;
    h.pulsePhase += dt * 4.2;
    if (h.hitFlash > 0) {
      h.hitFlash = Math.max(0, h.hitFlash - dt * 3.5);
    }
    if (h.nearMissCooldown > 0) {
      h.nearMissCooldown = Math.max(0, h.nearMissCooldown - dt);
    }
  }
}

/**
 * Computes canvas-space position and radius of a hazard sprite.
 */
export function getHazardMetrics(hazard, cx, cy, orbitRadius, trackWidth) {
  const laneHalf = trackWidth * 0.36;
  const r = orbitRadius + hazard.laneOffset * laneHalf;
  return {
    x: cx + Math.cos(hazard.angle) * r,
    y: cy + Math.sin(hazard.angle) * r,
    radius: Math.max(7, trackWidth * hazard.sizeRatio),
  };
}

/**
 * Creates a burst of impact spark particles at (x, y).
 */
export function createImpactParticles(x, y, color, count = 14) {
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const speed = 55 + Math.random() * 115;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      radius: 2 + Math.random() * 2.5,
      color,
      life: 1,
    });
  }
  return particles;
}

/**
 * Checks sprite-based circle-to-circle collisions between the player ship
 * and all hazards, prevents overlapping by separating positions, and applies
 * a speed penalty + visual feedback metadata.
 *
 * @returns {{ collided: boolean, impactX: number, impactY: number, color: string } | null}
 */
export function resolveHazardCollisions(ship, hazards, cx, cy, orbitRadius, trackWidth) {
  const laneHalf = trackWidth * 0.36;
  const shipRadius = Math.max(10, Math.min(15, trackWidth * 0.24));
  const shipR = orbitRadius + ship.laneOffset * laneHalf;
  const shipX = cx + Math.cos(ship.angle) * shipR;
  const shipY = cy + Math.sin(ship.angle) * shipR;

  let hitResult = null;

  for (const h of hazards) {
    const hm = getHazardMetrics(h, cx, cy, orbitRadius, trackWidth);
    const dx = shipX - hm.x;
    const dy = shipY - hm.y;
    const dist = Math.hypot(dx, dy);
    const minDist = shipRadius + hm.radius;

    if (dist < minDist) {
      // Prevent unexpected overlapping by pushing the ship radially away
      const nx = dist > 0.001 ? dx / dist : Math.cos(ship.angle);
      const ny = dist > 0.001 ? dy / dist : Math.sin(ship.angle);
      const overlap = minDist - dist;

      // Project push direction onto the radial axis
      const radialX = Math.cos(ship.angle);
      const radialY = Math.sin(ship.angle);
      const radialPush = (nx * radialX + ny * radialY) * overlap;
      ship.laneOffset += radialPush / Math.max(1, laneHalf);
      ship.laneOffset = Math.max(-1, Math.min(1, ship.laneOffset));

      // Apply slight angular pushback so ship doesn't stay stuck inside hazard
      const tangentX = -Math.sin(ship.angle);
      const tangentY = Math.cos(ship.angle);
      const tangentPush = (nx * tangentX + ny * tangentY) * overlap;
      ship.angle += tangentPush / Math.max(1, shipR);

      // Apply speed penalty & knockback only if cooldown expired
      if (ship.hitCooldown <= 0) {
        ship.speed = Math.max(ship.minSpeed, ship.speed * 0.58);
        ship.laneVelocity += (ship.laneOffset >= h.laneOffset ? 1 : -1) * 1.4;
        ship.hitCooldown = 0.45;
        ship.hitFlash = 1;
        h.hitFlash = 1;

        hitResult = {
          collided: true,
          impactX: (shipX + hm.x) * 0.5,
          impactY: (shipY + hm.y) * 0.5,
          color: h.kind === 'drone' ? '#fb7185' : '#ffbe3b',
        };
      }
    }
  }

  return hitResult;
}
