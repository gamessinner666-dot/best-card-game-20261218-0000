// GRAND EXPRESS — Spring-damper card physics, 3D flips, brass coupler sparks,
// table micro-shake, floating score pills, and 3D tumbling victory ribbons.

import { LAYOUT } from './state.js';

function stepSpring(val, vel, target, stiffness, damping, dt) {
  const force = (target - val) * stiffness - vel * damping;
  const nv = vel + force * dt;
  return [val + nv * dt, nv];
}

export function createAnimator() {
  const handSprings = new Map();
  const flips = new Map();
  const particles = [];
  const floaters = [];
  const ribbons = [];

  const anim = {
    shakeMag: 0,
    shakeX: 0,
    shakeY: 0,

    spawnDeal(card, index) {
      handSprings.set(card.uid, {
        cx: LAYOUT.deckRect.x + LAYOUT.deckRect.w / 2,
        cy: LAYOUT.deckRect.y + LAYOUT.deckRect.h / 2,
        vx: -110 - index * 24,
        vy: -320,
        rot: -0.35,
        vrot: 0,
        scale: 0.72,
        vscale: 0,
      });
    },

    triggerFlip(key) {
      flips.set(key, { active: true, progress: 0 });
    },

    getFlip(key) {
      return flips.get(key) || null;
    },

    triggerShake(mag = 3.5) {
      anim.shakeMag = Math.max(anim.shakeMag, mag);
    },

    spawnSparks(x, y, color = '#FCE49C', count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
        const spd = 75 + (i % 5) * 38;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0.35 + (i % 4) * 0.08,
          maxLife: 0.65,
          size: 2.2 + (i % 3) * 1.1,
          color,
        });
      }
    },

    spawnFloater(x, y, text, color = '#FCE49C') {
      floaters.push({ x, y, vy: -52, text, color, life: 1.05, maxLife: 1.05 });
    },

    seedVictoryRibbons(staticMode = false) {
      ribbons.length = 0;
      const palette = ['#F2D388', '#C83E2B', '#FAF3E3', '#28A06F', '#D49B2A'];
      for (let i = 0; i < 34; i++) {
        const leftBand = i % 2 === 0;
        const x = leftBand ? 46 + (i * 19) % 108 : 1126 + (i * 23) % 106;
        const y = staticMode ? 65 + (i * 47) % 660 : -20 - (i * 29) % 240;
        ribbons.push({
          x,
          y,
          vy: 42 + (i % 5) * 16,
          sway: 12 + (i % 4) * 6,
          phase: i * 0.72,
          w: 11 + (i % 3) * 4,
          h: 6 + (i % 2) * 3,
          color: palette[i % palette.length],
        });
      }
    },

    getHandTransform(uid, target) {
      let s = handSprings.get(uid);
      if (!s) {
        s = {
          cx: target.cx,
          cy: target.cy,
          vx: 0,
          vy: 0,
          rot: target.rot,
          vrot: 0,
          scale: target.scale,
          vscale: 0,
        };
        handSprings.set(uid, s);
      }
      s.target = target;
      return s;
    },

    update(dt, state) {
      const step = Math.min(dt, 0.033);

      // Update hand springs
      for (const s of handSprings.values()) {
        if (!s.target) continue;
        [s.cx, s.vx] = stepSpring(s.cx, s.vx, s.target.cx, 250, 23, step);
        [s.cy, s.vy] = stepSpring(s.cy, s.vy, s.target.cy, 270, 24, step);
        [s.rot, s.vrot] = stepSpring(s.rot, s.vrot, s.target.rot, 240, 22, step);
        [s.scale, s.vscale] = stepSpring(s.scale, s.vscale, s.target.scale, 280, 24, step);
      }

      // Update 3D horizontal flips
      for (const [k, f] of flips.entries()) {
        if (!f.active) continue;
        f.progress += step * 3.1;
        if (f.progress >= 1) {
          f.active = false;
          flips.delete(k);
        }
      }

      // Decay impact micro-shake
      if (anim.shakeMag > 0.05) {
        anim.shakeMag *= Math.exp(-step * 18);
        anim.shakeX = Math.sin(state.time * 95) * anim.shakeMag;
        anim.shakeY = Math.cos(state.time * 110) * anim.shakeMag * 0.7;
      } else {
        anim.shakeMag = 0;
        anim.shakeX = 0;
        anim.shakeY = 0;
      }

      // Update sparks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vx *= 0.92;
        p.vy = p.vy * 0.92 + 120 * step;
        p.life -= step;
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Update floating callouts
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.y += f.vy * step;
        f.vy *= 0.94;
        f.life -= step;
        if (f.life <= 0) floaters.splice(i, 1);
      }

      // Update 3D tumbling victory ribbons
      if (state.screen === 'victory' && !state.isStaticShot) {
        for (const r of ribbons) {
          r.y += r.vy * step;
          r.phase += step * 3.2;
          if (r.y > 770) r.y = 40;
        }
      }
    },

    render(ctx) {
      // Render spark particles
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render floating delta callouts
      for (const f of floaters) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life / 0.45);
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#18100A';
        ctx.fillText(f.text, f.x + 1.5, f.y + 1.5);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    },

    renderRibbons(ctx) {
      for (const r of ribbons) {
        ctx.save();
        const sx = r.x + Math.sin(r.phase) * r.sway;
        const tumbleY = Math.max(0.18, Math.abs(Math.cos(r.phase * 1.4)));
        ctx.translate(sx, r.y);
        ctx.rotate(Math.sin(r.phase * 0.7) * 0.55);
        ctx.scale(1, tumbleY);
        ctx.fillStyle = r.color;
        ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
        ctx.restore();
      }
    },
  };

  return anim;
}
