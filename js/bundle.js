(function () {
"use strict";
// ===== js/config.js =====
const CONFIG = {
  TITLE: 'Orbital Racer',
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent huge jumps after tab switches

  ENVIRONMENT: {
    STAR_LAYERS: [
      { count: 110, minRadius: 0.5, maxRadius: 1.1, minAlpha: 0.25, maxAlpha: 0.55, drift: 0.002 },
      { count: 65, minRadius: 0.9, maxRadius: 1.7, minAlpha: 0.45, maxAlpha: 0.85, drift: 0.0045 },
      { count: 24, minRadius: 1.4, maxRadius: 2.3, minAlpha: 0.65, maxAlpha: 1.0, drift: 0.008 },
    ],
    DUST_COUNT: 38,
    GALAXY_COUNT: 2,
    NEBULA_COUNT: 4,
    BG_PLANET_COUNT: 3,
    TRACK_BEACON_COUNT: 12,
  },

  COLORS: {
    spaceCore: '#0b1228',
    spaceMid: '#070c1d',
    spaceEdge: '#03050c',
    nebulaCyan: 'rgba(32, 168, 255, 0.09)',
    nebulaViolet: 'rgba(138, 72, 255, 0.085)',
    nebulaMagenta: 'rgba(255, 62, 148, 0.06)',
    starPalette: ['#dbe8ff', '#a8d8ff', '#ffffff', '#ffe6c7'],
    orbitTrackCore: '#38e8ff',
    orbitTrackGlow: 'rgba(56, 232, 255, 0.35)',
    orbitRail: 'rgba(56, 232, 255, 0.16)',
    orbitGuide: 'rgba(127, 146, 184, 0.1)',
    beaconIdle: 'rgba(56, 232, 255, 0.45)',
    beaconPulse: '#7cf4ff',
    startGate: '#ffbe3b',
    planetCore: '#ffbe3b',
    planetRim: '#ff7a18',
    planetGlow: 'rgba(255, 190, 59, 0.32)',
    shipBody: '#38e8ff',
    shipTrail: 'rgba(56, 232, 255, 0.65)',
  },

  ORBIT: {
    shipSize: 12,
    planetRadiusRatio: 0.068,
  },
};

// ===== js/tracks.js =====
/**
 * Five visually distinct circular orbital track definitions for Phase 3.
 * Each level defines its own geometry proportions, palette, lane markings,
 * directional arrows, beacons, and central star theme.
 */
const TRACK_LEVELS = [
  {
    id: 1,
    name: 'First Orbit',
    subtitle: 'Beginner / Tutorial',
    totalLaps: 2,
    timeLimit: 75,
    radiusRatio: 0.295,
    trackWidthRatio: 0.072,
    lanes: 2,
    arrowCount: 6,
    beaconCount: 12,
    centerDash: [16, 18],
    dashSpeed: 28,
    colors: {
      surface: 'rgba(12, 34, 68, 0.72)',
      rail: '#38e8ff',
      railGlow: 'rgba(56, 232, 255, 0.55)',
      outerEdge: 'rgba(56, 232, 255, 0.22)',
      laneLine: 'rgba(160, 244, 255, 0.45)',
      arrow: 'rgba(110, 242, 255, 0.72)',
      beaconIdle: 'rgba(56, 232, 255, 0.4)',
      beaconPulse: '#9ef7ff',
      startLine: '#ffbe3b',
      finishAccent: '#ffffff',
      starInner: '#fff7cf',
      starCore: '#ffbe3b',
      starRim: '#ff7a18',
      starGlow: 'rgba(255, 190, 59, 0.34)',
      ring: 'rgba(255, 210, 120, 0.3)',
    },
    shipSpeed: 1.1,
  },
  {
    id: 2,
    name: 'Hazardous Orbit',
    subtitle: 'Easyâ€“Medium',
    totalLaps: 3,
    timeLimit: 70,
    radiusRatio: 0.285,
    trackWidthRatio: 0.064,
    lanes: 2,
    arrowCount: 8,
    beaconCount: 16,
    centerDash: [10, 14],
    dashSpeed: 38,
    colors: {
      surface: 'rgba(34, 16, 68, 0.74)',
      rail: '#c084fc',
      railGlow: 'rgba(192, 132, 252, 0.55)',
      outerEdge: 'rgba(232, 121, 249, 0.24)',
      laneLine: 'rgba(232, 180, 255, 0.48)',
      arrow: 'rgba(244, 114, 182, 0.78)',
      beaconIdle: 'rgba(192, 132, 252, 0.4)',
      beaconPulse: '#f5d0fe',
      startLine: '#38e8ff',
      finishAccent: '#ffffff',
      starInner: '#f5e8ff',
      starCore: '#a855f7',
      starRim: '#4c1d95',
      starGlow: 'rgba(168, 85, 247, 0.36)',
      ring: 'rgba(232, 121, 249, 0.34)',
    },
    shipSpeed: 1.25,
  },
  {
    id: 3,
    name: 'Asteroid Rush',
    subtitle: 'Medium',
    totalLaps: 3,
    timeLimit: 68,
    radiusRatio: 0.3,
    trackWidthRatio: 0.06,
    lanes: 3,
    arrowCount: 8,
    beaconCount: 18,
    centerDash: [22, 14],
    dashSpeed: 46,
    colors: {
      surface: 'rgba(6, 44, 42, 0.74)',
      rail: '#34d399',
      railGlow: 'rgba(52, 211, 153, 0.55)',
      outerEdge: 'rgba(45, 212, 191, 0.22)',
      laneLine: 'rgba(167, 243, 208, 0.42)',
      arrow: 'rgba(94, 234, 212, 0.8)',
      beaconIdle: 'rgba(52, 211, 153, 0.4)',
      beaconPulse: '#a7f3d0',
      startLine: '#fde047',
      finishAccent: '#ffffff',
      starInner: '#ecfdf5',
      starCore: '#2dd4bf',
      starRim: '#0f766e',
      starGlow: 'rgba(45, 212, 191, 0.34)',
      ring: 'rgba(110, 231, 183, 0.32)',
    },
    shipSpeed: 1.38,
  },
  {
    id: 4,
    name: 'Gravity Shift',
    subtitle: 'Mediumâ€“Hard',
    totalLaps: 4,
    timeLimit: 80,
    radiusRatio: 0.28,
    trackWidthRatio: 0.056,
    gravityZones: [
      { startAngle: 0.1, endAngle: 1.15, radialForce: 3.1, speedMult: 1.08, type: 'out', color: 'rgba(251, 146, 60, 0.22)', border: '#fb923c' },
      { startAngle: 2.35, endAngle: 3.55, radialForce: -3.2, speedMult: 0.9, type: 'in', color: 'rgba(168, 85, 247, 0.24)', border: '#c084fc' },
      { startAngle: 4.5, endAngle: 5.4, radialForce: 2.8, speedMult: 1.1, type: 'out', color: 'rgba(251, 146, 60, 0.2)', border: '#fb923c' },
    ],
    lanes: 2,
    arrowCount: 10,
    beaconCount: 24,
    centerDash: [8, 10],
    dashSpeed: 58,
    colors: {
      surface: 'rgba(56, 12, 24, 0.76)',
      rail: '#fb7185',
      railGlow: 'rgba(251, 113, 133, 0.6)',
      outerEdge: 'rgba(251, 146, 60, 0.28)',
      laneLine: 'rgba(254, 205, 211, 0.48)',
      arrow: 'rgba(253, 186, 116, 0.86)',
      beaconIdle: 'rgba(244, 63, 94, 0.45)',
      beaconPulse: '#fecdd3',
      startLine: '#38e8ff',
      finishAccent: '#ffffff',
      starInner: '#fff1e6',
      starCore: '#f97316',
      starRim: '#991b1b',
      starGlow: 'rgba(249, 115, 22, 0.38)',
      ring: 'rgba(251, 113, 133, 0.38)',
    },
    shipSpeed: 1.52,
  },
  {
    id: 5,
    name: 'Galactic Championship',
    subtitle: 'Final Challenge',
    totalLaps: 5,
    timeLimit: 95,
    radiusRatio: 0.305,
    trackWidthRatio: 0.068,
    gravityZones: [
      { startAngle: 0.15, endAngle: 0.95, radialForce: 3.4, speedMult: 1.12, type: 'out', color: 'rgba(250, 204, 21, 0.22)', border: '#facc15' },
      { startAngle: 1.65, endAngle: 2.5, radialForce: -3.5, speedMult: 0.88, type: 'in', color: 'rgba(168, 85, 247, 0.24)', border: '#c084fc' },
      { startAngle: 3.2, endAngle: 4.0, radialForce: 3.6, speedMult: 1.14, type: 'out', color: 'rgba(56, 232, 255, 0.22)', border: '#38e8ff' },
      { startAngle: 4.75, endAngle: 5.55, radialForce: -3.3, speedMult: 0.9, type: 'in', color: 'rgba(251, 113, 133, 0.22)', border: '#fb7185' },
    ],
    lanes: 3,
    arrowCount: 12,
    beaconCount: 24,
    centerDash: [14, 10],
    dashSpeed: 66,
    colors: {
      surface: 'rgba(18, 28, 52, 0.78)',
      rail: '#facc15',
      railGlow: 'rgba(250, 204, 21, 0.62)',
      outerEdge: 'rgba(56, 232, 255, 0.32)',
      laneLine: 'rgba(125, 211, 252, 0.5)',
      arrow: 'rgba(56, 232, 255, 0.88)',
      beaconIdle: 'rgba(250, 204, 21, 0.45)',
      beaconPulse: '#fef08a',
      startLine: '#f8fafc',
      finishAccent: '#38e8ff',
      starInner: '#ffffff',
      starCore: '#fef08a',
      starRim: '#38e8ff',
      starGlow: 'rgba(250, 204, 21, 0.38)',
      ring: 'rgba(56, 232, 255, 0.42)',
    },
    shipSpeed: 1.68,
  },
];

/**
 * Returns a track definition by 1-based level number.
 * @param {number} levelId
 */
function getTrackLevel(levelId) {
  return TRACK_LEVELS.find((t) => t.id === levelId) || TRACK_LEVELS[0];
}

// ===== js/environment.js =====
/**
 * Generates all procedural background and decorative elements for Phase 2.
 */
function createEnvironment() {
  return {
    stars: createStarLayers(),
    nebulas: createNebulas(),
    galaxies: createGalaxies(),
    planets: createBackgroundPlanets(),
    dust: createCosmicDust(CONFIG.ENVIRONMENT.DUST_COUNT),
  };
}

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

function createStarLayers() {
  const palette = CONFIG.COLORS.starPalette;
  const stars = [];

  for (const layer of CONFIG.ENVIRONMENT.STAR_LAYERS) {
    for (let i = 0; i < layer.count; i += 1) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        radius: randomRange(layer.minRadius, layer.maxRadius),
        alpha: randomRange(layer.minAlpha, layer.maxAlpha),
        speed: randomRange(0.7, 2.4),
        phase: Math.random() * Math.PI * 2,
        drift: layer.drift,
        color: palette[Math.floor(Math.random() * palette.length)],
        sparkle: layer.drift > 0.006 && Math.random() < 0.35,
      });
    }
  }

  return stars;
}

