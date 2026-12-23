export const CONFIG = {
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
    radiusRatio: 0.29, // Relative to min(viewportWidth, viewportHeight)
    trackWidthRatio: 0.055,
    shipAngularSpeed: 1.15, // Radians per second
    shipSize: 12,
    planetRadiusRatio: 0.068,
  },
};
