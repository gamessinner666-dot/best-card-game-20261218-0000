// GRAND EXPRESS — Jewel-toned Art-Deco painted card renderer, 1928 portraits,
// embossed card backs, and colorblind-safe vector suit & stat emblems.

import { SUIT_META } from './combos.js';
import { createRng, nextRand } from './state.js';

export function preloadCardAssets() {
  const manifest = {
    baron: './assets/baron-kronos.jpg',
    player: './assets/player-conductor.jpg',
    backdrop: './assets/backdrop-express.jpg',
    ironclad: './assets/art-ironclad.jpg',
    boiler: './assets/art-boiler.jpg',
    coal: './assets/art-coal.jpg',
    buffer: './assets/art-buffer.jpg',
    mail: './assets/art-mail.jpg',
    salon: './assets/art-salon.jpg',
    sleeper: './assets/art-sleeper.jpg',
    signal: './assets/art-signal.jpg',
    telegraph: './assets/art-telegraph.jpg',
  };
  const jobs = Object.entries(manifest).map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { loadedAssets.set(key, img); faceCache.clear(); resolve(); };
    img.onerror = () => resolve();
    img.src = src;
  }));
  return Promise.all(jobs);
}

export function getLoadedAsset(key) {
  return loadedAssets.get(key) || null;
}

