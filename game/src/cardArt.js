// GRAND EXPRESS — Sculpted cotton-rag letterpress cards, 12 Cassandre linocut
// railway illustrations, colorblind-safe vector suit emblems, and engraved cameos.

import { SUIT_META } from './combos.js';
import { createRng, nextRand } from './state.js';

let paperPatternCanvas = null;
const faceCache = new Map();
const backCache = new Map();

export function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function fillBox(ctx, x, y, w, h, r, fill, stroke, lw = 1.2) {
  roundedRectPath(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function circ(ctx, x, y, r, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function txt(ctx, text, x, y, font, fill, align = 'center', maxW) {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (maxW) ctx.fillText(text, x, y, maxW);
  else ctx.fillText(text, x, y);
}

export function seg(ctx, x1, y1, x2, y2, stroke, lw = 1.2) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function getPaperGrainCanvas() {
  if (paperPatternCanvas) return paperPatternCanvas;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const rng = createRng(19280077);
  const img = ctx.createImageData(128, 128);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 115 + Math.floor((nextRand(rng) - 0.5) * 68);
    d[i] = v; d[i + 1] = v - 4; d[i + 2] = v - 12; d[i + 3] = 22;
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 60; i++) {
    const x = nextRand(rng) * 128, y = nextRand(rng) * 128, a = nextRand(rng) * Math.PI * 2, len = 4 + nextRand(rng) * 7;
    seg(ctx, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, i % 2 === 0 ? 'rgba(90,68,42,0.08)' : 'rgba(255,250,236,0.14)', 0.7);
  }
  paperPatternCanvas = c;
  return c;
}

export function drawSuitEmblem(ctx, suit, cx, cy, r, fill, inner = '#F6EFE0') {
  ctx.save();
  ctx.translate(cx, cy);
  if (suit === 'steam') {
    circ(ctx, 0, 0, r, fill);
    circ(ctx, 0, 0, r * 0.68, inner);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      seg(ctx, Math.cos(a) * -r * 0.72, Math.sin(a) * -r * 0.72, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, fill, Math.max(1.3, r * 0.19));
    }
    circ(ctx, 0, 0, r * 0.3, fill);
    circ(ctx, 0, 0, r * 0.13, inner);
  } else if (suit === 'brake') {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.88, -r * 0.64); ctx.lineTo(r * 0.76, r * 0.24);
    ctx.lineTo(0, r); ctx.lineTo(-r * 0.76, r * 0.24); ctx.lineTo(-r * 0.88, -r * 0.64);
    ctx.closePath(); ctx.fill();
    seg(ctx, 0, -r * 0.62, 0, r * 0.56, inner, Math.max(1.2, r * 0.14));
    seg(ctx, -r * 0.44, -r * 0.16, r * 0.44, -r * 0.16, inner, Math.max(1.2, r * 0.14));
  } else if (suit === 'salon') {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2, rad = i % 2 === 0 ? r * 1.04 : r * 0.4;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.34); ctx.lineTo(r * 0.34, 0); ctx.lineTo(0, r * 0.34); ctx.lineTo(-r * 0.34, 0);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = fill;
    for (const yo of [-r * 0.34, r * 0.4]) {
      ctx.beginPath();
      ctx.moveTo(0, yo - r * 0.52); ctx.lineTo(r * 0.92, yo + r * 0.2); ctx.lineTo(r * 0.62, yo + r * 0.48);
      ctx.lineTo(0, yo - r * 0.04); ctx.lineTo(-r * 0.62, yo + r * 0.48); ctx.lineTo(-r * 0.92, yo + r * 0.2);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawStatGlyph(ctx, kind, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  if (kind === 'power') {
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r); ctx.lineTo(-r * 0.68, r * 0.08); ctx.lineTo(-r * 0.04, r * 0.08);
    ctx.lineTo(-r * 0.2, r); ctx.lineTo(r * 0.68, -r * 0.12); ctx.lineTo(r * 0.06, -r * 0.12);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'armor') drawSuitEmblem(ctx, 'brake', 0, 0, r * 0.95, color, '#F6EFE0');
  else if (kind === 'fare') drawSuitEmblem(ctx, 'salon', 0, 0, r * 0.95, color, '#F6EFE0');
  else if (kind === 'hull') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.88);
    ctx.bezierCurveTo(-r * 1.15, r * 0.18, -r * 1.05, -r * 0.85, 0, -r * 0.32);
    ctx.bezierCurveTo(r * 1.05, -r * 0.85, r * 1.15, r * 0.18, 0, r * 0.88);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawGouge(ctx, x1, y1, cx, cy, x2, y2, width, color) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * width, ny = (dx / len) * width;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx + nx, cy + ny, x2, y2);
  ctx.quadraticCurveTo(cx - nx, cy - ny, x1, y1);
  ctx.closePath(); ctx.fill();
}

