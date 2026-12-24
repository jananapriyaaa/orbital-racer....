import { CONFIG } from './config.js';
import { getHazardMetrics } from './hazards.js';

export class Renderer {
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
