// GRAND EXPRESS — Spring-damper card physics: deal, slide, flip, snap, sparks, and victory flourish.

import { LAYOUT } from './state.js';

export class CardAnimator {
  constructor() {
    this.handSprings = new Map();
    this.flips = new Map();
    this.particles = [];
    this.floaters = [];
    this.ribbons = [];
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  dealHand(card, index) {
    this.handSprings.set(card.uid, {
      cx: LAYOUT.deckRect.x + LAYOUT.deckRect.w / 2,
      cy: LAYOUT.deckRect.y + LAYOUT.deckRect.h / 2,
      vx: -120 - index * 26,
      vy: -340,
      rot: -0.38,
      vrot: 0,
      scale: 0.7,
      vscale: 0,
    });
  }

  slideCardToSlot(card, slotIndex) {
    const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
    const cy = LAYOUT.playerRowY + LAYOUT.slotH / 2;
    this.snapIntoTrack(cx, cy, '#FCE49C');
    this.handSprings.delete(card.uid);
  }

  flipManifestCard(key) {
    this.flips.set(key, { active: true, progress: 0 });
  }

  snapIntoTrack(x, y, color = '#FCE49C') {
    this.shakeMag = Math.max(this.shakeMag, 3.6);
    this.spawnClashSparks(x, y, color, 16);
  }

  spawnClashSparks(x, y, color = '#FCE49C', count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.18;
      const spd = 80 + (i % 5) * 42;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.36 + (i % 4) * 0.09,
        maxLife: 0.68,
        size: 2.2 + (i % 3) * 1.2,
        color,
      });
    }
  }

  spawnFloater(x, y, text, color = '#FCE49C', size = 18) {
    this.floaters.push({ x, y, vy: -50, text, color, size, life: 1.1, maxLife: 1.1 });
  }

  launchVictoryFlourish(staticMode = false) {
    this.ribbons.length = 0;
    const palette = ['#FCE49C', '#F2B84B', '#E8523A', '#34C98E', '#FFF6E0'];
    for (let i = 0; i < 64; i++) {
      const x = 44 + ((i * 73 + 29) % 1192);
      const y = staticMode ? 48 + ((i * 97 + 17) % 704) : -20 - ((i * 37) % 280);
      this.ribbons.push({
        x, y,
        vy: 48 + (i % 5) * 18,
        sway: 14 + (i % 4) * 6,
        phase: i * 0.61,
        w: 10 + (i % 4) * 3,
        h: 5 + (i % 3) * 2,
        color: palette[i % palette.length],
        spark: i % 3 === 0,
      });
    }
  }

  getFlip(key) {
    return this.flips.get(key) || null;
  }

  getHandTransform(uid, target) {
    let s = this.handSprings.get(uid);
    if (!s) {
      s = { cx: target.cx, cy: target.cy, vx: 0, vy: 0, rot: target.rot, vrot: 0, scale: target.scale, vscale: 0 };
      this.handSprings.set(uid, s);
    }
    s.target = target;
    return s;
  }

  update(dt, state) {
    const step = Math.min(dt, 0.033);
    for (const s of this.handSprings.values()) {
      if (!s.target) continue;
      [s.cx, s.vx] = stepSpring(s.cx, s.vx, s.target.cx, 255, 23, step);
      [s.cy, s.vy] = stepSpring(s.cy, s.vy, s.target.cy, 275, 24, step);
      [s.rot, s.vrot] = stepSpring(s.rot, s.vrot, s.target.rot, 240, 22, step);
      [s.scale, s.vscale] = stepSpring(s.scale, s.vscale, s.target.scale, 280, 24, step);
    }
    for (const [k, f] of this.flips.entries()) {
      if (!f.active) continue;
      f.progress += step * 3.1;
      if (f.progress >= 1) this.flips.delete(k);
    }
    if (this.shakeMag > 0.05) {
      this.shakeMag *= Math.exp(-step * 18);
      this.shakeX = Math.sin(state.time * 95) * this.shakeMag;
      this.shakeY = Math.cos(state.time * 110) * this.shakeMag * 0.7;
    } else {
      this.shakeMag = 0; this.shakeX = 0; this.shakeY = 0;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * step; p.y += p.vy * step;
      p.vx *= 0.92; p.vy = p.vy * 0.92 + 120 * step;
      p.life -= step;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y += f.vy * step; f.vy *= 0.94; f.life -= step;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    if (state.screen === 'victory' && !state.isStaticShot) {
      for (const r of this.ribbons) {
        r.y += r.vy * step; r.phase += step * 3.2;
        if (r.y > 775) r.y = 35;
      }
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const f of this.floaters) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.life / 0.45);
      ctx.font = `bold ${f.size}px "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#140B07';
      ctx.fillText(f.text, f.x + 2, f.y + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  renderRibbons(ctx) {
    for (const r of this.ribbons) {
      ctx.save();
      const sx = r.x + Math.sin(r.phase) * r.sway;
      if (r.spark) {
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(sx, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.translate(sx, r.y);
        ctx.rotate(Math.sin(r.phase * 0.7) * 0.65);
        ctx.scale(1, Math.max(0.22, Math.abs(Math.cos(r.phase * 1.4))));
        ctx.fillStyle = r.color;
        ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
      }
      ctx.restore();
    }
  }
}

function stepSpring(val, vel, target, stiffness, damping, dt) {
  const nv = vel + ((target - val) * stiffness - vel * damping) * dt;
  return [val + nv * dt, nv];
}