export function renderCardFace(card, w, h) {
  const key = `${card.id}_${card.cost}_${card.hotCoal || 0}_${w}x${h}`;
  if (faceCache.has(key)) return faceCache.get(key);

  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const meta = SUIT_META[card.suit] || SUIT_META.steam;
  const jewel = JEWEL_THEME[card.suit] || JEWEL_THEME.steam;

  // 1. Saturated jewel-toned outer bevel frame (unmistakable suit color at 150px!)
  const outerG = ctx.createLinearGradient(0, 0, w, h);
  outerG.addColorStop(0, jewel.light);
  outerG.addColorStop(0.5, jewel.mid);
  outerG.addColorStop(1, jewel.dark);
  fillBox(ctx, 0.5, 0.5, w - 1, h - 1, 8, outerG, '#140E0A', 1.4);

  // Embossed gold Art-Deco hairline trim
  fillBox(ctx, 3.5, 3.5, w - 7, h - 7, 6, null, '#F0CF7A', 1.2);

  // Warm parchment interior panel for razor-sharp text legibility
  const innerG = ctx.createLinearGradient(0, 0, 0, h);
  innerG.addColorStop(0, '#FCF6E8');
  innerG.addColorStop(1, '#EFE2C5');
  fillBox(ctx, 5.5, 5.5, w - 11, h - 11, 5, innerG);

  // 2. Painted Art-Deco illustration window (fills upper half edge-to-edge cleanly!)
  const artX = 7.5;
  const artY = 7.5;
  const artW = w - 15;
  const artH = Math.round(h * 0.49);
  ctx.save();
  roundedRectPath(ctx, artX, artY, artW, artH, 4);
  ctx.clip();
  const img = loadedAssets.get(card.art) || loadedAssets.get(SUIT_FALLBACK_ART[card.suit]);
  if (img) {
    ctx.drawImage(img, artX, artY, artW, artH);
    // Subtle dark vignette at bottom of art window for title separation
    const vg = ctx.createLinearGradient(0, artY + artH - 18, 0, artY + artH);
    vg.addColorStop(0, 'rgba(14, 10, 8, 0)');
    vg.addColorStop(1, 'rgba(14, 10, 8, 0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(artX, artY + artH - 18, artW, 18);
  } else {
    ctx.fillStyle = jewel.mid;
    ctx.fillRect(artX, artY, artW, artH);
    drawSuitEmblem(ctx, card.suit, artX + artW / 2, artY + artH / 2, artH * 0.28, '#FAF3E3', jewel.mid);
  }
  ctx.restore();
  fillBox(ctx, artX, artY, artW, artH, 4, null, '#24180F', 1.3);

  // 3. Oversized Top-Left Riveted Brass Steam Cost Orb (legible at 250px thumbnail!)
  const coinR = Math.max(12.5, Math.round(w * 0.12));
  const coinCx = 6 + coinR;
  const coinCy = 6 + coinR;
  const cg = ctx.createRadialGradient(coinCx - 3, coinCy - 3, 1.5, coinCx, coinCy, coinR + 1);
  cg.addColorStop(0, '#FFF5CC'); cg.addColorStop(0.55, '#E4B244'); cg.addColorStop(1, '#7D5110');
  circ(ctx, coinCx, coinCy, coinR, cg, '#241406', 1.8);
  txt(ctx, String(card.cost), coinCx, coinCy + 0.5, `bold ${Math.round(coinR * 1.24)}px "Courier New", monospace`, '#160E06');

  // 4. Oversized Top-Right Jewel Rank + Suit Corner Crest (effortless thumbnail legibility!)
  const medW = Math.round(w * 0.43);
  const medH = Math.max(26, Math.round(h * 0.168));
  const medX = w - 6 - medW;
  fillBox(ctx, medX, 6, medW, medH, 5, jewel.dark, '#F8DE8C', 1.5);
  fillBox(ctx, medX + 2, 8, Math.round(medW * 0.5), medH - 4, 3, 'rgba(0, 0, 0, 0.36)');
  txt(ctx, String(card.rank), medX + medW * 0.27, 6 + medH * 0.53, `bold ${Math.round(medH * 0.82)}px Georgia, serif`, '#FFFDF4');
  drawSuitEmblem(ctx, card.suit, medX + medW * 0.74, 6 + medH * 0.5, medH * 0.34, '#FFF9EA', jewel.dark);

  // Hot Coal glow ribbon if stoked
  if ((card.hotCoal || 0) > 0) {
    fillBox(ctx, artX + 3, artY + artH - 18, 46, 15, 3, '#D93B22', '#FCE49C', 1.1);
    txt(ctx, `+${card.hotCoal} COAL`, artX + 26, artY + artH - 10, 'bold 8.5px "Courier New", monospace', '#FFF8E4');
  }

  // 5. Nameplate Banner directly beneath artwork + Floating Center Jewel Suit Seal!
  const nameY = artY + artH + Math.round(h * 0.095);
  fillBox(ctx, 8, nameY - Math.round(h * 0.062), w - 16, Math.round(h * 0.124), 3, jewel.dark, '#E2BE68', 1);
  txt(ctx, card.name.toUpperCase(), w / 2, nameY + 0.5, `bold ${Math.max(10, Math.round(w * 0.088))}px Georgia, serif`, '#FFF9EA', 'center', w - 20);

  // Embossed Center Jewel Suit Medallion bridging artwork & nameplate (unmistakable color+shape at thumbnail scale!)
  const sealR = Math.max(10.5, Math.round(w * 0.096));
  const sealY = artY + artH - 2;
  circ(ctx, w / 2, sealY, sealR + 1.8, '#241509');
  circ(ctx, w / 2, sealY, sealR, jewel.mid, '#F8DE8C', 1.6);
  drawSuitEmblem(ctx, card.suit, w / 2, sealY, sealR * 0.62, '#FFFDF4', jewel.mid);

  // 6. Crisp Bold 1-2 Word Keyword Badge (zero blurry tiny prose at thumbnail scale!)
  const ruleY = nameY + Math.round(h * 0.128);
  txt(ctx, card.shortBadge || card.keyword || '', w / 2, ruleY, `bold ${Math.max(9.5, Math.round(w * 0.084))}px "Courier New", monospace`, jewel.dark, 'center', w - 16);

  // 7. Oversized Bold Bottom Stat Shields (Strike / Armor / Fare)
  const effPower = (card.power || 0) + (card.hotCoal || 0);
  const statY = h - Math.round(h * 0.112);
  const badgeH = Math.max(22, Math.round(h * 0.145));
  const badgeW = Math.round(w * 0.39);

  if (effPower > 0) {
    fillBox(ctx, 8, statY - badgeH / 2, badgeW, badgeH, 4, '#A8261A', '#F6DA86', 1.2);
    drawStatGlyph(ctx, 'power', 18, statY, badgeH * 0.3, '#FFF8E4');
    txt(ctx, String(effPower), 8 + badgeW * 0.64, statY + 0.5, `bold ${Math.round(badgeH * 0.72)}px "Courier New", monospace`, '#FFFDF4');
  }

  if ((card.armor || 0) > 0) {
    fillBox(ctx, w - 8 - badgeW, statY - badgeH / 2, badgeW, badgeH, 4, '#184476', '#B2D4F5', 1.2);
    drawStatGlyph(ctx, 'armor', w - 8 - badgeW + 11, statY, badgeH * 0.3, '#FFF8E4');
    txt(ctx, String(card.armor), w - 8 - badgeW * 0.35, statY + 0.5, `bold ${Math.round(badgeH * 0.72)}px "Courier New", monospace`, '#FFFDF4');
  } else if ((card.fare || 0) > 0) {
    fillBox(ctx, w - 8 - badgeW, statY - badgeH / 2, badgeW, badgeH, 4, '#9B650D', '#FCE49C', 1.2);
    drawStatGlyph(ctx, 'fare', w - 8 - badgeW + 11, statY, badgeH * 0.3, '#FFF8E4');
    txt(ctx, `+${card.fare}`, w - 8 - badgeW * 0.35, statY + 0.5, `bold ${Math.round(badgeH * 0.66)}px "Courier New", monospace`, '#FFFDF4');
  } else if (card.keyword === 'PIERCE') {
    fillBox(ctx, w - 8 - badgeW, statY - badgeH / 2, badgeW, badgeH, 4, '#3A1D16', '#F6B274', 1.1);
    txt(ctx, 'PIERCE', w - 8 - badgeW / 2, statY + 0.5, `bold ${Math.max(8.5, Math.round(badgeH * 0.46))}px "Courier New", monospace`, '#FFE0B5');
  }

  faceCache.set(key, c);
  return c;
}

export function renderCardBack(w, h) {
  const key = `${w}x${h}`;
  if (backCache.has(key)) return backCache.get(key);
  const scale = 2, c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  fillBox(ctx, 0.5, 0.5, w - 1, h - 1, 6, '#F2E7CE', '#1E150E', 1.2);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1B3A5C'); bg.addColorStop(0.5, '#10243C'); bg.addColorStop(1, '#091626');
  fillBox(ctx, 3.5, 3.5, w - 7, h - 7, 4, bg, '#E5BE67', 1.4);

  const cx = w / 2, cy = h / 2;
  ctx.save(); roundedRectPath(ctx, 5, 5, w - 10, h - 10, 3); ctx.clip();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    seg(ctx, cx, cy, cx + Math.cos(a) * h, cy + Math.sin(a) * h, 'rgba(235, 198, 112, 0.25)', 0.9);
  }
  ctx.strokeStyle = '#E5BE67'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx, 10); ctx.lineTo(w - 10, cy); ctx.lineTo(cx, h - 10); ctx.lineTo(10, cy); ctx.closePath(); ctx.stroke();
  circ(ctx, cx, cy, Math.min(w, h) * 0.23, '#10243C', '#FCE49C', 1.6);
  drawSuitEmblem(ctx, 'steam', cx, cy, Math.min(w, h) * 0.14, '#FCE49C', '#10243C');
  ctx.restore();
  backCache.set(key, c);
  return c;
}

