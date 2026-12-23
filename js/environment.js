import { CONFIG } from './config.js';

/**
 * Generates all procedural background and decorative elements for Phase 2.
 */
export function createEnvironment() {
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
export function updateEnvironment(env, dt) {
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