function drawPlume(ctx, puffs, ink, fill) {
  for (const [px, py, pr] of puffs) circ(ctx, px, py, pr + 1.7, ink);
  for (const [px, py, pr] of puffs) circ(ctx, px, py, pr, fill);
}

// 12 Distinct Cassandre Art-Deco Linocut Subjects
function drawLinocutWindow(ctx, card, x, y, w, h) {
  const meta = SUIT_META[card.suit] || SUIT_META.steam;
  const rng = createRng(card.seq * 4999 + card.rank * 317);
  const art = card.art || 'boiler';
  const ink = '#1D1916', accent = meta.color, ivory = '#F6EFE0', gold = '#D7B262';
  const cx = x + w * 0.5, gY = y + h * 0.79;

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (art === 'sleeper') { bg.addColorStop(0, '#13243A'); bg.addColorStop(0.72, '#243F5E'); bg.addColorStop(1, '#1A2D42'); }
  else { bg.addColorStop(0, meta.tint); bg.addColorStop(0.68, ivory); bg.addColorStop(1, meta.color + '44'); }
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

  if (art === 'sleeper') {
    circ(ctx, x + w * 0.78, y + h * 0.24, h * 0.14, '#F7DF94');
    circ(ctx, x + w * 0.83, y + h * 0.21, h * 0.12, '#182C46');
    ctx.fillStyle = '#FAF0CF';
    for (let i = 0; i < 6; i++) ctx.fillRect(x + 8 + nextRand(rng) * (w * 0.6), y + 6 + nextRand(rng) * (h * 0.28), 1.8, 1.8);
  } else {
    const sx = x + w * (0.26 + (card.rank % 3) * 0.24), sy = y + h * 0.34;
    ctx.fillStyle = meta.color + '26';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i * Math.PI) / 9;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * w * 1.2, sy + Math.sin(a) * w * 1.2);
      ctx.lineTo(sx + Math.cos(a + Math.PI / 18) * w * 1.2, sy + Math.sin(a + Math.PI / 18) * w * 1.2);
      ctx.closePath(); ctx.fill();
    }
  }

  if (art !== 'turntable' && art !== 'ironclad') {
    ctx.fillStyle = ink; ctx.fillRect(x, gY, w, h - (gY - y));
    for (let sx = x + 4; sx < x + w; sx += 11) drawGouge(ctx, sx, gY + 3, sx + 4, gY + 6, sx + 8, gY + 10, 1.2, ivory);
  }

  if (art === 'ironclad') {
    ctx.fillStyle = '#2B221D';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.36, y + h * 0.66); ctx.lineTo(x + w * 0.64, y + h * 0.66); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    seg(ctx, x + w * 0.14, y + h, x + w * 0.42, y + h * 0.66, gold, 2.2);
    seg(ctx, x + w * 0.86, y + h, x + w * 0.58, y + h * 0.66, gold, 2.2);
    drawPlume(ctx, [[cx - w * 0.14, y + h * 0.18, h * 0.13], [cx + w * 0.02, y + h * 0.14, h * 0.16], [cx + w * 0.2, y + h * 0.2, h * 0.12]], ink, ivory);
    fillBox(ctx, cx - w * 0.26, y + h * 0.24, w * 0.52, h * 0.46, 8, ink);
    ctx.fillStyle = gold; ctx.fillRect(cx - w * 0.21, y + h * 0.28, 3, h * 0.36); ctx.fillRect(cx + w * 0.18, y + h * 0.28, 3, h * 0.36);
    circ(ctx, cx, y + h * 0.39, h * 0.095, '#F5DC93');
    ctx.fillStyle = '#E86A2C'; ctx.fillRect(cx - w * 0.13, y + h * 0.52, w * 0.26, h * 0.12);
    ctx.fillStyle = accent; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx, y + h * 0.62); ctx.lineTo(cx + w * 0.34, y + h * 0.86); ctx.lineTo(cx, y + h * 0.94); ctx.lineTo(cx - w * 0.34, y + h * 0.86); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawGouge(ctx, cx - w * 0.18, y + h * 0.79, cx, y + h * 0.72, cx + w * 0.18, y + h * 0.79, 1.5, ivory);
  } else if (art === 'locomotive' || art === 'boiler') {
    if (art === 'locomotive') {
      ctx.fillStyle = '#3B4A54';
      ctx.beginPath(); ctx.moveTo(x, gY); ctx.lineTo(x + w * 0.24, y + h * 0.26); ctx.lineTo(x + w * 0.5, gY); ctx.lineTo(x + w * 0.76, y + h * 0.2); ctx.lineTo(x + w, gY); ctx.closePath(); ctx.fill();
      drawGouge(ctx, x + w * 0.24, y + h * 0.28, x + w * 0.28, y + h * 0.38, x + w * 0.34, y + h * 0.45, 2, ivory);
      drawGouge(ctx, x + w * 0.76, y + h * 0.22, x + w * 0.71, y + h * 0.34, x + w * 0.66, y + h * 0.42, 2, ivory);
    } else {
      for (let i = 0; i < 3; i++) drawGouge(ctx, x + 4, y + h * (0.44 + i * 0.1), x + w * 0.14, y + h * (0.43 + i * 0.1), x + w * 0.22, y + h * (0.44 + i * 0.1), 1.2, accent);
      ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(x + w * 0.78, gY); ctx.lineTo(x + w * 0.94, gY); ctx.lineTo(x + w * 0.8, gY - h * 0.25); ctx.closePath(); ctx.fill();
    }
    drawPlume(ctx, [[x + w * 0.2, y + h * 0.24, h * 0.12], [x + w * 0.36, y + h * 0.19, h * 0.14], [x + w * 0.53, y + h * 0.22, h * 0.11]], ink, ivory);
    ctx.fillStyle = ink;
    ctx.fillRect(x + w * 0.14, gY - h * 0.49, w * 0.22, h * 0.41);
    ctx.fillRect(x + w * 0.34, gY - h * 0.39, w * 0.46, h * 0.31);
    ctx.fillRect(x + w * 0.66, gY - h * 0.56, w * 0.08, h * 0.2);
    ctx.fillStyle = gold; ctx.fillRect(x + w * 0.63, gY - h * 0.58, w * 0.14, h * 0.05);
    ctx.fillStyle = accent; ctx.fillRect(x + w * 0.16, gY - h * 0.25, w * 0.64, h * 0.08);
    ctx.fillStyle = ivory; ctx.fillRect(x + w * 0.18, gY - h * 0.42, w * 0.11, h * 0.12);
    drawGouge(ctx, x + w * 0.38, gY - h * 0.33, x + w * 0.56, gY - h * 0.34, x + w * 0.75, gY - h * 0.33, 1.4, ivory);
    for (const wx of [0.24, 0.44, 0.64, 0.77]) circ(ctx, x + w * wx, gY - 4, h * 0.11, accent, ivory, 1.3);
    if (art === 'boiler') seg(ctx, x + w * 0.24, gY - 4, x + w * 0.64, gY - 4, gold, 2.2);
  } else if (art === 'piston' || art === 'tender') {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.moveTo(x + w * 0.16, gY - h * 0.4); ctx.lineTo(x + w * 0.34, gY - h * 0.62); ctx.lineTo(x + w * 0.58, gY - h * 0.6); ctx.lineTo(x + w * 0.82, gY - h * 0.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ink; ctx.fillRect(x + w * 0.14, gY - h * 0.42, w * 0.72, h * 0.34);
    ctx.fillStyle = gold; ctx.fillRect(x + w * 0.18, gY - h * 0.28, w * 0.64, h * 0.06);
    for (let i = 0; i < 4; i++) drawGouge(ctx, x + w * (0.2 + i * 0.18), gY - h * 0.38, x + w * (0.23 + i * 0.18), gY - h * 0.26, x + w * (0.2 + i * 0.18), gY - h * 0.14, 1.3, ivory);
    for (const wx of [0.26, 0.5, 0.74]) { circ(ctx, x + w * wx, gY - 4, h * 0.11, ink); circ(ctx, x + w * wx, gY - 4, h * 0.045, ivory); }
  } else if (art === 'buffer') {
    ctx.fillStyle = ink; ctx.fillRect(x + w * 0.12, y + h * 0.26, w * 0.76, h * 0.44);
    ctx.fillStyle = accent; ctx.fillRect(x + w * 0.16, y + h * 0.32, w * 0.68, h * 0.32);
    for (const bx of [0.3, 0.7]) { circ(ctx, x + w * bx, y + h * 0.48, h * 0.16, ink); circ(ctx, x + w * bx, y + h * 0.48, h * 0.11, gold); circ(ctx, x + w * bx, y + h * 0.48, h * 0.045, ink); }
    seg(ctx, cx, y + h * 0.34, cx, y + h * 0.62, ivory, 2);
    drawGouge(ctx, x + w * 0.2, y + h * 0.28, cx, y + h * 0.27, x + w * 0.8, y + h * 0.28, 1.3, ivory);
  } else if (art === 'mail') {
    fillBox(ctx, x + w * 0.1, gY - h * 0.56, w * 0.8, h * 0.48, 5, ink);
    ctx.fillStyle = accent; ctx.fillRect(x + w * 0.14, gY - h * 0.5, w * 0.72, h * 0.36);
    for (let i = 0; i < 3; i++) {
      const ly = gY - h * (0.44 - i * 0.09);
      seg(ctx, x + w * 0.18, ly, x + w * 0.34, ly, ink, 1.6);
      seg(ctx, x + w * 0.66, ly, x + w * 0.82, ly, ink, 1.6);
    }
    ctx.fillStyle = ivory; ctx.fillRect(cx - w * 0.14, gY - h * 0.43, w * 0.28, h * 0.22);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.14, gY - h * 0.43); ctx.lineTo(cx, gY - h * 0.3); ctx.lineTo(cx + w * 0.14, gY - h * 0.43); ctx.stroke();
    circ(ctx, cx, gY - h * 0.31, h * 0.055, '#C83E2B');
  } else if (art === 'safe' || art === 'viaduct') {
    if (art === 'viaduct') {
      ctx.fillStyle = ink; ctx.fillRect(x + 4, y + h * 0.32, w - 8, h * 0.48);
      ctx.fillStyle = meta.tint;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + w * (0.22 + i * 0.28), gY, h * 0.17, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = accent; ctx.fillRect(x + 4, y + h * 0.23, w - 8, h * 0.1);
    } else {
      fillBox(ctx, x + w * 0.16, y + h * 0.16, w * 0.68, h * 0.58, 4, ink);
      ctx.fillStyle = accent; ctx.fillRect(x + w * 0.21, y + h * 0.22, w * 0.58, h * 0.46);
      ctx.fillStyle = gold; ctx.fillRect(x + w * 0.25, y + h * 0.25, 3, h * 0.4); ctx.fillRect(x + w * 0.72, y + h * 0.25, 3, h * 0.4);
      circ(ctx, cx, y + h * 0.45, h * 0.16, null, ivory, 2.2);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        seg(ctx, cx - Math.cos(a) * h * 0.15, y + h * 0.45 - Math.sin(a) * h * 0.15, cx + Math.cos(a) * h * 0.15, y + h * 0.45 + Math.sin(a) * h * 0.15, ivory, 2);
      }
    }
  } else if (art === 'salon' || art === 'coupe') {
    ctx.fillStyle = ink; ctx.fillRect(x + w * 0.08, y + h * 0.12, w * 0.84, gY - (y + h * 0.12));
    ctx.fillStyle = '#FCEBC0';
    ctx.beginPath(); ctx.arc(cx, y + h * 0.46, w * 0.32, Math.PI, 0); ctx.lineTo(cx + w * 0.32, gY); ctx.lineTo(cx - w * 0.32, gY); ctx.closePath(); ctx.fill();
    seg(ctx, cx, y + h * 0.14, cx, y + h * 0.32, accent, 2);
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(cx - w * 0.16, y + h * 0.32); ctx.lineTo(cx + w * 0.16, y + h * 0.32); ctx.lineTo(cx, y + h * 0.43); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accent; ctx.fillRect(cx - w * 0.24, gY - h * 0.2, w * 0.48, h * 0.2);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(cx - 7, gY - h * 0.33); ctx.lineTo(cx + 7, gY - h * 0.33); ctx.lineTo(cx, gY - h * 0.24); ctx.closePath(); ctx.fill();
    ctx.fillRect(cx - 1.2, gY - h * 0.26, 2.4, h * 0.07);
  } else if (art === 'sleeper' || art === 'clock') {
    if (art === 'clock') {
      circ(ctx, cx, y + h * 0.44, h * 0.32, ink);
      circ(ctx, cx, y + h * 0.44, h * 0.25, ivory);
      seg(ctx, cx, y + h * 0.44, cx, y + h * 0.23, accent, 2.4);
      seg(ctx, cx, y + h * 0.44, cx + h * 0.16, y + h * 0.49, accent, 2.4);
    } else {
      fillBox(ctx, x + w * 0.08, gY - h * 0.5, w * 0.84, h * 0.42, 4, ink);
      ctx.fillStyle = gold; ctx.fillRect(x + w * 0.12, gY - h * 0.55, w * 0.76, h * 0.06);
      for (let i = 0; i < 4; i++) fillBox(ctx, x + w * (0.14 + i * 0.19), gY - h * 0.42, w * 0.14, h * 0.2, 3, i === 1 ? '#F7D982' : '#FFF4D2');
      ctx.fillStyle = accent; ctx.fillRect(x + w * 0.1, gY - h * 0.16, w * 0.8, h * 0.05);
    }
  } else if (art === 'telegraph') {
    ctx.fillStyle = ink; ctx.fillRect(x + w * 0.14, gY - h * 0.16, w * 0.72, h * 0.16);
    ctx.fillStyle = '#B85A26'; ctx.fillRect(x + w * 0.22, gY - h * 0.46, w * 0.2, h * 0.3);
    for (let i = 0; i < 4; i++) seg(ctx, x + w * 0.22, gY - h * (0.42 - i * 0.07), x + w * 0.42, gY - h * (0.42 - i * 0.07), gold, 1.4);
    seg(ctx, x + w * 0.26, gY - h * 0.44, x + w * 0.76, gY - h * 0.32, ink, 4);
    circ(ctx, x + w * 0.76, gY - h * 0.36, h * 0.11, accent);
    ctx.strokeStyle = '#C83E2B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w * 0.48, y + h * 0.16); ctx.lineTo(x + w * 0.56, y + h * 0.28); ctx.lineTo(x + w * 0.46, y + h * 0.34); ctx.lineTo(x + w * 0.58, y + h * 0.46); ctx.stroke();
  } else if (art === 'turntable') {
    ctx.fillStyle = '#2B241E'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = gold; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, y + h); ctx.lineTo(cx - 10, y + h * 0.54); ctx.lineTo(x + w * 0.14, y);
    ctx.moveTo(cx + 10, y + h); ctx.lineTo(cx + 10, y + h * 0.54); ctx.lineTo(x + w * 0.86, y);
    ctx.stroke();
    circ(ctx, cx, y + h * 0.56, h * 0.24, accent, ivory, 1.8);
    seg(ctx, cx, y + h * 0.56, cx + w * 0.24, y + h * 0.24, ivory, 3.2);
    circ(ctx, cx + w * 0.25, y + h * 0.23, h * 0.08, '#C83E2B');
  } else {
    ctx.fillStyle = ink; ctx.fillRect(cx - 4, y + h * 0.12, 8, gY - (y + h * 0.12));
    ctx.save(); ctx.translate(cx, y + h * 0.26); ctx.rotate(-0.42);
    ctx.fillStyle = accent; ctx.fillRect(0, -5, w * 0.37, 10); ctx.fillStyle = ivory; ctx.fillRect(w * 0.23, -5, 6, 10);
    ctx.restore();
    ctx.save(); ctx.translate(cx, y + h * 0.46); ctx.rotate(0.36);
    ctx.fillStyle = gold; ctx.fillRect(-w * 0.35, -4, w * 0.35, 8);
    ctx.restore();
    circ(ctx, cx, y + h * 0.26, 7, ivory); circ(ctx, cx, y + h * 0.26, 4.4, accent);
    ctx.fillStyle = ink; ctx.fillRect(cx - 16, gY - 13, 32, 13);
    drawGouge(ctx, cx - 12, gY - 7, cx, gY - 8, cx + 12, gY - 7, 1.3, ivory);
  }

  ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
  ctx.restore();
}

