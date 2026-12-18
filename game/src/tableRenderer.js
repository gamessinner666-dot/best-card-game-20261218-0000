// GRAND EXPRESS — Level-3 Physical Medium tabletop renderer:
// Quarter-sawn mahogany bezel, woven emerald baize, warm diagonal window sunbeam,
// Brass Pass lapel pins, Incoming Threat Ghost, crisp Discard stack, and Hand Arc.

import { CANVAS_H, CANVAS_W, createRng, LAYOUT, nextRand, ROMAN } from './state.js';
import { previewPlacement, SUIT_META, SUITS } from './combos.js';
import {
  circ,
  drawRivalPortrait,
  drawStatGlyph,
  drawSuitEmblem,
  fillBox,
  getCardBackCanvas,
  getCardFaceCanvas,
  roundedRectPath,
  seg,
  txt,
} from './cardArt.js';

let tableBackdrop = null;

function buildBaizeTile() {
  const tile = document.createElement('canvas');
  tile.width = 128; tile.height = 128;
  const ctx = tile.getContext('2d');
  const rng = createRng(19280314);
  const img = ctx.createImageData(128, 128);
  const d = img.data;
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const idx = (y * 128 + x) * 4;
      const twill = ((x + y * 2) & 3) === 0 ? 6 : ((x - y) & 3) === 0 ? -5 : 0;
      const g = (nextRand(rng) - 0.5) * 12;
      d[idx] = Math.max(0, Math.min(255, 33 + twill + g));
      d[idx + 1] = Math.max(0, Math.min(255, 68 + twill + g));
      d[idx + 2] = Math.max(0, Math.min(255, 55 + twill + g));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 90; i++) {
    const x = nextRand(rng) * 128, y = nextRand(rng) * 128, len = 4 + nextRand(rng) * 6, a = nextRand(rng) * Math.PI * 2;
    seg(ctx, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 'rgba(224, 214, 184, 0.045)', 0.7);
  }
  return tile;
}

export function getTableBackdrop() {
  if (tableBackdrop) return tableBackdrop;
  const c = document.createElement('canvas');
  c.width = CANVAS_W; c.height = CANVAS_H;
  const ctx = c.getContext('2d');
  const rng = createRng(19280909);

  ctx.fillStyle = '#3B2114';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let y = 0; y < CANVAS_H; y += 3) {
    ctx.beginPath();
    ctx.strokeStyle = y % 6 === 0 ? 'rgba(22, 10, 5, 0.28)' : 'rgba(104, 62, 34, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= CANVAS_W; x += 32) {
      const wy = y + Math.sin(x * 0.007 + y * 0.02) * 8 + Math.sin(x * 0.021) * 3;
      if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  const b = LAYOUT.bezel, bw = CANVAS_W - b * 2, bh = CANVAS_H - b * 2;
  ctx.strokeStyle = '#180B06'; ctx.lineWidth = 4;
  ctx.strokeRect(b - 4, b - 4, bw + 8, bh + 8);
  const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  bg.addColorStop(0, '#F2D388'); bg.addColorStop(0.45, '#B78831'); bg.addColorStop(0.75, '#E8C675'); bg.addColorStop(1, '#8C641D');
  ctx.strokeStyle = bg; ctx.lineWidth = 3.5;
  ctx.strokeRect(b - 2, b - 2, bw + 4, bh + 4);

  ctx.save();
  roundedRectPath(ctx, b, b, bw, bh, 8); ctx.clip();
  ctx.fillStyle = ctx.createPattern(buildBaizeTile(), 'repeat') || '#214437';
  ctx.fillRect(b, b, bw, bh);

  const lamp = ctx.createRadialGradient(610, 345, 60, 620, 390, 740);
  lamp.addColorStop(0, 'rgba(255, 240, 196, 0.16)');
  lamp.addColorStop(0.55, 'rgba(20, 48, 36, 0.02)');
  lamp.addColorStop(1, 'rgba(8, 18, 14, 0.48)');
  ctx.fillStyle = lamp; ctx.fillRect(b, b, bw, bh);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(160, 20, 860, 740);
  beam.addColorStop(0, 'rgba(255, 232, 168, 0.24)');
  beam.addColorStop(0.55, 'rgba(255, 226, 154, 0.11)');
  beam.addColorStop(1, 'rgba(255, 224, 152, 0)');
  ctx.fillStyle = beam;
  for (const [x1, x2] of [[170, 415], [462, 668]]) {
    ctx.beginPath(); ctx.moveTo(x1, 28); ctx.lineTo(x2, 28); ctx.lineTo(x2 + 440, 772); ctx.lineTo(x1 + 440, 772); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 18; i++) {
    const t = nextRand(rng);
    circ(ctx, 220 + t * 620 + (nextRand(rng) - 0.5) * 160, 48 + t * 660, 1 + nextRand(rng) * 1.4, 'rgba(255, 244, 198, 0.26)');
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(10, 22, 17, 0.14)';
  ctx.beginPath(); ctx.moveTo(415, 28); ctx.lineTo(462, 28); ctx.lineTo(902, 772); ctx.lineTo(855, 772); ctx.closePath(); ctx.fill();
  fillBox(ctx, b, b, bw, bh, 8, null, 'rgba(6, 14, 10, 0.6)', 10);
  ctx.save(); ctx.setLineDash([5, 5]);
  fillBox(ctx, b + 10, b + 10, bw - 20, bh - 20, 5, null, 'rgba(215, 178, 98, 0.28)', 1);
  ctx.restore();
  ctx.restore();

  for (const [cx, cy, sx, sy] of [[8, 8, 1, 1], [CANVAS_W - 8, 8, -1, 1], [8, CANVAS_H - 8, 1, -1], [CANVAS_W - 8, CANVAS_H - 8, -1, -1]]) {
    drawCornerBracket(ctx, cx, cy, sx, sy);
  }
  tableBackdrop = c;
  return c;
}

function drawCornerBracket(ctx, x, y, sx, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  const g = ctx.createLinearGradient(0, 0, 38, 38);
  g.addColorStop(0, '#F2D388'); g.addColorStop(0.55, '#C49438'); g.addColorStop(1, '#7D5817');
  ctx.fillStyle = g; ctx.strokeStyle = '#38240A'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.lineTo(44, 12); ctx.lineTo(12, 12); ctx.lineTo(12, 44); ctx.lineTo(0, 44); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const [rx, ry] of [[6, 6], [34, 6], [6, 34]]) { circ(ctx, rx, ry, 2.4, '#583A10'); circ(ctx, rx - 0.7, ry - 0.7, 1, '#FFF0BE'); }
  ctx.restore();
}

