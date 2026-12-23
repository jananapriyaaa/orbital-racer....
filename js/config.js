export const CONFIG = {
  TITLE: 'Orbital Racer',
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent huge jumps after tab switches
  STAR_COUNT: 140,
  COLORS: {
    spaceCore: '#0e1630',
    spaceEdge: '#050814',
    orbitTrack: 'rgba(56, 232, 255, 0.25)',
    orbitGuide: 'rgba(127, 146, 184, 0.12)',
    planetCore: '#ffbe3b',
    planetRim: '#ff7a18',
    planetGlow: 'rgba(255, 190, 59, 0.35)',
    shipBody: '#38e8ff',
    shipTrail: 'rgba(56, 232, 255, 0.55)',
    star: '#dbe8ff',
  },
  ORBIT: {
    radiusRatio: 0.28, // Relative to min(viewportWidth, viewportHeight)
    shipAngularSpeed: 1.15, // Radians per second for Phase 1 visual preview
    shipSize: 12,
    planetRadiusRatio: 0.065,
  },
};