export function getCardFaceCanvas(card, w, h) {
  const key = `${card.id}_${card.cost}_${card.hotCoal || 0}_${w}x${h}`;
  if (faceCache.has(key)) return faceCache.get(key);

  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const meta = SUIT_META[card.suit] || SUIT_META.steam;
  const compact = h <= 156;
  const stockGrad = ctx.createLinearGradient(0, 0, w, h);
  stockGrad.addColorStop(0, '#FAF4E6'); stockGrad.addColorStop(0.55, '#F5ECD8'); stockGrad.addColorStop(1, '#E8DAC0');
  fillBox(ctx, 0.5, 0.5, w - 1, h - 1, 7, stockGrad);

  ctx.save(); roundedRectPath(ctx, 1, 1, w - 2, h - 2, 7); ctx.clip();
  const pat = ctx.createPattern(getPaperGrainCanvas(), 'repeat');
  if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h); }
  ctx.restore();

  fillBox(ctx, 0.75, 0.75, w - 1.5, h - 1.5, 7, null, '#2B2118', 1.3);
  fillBox(ctx, 4.5, 4.5, w - 9, h - 9, 4.5, null, meta.color, 1.6);
  fillBox(ctx, 6.5, 6.5, w - 13, h - 13, 3.5, null, '#C89B3C', 0.85);

  const medW = Math.round(w * 0.36), medH = Math.max(23, Math.round(h * 0.145));
  fillBox(ctx, 7, 7, medW, medH, 4, meta.color, meta.dark, 1);
  txt(ctx, String(card.rank), 7 + medW * 0.28, 7 + medH * 0.52, `bold ${Math.round(medH * 0.68)}px Georgia, serif`, '#FAF4E6');
  drawSuitEmblem(ctx, card.suit, 7 + medW * 0.72, 7 + medH * 0.5, medH * 0.31, '#FAF4E6', meta.color);

  const coinR = Math.max(11.5, Math.round(medH * 0.49));
  const coinCx = w - 7 - coinR, coinCy = 7 + medH * 0.5;
  const cg = ctx.createRadialGradient(coinCx - 3, coinCy - 3, 2, coinCx, coinCy, coinR + 1);
  cg.addColorStop(0, '#F8E0A0'); cg.addColorStop(0.65, '#CE9E3C'); cg.addColorStop(1, '#8A5E18');
  circ(ctx, coinCx, coinCy, coinR, cg, '#38240A', 1.4);
  txt(ctx, String(card.cost), coinCx, coinCy + 0.5, `bold ${Math.round(coinR * 1.15)}px "Courier New", monospace`, '#1A1410');

  const artX = 11, artY = 10 + medH, artW = w - 22, artH = Math.round(h * 0.415);
  drawLinocutWindow(ctx, card, artX, artY, artW, artH);
  if ((card.hotCoal || 0) > 0) {
    fillBox(ctx, artX + artW - 36, artY + 3, 33, 14, 3, '#C83E2B');
    txt(ctx, `+${card.hotCoal}C`, artX + artW - 19.5, artY + 10.5, 'bold 9px "Courier New", monospace', '#FFF7E0');
  }

  const nameY = artY + artH + Math.round(h * 0.082);
  txt(ctx, card.name.toUpperCase(), w / 2, nameY, `bold ${Math.max(10.5, Math.round(w * 0.092))}px Georgia, serif`, '#1D1916');
  seg(ctx, 12, nameY + Math.round(h * 0.052), w - 12, nameY + Math.round(h * 0.052), '#B5A180', 1);

  const footY = nameY + Math.round(h * 0.145);
  const effPower = (card.power || 0) + (card.hotCoal || 0);
  const isArmor = card.suit === 'brake' && (card.armor || 0) > effPower;
  const statCol = isArmor ? '#1E436E' : '#C83E2B';
  drawStatGlyph(ctx, isArmor ? 'armor' : 'power', 20, footY, Math.max(7, w * 0.062), statCol);
  txt(ctx, String(isArmor ? card.armor : effPower), 20 + Math.max(10, w * 0.09), footY + 0.5, `bold ${Math.max(15, Math.round(w * 0.135))}px "Courier New", monospace`, statCol, 'left');

  if (card.keyword) {
    const f = `bold ${Math.max(8.5, Math.round(w * 0.074))}px "Courier New", monospace`;
    ctx.font = f;
    const kw = card.keyword.slice(0, 9);
    const tw = Math.min(w - 56, Math.max(46, ctx.measureText(kw).width + 10));
    fillBox(ctx, w - 10 - tw, footY - 9, tw, 18, 3, meta.tint, meta.color + '88', 0.9);
    txt(ctx, kw, w - 10 - tw / 2, footY + 0.5, f, meta.dark);
  }

  if (!compact && ((card.armor > 0 && !isArmor) || card.fare > 0)) {
    const extras = [];
    if (card.armor > 0 && !isArmor) extras.push(`SHD +${card.armor}`);
    if (card.fare > 0) extras.push(`FARE +${card.fare}`);
    if (card.draw > 0) extras.push(`DRAW ${card.draw}`);
    if (extras.length) txt(ctx, extras.slice(0, 2).join(' · '), w / 2, h - 12, `bold ${Math.max(8.5, Math.round(w * 0.072))}px "Courier New", monospace`, '#5A4D3E');
  }

  faceCache.set(key, c);
  return c;
}

