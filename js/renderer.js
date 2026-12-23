import { CONFIG } from './config.js';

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
    const orbitRadius = minDim * CONFIG.ORBIT.radiusRatio;
    const trackWidth = Math.max(18, minDim * CONFIG.ORBIT.trackWidthRatio);
    const planetRadius = minDim * CONFIG.ORBIT.planetRadiusRatio;
    const { env, time } = state;

    this.drawBackground(ctx, cx, cy, Math.max(this.width, this.height) * 0.78);
    this.drawNebulas(ctx, env.nebulas, time);
    this.drawGalaxies(ctx, env.galaxies, minDim);
    this.drawStars(ctx, env.stars, time);
    this.drawBackgroundPlanets(ctx, env.planets, minDim);
    this.drawCosmicDust(ctx, env.dust, time);

    // Subtle vignette framing to push the background back and spotlight the track
    this.drawTrackSpotlight(ctx, cx, cy, orbitRadius + trackWidth * 2.2);

    // Main focal layer: futuristic orbital racing track, beacons, start gate, central star
    this.drawOrbitTrack(ctx, cx, cy, orbitRadius, trackWidth, time);
    this.drawCentralStar(ctx, cx, cy, planetRadius, time);
    this.drawPreviewShip(ctx, cx, cy, orbitRadius, state.shipAngle);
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

  drawOrbitTrack(ctx, cx, cy, orbitRadius, trackWidth, time) {
    const innerR = orbitRadius - trackWidth * 0.5;
    const outerR = orbitRadius + trackWidth * 0.5;

    ctx.save();

    // Decorative outer telemetry ring
    ctx.strokeStyle = CONFIG.COLORS.orbitGuide;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Translucent track surface band
    ctx.strokeStyle = 'rgba(14, 34, 68, 0.62)';
    ctx.lineWidth = trackWidth;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle energy rails (inner & outer borders)
    ctx.strokeStyle = CONFIG.COLORS.orbitTrackCore;
    ctx.lineWidth = 2;
    ctx.shadowColor = CONFIG.COLORS.orbitTrackCore;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Animated dashed centerline
    ctx.strokeStyle = 'rgba(160, 244, 255, 0.48)';
    ctx.lineWidth = 2;
    ctx.setLineDash([16, 18]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Futuristic orbital beacons placed evenly around the track
    const beaconCount = CONFIG.ENVIRONMENT.TRACK_BEACON_COUNT;
    for (let i = 0; i < beaconCount; i += 1) {
      const angle = (i / beaconCount) * Math.PI * 2;
      const bx = cx + Math.cos(angle) * (outerR + 10);
      const by = cy + Math.sin(angle) * (outerR + 10);
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.2 - i * 0.7);

      ctx.fillStyle = pulse > 0.7 ? CONFIG.COLORS.beaconPulse : CONFIG.COLORS.beaconIdle;
      ctx.beginPath();
      ctx.arc(bx, by, 2 + pulse * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Start / finish gate marker at top (-PI/2)
    const gateAngle = -Math.PI * 0.5;
    const gx1 = cx + Math.cos(gateAngle) * (innerR - 6);
    const gy1 = cy + Math.sin(gateAngle) * (innerR - 6);
    const gx2 = cx + Math.cos(gateAngle) * (outerR + 6);
    const gy2 = cy + Math.sin(gateAngle) * (outerR + 6);

    ctx.strokeStyle = CONFIG.COLORS.startGate;
    ctx.lineWidth = 4;
    ctx.shadowColor = CONFIG.COLORS.startGate;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(gx1, gy1);
    ctx.lineTo(gx2, gy2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  drawCentralStar(ctx, cx, cy, radius, time) {
    const pulse = 1 + 0.05 * Math.sin(time * 2.1);

    // Outer corona glow
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.7 * pulse);
    glow.addColorStop(0, CONFIG.COLORS.planetGlow);
    glow.addColorStop(0.55, 'rgba(255, 122, 24, 0.08)');
    glow.addColorStop(1, 'rgba(255, 190, 59, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.7 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Subtle futuristic containment ring around the central star
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.25);
    ctx.strokeStyle = 'rgba(255, 210, 120, 0.28)';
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
    body.addColorStop(0, '#fff7cf');
    body.addColorStop(0.55, CONFIG.COLORS.planetCore);
    body.addColorStop(1, CONFIG.COLORS.planetRim);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPreviewShip(ctx, cx, cy, orbitRadius, angle) {
    ctx.save();

    // Glowing trailing arc
    ctx.strokeStyle = CONFIG.COLORS.shipTrail;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = CONFIG.COLORS.shipBody;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, angle - 0.42, angle);
    ctx.stroke();

    // Ship position on circular orbit
    const x = cx + Math.cos(angle) * orbitRadius;
    const y = cy + Math.sin(angle) * orbitRadius;
    const size = CONFIG.ORBIT.shipSize;

    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI * 0.5);

    ctx.fillStyle = CONFIG.COLORS.shipBody;
    ctx.shadowColor = CONFIG.COLORS.shipBody;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(size * 1.3, 0);
    ctx.lineTo(-size * 0.85, -size * 0.7);
    ctx.lineTo(-size * 0.45, 0);
    ctx.lineTo(-size * 0.85, size * 0.7);
    ctx.closePath();
    ctx.fill();

    // Engine core highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-size * 0.52, 0, size * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