function createNebulas() {
  const colors = [
    CONFIG.COLORS.nebulaCyan,
    CONFIG.COLORS.nebulaViolet,
    CONFIG.COLORS.nebulaMagenta,
  ];
  const presets = [
    { x: 0.16, y: 0.22, r: 0.34, color: colors[1] },
    { x: 0.84, y: 0.78, r: 0.36, color: colors[0] },
    { x: 0.82, y: 0.18, r: 0.28, color: colors[2] },
    { x: 0.14, y: 0.82, r: 0.3, color: colors[0] },
  ];

  return presets.map((p, index) => ({
    ...p,
    phase: index * 1.4,
    pulseSpeed: 0.22 + index * 0.05,
  }));
}

function createGalaxies() {
  return [
    {
      x: 0.18,
      y: 0.24,
      radiusRatio: 0.075,
      tilt: -0.45,
      rotation: 0.2,
      spinSpeed: 0.035,
      hue: '165, 195, 255',
    },
    {
      x: 0.84,
      y: 0.22,
      radiusRatio: 0.055,
      tilt: 0.52,
      rotation: 1.9,
      spinSpeed: -0.028,
      hue: '215, 170, 255',
    },
  ];
}

function createBackgroundPlanets() {
  return [
    {
      x: 0.11,
      y: 0.74,
      radiusRatio: 0.042,
      core: '#4c7dff',
      rim: '#15224f',
      glow: 'rgba(76, 125, 255, 0.22)',
      hasRing: true,
      ringAngle: -0.35,
      moonAngle: 0.8,
      moonSpeed: 0.35,
    },
    {
      x: 0.89,
      y: 0.76,
      radiusRatio: 0.026,
      core: '#c86cff',
      rim: '#2d124a',
      glow: 'rgba(200, 108, 255, 0.2)',
      hasRing: false,
      moonAngle: 0,
      moonSpeed: 0,
    },
    {
      x: 0.78,
      y: 0.14,
      radiusRatio: 0.014,
      core: '#5eead4',
      rim: '#0f3d44',
      glow: 'rgba(94, 234, 212, 0.18)',
      hasRing: false,
      moonAngle: 0,
      moonSpeed: 0,
    },
  ];
}

function createCosmicDust(count) {
  const dust = [];
  for (let i = 0; i < count; i += 1) {
    dust.push({
      x: Math.random(),
      y: Math.random(),
      vx: randomRange(-0.008, -0.002),
      vy: randomRange(-0.002, 0.002),
      radius: randomRange(0.7, 1.8),
      alpha: randomRange(0.12, 0.32),
      phase: Math.random() * Math.PI * 2,
    });
  }
  return dust;
}

/**
 * Advances subtle ambient animations for the environment.
 * @param {object} env
 * @param {number} dt
 */
function updateEnvironment(env, dt) {
  for (const star of env.stars) {
    star.x -= star.drift * dt;
    if (star.x < 0) star.x += 1;
  }

  for (const galaxy of env.galaxies) {
    galaxy.rotation += galaxy.spinSpeed * dt;
  }

  for (const planet of env.planets) {
    if (planet.moonSpeed > 0) {
      planet.moonAngle += planet.moonSpeed * dt;
    }
  }

  for (const speck of env.dust) {
    speck.x += speck.vx * dt;
    speck.y += speck.vy * dt;
    if (speck.x < 0) speck.x += 1;
    if (speck.y < 0) speck.y += 1;
    if (speck.y > 1) speck.y -= 1;
  }
}

// ===== js/hazards.js =====
/**
 * Per-level orbital hazards, racing objects, and sprite-based collision
 * detection for Phase 8.
 */