export function getCardBackCanvas(w, h) {
  const key = `${w}x${h}`;
  if (backCache.has(key)) return backCache.get(key);
  const scale = 2, c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  fillBox(ctx, 0.5, 0.5, w - 1, h - 1, 6, '#F2E7CE', '#1E150E', 1.2);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1B3452'); bg.addColorStop(0.5, '#12243A'); bg.addColorStop(1, '#0C1828');
  fillBox(ctx, 4, 4, w - 8, h - 8, 4, bg, '#D7B262', 1.3);

  const cx = w / 2, cy = h / 2;
  ctx.save(); roundedRectPath(ctx, 6, 6, w - 12, h - 12, 3); ctx.clip();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    seg(ctx, cx, cy, cx + Math.cos(a) * h, cy + Math.sin(a) * h, 'rgba(215, 178, 98, 0.28)', 0.9);
  }
  ctx.strokeStyle = '#D7B262'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(w - 11, cy); ctx.lineTo(cx, h - 12); ctx.lineTo(11, cy); ctx.closePath(); ctx.stroke();
  circ(ctx, cx, cy, Math.min(w, h) * 0.22, '#14263B', '#F2D388', 1.4);
  drawSuitEmblem(ctx, 'steam', cx, cy, Math.min(w, h) * 0.14, '#F2D388', '#14263B');
  ctx.restore();
  backCache.set(key, c);
  return c;
}