export function drawBrassButton(ctx, r, label, sublabel, opts = {}) {
  const { hovered = false, accent = false, disabled = false } = opts;
  ctx.save();
  const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  if (disabled) { g.addColorStop(0, '#5A5044'); g.addColorStop(1, '#3A3229'); }
  else if (accent) { g.addColorStop(0, hovered ? '#DF5A42' : '#C83E2B'); g.addColorStop(1, hovered ? '#9F2B1A' : '#852114'); }
  else { g.addColorStop(0, hovered ? '#FADF99' : '#ECC772'); g.addColorStop(0.55, hovered ? '#D9AA4C' : '#C89B3C'); g.addColorStop(1, '#8C641D'); }
  ctx.shadowColor = 'rgba(8, 14, 11, 0.45)'; ctx.shadowBlur = hovered ? 12 : 7; ctx.shadowOffsetY = 3;
  fillBox(ctx, r.x, r.y, r.w, r.h, 7, g, accent ? '#F2D388' : '#3A250B', 1.8);
  ctx.shadowColor = 'transparent';
  fillBox(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 4.5, null, 'rgba(255, 248, 224, 0.35)', 1);
  const rc = accent ? '#F2D388' : '#4A310E';
  for (const [rx, ry] of [[r.x + 10, r.y + 10], [r.x + r.w - 10, r.y + 10], [r.x + 10, r.y + r.h - 10], [r.x + r.w - 10, r.y + r.h - 10]]) circ(ctx, rx, ry, 2, rc);
  txt(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - (sublabel ? 8 : 0), `bold ${sublabel ? 17.5 : 16}px Georgia, serif`, accent ? '#FAF3E3' : '#1D150D');
  if (sublabel) txt(ctx, sublabel, r.x + r.w / 2, r.y + r.h / 2 + 14, 'bold 11px "Courier New", monospace', accent ? '#F2D388' : '#3E2B12');
  ctx.restore();
}

export function renderPlayTable(ctx, state, anim) {
  ctx.save();
  if (anim && anim.shakeMag > 0.1) ctx.translate(anim.shakeX, anim.shakeY);
  ctx.drawImage(getTableBackdrop(), 0, 0);
  renderTopRail(ctx, state);
  renderBrassTrack(ctx, state, anim);
  renderLeftRail(ctx, state);
  renderRightRail(ctx, state);
  renderPlayerPlaque(ctx, state);
  renderPlayerHand(ctx, state, anim);

  if (state.dragging?.card) {
    drawElevatedCard(ctx, state.dragging.card, state.dragging.x, state.dragging.y, LAYOUT.handW, LAYOUT.handH, state.dragging.rot, 1.08, 38);
  }
  if (anim) anim.render(ctx);

  if (state.toast && state.toast.alpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.toast.alpha);
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const tw = Math.min(440, ctx.measureText(state.toast.text).width + 44);
    fillBox(ctx, 620 - tw / 2, 566, tw, 24, 5, 'rgba(26, 16, 11, 0.92)', '#E8B84B', 1.2);
    txt(ctx, state.toast.text, 620, 578, 'bold 11.5px "Courier New", monospace', '#FAF3E3');
    ctx.restore();
  }
  ctx.restore();
}