export function renderConductorPortrait(ctx, assetKey, cx, cy, r, danger = false) {
  ctx.save();
  // Octagonal gilded Art-Deco portrait medallion
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();

  ctx.save();
  ctx.clip();
  const img = loadedAssets.get(assetKey);
  if (img) {
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = danger ? '#4A1412' : '#193C2E';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    drawSuitEmblem(ctx, 'steam', cx, cy, r * 0.45, '#F2D388', '#193C2E');
  }
  ctx.restore();

  // Double metallic brass rim
  ctx.shadowColor = danger ? 'rgba(232, 74, 52, 0.55)' : 'rgba(242, 211, 136, 0.45)';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = danger ? '#F05A42' : '#F2D388';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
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
  } else if (kind === 'armor') drawSuitEmblem(ctx, 'brake', 0, 0, r * 0.95, color, '#184476');
  else if (kind === 'fare') drawSuitEmblem(ctx, 'salon', 0, 0, r * 0.95, color, '#9B650D');
  else if (kind === 'hull') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.88);
    ctx.bezierCurveTo(-r * 1.15, r * 0.18, -r * 1.05, -r * 0.85, 0, -r * 0.32);
    ctx.bezierCurveTo(r * 1.05, -r * 0.85, r * 1.15, r * 0.18, 0, r * 0.88);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function roundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad); ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad); ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y); ctx.closePath();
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
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (maxW) ctx.fillText(text, x, y, maxW);
  else ctx.fillText(text, x, y);
}

export function seg(ctx, x1, y1, x2, y2, stroke, lw = 1.2) {
  ctx.strokeStyle = stroke; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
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
    const v = 118 + Math.floor((nextRand(rng) - 0.5) * 60);
    d[i] = v; d[i + 1] = v - 4; d[i + 2] = v - 10; d[i + 3] = 20;
  }
  ctx.putImageData(img, 0, 0);
  paperPatternCanvas = c;
  return c;
}

const loadedAssets = new Map();
const faceCache = new Map();
const backCache = new Map();
let paperPatternCanvas = null;

const SUIT_FALLBACK_ART = {
  steam: 'boiler',
  brake: 'buffer',
  salon: 'salon',
  signal: 'signal',
};

const JEWEL_THEME = {
  steam: { light: '#E34E36', mid: '#B6281B', dark: '#63130C' },
  brake: { light: '#3A74B8', mid: '#17457A', dark: '#0B2342' },
  salon: { light: '#E5AE3A', mid: '#A86D0C', dark: '#593605' },
  signal: { light: '#2BB07B', mid: '#126B48', dark: '#083824' },
};
