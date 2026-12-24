/**
 * Player spaceship state and momentum-based orbital physics for Phase 6.
 * Features inertia, low space friction, controlled braking, centrifugal drift
 * at high speed, smooth velocity transitions, and rail contact feedback.
 */
export function createPlayerShip(initialAngle = -Math.PI * 0.5) {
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
export function updatePlayerShip(ship, track, input, dt) {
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