function renderTopRail(ctx, state) {
  seg(ctx, 44, LAYOUT.topRailBottom, 1236, LAYOUT.topRailBottom, 'rgba(215, 178, 98, 0.35)', 1.2);
  txt(ctx, 'GRAND EXPRESS', 46, 52, 'bold 20px Georgia, serif', '#F2D388', 'left');
  txt(ctx, state.mode === 'puzzle' ? `SWITCHYARD PUZZLE ${state.puzzleIndex + 1}/12` : state.rivalMeta.station, 46, 74, 'bold 11px "Courier New", monospace', '#B8CEBF', 'left');
  fillBox(ctx, 46, 85, 86, 19, 4, 'rgba(215, 178, 98, 0.16)', 'rgba(215, 178, 98, 0.55)', 1);
  txt(ctx, `TURN ${state.turn}`, 89, 95, 'bold 11px "Courier New", monospace', '#F2D388');

  // Brass Pass lapel pins spaced cleanly right of GRAND EXPRESS
  if (state.passes.length > 0) {
    txt(ctx, 'PASSES', 284, 48, 'bold 9.5px "Courier New", monospace', '#9BB7A6');
    state.passes.slice(0, 2).forEach((pass, idx) => {
      const px = 266 + idx * 34, py = 74, m = SUIT_META[pass.suit] || SUIT_META.salon;
      const g = ctx.createRadialGradient(px - 3, py - 3, 2, px, py, 14);
      g.addColorStop(0, '#FAE29C'); g.addColorStop(1, '#9E701C');
      circ(ctx, px, py, 13.5, g, '#332008', 1.4);
      drawSuitEmblem(ctx, pass.suit, px, py, 7.2, m.dark, '#FAE29C');
    });
  }

  seg(ctx, 336, 42, 336, 102, 'rgba(215, 178, 98, 0.25)', 1);
  drawRivalPortrait(ctx, state.rivalMeta, 378, 70, 28, false);
  txt(ctx, state.rivalMeta.name, 418, 48, 'bold 14px Georgia, serif', '#FAF3E3', 'left');

  const hx = 418, hy = 60, hw = 178, hh = 18;
  fillBox(ctx, hx, hy, hw, hh, 4, '#19100E');
  const pct = Math.max(0, Math.min(1, state.rival.hull / state.rival.maxHull));
  if (pct > 0) {
    const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy);
    hg.addColorStop(0, '#9E261A'); hg.addColorStop(1, '#DC4A34');
    fillBox(ctx, hx + 1, hy + 1, Math.max(6, (hw - 2) * pct), hh - 2, 3, hg);
  }
  fillBox(ctx, hx, hy, hw, hh, 4, null, '#C89B3C', 1.2);
  drawStatGlyph(ctx, 'hull', hx + 12, hy + 9, 5.2, '#FFF3D9');
  txt(ctx, `${state.rival.hull} / ${state.rival.maxHull} HULL`, hx + hw / 2 + 5, hy + 9.5, 'bold 11.5px "Courier New", monospace', '#FFF7E6');

  fillBox(ctx, 603, 58, 46, 22, 4, '#1E436E', '#8DB3D8', 1);
  drawStatGlyph(ctx, 'armor', 615, 69, 5.5, '#FAF3E3');
  txt(ctx, `+${state.rival.armor}`, 624, 69.5, 'bold 12px "Courier New", monospace', '#FAF3E3', 'left');
  txt(ctx, `RIVAL HAND · ${state.rivalRevealedCount} MANIFEST OPEN`, 418, 93, 'bold 10px "Courier New", monospace', '#9BB7A6', 'left');

  for (let i = 0; i < Math.min(4, state.rival.hand.length); i++) {
    const cx = 672 + i * 64, cy = 35;
    ctx.save(); ctx.shadowColor = 'rgba(8, 14, 11, 0.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    if (i < state.rivalRevealedCount) drawMiniManifestCard(ctx, state.rival.hand[i], cx, cy, 54, 70);
    else ctx.drawImage(getCardBackCanvas(54, 70), cx, cy, 54, 70);
    ctx.restore();
  }

  seg(ctx, 942, 42, 942, 102, 'rgba(215, 178, 98, 0.25)', 1);
  txt(ctx, 'EXPRESS SCORE', 954, 46, 'bold 10px "Courier New", monospace', '#9BB7A6', 'left');
  txt(ctx, state.score.toLocaleString('en-US'), 954, 71, 'bold 24px "Courier New", monospace', '#F5D68B', 'left');
  txt(ctx, `PASSES: ${state.passes.length} · 144 DECK`, 954, 94, 'bold 10px "Courier New", monospace', '#9BB7A6', 'left');

  drawBrassStud(ctx, LAYOUT.undoBtn, 'undo', state.undoStack.length === 0);
  drawBrassStud(ctx, LAYOUT.rulesBtn, 'rules', false, state.showRules);
  drawBrassStud(ctx, LAYOUT.audioBtn, state.muted ? 'muted' : 'audio', false, !state.muted);
}

function drawMiniManifestCard(ctx, card, x, y, w, h) {
  const m = SUIT_META[card.suit] || SUIT_META.steam;
  fillBox(ctx, x, y, w, h, 4, '#F6EFE0', m.color, 1.6);
  fillBox(ctx, x + 3, y + 3, w - 6, 20, 3, m.color);
  txt(ctx, String(card.rank), x + 8, y + 13.5, 'bold 13px Georgia, serif', '#FAF3E3', 'left');
  drawSuitEmblem(ctx, card.suit, x + w - 13, y + 13, 6, '#FAF3E3', m.color);
  const isArmor = card.suit === 'brake' && card.armor > card.power;
  const col = isArmor ? '#1E436E' : '#C83E2B';
  drawStatGlyph(ctx, isArmor ? 'armor' : 'power', x + 16, y + 39, 5.2, col);
  txt(ctx, String(isArmor ? card.armor : card.power), x + 25, y + 40, 'bold 14px "Courier New", monospace', col, 'left');
  txt(ctx, card.name.split(' ')[0].toUpperCase(), x + w / 2, y + h - 10, 'bold 7.5px "Courier New", monospace', '#2B2218', 'center', w - 7);
}