const HAZARD_LAYOUTS = {
  // Level 1 (First Orbit) is a beginner tutorial kept free from active hazards.
  1: [],
  // Level 2 (Hazardous Orbit) â€“ predictable, competing hazard patterns
  2: [
    { angle: 0.35, laneOffset: 0.52, kind: 'drone', speed: -0.24, sizeRatio: 0.22, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 1.45, laneOffset: -0.48, kind: 'asteroid', speed: 0.16, sizeRatio: 0.24, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 2.65, laneOffset: 0.0, kind: 'drone', speed: 0.22, sizeRatio: 0.22, sweepAmp: 0.58, sweepSpeed: 1.4 },
    { angle: 3.9, laneOffset: -0.52, kind: 'asteroid', speed: -0.14, sizeRatio: 0.25, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 5.1, laneOffset: 0.0, kind: 'drone', speed: -0.2, sizeRatio: 0.21, sweepAmp: 0.54, sweepSpeed: 1.15 },
  ],
  // Level 3 (Asteroid Rush) â€“ moving asteroid field with cross-lane sweeps
  3: [
    { angle: 0.25, laneOffset: -0.58, kind: 'asteroid', speed: 0.18, sizeRatio: 0.24, sweepAmp: 0.22, sweepSpeed: 0.9 },
    { angle: 1.15, laneOffset: 0.0, kind: 'asteroid', speed: -0.15, sizeRatio: 0.23, sweepAmp: 0.65, sweepSpeed: 1.25 },
    { angle: 2.05, laneOffset: 0.56, kind: 'asteroid', speed: 0.2, sizeRatio: 0.25, sweepAmp: 0.18, sweepSpeed: 1.1 },
    { angle: 3.0, laneOffset: -0.15, kind: 'drone', speed: -0.26, sizeRatio: 0.22, sweepAmp: 0.5, sweepSpeed: 1.45 },
    { angle: 3.95, laneOffset: 0.0, kind: 'asteroid', speed: 0.16, sizeRatio: 0.24, sweepAmp: 0.68, sweepSpeed: 1.05 },
    { angle: 4.9, laneOffset: -0.52, kind: 'asteroid', speed: -0.2, sizeRatio: 0.23, sweepAmp: 0.25, sweepSpeed: 1.2 },
  ],
  // Level 4 (Gravity Shift) â€“ dense competing hazards paired with gravity zones
  4: [
    { angle: 0.2, laneOffset: 0.42, kind: 'drone', speed: -0.3, sizeRatio: 0.23, sweepAmp: 0.35, sweepSpeed: 1.3 },
    { angle: 1.15, laneOffset: -0.5, kind: 'asteroid', speed: 0.18, sizeRatio: 0.25, sweepAmp: 0.0, sweepSpeed: 0 },
    { angle: 2.1, laneOffset: 0.0, kind: 'drone', speed: 0.32, sizeRatio: 0.22, sweepAmp: 0.62, sweepSpeed: 1.55 },
    { angle: 3.05, laneOffset: 0.48, kind: 'asteroid', speed: -0.16, sizeRatio: 0.24, sweepAmp: 0.2, sweepSpeed: 0.95 },
    { angle: 4.0, laneOffset: -0.45, kind: 'drone', speed: -0.28, sizeRatio: 0.22, sweepAmp: 0.45, sweepSpeed: 1.4 },
    { angle: 4.95, laneOffset: 0.1, kind: 'asteroid', speed: 0.2, sizeRatio: 0.24, sweepAmp: 0.35, sweepSpeed: 1.15 },
  ],
  // Level 5 (Galactic Championship) â€“ final challenge combining asteroids & drones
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
function createHazards(levelId) {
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
function updateHazards(hazards, dt) {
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
function getHazardMetrics(hazard, cx, cy, orbitRadius, trackWidth) {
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
function createImpactParticles(x, y, color, count = 14) {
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
function resolveHazardCollisions(ship, hazards, cx, cy, orbitRadius, trackWidth) {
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

// ===== js/input.js =====
/**
 * Keyboard input handler for Orbital Racer (Phase 5).
 * Supports both Arrow keys and WASD for responsive racing controls.
 */
class InputController {
  constructor() {
    this.keys = new Set();
    this.virtual = {
      accelerate: false,
      brake: false,
      steerIn: false,
      steerOut: false,
    };
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onBlur = this.onBlur.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  onKeyDown(event) {
    const code = event.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      event.preventDefault();
    }
    this.keys.add(code);
  }

  onKeyUp(event) {
    this.keys.delete(event.code);
  }

  onBlur() {
    this.keys.clear();
    this.clearVirtual();
  }

  /**
   * Sets a virtual (mouse/touch) control flag.
   * @param {'accelerate'|'brake'|'steerIn'|'steerOut'} action
   * @param {boolean} active
   */
  setVirtual(action, active) {
    if (action in this.virtual) {
      this.virtual[action] = Boolean(active);
    }
  }

  clearVirtual() {
    this.virtual.accelerate = false;
    this.virtual.brake = false;
    this.virtual.steerIn = false;
    this.virtual.steerOut = false;
  }

  /**
   * Returns normalized movement input state:
   * - throttle: +1 (accelerate), -1 (brake/decelerate), 0 (coast)
   * - steer:    -1 (inward), +1 (outward), 0 (hold lane)
   */
  getState() {
    const accelerate =
      this.keys.has('ArrowUp') || this.keys.has('KeyW') || this.virtual.accelerate;
    const brake = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.virtual.brake;
    const steerIn = this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.virtual.steerIn;
    const steerOut = this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.virtual.steerOut;

    return {
      throttle: (accelerate ? 1 : 0) - (brake ? 1 : 0),
      steer: (steerOut ? 1 : 0) - (steerIn ? 1 : 0),
    };
  }
}

// ===== js/ship.js =====
/**
 * Player spaceship state and momentum-based orbital physics for Phase 6.
 * Features inertia, low space friction, controlled braking, centrifugal drift
 * at high speed, smooth velocity transitions, and rail contact feedback.
 */
function createPlayerShip(initialAngle = -Math.PI * 0.5) {
  return {
    angle: initialAngle,
    heading: initialAngle + Math.PI * 0.5, // Tangent clockwise direction
    speed: 0.65, // Current angular velocity (rad/s)
    minSpeed: 0.12, // Minimum drift so the ship keeps flowing forward
    maxSpeed: 2.35, // Updated dynamically per track
    laneOffset: 0, // Clamped strictly to [-1, +1] inside playable track bounds
    laneVelocity: 0,
    bank: 0, // Visual roll/tilt animation
    bobPhase: 0,
    thrusterPower: 0.7,
    brakeGlow: 0, // 0..1 smooth amber retro-brake visual feedback
    speedRatio: 0, // 0..1 normalized current speed for motion trails & FX
    isBraking: false,
    isBoosting: false,
    railScrape: 0, // 0..1 intensity when brushing inner/outer rail
    hitCooldown: 0, // Seconds of brief cooldown after a collision
    hitFlash: 0, // 0..1 red/amber shield flash on impact
    trail: [],
    sparks: [],
    sparkTimer: 0,
  };
}

/**
 * Shortest signed angular difference from `from` to `to` in [-PI, PI].
 */
function angleDiff(from, to) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Advances the player spaceship with balanced momentum-based racing physics.
 *
 * @param {object} ship
 * @param {object} track
 * @param {{ throttle: number, steer: number }} input
 * @param {number} dt
 */
function updatePlayerShip(ship, track, input, dt) {
  ship.maxSpeed = track.shipSpeed * 2.05;

  // Tuned medium-challenge physics constants
  const accelRate = 2.05; // Gradual thrust build-up
  const brakeRate = 2.85; // Controlled, predictable braking
  const spaceFriction = 0.28; // Low drag so momentum carries smoothly after release
  const highSpeedDrag = 0.16; // Extra aerodynamic/ion resistance near top speed

  ship.isBoosting = input.throttle > 0;
  ship.isBraking = input.throttle < 0;

  // 1. Momentum-based longitudinal velocity
  if (input.throttle > 0) {
    // Smooth acceleration that tapers slightly near top speed
    const headroom = 1 - Math.max(0, (ship.speed - ship.maxSpeed * 0.65) / (ship.maxSpeed * 0.45));
    const effectiveAccel = accelRate * (0.45 + 0.55 * Math.max(0.15, headroom));
    ship.speed += effectiveAccel * dt;
  } else if (input.throttle < 0) {
    // Controlled braking proportional to current speed
    ship.speed -= brakeRate * dt;
  } else {
    // True momentum coasting: low space friction preserves speed gracefully
    const drag = spaceFriction + highSpeedDrag * (ship.speed / ship.maxSpeed);
    ship.speed *= Math.exp(-drag * dt);
  }

  ship.speed = Math.max(ship.minSpeed, Math.min(ship.maxSpeed, ship.speed));

  const speedRatio = (ship.speed - ship.minSpeed) / Math.max(0.01, ship.maxSpeed - ship.minSpeed);
  ship.speedRatio = speedRatio;

  // Smooth braking retro-thruster glow
  const targetBrakeGlow = ship.isBraking ? 1 : 0;
  ship.brakeGlow += (targetBrakeGlow - ship.brakeGlow) * (1 - Math.exp(-12 * dt));

  // 2. Advance along the circular orbital track
  ship.angle = (ship.angle + ship.speed * dt) % (Math.PI * 2);

  // 3. Radial steering + subtle centrifugal outward drift at high speeds
  const steerPower = 8.4 * (1 - 0.18 * speedRatio); // Slightly heavier feel at top speed
  const lateralFriction = 6.2;
  const centrifugalForce = 1.65 * speedRatio * speedRatio; // Pushes outward when fast

  if (input.steer !== 0) {
    ship.laneVelocity += input.steer * steerPower * dt;
  }
  ship.laneVelocity += centrifugalForce * dt;
  ship.laneVelocity *= Math.exp(-lateralFriction * dt);
  ship.laneOffset += ship.laneVelocity * dt;

  // 4. Boundary clamping with gentle rebound & rail friction penalty
  ship.railScrape = Math.max(0, ship.railScrape - dt * 4.5);
  ship.hitCooldown = Math.max(0, ship.hitCooldown - dt);
  ship.hitFlash = Math.max(0, ship.hitFlash - dt * 2.8);
  if (ship.laneOffset < -1) {
    ship.laneOffset = -1;
    if (ship.laneVelocity < -0.15) {
      ship.laneVelocity = -ship.laneVelocity * 0.25;
      ship.speed = Math.max(ship.minSpeed, ship.speed * (1 - 0.08 * dt * 10));
      ship.railScrape = 1;
    } else {
      ship.laneVelocity = 0;
    }
  } else if (ship.laneOffset > 1) {
    ship.laneOffset = 1;
    if (ship.laneVelocity > 0.15) {
      ship.laneVelocity = -ship.laneVelocity * 0.25;
      ship.speed = Math.max(ship.minSpeed, ship.speed * (1 - 0.12 * dt * 10));
      ship.railScrape = 1;
    } else {
      ship.laneVelocity = 0;
    }
  }

  // 5. Smooth heading alignment & responsive banking
  const steerYaw = ship.laneVelocity * 0.18;
  const targetHeading = ship.angle + Math.PI * 0.5 + steerYaw;
  ship.heading += angleDiff(ship.heading, targetHeading) * (1 - Math.exp(-15 * dt));

  const targetBank = Math.max(-0.38, Math.min(0.38, ship.laneVelocity * 0.3));
  ship.bank += (targetBank - ship.bank) * (1 - Math.exp(-11 * dt));

  // 6. Dynamic thruster power reflecting momentum and input
  ship.bobPhase += dt * 3.4;
  const targetPower = ship.isBoosting
    ? 1.15 + speedRatio * 0.35
    : ship.isBraking
      ? 0.22
      : 0.42 + speedRatio * 0.45;
  const flicker = 0.92 + 0.08 * Math.sin(ship.bobPhase * 10.5);
  ship.thrusterPower += (targetPower * flicker - ship.thrusterPower) * (1 - Math.exp(-12 * dt));

  // 7. Ribbon wake trail
  ship.trail.push({
    angle: ship.angle,
    laneOffset: ship.laneOffset,
    life: 1,
  });
  if (ship.trail.length > 30) {
    ship.trail.shift();
  }
  for (let i = ship.trail.length - 1; i >= 0; i -= 1) {
    ship.trail[i].life -= dt * (1.5 + speedRatio * 1.2);
    if (ship.trail[i].life <= 0) {
      ship.trail.splice(i, 1);
    }
  }

  // 8. Exhaust sparks & acceleration burst particles (capped for steady 60 FPS)
  ship.sparkTimer += dt;
  const sparkInterval = ship.isBoosting ? 0.012 : ship.isBraking ? 0.065 : 0.028;
  if (ship.sparkTimer >= sparkInterval && ship.sparks.length < 48) {
    ship.sparkTimer = 0;
    const isAccelBurst = ship.isBoosting;
    ship.sparks.push({
      angle: ship.angle - 0.032,
      laneOffset: ship.laneOffset + (Math.random() - 0.5) * (isAccelBurst ? 0.22 : 0.12),
      drift: (Math.random() - 0.5) * (isAccelBurst ? 0.55 : 0.35),
      size: (1.5 + Math.random() * 2.2) * (isAccelBurst ? 1.3 : 0.85),
      color: isAccelBurst ? (Math.random() < 0.45 ? '#ffffff' : '#38e8ff') : null,
      life: 1,
    });
  }
  for (let i = ship.sparks.length - 1; i >= 0; i -= 1) {
    const s = ship.sparks[i];
    s.life -= dt * 2.6;
    s.laneOffset += s.drift * dt;
    if (s.life <= 0) {
      ship.sparks.splice(i, 1);
    }
  }
}

// ===== js/audio.js =====
/**
 * Zero-dependency Web Audio synthesizer for Orbital Racer (Phase 18).
 * Generates subtle futuristic ambient music, dynamic engine hum, boost/brake
 * cues, collision impacts, lap chimes, and victory fanfare.
 */
class SoundEngine {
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

// ===== js/renderer.js =====
class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Renders a full frame from the current game state.
   * Layered back-to-front so the orbital racing track stays the main visual focus.
   * @param {object} state
   */
  render(state) {
    const ctx = this.ctx;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const minDim = Math.min(this.width, this.height);
    const { env, time, track, hazards, impacts, shake } = state;
    const orbitRadius = minDim * track.radiusRatio;
    const trackWidth = Math.max(24, minDim * track.trackWidthRatio);
    const planetRadius = minDim * CONFIG.ORBIT.planetRadiusRatio;

    ctx.save();
    if (shake > 0.01) {
      const mag = shake * 6;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    this.drawBackground(ctx, cx, cy, Math.max(this.width, this.height) * 0.78);
    this.drawNebulas(ctx, env.nebulas, time);
    this.drawGalaxies(ctx, env.galaxies, minDim);
    this.drawStars(ctx, env.stars, time);
    this.drawBackgroundPlanets(ctx, env.planets, minDim);
    this.drawCosmicDust(ctx, env.dust, time);

    // Subtle vignette framing to push the background back and spotlight the track
    this.drawTrackSpotlight(ctx, cx, cy, orbitRadius + trackWidth * 2.2);

    // Main focal layer: futuristic orbital racing track, lane markings, arrows, start/finish gate
    this.drawOrbitTrack(ctx, cx, cy, orbitRadius, trackWidth, track, time);
    this.drawCentralStar(ctx, cx, cy, planetRadius, track, time);
    this.drawHazards(ctx, cx, cy, orbitRadius, trackWidth, hazards, state.ship, time);
    this.drawPlayerShip(ctx, cx, cy, orbitRadius, trackWidth, state.ship, track, time);
    this.drawImpactParticles(ctx, impacts);

    ctx.restore();
  }

  drawBackground(ctx, cx, cy, radius) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, CONFIG.COLORS.spaceCore);
    grad.addColorStop(0.55, CONFIG.COLORS.spaceMid);
    grad.addColorStop(1, CONFIG.COLORS.spaceEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawNebulas(ctx, nebulas, time) {
    for (const nebula of nebulas) {
      const nx = nebula.x * this.width;
      const ny = nebula.y * this.height;
      const pulse = 1 + 0.06 * Math.sin(time * nebula.pulseSpeed + nebula.phase);
      const radius = Math.max(this.width, this.height) * nebula.r * pulse;

      const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, radius);
      grad.addColorStop(0, nebula.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(nx, ny, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGalaxies(ctx, galaxies, minDim) {
    for (const galaxy of galaxies) {
      const gx = galaxy.x * this.width;
      const gy = galaxy.y * this.height;
      const r = minDim * galaxy.radiusRatio;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(galaxy.tilt);
      ctx.scale(1, 0.42);
      ctx.rotate(galaxy.rotation);

      // Soft outer halo
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
      halo.addColorStop(0, `rgba(${galaxy.hue}, 0.28)`);
      halo.addColorStop(0.4, `rgba(${galaxy.hue}, 0.08)`);
      halo.addColorStop(1, `rgba(${galaxy.hue}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Spiral arms
      ctx.strokeStyle = `rgba(${galaxy.hue}, 0.24)`;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 2; arm += 1) {
        const baseAngle = arm * Math.PI;
        ctx.beginPath();
        for (let step = 0; step <= 26; step += 1) {
          const t = step / 26;
          const angle = baseAngle + t * Math.PI * 2.1;
          const dist = t * r * 1.1;
          const px = Math.cos(angle) * dist;
          const py = Math.sin(angle) * dist;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Bright galactic core
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.28);
      core.addColorStop(0, 'rgba(255, 250, 235, 0.55)');
      core.addColorStop(1, `rgba(${galaxy.hue}, 0)`);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawStars(ctx, stars, time) {
    for (const star of stars) {
      const x = star.x * this.width;
      const y = star.y * this.height;
      const twinkle = 0.48 + 0.52 * Math.sin(time * star.speed + star.phase);
      const alpha = star.alpha * twinkle;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(x, y, star.radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle 4-point gleam on select foreground stars
      if (star.sparkle) {
        const len = star.radius * 3.2;
        ctx.strokeStyle = star.color;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.moveTo(x - len, y);
        ctx.lineTo(x + len, y);
        ctx.moveTo(x, y - len);
        ctx.lineTo(x, y + len);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawBackgroundPlanets(ctx, planets, minDim) {
    for (const planet of planets) {
      const px = planet.x * this.width;
      const py = planet.y * this.height;
      const r = minDim * planet.radiusRatio;

      // Soft atmospheric glow
      const glow = ctx.createRadialGradient(px, py, r * 0.5, px, py, r * 2.1);
      glow.addColorStop(0, planet.glow);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Ring (behind)
      if (planet.hasRing) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(planet.ringAngle);
        ctx.strokeStyle = 'rgba(130, 180, 255, 0.24)';
        ctx.lineWidth = Math.max(2, r * 0.14);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.85, r * 0.42, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shaded sphere
      const body = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, r * 0.1, px, py, r);
      body.addColorStop(0, planet.core);
      body.addColorStop(1, planet.rim);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      // Ring (front)
      if (planet.hasRing) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(planet.ringAngle);
        ctx.strokeStyle = 'rgba(165, 210, 255, 0.34)';
        ctx.lineWidth = Math.max(2, r * 0.14);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.85, r * 0.42, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // Orbiting moon
      if (planet.moonSpeed > 0) {
        const mx = px + Math.cos(planet.moonAngle) * r * 1.55;
        const my = py + Math.sin(planet.moonAngle) * r * 0.9;
        ctx.fillStyle = 'rgba(210, 225, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(2.2, r * 0.16), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawCosmicDust(ctx, dust, time) {
    ctx.fillStyle = '#9be8ff';
    for (const speck of dust) {
      const x = speck.x * this.width;
      const y = speck.y * this.height;
      const pulse = 0.65 + 0.35 * Math.sin(time * 1.6 + speck.phase);
      ctx.globalAlpha = speck.alpha * pulse;
      ctx.beginPath();
      ctx.arc(x, y, speck.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawTrackSpotlight(ctx, cx, cy, outerRadius) {
    const grad = ctx.createRadialGradient(cx, cy, outerRadius * 0.25, cx, cy, outerRadius * 1.35);
    grad.addColorStop(0, 'rgba(56, 232, 255, 0.05)');
    grad.addColorStop(0.65, 'rgba(5, 10, 26, 0.12)');
    grad.addColorStop(1, 'rgba(2, 4, 12, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawOrbitTrack(ctx, cx, cy, orbitRadius, trackWidth, track, time) {
    const innerR = orbitRadius - trackWidth * 0.5;
    const outerR = orbitRadius + trackWidth * 0.5;
    const { colors } = track;

    ctx.save();

    // Decorative outer telemetry ring
    ctx.strokeStyle = colors.outerEdge;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Translucent track surface band
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = trackWidth;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Gravity-affected track sections (Levels 4 & 5)
    if (track.gravityZones && track.gravityZones.length > 0) {
      for (const z of track.gravityZones) {
        const pulse = 0.72 + 0.28 * Math.sin(time * 4.5 + z.startAngle);
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = z.color;
        ctx.lineWidth = trackWidth - 4;
        ctx.beginPath();
        ctx.arc(cx, cy, orbitRadius, z.startAngle, z.endAngle);
        ctx.stroke();

        ctx.strokeStyle = z.border;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        ctx.arc(cx, cy, z.type === 'in' ? innerR + 4 : outerR - 4, z.startAngle, z.endAngle);
        ctx.stroke();

        // Warning indicator marker placed just ahead of the gravity zone entry
        const warnAngle = z.startAngle - 0.14;
        const wx = cx + Math.cos(warnAngle) * (outerR + 18);
        const wy = cy + Math.sin(warnAngle) * (outerR + 18);
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 7 + z.startAngle);
        ctx.fillStyle = z.border;
        ctx.beginPath();
        ctx.arc(wx, wy, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Subtle inner shoulder glow band for crisp boundary separation
    ctx.strokeStyle = colors.outerEdge;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 3, 0, Math.PI * 2);
    ctx.stroke();

    // Futuristic glowing inner & outer track boundaries
    ctx.strokeStyle = colors.rail;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = colors.railGlow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Futuristic lane markings (divides track into `track.lanes` smooth lanes)
    ctx.strokeStyle = colors.laneLine;
    ctx.lineWidth = 1.6;
    ctx.setLineDash(track.centerDash);
    ctx.lineDashOffset = -time * track.dashSpeed;
    for (let lane = 1; lane < track.lanes; lane += 1) {
      const laneRadius = innerR + (trackWidth * lane) / track.lanes;
      ctx.beginPath();
      ctx.arc(cx, cy, laneRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Directional chevron arrows around the track (clockwise racing direction)
    this.drawDirectionArrows(ctx, cx, cy, orbitRadius, trackWidth, track, time);

    // Futuristic orbital beacons placed evenly around the outer perimeter
    const beaconCount = track.beaconCount;
    for (let i = 0; i < beaconCount; i += 1) {
      const angle = (i / beaconCount) * Math.PI * 2;
      const bx = cx + Math.cos(angle) * (outerR + 10);
      const by = cy + Math.sin(angle) * (outerR + 10);
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.4 - i * 0.65);

      ctx.fillStyle = pulse > 0.7 ? colors.beaconPulse : colors.beaconIdle;
      ctx.beginPath();
      ctx.arc(bx, by, 2 + pulse * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Starting and finishing line gate at top (-PI/2)
    this.drawStartFinishGate(ctx, cx, cy, innerR, outerR, track);

    ctx.restore();
  }

  drawDirectionArrows(ctx, cx, cy, orbitRadius, trackWidth, track, time) {
    const arrowCount = track.arrowCount;
    const size = Math.max(6, Math.min(12, trackWidth * 0.22));
    const chevronColor = track.colors.arrow;

    ctx.save();
    ctx.strokeStyle = chevronColor;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < arrowCount; i += 1) {
      const baseAngle = (i / arrowCount) * Math.PI * 2 + 0.16;
      const pulse = 0.45 + 0.55 * Math.sin(time * 4 - i * 0.9);
      const x = cx + Math.cos(baseAngle) * orbitRadius;
      const y = cy + Math.sin(baseAngle) * orbitRadius;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(baseAngle + Math.PI * 0.5); // Tangent clockwise
      ctx.globalAlpha = 0.35 + pulse * 0.55;

      // Double chevron
      for (const offset of [-size * 0.45, size * 0.45]) {
        ctx.beginPath();
        ctx.moveTo(offset - size * 0.45, -size * 0.55);
        ctx.lineTo(offset + size * 0.35, 0);
        ctx.lineTo(offset - size * 0.45, size * 0.55);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawStartFinishGate(ctx, cx, cy, innerR, outerR, track) {
    const gateAngle = -Math.PI * 0.5;
    const trackWidth = outerR - innerR;
    const blocks = 6;
    const blockHeight = trackWidth / blocks;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(gateAngle);

    // Subtle checkered start/finish strip
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < blocks; col += 1) {
        const isPrimary = (row + col) % 2 === 0;
        ctx.fillStyle = isPrimary ? track.colors.startLine : track.colors.finishAccent;
        ctx.globalAlpha = isPrimary ? 0.95 : 0.85;
        const x = innerR + col * blockHeight;
        const y = -6 + row * 6;
        ctx.fillRect(x, y, blockHeight, 6);
      }
    }

    // Outer & inner glowing gate pylons
    ctx.globalAlpha = 1;
    ctx.fillStyle = track.colors.startLine;
    ctx.shadowColor = track.colors.startLine;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(innerR - 5, 0, 4, 0, Math.PI * 2);
    ctx.arc(outerR + 5, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawCentralStar(ctx, cx, cy, radius, track, time) {
    const pulse = 1 + 0.05 * Math.sin(time * 2.1);
    const { colors } = track;

    // Outer corona glow
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.7 * pulse);
    glow.addColorStop(0, colors.starGlow);
    glow.addColorStop(0.55, 'rgba(255, 255, 255, 0.05)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.7 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Subtle futuristic containment ring around the central star
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.25);
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Star body
    const body = ctx.createRadialGradient(
      cx - radius * 0.28,
      cy - radius * 0.28,
      radius * 0.1,
      cx,
      cy,
      radius
    );
    body.addColorStop(0, colors.starInner);
    body.addColorStop(0.55, colors.starCore);
    body.addColorStop(1, colors.starRim);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlayerShip(ctx, cx, cy, orbitRadius, trackWidth, ship, track, time) {
    const laneHalf = trackWidth * 0.36;
    const shipRadius = orbitRadius + ship.laneOffset * laneHalf;
    const x = cx + Math.cos(ship.angle) * shipRadius;
    const y = cy + Math.sin(ship.angle) * shipRadius;
    const size = Math.max(13, Math.min(18, trackWidth * 0.32));

    // Distinct high-contrast player colors so the ship always pops over any track
    const hullPrimary = '#f4f9ff';
    const hullSecondary = '#38e8ff';
    const hullDark = '#1b2b48';
    const engineCore = '#ffffff';
    const engineGlow = '#00e5ff';

    ctx.save();

    // 1. Glowing orbital ribbon trail behind the ship
    for (let i = 1; i < ship.trail.length; i += 1) {
      const prev = ship.trail[i - 1];
      const curr = ship.trail[i];
      const r1 = orbitRadius + prev.laneOffset * laneHalf;
      const r2 = orbitRadius + curr.laneOffset * laneHalf;
      const x1 = cx + Math.cos(prev.angle) * r1;
      const y1 = cy + Math.sin(prev.angle) * r1;
      const x2 = cx + Math.cos(curr.angle) * r2;
      const y2 = cy + Math.sin(curr.angle) * r2;

      ctx.strokeStyle = engineGlow;
      ctx.globalAlpha = Math.max(0, curr.life * 0.55);
      ctx.lineWidth = Math.max(1, size * 0.42 * curr.life);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // 2. Exhaust sparks & acceleration burst particles
    for (const spark of ship.sparks) {
      const sr = orbitRadius + spark.laneOffset * laneHalf;
      const sx = cx + Math.cos(spark.angle) * sr;
      const sy = cy + Math.sin(spark.angle) * sr;
      ctx.globalAlpha = Math.max(0, spark.life * 0.9);
      ctx.fillStyle = spark.color || (spark.life > 0.5 ? '#c8fbff' : track.colors.rail);
      ctx.beginPath();
      ctx.arc(sx, sy, spark.size * spark.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2b. High-speed outer slipstream motion trail arcs
    if (ship.speedRatio > 0.55) {
      const intensity = (ship.speedRatio - 0.55) / 0.45;
      ctx.strokeStyle = 'rgba(125, 244, 255, 0.55)';
      ctx.lineCap = 'round';
      for (const sideOffset of [-size * 0.72, size * 0.72]) {
        const sr = shipRadius + sideOffset;
        ctx.globalAlpha = intensity * 0.45;
        ctx.lineWidth = 1.5 + intensity * 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, sr, ship.angle - (0.28 + intensity * 0.35), ship.angle - 0.03);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;

    // 3. Transform to ship local space (smoothly aligned heading + banking)
    ctx.translate(x, y);
    ctx.rotate(ship.heading + ship.bank * 0.35);

    // Subtle targeting halo underneath for instant visual distinction
    const halo = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.9);
    halo.addColorStop(0, ship.hitFlash > 0.05 ? `rgba(251, 113, 133, ${0.45 * ship.hitFlash})` : 'rgba(56, 232, 255, 0.28)');
    halo.addColorStop(1, 'rgba(56, 232, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Collision shield flash ring
    if (ship.hitFlash > 0.05) {
      ctx.strokeStyle = `rgba(251, 113, 133, ${ship.hitFlash})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, size * (1.25 + (1 - ship.hitFlash) * 0.65), 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Twin glowing engine exhaust flames + dynamic engine glow halo
    const engineHaloR = size * (0.85 + 0.55 * ship.thrusterPower);
    const engineHalo = ctx.createRadialGradient(-size * 0.7, 0, 1, -size * 0.7, 0, engineHaloR);
    engineHalo.addColorStop(0, `rgba(56, 232, 255, ${0.28 + 0.22 * ship.speedRatio})`);
    engineHalo.addColorStop(1, 'rgba(56, 232, 255, 0)');
    ctx.fillStyle = engineHalo;
    ctx.beginPath();
    ctx.arc(-size * 0.7, 0, engineHaloR, 0, Math.PI * 2);
    ctx.fill();

    const flameLen = size * (0.95 + 0.45 * ship.thrusterPower);
    for (const offsetY of [-size * 0.28, size * 0.28]) {
      const flame = ctx.createLinearGradient(-size * 0.72, offsetY, -size * 0.72 - flameLen, offsetY);
      flame.addColorStop(0, '#ffffff');
      flame.addColorStop(0.35, engineGlow);
      flame.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.moveTo(-size * 0.62, offsetY - size * 0.14);
      ctx.lineTo(-size * 0.72 - flameLen, offsetY);
      ctx.lineTo(-size * 0.62, offsetY + size * 0.14);
      ctx.closePath();
      ctx.fill();
    }

    // 4b. Forward retro-brake thrusters when braking
    if (ship.brakeGlow > 0.04) {
      const bLen = size * (0.55 + 0.55 * ship.brakeGlow);
      ctx.globalAlpha = ship.brakeGlow;
      for (const side of [-1, 1]) {
        const by = side * size * 0.46;
        const bx = size * 0.35;
        const bGrad = ctx.createLinearGradient(bx, by, bx + bLen, by);
        bGrad.addColorStop(0, '#fff7ed');
        bGrad.addColorStop(0.4, '#fb923c');
        bGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.moveTo(bx, by - size * 0.1);
        ctx.lineTo(bx + bLen, by + side * size * 0.06);
        ctx.lineTo(bx, by + size * 0.1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 5. Outer swept delta wings
    ctx.fillStyle = hullDark;
    ctx.strokeStyle = hullSecondary;
    ctx.lineWidth = 1.6;
    ctx.shadowColor = engineGlow;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(size * 0.55, 0);
    ctx.lineTo(-size * 0.62, -size * 0.92);
    ctx.lineTo(-size * 0.88, -size * 0.74);
    ctx.lineTo(-size * 0.52, 0);
    ctx.lineTo(-size * 0.88, size * 0.74);
    ctx.lineTo(-size * 0.62, size * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 6. Main sculpted fuselage
    ctx.fillStyle = hullPrimary;
    ctx.beginPath();
    ctx.moveTo(size * 1.38, 0); // Sharp nosecone
    ctx.lineTo(size * 0.25, -size * 0.36);
    ctx.lineTo(-size * 0.72, -size * 0.42);
    ctx.lineTo(-size * 0.58, 0);
    ctx.lineTo(-size * 0.72, size * 0.42);
    ctx.lineTo(size * 0.25, size * 0.36);
    ctx.closePath();
    ctx.fill();

    // 7. Side accent stripes
    ctx.fillStyle = hullSecondary;
    ctx.beginPath();
    ctx.moveTo(size * 0.75, -size * 0.12);
    ctx.lineTo(-size * 0.45, -size * 0.3);
    ctx.lineTo(-size * 0.42, -size * 0.18);
    ctx.lineTo(size * 0.65, -size * 0.04);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(size * 0.75, size * 0.12);
    ctx.lineTo(-size * 0.45, size * 0.3);
    ctx.lineTo(-size * 0.42, size * 0.18);
    ctx.lineTo(size * 0.65, size * 0.04);
    ctx.closePath();
    ctx.fill();

    // 8. Cockpit canopy
    const canopy = ctx.createLinearGradient(size * 0.6, 0, -size * 0.2, 0);
    canopy.addColorStop(0, '#a5f3fc');
    canopy.addColorStop(1, '#0284c7');
    ctx.fillStyle = canopy;
    ctx.beginPath();
    ctx.ellipse(size * 0.18, 0, size * 0.38, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // 9. Twin wingtip navigation strobes
    const strobe = 0.55 + 0.45 * Math.sin(time * 8);
    ctx.globalAlpha = strobe;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(-size * 0.7, -size * 0.84, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(-size * 0.7, size * 0.84, 2, 0, Math.PI * 2);
    ctx.fill();

    // 10. Bright engine core dots
    ctx.globalAlpha = 1;
    ctx.fillStyle = engineCore;
    ctx.beginPath();
    ctx.arc(-size * 0.62, -size * 0.28, size * 0.12, 0, Math.PI * 2);
    ctx.arc(-size * 0.62, size * 0.28, size * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawHazards(ctx, cx, cy, orbitRadius, trackWidth, hazards, ship, time) {
    if (!hazards || hazards.length === 0) return;
    const laneHalf = trackWidth * 0.36;
    const shipR = ship ? orbitRadius + ship.laneOffset * laneHalf : orbitRadius;
    const shipX = ship ? cx + Math.cos(ship.angle) * shipR : 0;
    const shipY = ship ? cy + Math.sin(ship.angle) * shipR : 0;

    for (const h of hazards) {
      const { x, y, radius } = getHazardMetrics(h, cx, cy, orbitRadius, trackWidth);

      // Proximity warning ring when player approaches a hazard
      if (ship) {
        const dist = Math.hypot(shipX - x, shipY - y);
        if (dist < trackWidth * 1.9) {
          const urgency = 1 - dist / (trackWidth * 1.9);
          ctx.save();
          ctx.strokeStyle = h.kind === 'drone' ? '#fb7185' : '#ffbe3b';
          ctx.globalAlpha = urgency * (0.45 + 0.4 * Math.sin(time * 12));
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(x, y, radius + 6 + urgency * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(h.rotation);

      if (h.kind === 'asteroid') {
        const baseColor = h.hitFlash > 0.1 ? '#ffbe3b' : '#7b879e';
        const rimColor = h.hitFlash > 0.1 ? '#fff7d6' : '#cbd5e1';

        ctx.fillStyle = baseColor;
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const sides = 7;
        for (let i = 0; i < sides; i += 1) {
          const a = (i / sides) * Math.PI * 2;
          const jag = 0.8 + ((i * 37) % 10) * 0.032;
          const px = Math.cos(a) * radius * jag;
          const py = Math.sin(a) * radius * jag;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crater detail
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.arc(-radius * 0.22, -radius * 0.15, radius * 0.24, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Pulsing energy drone hazard
        const pulse = 0.85 + 0.15 * Math.sin(h.pulsePhase);
        const coreColor = h.hitFlash > 0.1 ? '#ffffff' : '#fb7185';

        ctx.shadowColor = '#fb7185';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(136, 19, 55, 0.85)';

        // Rotating diamond body
        ctx.beginPath();
        ctx.moveTo(0, -radius * 1.05);
        ctx.lineTo(radius * 0.95, 0);
        ctx.lineTo(0, radius * 1.05);
        ctx.lineTo(-radius * 0.95, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.34 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }
  }

  drawImpactParticles(ctx, impacts) {
    if (!impacts || impacts.length === 0) return;

    ctx.save();
    for (const p of impacts) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ===== js/game.js =====
const TOTAL_LAPS = 3;
const START_ANGLE = -Math.PI * 0.5;

class Game {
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
      this.hud.trackEl.textContent = `LVL ${id}/5 Â· ${name.toUpperCase()} (${subtitle})`;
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

// ===== js/main.js =====
const canvas = document.getElementById('game-canvas');
const fpsEl = document.getElementById('fps-readout');
const stateEl = document.getElementById('state-readout');
const trackEl = document.getElementById('track-readout');
const levelEl = document.getElementById('level-readout');
const lapEl = document.getElementById('lap-readout');
const timerEl = document.getElementById('timer-readout');
const scoreEl = document.getElementById('score-readout');
const speedEl = document.getElementById('speed-readout');
const speedModeEl = document.getElementById('speed-mode');
const speedFillEl = document.getElementById('speed-fill');
const progressEl = document.getElementById('progress-readout');
const progressFillEl = document.getElementById('progress-fill');
const soundBtn = document.getElementById('sound-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const tutorialBanner = document.getElementById('tutorial-banner');
const tutTagEl = document.getElementById('tut-tag');
const tutTextEl = document.getElementById('tut-text');
const raceModal = document.getElementById('race-modal');
const modalKickerEl = document.getElementById('modal-kicker');
const modalTitleEl = document.getElementById('modal-title');
const modalAchievementEl = document.getElementById('modal-achievement');
const modalTimeEl = document.getElementById('modal-time');
const modalBonusEl = document.getElementById('modal-bonus');
const modalScoreEl = document.getElementById('modal-score');
const modalNextBtn = document.getElementById('modal-next-btn');
const modalReplayBtn = document.getElementById('modal-replay-btn');
const modalMenuBtn = document.getElementById('modal-menu-btn');
const pauseModal = document.getElementById('pause-modal');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const pauseMenuBtn = document.getElementById('pause-menu-btn');
const mainMenu = document.getElementById('main-menu');
const menuPlayBtn = document.getElementById('menu-play-btn');
const menuLevelButtons = Array.from(document.querySelectorAll('[data-menu-level]'));
const levelButtons = Array.from(document.querySelectorAll('[data-level]'));
const controlButtons = Array.from(document.querySelectorAll('[data-action]'));

const TUTORIAL_MESSAGES = [
  { tag: 'TUTORIAL 1/4', text: 'Hold W or â†‘ to accelerate around the circular orbit.' },
  { tag: 'TUTORIAL 2/4', text: 'Use A/D or â†/â†’ to steer smoothly between inner and outer lanes.' },
  { tag: 'TUTORIAL 3/4', text: 'Release W/â†‘ to feel momentum carry your ship forward.' },
  { tag: 'TUTORIAL 4/4', text: 'Hold S or â†“ for controlled braking before completing your laps.' },
  { tag: 'OBJECTIVE', text: 'Great flying! Complete 2 clean laps to finish First Orbit.' },
];

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Orbital Racer: Could not find #game-canvas element.');
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function syncLevelButtons(activeLevelId, unlockedLevel) {
  for (const btn of [...levelButtons, ...menuLevelButtons]) {
    const lvl = Number(btn.dataset.level || btn.dataset.menuLevel);
    const isActive = lvl === activeLevelId;
    const isLocked = lvl > unlockedLevel;
    btn.classList.toggle('is-active', isActive);
    btn.classList.toggle('is-locked', isLocked);
    btn.disabled = isLocked;
    btn.setAttribute('aria-pressed', String(isActive));
    btn.title = isLocked ? `Complete Level ${lvl - 1} to unlock` : `Level ${lvl}`;
  }
}

function showMainMenu() {
  game.stop();
  game.renderer.render(game.state);
  syncPauseButton();
  if (pauseModal) pauseModal.hidden = true;
  if (raceModal) raceModal.hidden = true;
  if (mainMenu) mainMenu.hidden = false;
  syncLevelButtons(game.state.track.id, game.progression.unlockedLevel);
}

function startGameFromMenu(levelId = game.state.track.id) {
  if (!game.setLevel(levelId)) return;
  if (mainMenu) mainMenu.hidden = true;
  if (pauseModal) pauseModal.hidden = true;
  game.audio.unlock();
  game.start();
  syncPauseButton();
}

function syncRaceOverlays(state, progression = game?.progression) {
  const { track, race } = state;

  if (progression) {
    syncLevelButtons(track.id, progression.unlockedLevel);
  }

  if (tutorialBanner && tutTagEl && tutTextEl) {
    const showTutorial = track.id === 1 && !race.complete && !race.failed && (mainMenu ? mainMenu.hidden : true);
    tutorialBanner.hidden = !showTutorial;
    if (showTutorial) {
      const msg = TUTORIAL_MESSAGES[Math.min(race.tutorialStep, TUTORIAL_MESSAGES.length - 1)];
      tutTagEl.textContent = msg.tag;
      tutTextEl.textContent = msg.text;
    }
  }

  if (raceModal) {
    const showModal = race.complete || race.failed;
    raceModal.hidden = !showModal;
    if (race.complete) {
      if (modalKickerEl) modalKickerEl.textContent = `${track.name.toUpperCase()} COMPLETE`;
      if (modalTitleEl) {
        modalTitleEl.textContent =
          track.id === 5
            ? 'CHAMPIONSHIP WON!'
            : track.id === 1
              ? 'TUTORIAL CLEARED!'
              : 'TRACK CLEARED!';
      }
      if (modalAchievementEl) modalAchievementEl.hidden = track.id !== 5;
      if (modalTimeEl) modalTimeEl.textContent = formatTime(race.timer);
      if (modalBonusEl) modalBonusEl.textContent = `+${race.rewardBonus}`;
      if (modalScoreEl) modalScoreEl.textContent = Math.floor(race.score).toLocaleString();
      if (modalNextBtn) modalNextBtn.hidden = track.id >= 5;
    } else if (race.failed) {
      if (modalKickerEl) modalKickerEl.textContent = 'TIME EXPIRED';
      if (modalTitleEl) modalTitleEl.textContent = 'GAME OVER';
      if (modalAchievementEl) modalAchievementEl.hidden = true;
      if (modalTimeEl) modalTimeEl.textContent = '00:00.0';
      if (modalBonusEl) modalBonusEl.textContent = '+0';
      if (modalScoreEl) modalScoreEl.textContent = Math.floor(race.score).toLocaleString();
      if (modalNextBtn) modalNextBtn.hidden = true;
    }
  }
}

const game = new Game(canvas, {
  fpsEl,
  stateEl,
  trackEl,
  levelEl,
  lapEl,
  timerEl,
  scoreEl,
  speedEl,
  speedModeEl,
  speedFillEl,
  progressEl,
  progressFillEl,
  onRaceStateChange: syncRaceOverlays,
});

if (modalNextBtn) {
  modalNextBtn.addEventListener('click', () => {
    const next = Math.min(5, game.state.track.id + 1);
    selectLevel(next);
  });
}

if (modalReplayBtn) {
  modalReplayBtn.addEventListener('click', () => {
    game.resetShip();
    game.start();
    syncPauseButton();
  });
}

if (modalMenuBtn) {
  modalMenuBtn.addEventListener('click', showMainMenu);
}

if (resumeBtn) {
  resumeBtn.addEventListener('click', () => {
    if (pauseModal) pauseModal.hidden = true;
    game.start();
    syncPauseButton();
  });
}

if (pauseRestartBtn) {
  pauseRestartBtn.addEventListener('click', () => {
    if (pauseModal) pauseModal.hidden = true;
    game.resetShip();
    game.start();
    syncPauseButton();
  });
}

if (pauseMenuBtn) {
  pauseMenuBtn.addEventListener('click', showMainMenu);
}

if (menuPlayBtn) {
  menuPlayBtn.addEventListener('click', () => startGameFromMenu());
}

for (const btn of menuLevelButtons) {
  btn.addEventListener('click', () => {
    const lvl = Number(btn.dataset.menuLevel);
    startGameFromMenu(lvl);
  });
}

syncRaceOverlays(game.state);

function syncPauseButton() {
  if (!pauseBtn) return;
  const paused = !game.isRunning;
  pauseBtn.textContent = paused ? 'RESUME' : 'PAUSE';
  pauseBtn.classList.toggle('is-active', paused);
  pauseBtn.setAttribute('aria-pressed', String(paused));
}

function selectLevel(levelId) {
  if (!game.setLevel(levelId)) return;
  syncLevelButtons(levelId, game.progression.unlockedLevel);
}

for (const btn of levelButtons) {
  btn.addEventListener('click', () => {
    selectLevel(Number(btn.dataset.level));
  });
}

function syncSoundButton() {
  if (!soundBtn) return;
  const on = game.audio.enabled;
  soundBtn.textContent = on ? 'SFX ON' : 'SFX OFF';
  soundBtn.classList.toggle('is-active', !on);
  soundBtn.setAttribute('aria-pressed', String(on));
}

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    game.audio.toggle();
    syncSoundButton();
  });
}

// Unlock Web Audio on first user interaction
window.addEventListener('pointerdown', () => game.audio.unlock(), { once: true });
window.addEventListener('keydown', () => game.audio.unlock(), { once: true });

if (pauseBtn) {
  pauseBtn.addEventListener('click', () => {
    if (mainMenu && !mainMenu.hidden) return;
    game.togglePause();
    if (pauseModal) pauseModal.hidden = game.isRunning;
    syncPauseButton();
  });
}

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    game.resetShip();
  });
}

for (const btn of controlButtons) {
  const action = btn.dataset.action;
  const press = (event) => {
    event.preventDefault();
    game.input.setVirtual(action, true);
    btn.classList.add('is-pressed');
  };
  const release = () => {
    game.input.setVirtual(action, false);
    btn.classList.remove('is-pressed');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
}

window.addEventListener('keydown', (event) => {
  const level = Number(event.key);
  if (level >= 1 && level <= 5) {
    selectLevel(level);
    return;
  }
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (mainMenu && !mainMenu.hidden) return;
    game.togglePause();
    if (pauseModal) pauseModal.hidden = game.isRunning;
    syncPauseButton();
  } else if (event.code === 'KeyR') {
    if (mainMenu && !mainMenu.hidden) return;
    if (pauseModal) pauseModal.hidden = true;
    game.resetShip();
    if (!game.isRunning) {
      game.start();
      syncPauseButton();
    }
  } else if (event.code === 'KeyM') {
    game.audio.toggle();
    syncSoundButton();
  }
});

window.addEventListener('resize', () => {
  game.resize();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.stop();
  } else if (
    (!mainMenu || mainMenu.hidden) &&
    (!pauseModal || pauseModal.hidden) &&
    (!raceModal || raceModal.hidden)
  ) {
    game.start();
  }
  syncPauseButton();
});

showMainMenu();

})();

