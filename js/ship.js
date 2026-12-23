/**
 * Player spaceship state, orbital movement physics, responsive steering,
 * boundary clamping, and exhaust trail particles for Phase 5.
 */
export function createPlayerShip(initialAngle = -Math.PI * 0.5) {
  return {
    angle: initialAngle,
    heading: initialAngle + Math.PI * 0.5, // Tangent clockwise direction
    speed: 0.7, // Current angular velocity (rad/s)
    minSpeed: 0.25, // Minimum forward orbital drift so the ship stays on course
    maxSpeed: 2.2, // Updated dynamically per track
    laneOffset: 0, // Clamped strictly to [-1, +1] inside playable track bounds
    laneVelocity: 0,
    bank: 0, // Visual roll/tilt animation
    bobPhase: 0,
    thrusterPower: 0.8,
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
 * Advances the player spaceship using smooth acceleration, deceleration,
 * responsive radial steering, and strict circular boundary clamping.
 *
 * @param {object} ship
 * @param {object} track
 * @param {{ throttle: number, steer: number }} input
 * @param {number} dt
 */
export function updatePlayerShip(ship, track, input, dt) {
  // Track-scaled top speed and acceleration
  const cruiseSpeed = track.shipSpeed * 0.78;
  ship.maxSpeed = track.shipSpeed * 1.95;
  const accelRate = 2.6;
  const brakeRate = 3.2;
  const coastDrag = 1.45;

  // 1. Smooth acceleration / deceleration / coasting
  if (input.throttle > 0) {
    ship.speed += accelRate * dt;
  } else if (input.throttle < 0) {
    ship.speed -= brakeRate * dt;
  } else {
    // Smoothly settle toward cruise speed when coasting
    const dragFactor = 1 - Math.exp(-coastDrag * dt);
    ship.speed += (cruiseSpeed - ship.speed) * dragFactor;
  }

  ship.speed = Math.max(ship.minSpeed, Math.min(ship.maxSpeed, ship.speed));

  // 2. Advance along the circular orbital path
  ship.angle = (ship.angle + ship.speed * dt) % (Math.PI * 2);

  // 3. Responsive radial steering between inner (-1) and outer (+1) boundaries
  const steerAccel = 9.5;
  const lateralDamping = 7.5;

  if (input.steer !== 0) {
    ship.laneVelocity += input.steer * steerAccel * dt;
  }
  const damp = Math.exp(-lateralDamping * dt);
  ship.laneVelocity *= damp;
  ship.laneOffset += ship.laneVelocity * dt;

  // Strictly prevent movement outside the playable racing area
  if (ship.laneOffset < -1) {
    ship.laneOffset = -1;
    ship.laneVelocity = Math.max(0, ship.laneVelocity);
  } else if (ship.laneOffset > 1) {
    ship.laneOffset = 1;
    ship.laneVelocity = Math.min(0, ship.laneVelocity);
  }

  // 4. Smoothly align ship heading to movement tangent + slight steering yaw
  const steerYaw = ship.laneVelocity * 0.16;
  const targetHeading = ship.angle + Math.PI * 0.5 + steerYaw;
  const headingLerp = 1 - Math.exp(-16 * dt);
  ship.heading += angleDiff(ship.heading, targetHeading) * headingLerp;

  // Banking tilt responds immediately to steering
  const targetBank = Math.max(-0.35, Math.min(0.35, ship.laneVelocity * 0.28));
  ship.bank += (targetBank - ship.bank) * (1 - Math.exp(-12 * dt));

  // 5. Dynamic thruster power tied to throttle & speed
  ship.bobPhase += dt * 3.4;
  const speedRatio = (ship.speed - ship.minSpeed) / Math.max(0.01, ship.maxSpeed - ship.minSpeed);
  const targetPower =
    input.throttle > 0 ? 1.25 : input.throttle < 0 ? 0.35 : 0.65 + speedRatio * 0.35;
  const flicker = 0.92 + 0.08 * Math.sin(ship.bobPhase * 10.5);
  ship.thrusterPower += (targetPower * flicker - ship.thrusterPower) * (1 - Math.exp(-14 * dt));

  // 6. Record orbital wake trail
  ship.trail.push({
    angle: ship.angle,
    laneOffset: ship.laneOffset,
    life: 1,
  });
  if (ship.trail.length > 28) {
    ship.trail.shift();
  }
  for (let i = ship.trail.length - 1; i >= 0; i -= 1) {
    ship.trail[i].life -= dt * (1.8 + speedRatio * 1.1);
    if (ship.trail[i].life <= 0) {
      ship.trail.splice(i, 1);
    }
  }

  // 7. Emit glowing exhaust sparks behind the ship
  ship.sparkTimer += dt;
  const sparkInterval = input.throttle > 0 ? 0.016 : 0.032;
  if (ship.sparkTimer >= sparkInterval) {
    ship.sparkTimer = 0;
    ship.sparks.push({
      angle: ship.angle - 0.035,
      laneOffset: ship.laneOffset + (Math.random() - 0.5) * 0.12,
      drift: (Math.random() - 0.5) * 0.35,
      size: (1.5 + Math.random() * 2.2) * (input.throttle > 0 ? 1.15 : 0.9),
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