function drawBrassStud(ctx, btn, kind, disabled = false, active = false) {
  ctx.save();
  const g = ctx.createRadialGradient(btn.x - 4, btn.y - 4, 2, btn.x, btn.y, btn.r);
  if (disabled) { g.addColorStop(0, '#6B6254'); g.addColorStop(1, '#3C352C'); }
  else if (active) { g.addColorStop(0, '#FCE6A4'); g.addColorStop(1, '#B88424'); }
  else { g.addColorStop(0, '#E6C26E'); g.addColorStop(1, '#8C641D'); }
  circ(ctx, btn.x, btn.y, btn.r, g, '#2B1B08', 1.4);
  const col = disabled ? '#9D9386' : '#1B130B';
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  if (kind === 'undo') {
    ctx.beginPath(); ctx.arc(btn.x + 1, btn.y + 1, 5.5, -Math.PI * 0.75, Math.PI * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(btn.x - 5.5, btn.y - 2); ctx.lineTo(btn.x - 2, btn.y - 6); ctx.lineTo(btn.x - 1, btn.y - 1); ctx.closePath(); ctx.fill();
  } else if (kind === 'rules') {
    txt(ctx, '?', btn.x, btn.y + 0.5, 'bold 15px Georgia, serif', col);
  } else {
    ctx.beginPath(); ctx.moveTo(btn.x - 6, btn.y - 2.5); ctx.lineTo(btn.x - 2.5, btn.y - 2.5); ctx.lineTo(btn.x + 2, btn.y - 6);
    ctx.lineTo(btn.x + 2, btn.y + 6); ctx.lineTo(btn.x - 2.5, btn.y + 2.5); ctx.lineTo(btn.x - 6, btn.y + 2.5); ctx.closePath(); ctx.fill();
    if (kind === 'audio') { ctx.beginPath(); ctx.arc(btn.x + 2.5, btn.y, 4.5, -0.7, 0.7); ctx.stroke(); }
    else { seg(ctx, btn.x + 4, btn.y - 3.5, btn.x + 8.5, btn.y + 3.5, '#9E261A', 1.8); seg(ctx, btn.x + 8.5, btn.y - 3.5, btn.x + 4, btn.y + 3.5, '#9E261A', 1.8); }
  }
  ctx.restore();
}

function renderBrassTrack(ctx, state, anim) {
  ctx.fillStyle = 'rgba(26, 14, 9, 0.52)';
  for (let sx = 284; sx < 960; sx += 26) ctx.fillRect(sx, 326, 12, 44);
  for (const ry of [334, 362]) {
    const rg = ctx.createLinearGradient(274, ry, 274, ry + 5);
    rg.addColorStop(0, '#F5DC93'); rg.addColorStop(0.5, '#C89B3C'); rg.addColorStop(1, '#6E4C14');
    ctx.fillStyle = rg; ctx.fillRect(274, ry, 692, 4.5);
  }

  const activeCard = state.dragging?.card || (state.selectedHandIndex >= 0 ? state.player.hand[state.selectedHandIndex] : null);
  for (let i = 0; i < 4; i++) {
    const sx = LAYOUT.slotsX[i], cx = sx + LAYOUT.slotW / 2;
    txt(ctx, `SLOT ${ROMAN[i]}`, cx, 122, 'bold 11px Georgia, serif', 'rgba(215, 178, 98, 0.72)');
    drawSlotSocket(ctx, sx, LAYOUT.rivalRowY, LAYOUT.slotW, LAYOUT.slotH, false, false);
    const isHover = state.hoveredSlot === i && activeCard;
    drawSlotSocket(ctx, sx, LAYOUT.playerRowY, LAYOUT.slotW, LAYOUT.slotH, Boolean(activeCard && state.player.steam >= activeCard.cost), isHover);

    const rc = state.rival.track[i];
    if (rc) drawTrackCard(ctx, rc, sx, LAYOUT.rivalRowY, anim?.getFlip(`rival-${i}`));
    else if (state.rivalTelegraph?.slot === i && state.rivalTelegraph.card) {
      const tc = state.rivalTelegraph.card;
      ctx.save(); ctx.globalAlpha = 0.28;
      ctx.drawImage(getCardFaceCanvas(tc, LAYOUT.slotW, LAYOUT.slotH), sx, LAYOUT.rivalRowY, LAYOUT.slotW, LAYOUT.slotH);
      ctx.globalAlpha = 1;
      fillBox(ctx, sx + 7, LAYOUT.rivalRowY + LAYOUT.slotH - 27, LAYOUT.slotW - 14, 21, 4, 'rgba(185, 45, 32, 0.92)', '#F5DC93', 1);
      txt(ctx, `INCOMING · ${tc.power} DMG`, cx, LAYOUT.rivalRowY + LAYOUT.slotH - 16, 'bold 9.5px "Courier New", monospace', '#FFF6E4');
      ctx.restore();
    }

    const pc = state.player.track[i];
    if (pc) drawTrackCard(ctx, pc, sx, LAYOUT.playerRowY, anim?.getFlip(`player-${i}`));

    if (isHover && activeCard) {
      const prev = previewPlacement(state, activeCard, i);
      if (prev) {
        ctx.save(); ctx.globalAlpha = 0.42;
        ctx.drawImage(getCardFaceCanvas(activeCard, LAYOUT.slotW, LAYOUT.slotH), sx, LAYOUT.playerRowY, LAYOUT.slotW, LAYOUT.slotH);
        ctx.restore();
        fillBox(ctx, sx + 4, 383, LAYOUT.slotW - 8, 22, 4, prev.newCascade || prev.newStraight ? '#C83E2B' : '#1E436E', '#F2D388', 1.2);
        txt(ctx, prev.badge, cx, 394.5, 'bold 10.5px "Courier New", monospace', '#FFF8E4');
      }
    }
  }

  const combos = state.playerCombos;
  if (combos?.links.length) {
    for (const l of combos.links) {
      drawCouplerBeam(ctx, LAYOUT.slotsX[l.from] + LAYOUT.slotW - 2, LAYOUT.playerRowY + LAYOUT.slotH * 0.48, LAYOUT.slotsX[l.to] + 2, LAYOUT.playerRowY + LAYOUT.slotH * 0.48, state.time);
    }
  }

  const p = LAYOUT.meridianPlaque;
  const headline = combos?.headline || (state.player.hotCoal > 0 ? `HOT COAL READY · +${state.player.hotCoal} ATK` : 'COUPLE ADJACENT SUITS FOR CASCADE');
  const isLit = Boolean(combos && (combos.cascadeCount >= 2 || combos.straightLen >= 3 || combos.hasEndPair));
  ctx.save();
  if (isLit) {
    for (const dir of [-1, 1]) {
      const wx = dir < 0 ? p.x : p.x + p.w;
      ctx.fillStyle = '#E8BE63'; ctx.strokeStyle = '#4A2C08'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(wx, p.y + 6); ctx.lineTo(wx + dir * 24, p.y + 17); ctx.lineTo(wx, p.y + p.h - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  const pg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  if (isLit) { pg.addColorStop(0, '#FCE49C'); pg.addColorStop(0.5, '#D49E38'); pg.addColorStop(1, '#9A6C1B'); }
  else { pg.addColorStop(0, '#2B4A3C'); pg.addColorStop(1, '#1A3127'); }
  ctx.shadowColor = isLit ? 'rgba(245, 200, 90, 0.35)' : 'rgba(6, 12, 9, 0.4)'; ctx.shadowBlur = isLit ? 14 : 6;
  fillBox(ctx, p.x, p.y, p.w, p.h, 6, pg, isLit ? '#4A2C08' : '#8C7A52', 1.6);
  ctx.shadowColor = 'transparent';
  if (isLit) fillBox(ctx, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 4, null, 'rgba(255, 248, 224, 0.48)', 1);
  txt(ctx, headline, p.x + p.w / 2, p.y + p.h / 2 + 0.5, `bold ${isLit ? 13 : 10.5}px "Courier New", monospace`, isLit ? '#1C1207' : '#D5C5A0');
  ctx.restore();

  if (combos) {
    for (let i = 0; i < 4; i++) {
      if (state.hoveredSlot === i && activeCard) continue;
      const c = state.player.track[i];
      if (!c || !combos.coupledMask[i]) continue;
      const cx = LAYOUT.slotsX[i] + LAYOUT.slotW / 2;
      fillBox(ctx, cx - 34, 384, 68, 18, 4, 'rgba(22, 40, 31, 0.88)', '#E5BE67', 1);
      txt(ctx, c.suit === 'brake' ? 'LINK +1 SHD' : 'LINKED +1', cx, 393.5, 'bold 9.5px "Courier New", monospace', '#F5DC93');
    }
  }

  if (state.rivalTelegraph) {
    const slot = state.rivalTelegraph.slot, tCx = LAYOUT.slotsX[slot] + LAYOUT.slotW / 2, lY = LAYOUT.telegraphLaneY;
    ctx.save();
    ctx.strokeStyle = '#E85D47'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 4]);
    ctx.beginPath(); ctx.moveTo(LAYOUT.telegraphRect.x, lY); ctx.lineTo(tCx, lY); ctx.lineTo(tCx, LAYOUT.rivalRowY + LAYOUT.slotH + 3); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#E85D47';
    ctx.beginPath(); ctx.moveTo(tCx, LAYOUT.rivalRowY + LAYOUT.slotH + 1); ctx.lineTo(tCx - 6, LAYOUT.rivalRowY + LAYOUT.slotH + 10); ctx.lineTo(tCx + 6, LAYOUT.rivalRowY + LAYOUT.slotH + 10); ctx.closePath(); ctx.fill();
    fillBox(ctx, LAYOUT.slotsX[slot] - 3, LAYOUT.rivalRowY - 3, LAYOUT.slotW + 6, LAYOUT.slotH + 6, 8, null, 'rgba(232, 93, 71, 0.82)', 2.2);
    ctx.restore();
  }
}

function drawSlotSocket(ctx, x, y, w, h, playable, hovered) {
  fillBox(ctx, x, y, w, h, 7, hovered ? 'rgba(242, 211, 136, 0.14)' : 'rgba(12, 25, 19, 0.34)', hovered ? '#F2D388' : playable ? 'rgba(232, 198, 117, 0.55)' : 'rgba(215, 178, 98, 0.24)', hovered ? 2.2 : 1.2);
  ctx.strokeStyle = hovered ? '#FCE49C' : 'rgba(215, 178, 98, 0.42)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 18); ctx.lineTo(x + 6, y + 6); ctx.lineTo(x + 18, y + 6);
  ctx.moveTo(x + w - 18, y + 6); ctx.lineTo(x + w - 6, y + 6); ctx.lineTo(x + w - 6, y + 18);
  ctx.moveTo(x + 6, y + h - 18); ctx.lineTo(x + 6, y + h - 6); ctx.lineTo(x + 18, y + h - 6);
  ctx.moveTo(x + w - 18, y + h - 6); ctx.lineTo(x + w - 6, y + h - 6); ctx.lineTo(x + w - 6, y + h - 18);
  ctx.stroke();
}

function drawCouplerBeam(ctx, x1, y1, x2, y2, time) {
  ctx.save(); ctx.lineCap = 'round';
  seg(ctx, x1, y1, x2, y2, `rgba(255, 212, 102, ${0.4 * (0.78 + 0.22 * Math.sin((time || 0) * 6))})`, 8);
  seg(ctx, x1, y1, x2, y2, '#FCE6A4', 2.6);
  circ(ctx, (x1 + x2) / 2, (y1 + y2) / 2, 4.5, '#FCE6A4', '#4A2C08', 1.3);
  ctx.restore();
}

function drawTrackCard(ctx, card, x, y, flip) {
  ctx.save(); ctx.shadowColor = 'rgba(6, 12, 9, 0.52)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 4;
  if (flip?.active) {
    const theta = flip.progress * Math.PI;
    ctx.translate(x + LAYOUT.slotW / 2, y + LAYOUT.slotH / 2 - 18 * Math.sin(theta));
    ctx.scale(Math.max(0.04, Math.abs(Math.cos(theta))), 1 + 0.05 * Math.sin(theta));
    const img = theta < Math.PI / 2 ? getCardBackCanvas(LAYOUT.slotW, LAYOUT.slotH) : getCardFaceCanvas(card, LAYOUT.slotW, LAYOUT.slotH);
    ctx.drawImage(img, -LAYOUT.slotW / 2, -LAYOUT.slotH / 2, LAYOUT.slotW, LAYOUT.slotH);
  } else ctx.drawImage(getCardFaceCanvas(card, LAYOUT.slotW, LAYOUT.slotH), x, y, LAYOUT.slotW, LAYOUT.slotH);
  ctx.restore();
}

function renderLeftRail(ctx, state) {
  const d = LAYOUT.deckRect, count = state.player.deck.length, layers = Math.min(10, Math.max(2, Math.ceil(count / 2)));
  ctx.save(); ctx.shadowColor = 'rgba(6, 12, 9, 0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
  fillBox(ctx, d.x + layers * 0.9, d.y + layers, d.w, d.h, 6, '#9D8C70');
  ctx.shadowColor = 'transparent';
  for (let i = layers - 1; i >= 0; i--) fillBox(ctx, d.x + i * 0.85, d.y + i * 0.95, d.w, d.h, 6, i % 2 === 0 ? '#DFD3BA' : '#BDAE92', 'rgba(42, 30, 18, 0.35)', 0.6);
  ctx.drawImage(getCardBackCanvas(d.w, d.h), d.x, d.y, d.w, d.h);
  const dcx = d.x + d.w / 2, dcy = d.y + d.h / 2;
  circ(ctx, dcx, dcy, 17, '#1B2D42', '#F2D388', 2);
  txt(ctx, String(count), dcx, dcy + 0.5, 'bold 15px "Courier New", monospace', '#FAF3E3');
  txt(ctx, 'DRAW DECK', dcx, d.y + d.h + 18, 'bold 10.5px "Courier New", monospace', '#C9BA94');
  ctx.restore();

  const fb = LAYOUT.fireboxRect, gcx = fb.x + fb.w / 2, gcy = fb.y + 52, gr = 41;
  if (state.hoveredFirebox) fillBox(ctx, fb.x, fb.y, fb.w, fb.h, 10, 'rgba(232, 106, 44, 0.16)', '#F2A24B', 2);
  const rim = ctx.createRadialGradient(gcx - 10, gcy - 10, 6, gcx, gcy, gr + 6);
  rim.addColorStop(0, '#F2D388'); rim.addColorStop(0.6, '#B88930'); rim.addColorStop(1, '#4A310C');
  circ(ctx, gcx, gcy, gr + 5, rim, '#241608', 1.6);
  circ(ctx, gcx, gcy, gr - 1, '#F5ECD8');
  ctx.strokeStyle = '#C83E2B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gcx, gcy, gr - 7, -0.4, 0.55); ctx.stroke();
  for (let t = 0; t <= 6; t++) {
    const a = Math.PI * 0.78 + (t / 6) * Math.PI * 1.44;
    seg(ctx, gcx + Math.cos(a) * (gr - 11), gcy + Math.sin(a) * (gr - 11), gcx + Math.cos(a) * (gr - 4), gcy + Math.sin(a) * (gr - 4), t >= 5 ? '#C83E2B' : '#2C221A', 1.6);
  }
  const nA = Math.PI * 0.78 + Math.min(1, state.player.steam / Math.max(1, state.player.maxSteam)) * Math.PI * 1.44;
  ctx.lineCap = 'round';
  seg(ctx, gcx, gcy, gcx + Math.cos(nA) * (gr - 10), gcy + Math.sin(nA) * (gr - 10), '#C83E2B', 2.6);
  circ(ctx, gcx, gcy, 4.5, '#2B1B0C');
  txt(ctx, 'PSI', gcx, gcy - 13, 'bold 11.5px "Courier New", monospace', '#1D1916');
  txt(ctx, `${state.player.steam}/${state.player.maxSteam}`, gcx, gcy + 19, 'bold 14px "Courier New", monospace', '#1D1916');
  txt(ctx, `STEAM ${state.player.steam} / ${state.player.maxSteam}`, gcx, fb.y + 109, 'bold 12.5px "Courier New", monospace', '#F5DC93');

  const maxP = Math.min(8, state.player.maxSteam), sPx = gcx - ((maxP - 1) * 18) / 2;
  for (let i = 0; i < maxP; i++) circ(ctx, sPx + i * 18, fb.y + 127, 5.5, i < state.player.steam ? '#E86A2C' : '#25211E', i < state.player.steam ? '#FCE29B' : '#584E43', 1.2);

  const sb = LAYOUT.stokeBtnRect;
  const canStoke = state.selectedHandIndex >= 0 && state.player.stokedThisTurn < (state.passes.some((p) => p.id === 'double_shovel') ? 2 : 1);
  fillBox(ctx, sb.x, sb.y, sb.w, sb.h, 4, canStoke ? '#B83624' : 'rgba(26, 18, 13, 0.72)', canStoke ? '#F2D388' : '#7C6843', 1.2);
  txt(ctx, state.player.hotCoal > 0 ? `COAL +${state.player.hotCoal} [F]` : 'STOKE FIREBOX [F]', sb.x + sb.w / 2, sb.y + sb.h / 2 + 0.5, 'bold 10.5px "Courier New", monospace', canStoke ? '#FFF6E0' : '#B5A382');

  const dis = LAYOUT.discardRect;
  fillBox(ctx, dis.x, dis.y, dis.w, dis.h, 6, 'rgba(12, 24, 18, 0.42)', 'rgba(215, 178, 98, 0.34)', 1.2);
  const topDis = state.player.discard[state.player.discard.length - 1];
  if (topDis) {
    const cx = dis.x + dis.w / 2, cy = dis.y + dis.h / 2;
    ctx.save(); ctx.translate(cx + 2, cy + 2); ctx.rotate(0.06); fillBox(ctx, -30, -39, 60, 78, 4, '#D5C7AA'); ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.07); ctx.shadowColor = 'rgba(8, 12, 9, 0.4)'; ctx.shadowBlur = 5;
    ctx.drawImage(getCardFaceCanvas(topDis, 114, 148), -30, -39, 60, 78); ctx.restore();
  }
  txt(ctx, `DISCARD · ${state.player.discard.length}`, dis.x + dis.w / 2, dis.y + dis.h + 15, 'bold 10.5px "Courier New", monospace', '#C9BA94');
}

function renderRightRail(ctx, state) {
  const t = LAYOUT.telegraphRect;
  ctx.save(); ctx.shadowColor = 'rgba(6, 12, 9, 0.48)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  fillBox(ctx, t.x, t.y, t.w, t.h, 7, '#F2E8D3', '#7D5C25', 1.8);
  ctx.shadowColor = 'transparent';
  fillBox(ctx, t.x + 2, t.y + 2, t.w - 4, 30, 5, '#2B1810');
  circ(ctx, t.x + 12, t.y + 17, 2.5, '#F2D388'); circ(ctx, t.x + t.w - 12, t.y + 17, 2.5, '#F2D388');
  txt(ctx, 'RIVAL DISPATCH', t.x + 21, t.y + 17, 'bold 11.5px "Courier New", monospace', '#F2D388', 'left');

  const tele = state.rivalTelegraph;
  if (tele?.card) {
    fillBox(ctx, t.x + t.w - 82, t.y + 6, 58, 20, 4, '#C83E2B');
    txt(ctx, `SLOT ${ROMAN[tele.slot]}`, t.x + t.w - 53, t.y + 16.5, 'bold 10.5px "Courier New", monospace', '#FFF6E4');
    ctx.save(); ctx.shadowColor = 'rgba(20, 12, 8, 0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.drawImage(getCardFaceCanvas(tele.card, 114, 148), t.x + (t.w - 114) / 2, t.y + 40, 114, 148);
    ctx.restore();
    txt(ctx, tele.card.name, t.x + t.w / 2, t.y + 206, 'bold 13px Georgia, serif', '#1D1916');
    const impact = tele.card.suit === 'brake' && tele.card.armor > tele.card.power ? `+${tele.card.armor} ARMOR · ${tele.card.keyword}` : `${tele.card.power} DMG · ${tele.card.keyword}`;
    txt(ctx, impact, t.x + t.w / 2, t.y + 226, 'bold 12px "Courier New", monospace', '#B83222');
    seg(ctx, t.x + 16, t.y + 244, t.x + t.w - 16, t.y + 244, '#C7B694', 1);
    txt(ctx, 'COUNTER DISPATCH:', t.x + t.w / 2, t.y + 260, 'bold 10px "Courier New", monospace', '#1E436E');
    txt(ctx, tele.counterTip, t.x + t.w / 2, t.y + 279, 'bold 10.5px "Courier New", monospace', '#102742', 'center', t.w - 18);
  }
  ctx.restore();

  drawBrassButton(ctx, LAYOUT.endTurnRect, 'END TURN', 'CLASH TRACK · [SPACE]', { hovered: state.hoveredEndTurn });

  const sk = LAYOUT.suitKeyRect;
  seg(ctx, sk.x, sk.y, sk.x + sk.w, sk.y, 'rgba(215, 178, 98, 0.35)', 1);
  txt(ctx, '4 SUITS · COLOR + SHAPE', sk.x + 4, sk.y + 14, 'bold 10px "Courier New", monospace', '#D7B262', 'left');
  SUITS.forEach((s, idx) => {
    const m = SUIT_META[s], ry = sk.y + 36 + idx * 26;
    drawSuitEmblem(ctx, s, sk.x + 14, ry, 8.5, m.bright, '#1B3A2E');
    txt(ctx, m.label, sk.x + 32, ry, 'bold 11.5px Georgia, serif', '#FAF3E3', 'left');
    txt(ctx, m.role, sk.x + sk.w - 4, ry, 'bold 10.5px "Courier New", monospace', '#B8CEBF', 'right');
  });
  seg(ctx, sk.x, 704, sk.x + sk.w, 704, 'rgba(215, 178, 98, 0.3)', 1);
  txt(ctx, `LEG ${state.stationIndex + 1} / 10 · ${state.rivalMeta.city}`, sk.x + sk.w / 2, 725, 'bold 11px "Courier New", monospace', '#D7B262');
  txt(ctx, '1-5 CARD · Q/W/E/R SLOT · F STOKE', sk.x + sk.w / 2, 745, 'bold 10px "Courier New", monospace', '#9BB7A6');
}

function renderPlayerPlaque(ctx, state) {
  const p = LAYOUT.playerPlaque, hx = p.x + 14, hy = p.y + 38, hw = p.w - 28, hh = 22;
  fillBox(ctx, p.x, p.y, p.w, p.h, 8, 'rgba(24, 15, 10, 0.72)', '#B88D38', 1.6);
  txt(ctx, 'YOU · GRAND EXPRESS', hx, p.y + 22, 'bold 13px Georgia, serif', '#F2D388', 'left');
  fillBox(ctx, hx, hy, hw, hh, 4, '#121C17');
  const pct = Math.max(0, Math.min(1, state.player.hull / state.player.maxHull));
  if (pct > 0) {
    const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy);
    hg.addColorStop(0, '#1B7350'); hg.addColorStop(1, '#32A877');
    fillBox(ctx, hx + 1, hy + 1, Math.max(8, (hw - 2) * pct), hh - 2, 3, hg);
  }
  fillBox(ctx, hx, hy, hw, hh, 4, null, '#C89B3C', 1.2);
  drawStatGlyph(ctx, 'hull', hx + 13, hy + 11, 5.5, '#FFF6E4');
  txt(ctx, `${state.player.hull} / ${state.player.maxHull} HULL`, hx + hw / 2 + 4, hy + 11.5, 'bold 12px "Courier New", monospace', '#FFF9EC');

  const strike = state.playerCombos ? state.playerCombos.totalStrike : 0;
  const armor = Math.min(18, (state.playerCombos ? state.playerCombos.totalArmor : 0) + (state.passes.some((x) => x.id === 'brass_plate') ? 2 : 0));
  fillBox(ctx, hx, p.y + 72, 96, 26, 4, '#7D2014', '#E8735D', 1);
  drawStatGlyph(ctx, 'power', hx + 14, p.y + 85, 6, '#FFF6E4');
  txt(ctx, `ATK ${strike}`, hx + 26, p.y + 85.5, 'bold 12px "Courier New", monospace', '#FFF6E4', 'left');

  fillBox(ctx, hx + 106, p.y + 72, 98, 26, 4, '#1E436E', '#8BB3DB', 1);
  drawStatGlyph(ctx, 'armor', hx + 120, p.y + 85, 6, '#FFF6E4');
  txt(ctx, `SHD +${armor}`, hx + 131, p.y + 85.5, 'bold 12px "Courier New", monospace', '#FFF6E4', 'left');

  txt(ctx, `CASCADE ×${state.playerCombos?.cascadeCount || 0}  ·  STRAIGHT ${state.playerCombos?.straightLen || 0}/3`, hx, p.y + 116, 'bold 10.5px "Courier New", monospace', '#D7B262', 'left');
  txt(ctx, 'Drag card to Slot or Firebox', hx, p.y + 136, 'bold 10px "Courier New", monospace', '#9BB7A6', 'left');
}