export function drawRivalPortrait(ctx, rivalMeta, cx, cy, r, danger = false) {
  const p = rivalMeta.portrait;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  const bg = ctx.createRadialGradient(cx - r * 0.18, cy - r * 0.22, r * 0.08, cx, cy, r);
  bg.addColorStop(0, danger ? '#8A251F' : '#406150');
  bg.addColorStop(1, danger ? '#260A0C' : '#14241D');
  ctx.fillStyle = bg; ctx.fill();

  ctx.save(); ctx.clip();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    seg(ctx, cx, cy, cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 1.3, 'rgba(242, 211, 136, 0.22)', 1.1);
  }
  // Tailored double-breasted coat + gold epaulettes + cravat stickpin
  ctx.fillStyle = p.coat;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.78, cy + r); ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 0.42, cx - r * 0.25, cy + r * 0.36);
  ctx.lineTo(cx + r * 0.25, cy + r * 0.36); ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 0.42, cx + r * 0.78, cy + r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8C675';
  ctx.fillRect(cx - r * 0.62, cy + r * 0.44, r * 0.26, r * 0.08);
  ctx.fillRect(cx + r * 0.36, cy + r * 0.44, r * 0.26, r * 0.08);
  ctx.fillStyle = '#FAF3E3';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.18, cy + r * 0.36); ctx.lineTo(cx, cy + r * 0.78); ctx.lineTo(cx + r * 0.18, cy + r * 0.36); ctx.closePath(); ctx.fill();
  circ(ctx, cx, cy + r * 0.56, r * 0.065, p.accent);

  ctx.fillStyle = '#C69B78'; ctx.fillRect(cx - r * 0.13, cy + r * 0.26, r * 0.26, r * 0.18);
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.33, cy + r * 0.05, r * 0.07, r * 0.12, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + r * 0.33, cy + r * 0.05, r * 0.07, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.03, r * 0.33, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(110, 56, 30, 0.22)';
  ctx.beginPath(); ctx.ellipse(cx + r * 0.14, cy + r * 0.05, r * 0.2, r * 0.36, 0.1, -Math.PI * 0.45, Math.PI * 0.55); ctx.fill();
  ctx.strokeStyle = 'rgba(92, 48, 28, 0.45)'; ctx.lineWidth = Math.max(1.1, r * 0.035);
  ctx.beginPath(); ctx.moveTo(cx + r * 0.02, cy - r * 0.06); ctx.lineTo(cx + r * 0.05, cy + r * 0.09); ctx.lineTo(cx - r * 0.03, cy + r * 0.11); ctx.stroke();

  // Velvet top hat with crown highlight
  ctx.fillStyle = p.hat;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.36, cy - r * 0.25); ctx.lineTo(cx - r * 0.41, cy - r * 0.58); ctx.lineTo(cx + r * 0.41, cy - r * 0.58); ctx.lineTo(cx + r * 0.36, cy - r * 0.25); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 245, 220, 0.16)'; ctx.fillRect(cx - r * 0.28, cy - r * 0.56, r * 0.12, r * 0.28);
  ctx.fillStyle = p.hat; ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.23, r * 0.52, r * 0.11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.accent; ctx.fillRect(cx - r * 0.37, cy - r * 0.32, r * 0.74, r * 0.075);

  seg(ctx, cx - r * 0.22, cy - r * 0.09, cx - r * 0.05, cy - r * 0.05, '#1A1310', Math.max(1.5, r * 0.05));
  seg(ctx, cx + r * 0.22, cy - r * 0.09, cx + r * 0.05, cy - r * 0.05, '#1A1310', Math.max(1.5, r * 0.05));
  circ(ctx, cx - r * 0.12, cy + r * 0.01, r * 0.042, '#181210');
  circ(ctx, cx + r * 0.12, cy + r * 0.01, r * 0.042, '#181210');

  if (p.monocle) {
    circ(ctx, cx + r * 0.13, cy + r * 0.01, r * 0.12, 'rgba(255, 248, 224, 0.22)', '#F2D388', Math.max(1.4, r * 0.042));
    seg(ctx, cx + r * 0.07, cy - r * 0.04, cx + r * 0.17, cy + r * 0.06, 'rgba(255, 255, 255, 0.65)', 1);
    ctx.strokeStyle = '#D7B262'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.24, cy + r * 0.06); ctx.quadraticCurveTo(cx + r * 0.29, cy + r * 0.34, cx + r * 0.19, cy + r * 0.56); ctx.stroke();
  }

  ctx.fillStyle = '#241B17';
  if (p.stache === 'imperial' || p.stache === 'curl') {
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.14); ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.27, cx - r * 0.32, cy + r * 0.11); ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.11, cx, cy + r * 0.14);
    ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.27, cx + r * 0.32, cy + r * 0.11); ctx.quadraticCurveTo(cx + r * 0.14, cy + r * 0.11, cx, cy + r * 0.14);
    ctx.fill();
  } else if (p.stache === 'walrus' || p.stache === 'bushy') {
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.18, r * 0.22, r * 0.085, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#6D352B'; ctx.lineWidth = Math.max(1.2, r * 0.04);
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.15, r * 0.1, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  ctx.restore();
  ctx.strokeStyle = danger ? '#E0523D' : '#E2BA65'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.restore();
}
