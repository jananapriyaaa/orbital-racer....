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
   * @param {object} state
   */
  render(state) {
    const ctx = this.ctx;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const minDim = Math.min(this.width, this.height);
    const orbitRadius = minDim * CONFIG.ORBIT.radiusRatio;
    const planetRadius = minDim * CONFIG.ORBIT.planetRadiusRatio;

    this.drawBackground(ctx, cx, cy, Math.max(this.width, this.height) * 0.7);
    this.drawStars(ctx, state.stars, state.time);
    this.drawOrbitGuides(ctx, cx, cy, orbitRadius);
    this.drawPlanet(ctx, cx, cy, planetRadius, state.time);
    this.drawPreviewShip(ctx, cx, cy, orbitRadius, state.shipAngle);
  }

  drawBackground(ctx, cx, cy, radius) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, CONFIG.COLORS.spaceCore);
    grad.addColorStop(1, CONFIG.COLORS.spaceEdge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawStars(ctx, stars, time) {
    ctx.fillStyle = CONFIG.COLORS.star;
    for (const star of stars) {
      const x = star.x * this.width;
      const y = star.y * this.height;
      const twinkle = 0.45 + 0.55 * Math.sin(time * star.speed + star.phase);
      ctx.globalAlpha = star.alpha * twinkle;
      ctx.beginPath();
      ctx.arc(x, y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawOrbitGuides(ctx, cx, cy, orbitRadius) {
    ctx.save();
    // Subtle outer and inner reference rings
    ctx.strokeStyle = CONFIG.COLORS.orbitGuide;
    ctx.lineWidth = 1;
    for (const factor of [0.68, 1.32]) {
      ctx.beginPath();
      ctx.arc(cx, cy, orbitRadius * factor, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Primary orbital track
    ctx.strokeStyle = CONFIG.COLORS.orbitTrack;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPlanet(ctx, cx, cy, radius, time) {
    const pulse = 1 + 0.04 * Math.sin(time * 2.1);

    // Outer glow
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.4 * pulse);
    glow.addColorStop(0, CONFIG.COLORS.planetGlow);
    glow.addColorStop(1, 'rgba(255, 190, 59, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Planet body
    const body = ctx.createRadialGradient(
      cx - radius * 0.3,
      cy - radius * 0.3,
      radius * 0.1,
      cx,
      cy,
      radius
    );
    body.addColorStop(0, '#fff2b2');
    body.addColorStop(0.55, CONFIG.COLORS.planetCore);
    body.addColorStop(1, CONFIG.COLORS.planetRim);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPreviewShip(ctx, cx, cy, orbitRadius, angle) {
    // Trailing arc
    ctx.save();
    ctx.strokeStyle = CONFIG.COLORS.shipTrail;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, orbitRadius, angle - 0.35, angle);
    ctx.stroke();

    // Ship position on circular orbit
    const x = cx + Math.cos(angle) * orbitRadius;
    const y = cy + Math.sin(angle) * orbitRadius;
    const size = CONFIG.ORBIT.shipSize;

    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI * 0.5);

    ctx.fillStyle = CONFIG.COLORS.shipBody;
    ctx.shadowColor = CONFIG.COLORS.shipBody;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(size * 1.2, 0);
    ctx.lineTo(-size * 0.8, -size * 0.65);
    ctx.lineTo(-size * 0.45, 0);
    ctx.lineTo(-size * 0.8, size * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