export function getHandCardGeometry(state, index) {
  const n = state.player.hand.length, pitch = n <= 5 ? 128 : 108;
  const cx = 620 + (index - (n - 1) / 2) * pitch;
  const u = n > 1 ? (index / (n - 1)) * 2 - 1 : 0;
  const sel = state.selectedHandIndex === index, hov = state.hoveredHandIndex === index;
  const partX = state.hoveredHandIndex >= 0 && !hov ? (index > state.hoveredHandIndex ? 1 : -1) * (14 / Math.abs(index - state.hoveredHandIndex)) : 0;
  return {
    cx: cx + partX,
    cy: 588 + u * u * 5 - (sel ? 18 : hov ? 14 : 0) + LAYOUT.handH / 2,
    rot: sel || hov ? 0 : u * 0.048,
    scale: sel ? 1.04 : hov ? 1.03 : 1.0,
  };
}

function renderPlayerHand(ctx, state, anim) {
  const hand = state.player.hand;
  const order = hand.map((_, i) => i).sort((a, b) => (a === state.selectedHandIndex ? 2 : a === state.hoveredHandIndex ? 1 : 0) - (b === state.selectedHandIndex ? 2 : b === state.hoveredHandIndex ? 1 : 0));
  for (const i of order) {
    if (state.dragging?.handIndex === i) continue;
    const card = hand[i], target = getHandCardGeometry(state, i), pos = anim ? anim.getHandTransform(card.uid, target) : target;
    const sel = state.selectedHandIndex === i;
    drawElevatedCard(ctx, card, pos.cx, pos.cy, LAYOUT.handW, LAYOUT.handH, pos.rot, pos.scale, sel ? 26 : 12, state.player.steam >= card.cost, sel);

    if (sel && !state.dragging) {
      const slot = state.hoveredSlot >= 0 ? state.hoveredSlot : state.player.track.findIndex((c) => !c);
      if (slot >= 0) {
        const sx = LAYOUT.slotsX[slot], tx = sx + LAYOUT.slotW / 2, ty = LAYOUT.playerRowY + LAYOUT.slotH * 0.56;
        const startX = pos.cx + LAYOUT.handW * 0.44, startY = pos.cy - LAYOUT.handH * 0.36;
        ctx.save();
        ctx.setLineDash([5, 4]);
        fillBox(ctx, sx + 8, LAYOUT.playerRowY + 8, LAYOUT.slotW - 16, LAYOUT.slotH - 16, 6, null, 'rgba(252, 228, 156, 0.72)', 1.8);
        ctx.strokeStyle = '#FCE49C'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(startX, startY); ctx.quadraticCurveTo(tx - 46, startY - 12, tx, ty + 8); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#FCE49C';
        ctx.beginPath(); ctx.moveTo(tx, ty - 4); ctx.lineTo(tx - 6, ty + 9); ctx.lineTo(tx + 6, ty + 9); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }
}

export function drawElevatedCard(ctx, card, cx, cy, w, h, rot, scale, elevation, affordable = true, selected = false) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.shadowColor = `rgba(6, 12, 9, ${Math.max(0.22, 0.54 - elevation * 0.006)})`;
  ctx.shadowBlur = 6 + elevation * 0.65; ctx.shadowOffsetX = 2 + elevation * 0.18; ctx.shadowOffsetY = 4 + elevation * 0.42;
  if (selected) fillBox(ctx, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 9, null, '#FCE49C', 3);
  ctx.drawImage(getCardFaceCanvas(card, w, h), -w / 2, -h / 2, w, h);
  if (!affordable) { ctx.shadowColor = 'transparent'; fillBox(ctx, -w / 2, -h / 2, w, h, 7, 'rgba(18, 15, 12, 0.28)'); }
  ctx.restore();
}
