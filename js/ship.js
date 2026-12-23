/**
 * Player spaceship state, smooth orbital kinematics, and exhaust trail particles
 * for Phase 4.
 */
export function createPlayerShip(initialAngle = -Math.PI * 0.5) {
  return {
    angle: initialAngle,
    heading: initialAngle + Math.PI * 0.5, // Tangent clockwise direction
    speed: 1.1,
    laneOffset: 0, // -1 (inner) to +1 (outer), 0 = centerline
    bank: 0, // Visual roll/tilt animation
    bobPhase: 0,
    thrusterPower: 1,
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
 * Advances the player spaceship animation, smooth rotation, and exhaust trail.
 * @param {object} ship
 * @param {object} track
 * @param {number} dt
 */
export function updatePlayerShip(ship, track, dt) {
  // Smooth speed transition when switching tracks
  const speedLerp = 1 - Math.exp(-5 * dt);
  ship.speed += (track.shipSpeed - ship.speed) * speedLerp;

  // Advance around the circular orbit
  ship.angle = (ship.angle + ship.speed * dt) % (Math.PI * 2);

  // Subtle hover/bobbing oscillation along the lane
  ship.bobPhase += dt * 3.4;
  const targetLaneOffset = Math.sin(ship.bobPhase * 0.7) * 0.08;
  ship.laneOffset += (targetLaneOffset - ship.laneOffset) * (1 - Math.exp(-6 * dt));

  // Smoothly align ship heading to its exact movement tangent
  const targetHeading = ship.angle + Math.PI * 0.5;
  const headingLerp = 1 - Math.exp(-14 * dt);
  ship.heading += angleDiff(ship.heading, targetHeading) * headingLerp;

  // Subtle banking animation tied to lateral drift
  const targetBank = Math.cos(ship.bobPhase * 0.7) * 0.14;
  ship.bank += (targetBank - ship.bank) * (1 - Math.exp(-8 * dt));

  // Dynamic thruster pulse
  ship.thrusterPower = 0.85 + 0.15 * Math.sin(ship.bobPhase * 9.5);

  // Record orbital wake trail (angle + laneOffset + age)
  ship.trail.push({
    angle: ship.angle,
    laneOffset: ship.laneOffset,
    life: 1,
  });
  if (ship.trail.length > 26) {
    ship.trail.shift();
  }
  for (let i = ship.trail.length - 1; i >= 0; i -= 1) {
    ship.trail[i].life -= dt * 2.1;
    if (ship.trail[i].life <= 0) {
      ship.trail.splice(i, 1);
    }
  }

  // Emit glowing exhaust sparks behind the ship
  ship.sparkTimer += dt;
  if (ship.sparkTimer >= 0.025) {
    ship.sparkTimer = 0;
    ship.sparks.push({
      angle: ship.angle - 0.035,
      laneOffset: ship.laneOffset + (Math.random() - 0.5) * 0.12,
      drift: (Math.random() - 0.5) * 0.35,
      size: 1.5 + Math.random() * 2.2,
      life: 1,
    });
  }
  for (let i = ship.sparks.length - 1; i >= 0; i -= 1) {
    const s = ship.sparks[i];
    s.life -= dt * 2.8;
    s.laneOffset += s.drift * dt;
    if (s.life <= 0) {
      ship.sparks.splice(i, 1);
    }
  }
}
