// GRAND EXPRESS — Illuminated emerald-velvet & mahogany tabletop renderer with
// mid-action card snap/flip kinetic effects, painted portraits, and combo ladder.

import { CANVAS_H, CANVAS_W, createRng, LAYOUT, nextRand, ROMAN } from './state.js';
import { previewPlacement, SUIT_META, SUITS } from './combos.js';
import {
  circ,
  drawStatGlyph,
  drawSuitEmblem,
  fillBox,
  renderCardBack,
  renderCardFace,
  renderConductorPortrait,
  roundedRectPath,
  seg,
  txt,
} from './cardRenderer.js';

export function renderPlayTable(ctx, state, anim) {
  ctx.save();
  if (anim && anim.shakeMag > 0.1) ctx.translate(anim.shakeX, anim.shakeY);

  ctx.drawImage(getTableBackdrop(), 0, 0);
  renderTopRail(ctx, state);
  renderBrassTrack(ctx, state, anim);
  renderLeftRail(ctx, state);
  renderTacticalSidebar(ctx, state);
  renderPlayerPlaque(ctx, state);
  renderPlayerHand(ctx, state, anim);
  renderMidActionEffects(ctx, state);

  if (state.dragging?.card) {
    drawElevatedCard(ctx, state.dragging.card, state.dragging.x, state.dragging.y, LAYOUT.handW, LAYOUT.handH, state.dragging.rot, 1.08, 38);
  }
  if (anim) anim.render(ctx);

  if (state.toast && state.toast.alpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.toast.alpha);
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const tw = Math.min(440, ctx.measureText(state.toast.text).width + 44);
    fillBox(ctx, 590 - tw / 2, 562, tw, 24, 5, 'rgba(18, 12, 9, 0.94)', '#F2D388', 1.3);
    txt(ctx, state.toast.text, 590, 574, 'bold 11.5px "Courier New", monospace', '#FAF3E3');
    ctx.restore();
  }
  ctx.restore();
}

export function renderBrassTrack(ctx, state, anim) {
  // Recessed dark mahogany railway sleepers & gleaming 3D twin brass-steel rails
  ctx.fillStyle = 'rgba(14, 8, 5, 0.62)';
  for (let sx = 248; sx < 928; sx += 24) ctx.fillRect(sx, 320, 11, 46);
  for (const ry of [328, 356]) {
    const rg = ctx.createLinearGradient(238, ry, 238, ry + 5);
    rg.addColorStop(0, '#FFF1BE'); rg.addColorStop(0.45, '#D4A23E'); rg.addColorStop(1, '#5E3F0D');
    ctx.fillStyle = rg; ctx.fillRect(238, ry, 694, 5);
  }

  const activeCard = state.dragging?.card || (state.selectedHandIndex >= 0 ? state.player.hand[state.selectedHandIndex] : null);
  const fx = state.showcaseEffects;

  for (let i = 0; i < 4; i++) {
    const sx = LAYOUT.slotsX[i], cx = sx + LAYOUT.slotW / 2;
    const isTelegraphSlot = !state.rival.track[i] && state.rivalTelegraph?.slot === i && state.rivalTelegraph.card;
    if (!isTelegraphSlot) {
      txt(ctx, `SLOT ${ROMAN[i]}`, cx, 118, 'bold 10.5px Georgia, serif', 'rgba(232, 198, 117, 0.82)');
    }

    drawSlotSocket(ctx, sx, LAYOUT.rivalRowY, LAYOUT.slotW, LAYOUT.slotH, false, false);
    const isHover = state.hoveredSlot === i && activeCard;
    drawSlotSocket(ctx, sx, LAYOUT.playerRowY, LAYOUT.slotW, LAYOUT.slotH, Boolean(activeCard && state.player.steam >= activeCard.cost), isHover);

    // Rival carriage OR vivid glowing incoming threat card (NEVER muddy grey!)
    const rc = state.rival.track[i];
    if (rc) {
      drawTrackCard(ctx, rc, sx, LAYOUT.rivalRowY, anim?.getFlip(`rival-${i}`));
    } else if (isTelegraphSlot) {
      const tc = state.rivalTelegraph.card;
      ctx.save();
      ctx.shadowColor = 'rgba(232, 68, 48, 0.78)';
      ctx.shadowBlur = 18;
      fillBox(ctx, sx - 3, LAYOUT.rivalRowY - 3, LAYOUT.slotW + 6, LAYOUT.slotH + 6, 10, null, '#F05A42', 2.6);
      ctx.shadowColor = 'transparent';
      ctx.globalAlpha = 0.96;
      ctx.drawImage(renderCardFace(tc, LAYOUT.slotW, LAYOUT.slotH), sx, LAYOUT.rivalRowY, LAYOUT.slotW, LAYOUT.slotH);
      ctx.globalAlpha = 1;
      fillBox(ctx, sx + 4, LAYOUT.rivalRowY - 19, LAYOUT.slotW - 8, 18, 4, '#C8281E', '#FCE49C', 1.2);
      const tag = tc.keyword === 'PIERCE' ? `${tc.power} PIERCE` : `${tc.power} ATK · ${tc.keyword}`;
      txt(ctx, `SLOT ${ROMAN[i]} · ${tag}`, cx, LAYOUT.rivalRowY - 10, 'bold 8.5px "Courier New", monospace', '#FFF8E6', 'center', LAYOUT.slotW - 14);
      ctx.restore();
    }

    // Player carriage (or mid-snap arriving card in showcase!)
    const pc = state.player.track[i];
    if (fx?.snappingCard && fx.snapSlot === i) {
      // Draw sweeping golden motion trail behind the snapping card
      const fromX = 650, fromY = 610;
      const toX = cx - 18, toY = LAYOUT.playerRowY + LAYOUT.slotH * 0.72;
      const grad = ctx.createLinearGradient(fromX, fromY, toX, toY);
      grad.addColorStop(0, 'rgba(252, 228, 156, 0.08)');
      grad.addColorStop(0.55, 'rgba(252, 228, 156, 0.85)');
      grad.addColorStop(1, '#FFF5C4');
      ctx.save();
      ctx.strokeStyle = grad; ctx.lineWidth = 4.5; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(fromX, fromY); ctx.quadraticCurveTo(730, 580, toX, toY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.save();
      ctx.translate(cx - 2, LAYOUT.playerRowY + LAYOUT.slotH / 2 - 4);
      ctx.rotate(-0.075);
      ctx.shadowColor = 'rgba(252, 224, 130, 0.84)';
      ctx.shadowBlur = 24;
      fillBox(ctx, -LAYOUT.slotW / 2 - 3, -LAYOUT.slotH / 2 - 3, LAYOUT.slotW + 6, LAYOUT.slotH + 6, 10, null, '#FCE49C', 3);
      ctx.drawImage(renderCardFace(fx.snappingCard, LAYOUT.slotW, LAYOUT.slotH), -LAYOUT.slotW / 2, -LAYOUT.slotH / 2, LAYOUT.slotW, LAYOUT.slotH);
      ctx.restore();
    } else if (pc) {
      drawTrackCard(ctx, pc, sx, LAYOUT.playerRowY, anim?.getFlip(`player-${i}`));
    }

    if (isHover && activeCard) {
      const prev = previewPlacement(state, activeCard, i);
      if (prev) {
        ctx.save(); ctx.globalAlpha = 0.45;
        ctx.drawImage(renderCardFace(activeCard, LAYOUT.slotW, LAYOUT.slotH), sx, LAYOUT.playerRowY, LAYOUT.slotW, LAYOUT.slotH);
        ctx.restore();
        fillBox(ctx, sx + 6, 366, LAYOUT.slotW - 12, 21, 4, prev.newCascade || prev.newStraight ? '#C83E2B' : '#1E436E', '#FCE49C', 1.2);
        txt(ctx, prev.badge, cx, 376.5, 'bold 10px "Courier New", monospace', '#FFF8E4');
      }
    }
  }

  // Luminous golden brass coupler lightning beams between linked player slots
  const combos = state.playerCombos;
  if (combos?.links.length) {
    for (const l of combos.links) {
      drawCouplerBeam(ctx, LAYOUT.slotsX[l.from] + LAYOUT.slotW - 2, LAYOUT.playerRowY + LAYOUT.slotH * 0.48, LAYOUT.slotsX[l.to] + 2, LAYOUT.playerRowY + LAYOUT.slotH * 0.48, state.time);
    }
  }

  // Heroic Winged Art-Deco Combo Banner + Twin Brass Clash Power Medallions (instant 250px legibility!)
  const p = { x: 392, y: 318, w: 392, h: 42 };
  const headline = combos?.headline || (state.player.hotCoal > 0 ? `HOT COAL READY · +${state.player.hotCoal} ATK` : 'COUPLE CARRIAGES TO IGNITE CASCADE');
  const isLit = Boolean(combos && (combos.cascadeCount >= 2 || combos.straightLen >= 3 || combos.hasEndPair));
  ctx.save();
  if (isLit) {
    for (const dir of [-1, 1]) {
      const wx = dir < 0 ? p.x : p.x + p.w;
      ctx.fillStyle = '#F6CF6B'; ctx.strokeStyle = '#3B2206'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(wx, p.y + 6); ctx.lineTo(wx + dir * 24, p.y + p.h / 2); ctx.lineTo(wx, p.y + p.h - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  const pg = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  if (isLit) { pg.addColorStop(0, '#FFF5C4'); pg.addColorStop(0.5, '#E4AC3E'); pg.addColorStop(1, '#8E5F12'); }
  else { pg.addColorStop(0, '#1D3C30'); pg.addColorStop(1, '#10241C'); }
  ctx.shadowColor = isLit ? 'rgba(255, 214, 96, 0.72)' : 'rgba(4, 10, 8, 0.45)'; ctx.shadowBlur = isLit ? 22 : 6;
  fillBox(ctx, p.x, p.y, p.w, p.h, 8, pg, isLit ? '#3B2206' : '#8C7A52', 2);
  ctx.shadowColor = 'transparent';
  if (isLit) fillBox(ctx, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 5, null, 'rgba(255, 250, 232, 0.65)', 1.1);
  txt(ctx, headline, p.x + p.w / 2, p.y + p.h / 2 + 0.5, `bold ${isLit ? 14 : 11}px "Courier New", monospace`, isLit ? '#1A1006' : '#D5C5A0', 'center', p.w - 18);

  // Ornate Circular Antique Brass Clash Power Dials (RIVAL vs YOU — no boxy rectangles!)
  const rivalPow = state.rivalCombos?.totalStrike || 0;
  const playerPow = state.playerCombos?.totalStrike || 0;
  drawBrassClashDial(ctx, 308, 339, 26, 'RIVAL', rivalPow, '#7A1712', '#FF9F88');
  drawBrassClashDial(ctx, 868, 339, 26, 'YOU', playerPow, '#0E4E34', '#FCE49C');
  ctx.restore();
}

export function renderTacticalSidebar(ctx, state) {
  // 1. Compact Dark-Emerald & Crimson RIVAL INTENT Panel (no wasted duplicate card!)
  const ir = LAYOUT.intentRect;
  ctx.save();
  ctx.shadowColor = 'rgba(4, 10, 8, 0.52)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  fillBox(ctx, ir.x, ir.y, ir.w, ir.h, 8, 'rgba(22, 14, 15, 0.88)', '#E0523D', 1.8);
  ctx.shadowColor = 'transparent';
  fillBox(ctx, ir.x + 2, ir.y + 2, ir.w - 4, 28, 6, '#5C1814');
  txt(ctx, 'RIVAL INTENT', ir.x + 14, ir.y + 16, 'bold 11.5px "Courier New", monospace', '#FCE49C', 'left');

  const tele = state.rivalTelegraph;
  if (tele?.card) {
    fillBox(ctx, ir.x + ir.w - 72, ir.y + 6, 62, 20, 4, '#D63826');
    txt(ctx, `SLOT ${ROMAN[tele.slot]}`, ir.x + ir.w - 41, ir.y + 16, 'bold 10.5px "Courier New", monospace', '#FFF8E6');
    drawSuitEmblem(ctx, tele.card.suit, ir.x + 26, ir.y + 56, 12, SUIT_META[tele.card.suit].bright, '#1D1213');
    txt(ctx, tele.card.name, ir.x + 48, ir.y + 49, 'bold 14.5px Georgia, serif', '#FFF5E0', 'left');
    txt(ctx, tele.card.effectText, ir.x + 48, ir.y + 67, 'bold 11px "Courier New", monospace', '#FF9F88', 'left', ir.w - 60);
    seg(ctx, ir.x + 12, ir.y + 86, ir.x + ir.w - 12, ir.y + 86, 'rgba(242, 211, 136, 0.25)', 1);
    txt(ctx, 'COUNTER PLAY:', ir.x + 14, ir.y + 102, 'bold 9.5px "Courier New", monospace', '#8DC0EB', 'left');
    txt(ctx, tele.counterTip, ir.x + 14, ir.y + 120, 'bold 11px "Courier New", monospace', '#FAF3E3', 'left', ir.w - 28);
  }
  ctx.restore();

  // 2. Scannable EXPRESS COMBOS Pattern Ladder (proves multi-way card depth at a glance!)
  const cr = LAYOUT.combosRect;
  ctx.save();
  fillBox(ctx, cr.x, cr.y, cr.w, cr.h, 8, 'rgba(11, 27, 21, 0.88)', '#C89B3C', 1.6);
  fillBox(ctx, cr.x + 2, cr.y + 2, cr.w - 4, 28, 6, '#183B2E');
  txt(ctx, 'EXPRESS COMBOS', cr.x + 14, cr.y + 16, 'bold 11.5px "Courier New", monospace', '#FCE49C', 'left');
  txt(ctx, 'BONUS', cr.x + cr.w - 14, cr.y + 16, 'bold 10px "Courier New", monospace', '#9BB7A6', 'right');

  const c = state.playerCombos;
  const rows = [
    { name: 'Cascade Link (2+)', bonus: '+3 / link', active: (c?.cascadeCount || 0) >= 2 },
    { name: 'Express Straight (3)', bonus: '+6 Pierce', active: (c?.straightLen || 0) === 3 },
    { name: 'Full Straight (4)', bonus: '+10 Pierce', active: (c?.straightLen || 0) >= 4 },
    { name: 'End-to-End (I & IV)', bonus: '+4 Shield', active: Boolean(c?.hasEndPair) },
    { name: 'Firebox Stoke [F]', bonus: '+1-2 Stm', active: (state.player.hotCoal || 0) > 0 || state.player.stokedThisTurn > 0 },
  ];
  rows.forEach((row, idx) => {
    const ry = cr.y + 38 + idx * 29;
    if (row.active) {
      fillBox(ctx, cr.x + 8, ry - 4, cr.w - 16, 25, 4, 'rgba(38, 138, 92, 0.45)', '#5EE0A4', 1.1);
    }
    txt(ctx, row.name, cr.x + 16, ry + 8.5, 'bold 11.5px Georgia, serif', row.active ? '#FFF9E8' : '#C2D4C8', 'left');
    txt(ctx, row.bonus, cr.x + cr.w - 16, ry + 8.5, 'bold 11px "Courier New", monospace', row.active ? '#FCE49C' : '#96B0A0', 'right');
  });
  ctx.restore();

  // 3. Luminous Brass CLASH TRACK Button
  drawBrassButton(ctx, LAYOUT.endTurnRect, 'CLASH TRACK', 'RESOLVE TURN · [SPACE]', { hovered: state.hoveredEndTurn, accent: false });

  // 4. Open-Baize Embossed 2×2 Suit Legend (breathes luxuriously on velvet — no bulky dark box!)
  const sk = LAYOUT.suitKeyRect;
  seg(ctx, sk.x + 8, sk.y + 6, sk.x + sk.w - 8, sk.y + 6, 'rgba(232, 198, 117, 0.28)', 1);
  SUITS.forEach((s, idx) => {
    const m = SUIT_META[s];
    const col = idx % 2, row = Math.floor(idx / 2);
    const sx = sk.x + 16 + col * 136;
    const sy = sk.y + 36 + row * 40;
    circ(ctx, sx + 12, sy, 13, m.dark, '#E8C675', 1.3);
    drawSuitEmblem(ctx, s, sx + 12, sy, 8, '#FFF9EA', m.dark);
    txt(ctx, m.label, sx + 32, sy - 6, 'bold 11px Georgia, serif', '#FFF8E6', 'left');
    txt(ctx, m.role, sx + 32, sy + 9, 'bold 9.5px "Courier New", monospace', '#B8CEBF', 'left');
  });
  txt(ctx, `LEG ${state.stationIndex + 1}/10 · ${state.rivalMeta.city}  ·  1-5 / QWER / F`, sk.x + sk.w / 2, 728, 'bold 10px "Courier New", monospace', '#C9BA94');
}

export function renderPlayerHand(ctx, state, anim) {
  const hand = state.player.hand;
  const order = hand.map((_, i) => i).sort((a, b) => (a === state.selectedHandIndex ? 2 : a === state.hoveredHandIndex ? 1 : 0) - (b === state.selectedHandIndex ? 2 : b === state.hoveredHandIndex ? 1 : 0));
  for (const i of order) {
    if (state.dragging?.handIndex === i) continue;
    const card = hand[i], target = getHandCardGeometry(state, i), pos = anim ? anim.getHandTransform(card.uid, target) : target;
    const sel = state.selectedHandIndex === i;
    drawElevatedCard(ctx, card, pos.cx, pos.cy, LAYOUT.handW, LAYOUT.handH, pos.rot, pos.scale, sel ? 26 : 14, state.player.steam >= card.cost, sel);
  }
}

export function renderMidActionEffects(ctx, state) {
  const fx = state.showcaseEffects;
  if (!fx) return;

  ctx.save();
  // 1. Outer-perimeter golden snap sparks + clean callout below Slot IV (zero text overlap!)
  if (fx.snappingCard) {
    const sx = LAYOUT.slotsX[fx.snapSlot] + LAYOUT.slotW / 2;
    const sy = LAYOUT.playerRowY + LAYOUT.slotH * 0.5;

    const sparks = [
      [-76, -86, -88, -100], [74, -84, 86, -98],
      [-82, -16, -96, -20], [82, -8, 96, -12],
      [-76, 62, -90, 74], [76, 64, 90, 76],
      [-28, -94, -34, -106], [36, -92, 42, -104],
    ];
    for (const [x1, y1, x2, y2] of sparks) {
      seg(ctx, sx + x1, sy + y1, sx + x2, sy + y2, '#F6C24A', 2.2);
      circ(ctx, sx + x2, sy + y2, 3, '#FFF6C8');
    }

    // Crisp action pill tucked cleanly below Slot IV (clear of card face & hand below!)
    fillBox(ctx, sx - 68, LAYOUT.playerRowY + LAYOUT.slotH + 4, 136, 22, 5, '#126B48', '#FCE49C', 1.5);
    txt(ctx, 'SNAP! FULL STRAIGHT', sx, LAYOUT.playerRowY + LAYOUT.slotH + 15.5, 'bold 10px "Courier New", monospace', '#FFF8E6');
  }

  // 2. Crimson targeting arc from Rival Slot III IRONCLAD RAM down toward Player Slot III
  if (fx.threatArc) {
    const rx = LAYOUT.slotsX[2] + LAYOUT.slotW / 2;
    const ry = LAYOUT.rivalRowY + LAYOUT.slotH + 2;
    const py = LAYOUT.playerRowY - 6;
    ctx.strokeStyle = '#FF5D47';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, py - 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#FF5D47';
    ctx.beginPath(); ctx.moveTo(rx, py); ctx.lineTo(rx - 8, py - 12); ctx.lineTo(rx + 8, py - 12); ctx.closePath(); ctx.fill();
  }

  // 3. Bold high-contrast damage impact splash beside Baron's Hull Bar (readable at 250px!)
  if (fx.damageHit) {
    const dx = 612, dy = 88;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(-0.12);
    ctx.shadowColor = 'rgba(240, 62, 40, 0.85)';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#240806';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(fx.damageHit, 0, 0);
    ctx.fillStyle = '#FF7052';
    ctx.fillText(fx.damageHit, 0, 0);
    ctx.restore();
  }

  // 4. Cyan-Gold FLIP shimmer burst on Baron's 2nd open Manifest card (zero border collision!)
  if (fx.manifestFlip) {
    const mx = 735, my = 65;
    ctx.save();
    ctx.shadowColor = 'rgba(116, 224, 255, 0.9)';
    ctx.shadowBlur = 14;
    fillBox(ctx, mx - 29, my - 34, 58, 68, 6, null, '#8CF0FF', 2.2);
    ctx.shadowColor = 'transparent';
    fillBox(ctx, mx - 25, my + 32, 50, 15, 3, '#105475', '#8CF0FF', 1.1);
    txt(ctx, 'FLIP!', mx, my + 39.5, 'bold 9px "Courier New", monospace', '#E6FCFF');
    ctx.restore();
  }
  ctx.restore();
}

export function getHandCardGeometry(state, index) {
  const n = state.player.hand.length;
  const pitch = n <= 4 ? 136 : n === 5 ? 120 : 104;
  const cx = 590 + (index - (n - 1) / 2) * pitch;
  const u = n > 1 ? (index / (n - 1)) * 2 - 1 : 0;
  const sel = state.selectedHandIndex === index, hov = state.hoveredHandIndex === index;
  const partX = state.hoveredHandIndex >= 0 && !hov ? (index > state.hoveredHandIndex ? 1 : -1) * (14 / Math.abs(index - state.hoveredHandIndex)) : 0;
  return {
    cx: cx + partX,
    cy: 580 + u * u * 10 - (sel ? LAYOUT.handLiftY : hov ? 14 : 0) + LAYOUT.handH / 2,
    rot: sel || hov ? 0 : u * 0.072,
    scale: sel ? 1.06 : hov ? 1.05 : 1.0,
  };
}

export function drawElevatedCard(ctx, card, cx, cy, w, h, rot, scale, elevation, affordable = true, selected = false) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.shadowColor = `rgba(4, 10, 8, ${Math.max(0.26, 0.58 - elevation * 0.006)})`;
  ctx.shadowBlur = 8 + elevation * 0.65; ctx.shadowOffsetX = 2 + elevation * 0.18; ctx.shadowOffsetY = 5 + elevation * 0.42;
  if (selected) fillBox(ctx, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 10, null, '#FCE49C', 3);
  ctx.drawImage(renderCardFace(card, w, h), -w / 2, -h / 2, w, h);
  if (!affordable) { ctx.shadowColor = 'transparent'; fillBox(ctx, -w / 2, -h / 2, w, h, 8, 'rgba(12, 10, 8, 0.34)'); }
  ctx.restore();
}

export function drawBrassButton(ctx, r, label, sublabel, opts = {}) {
  const { hovered = false, accent = false, disabled = false } = opts;
  ctx.save();
  const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  if (disabled) { g.addColorStop(0, '#5A5044'); g.addColorStop(1, '#3A3229'); }
  else if (accent) { g.addColorStop(0, hovered ? '#EA5C42' : '#CE3926'); g.addColorStop(1, hovered ? '#A82616' : '#7D190F'); }
  else { g.addColorStop(0, hovered ? '#FFE7A3' : '#F4CF74'); g.addColorStop(0.55, hovered ? '#DFAF49' : '#C99532'); g.addColorStop(1, '#7D5410'); }
  ctx.shadowColor = accent ? 'rgba(216, 56, 36, 0.48)' : 'rgba(242, 200, 96, 0.38)';
  ctx.shadowBlur = hovered ? 16 : 10; ctx.shadowOffsetY = 4;
  fillBox(ctx, r.x, r.y, r.w, r.h, 8, g, accent ? '#FCE49C' : '#3A2308', 2);
  ctx.shadowColor = 'transparent';
  fillBox(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 5, null, 'rgba(255, 250, 232, 0.42)', 1);
  const rc = accent ? '#FCE49C' : '#4A310E';
  for (const [rx, ry] of [[r.x + 10, r.y + 10], [r.x + r.w - 10, r.y + 10], [r.x + 10, r.y + r.h - 10], [r.x + r.w - 10, r.y + r.h - 10]]) circ(ctx, rx, ry, 2, rc);
  txt(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - (sublabel ? 8 : 0), `bold ${sublabel ? 18 : 16}px Georgia, serif`, accent ? '#FFF8E8' : '#1A1108');
  if (sublabel) txt(ctx, sublabel, r.x + r.w / 2, r.y + r.h / 2 + 13, 'bold 10.5px "Courier New", monospace', accent ? '#FCE49C' : '#3E2910');
  ctx.restore();
}

export function getTableBackdrop() {
  if (tableBackdrop) return tableBackdrop;
  const c = document.createElement('canvas');
  c.width = CANVAS_W; c.height = CANVAS_H;
  const ctx = c.getContext('2d');
  const rng = createRng(19280909);

  // Rich quarter-sawn dark mahogany outer frame
  ctx.fillStyle = '#311A0F'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let y = 0; y < CANVAS_H; y += 3) {
    ctx.beginPath(); ctx.strokeStyle = y % 6 === 0 ? 'rgba(16, 7, 3, 0.34)' : 'rgba(96, 56, 28, 0.14)'; ctx.lineWidth = 2;
    for (let x = 0; x <= CANVAS_W; x += 32) {
      const wy = y + Math.sin(x * 0.007 + y * 0.02) * 8 + Math.sin(x * 0.021) * 3;
      if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  const b = LAYOUT.bezel, bw = CANVAS_W - b * 2, bh = CANVAS_H - b * 2;
  ctx.strokeStyle = '#140804'; ctx.lineWidth = 4; ctx.strokeRect(b - 4, b - 4, bw + 8, bh + 8);
  const bg = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  bg.addColorStop(0, '#FCE49C'); bg.addColorStop(0.45, '#B78831'); bg.addColorStop(0.75, '#F2D388'); bg.addColorStop(1, '#7D5614');
  ctx.strokeStyle = bg; ctx.lineWidth = 3.5; ctx.strokeRect(b - 2, b - 2, bw + 4, bh + 4);

  // Deep luxurious emerald-velvet baize with dramatic warm brass-lamp spotlight
  ctx.save(); roundedRectPath(ctx, b, b, bw, bh, 8); ctx.clip();
  ctx.fillStyle = ctx.createPattern(buildBaizeTile(), 'repeat') || '#17382C';
  ctx.fillRect(b, b, bw, bh);

  const lamp = ctx.createRadialGradient(580, 345, 50, 590, 385, 720);
  lamp.addColorStop(0, 'rgba(255, 236, 176, 0.22)');
  lamp.addColorStop(0.48, 'rgba(24, 62, 48, 0.04)');
  lamp.addColorStop(1, 'rgba(4, 12, 9, 0.68)');
  ctx.fillStyle = lamp; ctx.fillRect(b, b, bw, bh);

  // Warm diagonal dining-car window light beams + golden dust motes
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(140, 20, 820, 740);
  beam.addColorStop(0, 'rgba(255, 232, 168, 0.22)'); beam.addColorStop(0.6, 'rgba(255, 224, 148, 0.08)'); beam.addColorStop(1, 'rgba(255, 224, 148, 0)');
  ctx.fillStyle = beam;
  for (const [x1, x2] of [[155, 385], [435, 635]]) {
    ctx.beginPath(); ctx.moveTo(x1, 26); ctx.lineTo(x2, 26); ctx.lineTo(x2 + 420, 774); ctx.lineTo(x1 + 420, 774); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 24; i++) {
    const t = nextRand(rng);
    circ(ctx, 200 + t * 620 + (nextRand(rng) - 0.5) * 180, 48 + t * 660, 1 + nextRand(rng) * 1.5, 'rgba(255, 242, 194, 0.3)');
  }
  ctx.restore();

  fillBox(ctx, b, b, bw, bh, 8, null, 'rgba(4, 10, 7, 0.68)', 10);
  ctx.save(); ctx.setLineDash([5, 5]);
  fillBox(ctx, b + 10, b + 10, bw - 20, bh - 20, 5, null, 'rgba(232, 198, 117, 0.3)', 1);
  ctx.restore();
  ctx.restore();

  for (const [cx, cy, sx, sy] of [[7, 7, 1, 1], [CANVAS_W - 7, 7, -1, 1], [7, CANVAS_H - 7, 1, -1], [CANVAS_W - 7, CANVAS_H - 7, -1, -1]]) {
    drawCornerBracket(ctx, cx, cy, sx, sy);
  }
  tableBackdrop = c;
  return c;
}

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
      const twill = ((x + y * 2) & 3) === 0 ? 5 : ((x - y) & 3) === 0 ? -4 : 0;
      const g = (nextRand(rng) - 0.5) * 10;
      d[idx] = Math.max(0, Math.min(255, 22 + twill + g));
      d[idx + 1] = Math.max(0, Math.min(255, 56 + twill + g));
      d[idx + 2] = Math.max(0, Math.min(255, 44 + twill + g));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

function drawCornerBracket(ctx, x, y, sx, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  const g = ctx.createLinearGradient(0, 0, 38, 38);
  g.addColorStop(0, '#FCE49C'); g.addColorStop(0.55, '#C49438'); g.addColorStop(1, '#7D5817');
  ctx.fillStyle = g; ctx.strokeStyle = '#38240A'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(44, 0); ctx.lineTo(44, 12); ctx.lineTo(12, 12); ctx.lineTo(12, 44); ctx.lineTo(0, 44); ctx.closePath();
  ctx.fill(); ctx.stroke();
  for (const [rx, ry] of [[6, 6], [34, 6], [6, 34]]) { circ(ctx, rx, ry, 2.4, '#583A10'); circ(ctx, rx - 0.7, ry - 0.7, 1, '#FFF0BE'); }
  ctx.restore();
}

function renderTopRail(ctx, state) {
  seg(ctx, 42, LAYOUT.topRailBottom, 1238, LAYOUT.topRailBottom, 'rgba(232, 198, 117, 0.35)', 1.2);
  txt(ctx, 'GRAND EXPRESS', 44, 50, 'bold 20px Georgia, serif', '#FCE49C', 'left');
  txt(ctx, state.mode === 'puzzle' ? `SWITCHYARD PUZZLE ${state.puzzleIndex + 1}/12` : state.rivalMeta.station, 44, 72, 'bold 11px "Courier New", monospace', '#B8CEBF', 'left');
  fillBox(ctx, 44, 84, 82, 19, 4, 'rgba(232, 198, 117, 0.16)', 'rgba(232, 198, 117, 0.55)', 1);
  txt(ctx, `TURN ${state.turn}`, 85, 94, 'bold 11px "Courier New", monospace', '#FCE49C');

  if (state.passes.length > 0) {
    txt(ctx, 'PASSES', 268, 46, 'bold 9.5px "Courier New", monospace', '#9BB7A6');
    state.passes.slice(0, 2).forEach((pass, idx) => {
      const px = 250 + idx * 34, py = 74, m = SUIT_META[pass.suit] || SUIT_META.salon;
      const g = ctx.createRadialGradient(px - 3, py - 3, 2, px, py, 14);
      g.addColorStop(0, '#FFF0B8'); g.addColorStop(1, '#9E701C');
      circ(ctx, px, py, 13.5, g, '#332008', 1.4);
      drawSuitEmblem(ctx, pass.suit, px, py, 7.2, m.dark, '#FFF0B8');
    });
  }

  // Large 66px Painted Portrait Medallion of Baron V. Kronos!
  renderConductorPortrait(ctx, 'baron', 354, 68, 33, false);
  txt(ctx, state.rivalMeta.name, 398, 46, 'bold 14.5px Georgia, serif', '#FFF8E8', 'left');

  const hx = 398, hy = 58, hw = 166, hh = 20;
  fillBox(ctx, hx, hy, hw, hh, 4, '#190E0C');
  const pct = Math.max(0, Math.min(1, state.rival.hull / state.rival.maxHull));
  if (pct > 0) {
    const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy);
    hg.addColorStop(0, '#9E2218'); hg.addColorStop(1, '#E64E36');
    fillBox(ctx, hx + 1, hy + 1, Math.max(6, (hw - 2) * pct), hh - 2, 3, hg);
  }
  fillBox(ctx, hx, hy, hw, hh, 4, null, '#E5BE67', 1.3);
  drawStatGlyph(ctx, 'hull', hx + 12, hy + 10, 5.4, '#FFF3D9');
  txt(ctx, `${state.rival.hull} / ${state.rival.maxHull} HULL`, hx + hw / 2 + 5, hy + 10.5, 'bold 11.5px "Courier New", monospace', '#FFF8E8');

  fillBox(ctx, 570, 57, 46, 22, 4, '#17457A', '#9AC5ED', 1.1);
  drawStatGlyph(ctx, 'armor', 582, 68, 5.5, '#FAF3E3');
  txt(ctx, `+${state.rival.armor}`, 591, 68.5, 'bold 12px "Courier New", monospace', '#FAF3E3', 'left');
  txt(ctx, `RIVAL HAND · ${state.rivalRevealedCount} MANIFEST OPEN`, 398, 92, 'bold 10px "Courier New", monospace', '#A8C4B4', 'left');

  // Fanned Rival Hand (4 clean well-spaced cards — zero border collisions!)
  for (let i = 0; i < Math.min(4, state.rival.hand.length); i++) {
    const cx = 668 + i * 67, cy = 65, mw = 54, mh = 64;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i - 1.5) * 0.025);
    ctx.shadowColor = 'rgba(4, 10, 8, 0.52)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 3;
    if (i < state.rivalRevealedCount) drawMiniManifestCard(ctx, state.rival.hand[i], -mw / 2, -mh / 2, mw, mh);
    else ctx.drawImage(renderCardBack(mw, mh), -mw / 2, -mh / 2, mw, mh);
    ctx.restore();
  }

  seg(ctx, 946, 40, 946, 102, 'rgba(232, 198, 117, 0.28)', 1);
  txt(ctx, 'EXPRESS SCORE', 960, 46, 'bold 10px "Courier New", monospace', '#A8C4B4', 'left');
  txt(ctx, state.score.toLocaleString('en-US'), 960, 71, 'bold 24px "Courier New", monospace', '#FCE49C', 'left');
  txt(ctx, `144 DECK · 10 TOUR RIVALS`, 960, 94, 'bold 9.5px "Courier New", monospace', '#9BB7A6', 'left');

  drawBrassStud(ctx, LAYOUT.undoBtn, 'undo', state.undoStack.length === 0);
  drawBrassStud(ctx, LAYOUT.rulesBtn, 'rules', false, state.showRules);
  drawBrassStud(ctx, LAYOUT.audioBtn, state.muted ? 'muted' : 'audio', false, !state.muted);
}

function drawMiniManifestCard(ctx, card, x, y, w, h) {
  const m = SUIT_META[card.suit] || SUIT_META.steam;
  fillBox(ctx, x, y, w, h, 5, '#FAF4E6', m.color, 2);
  fillBox(ctx, x + 3, y + 3, w - 6, 20, 3, m.color);
  txt(ctx, String(card.rank), x + 9, y + 13.5, 'bold 13px Georgia, serif', '#FFF8E8', 'left');
  drawSuitEmblem(ctx, card.suit, x + w - 13, y + 13, 6, '#FFF8E8', m.color);
  const isArmor = card.suit === 'brake' && card.armor > card.power;
  const col = isArmor ? '#17457A' : '#B6281B';
  drawStatGlyph(ctx, isArmor ? 'armor' : 'power', x + 16, y + 39, 5.4, col);
  txt(ctx, String(isArmor ? card.armor : card.power), x + 26, y + 40, 'bold 14px "Courier New", monospace', col, 'left');
  txt(ctx, card.name.split(' ')[0].toUpperCase(), x + w / 2, y + h - 10, 'bold 7.5px "Courier New", monospace', '#1D1916', 'center', w - 7);
}

function drawBrassStud(ctx, btn, kind, disabled = false, active = false) {
  ctx.save();
  const g = ctx.createRadialGradient(btn.x - 4, btn.y - 4, 2, btn.x, btn.y, btn.r);
  if (disabled) { g.addColorStop(0, '#6B6254'); g.addColorStop(1, '#3C352C'); }
  else if (active) { g.addColorStop(0, '#FFF0B8'); g.addColorStop(1, '#B88424'); }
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

function drawBrassClashDial(ctx, cx, cy, r, label, value, fillCol, rimCol) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
  const bezel = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, r + 4);
  bezel.addColorStop(0, '#FFF4C4'); bezel.addColorStop(0.55, '#CFA03C'); bezel.addColorStop(1, '#583A0C');
  circ(ctx, cx, cy, r + 3.5, bezel, '#221406', 1.4);
  ctx.shadowColor = 'transparent';
  circ(ctx, cx, cy, r - 1.5, fillCol, rimCol, 1.5);
  txt(ctx, label, cx, cy - 11, 'bold 8px "Courier New", monospace', rimCol);
  txt(ctx, String(value), cx, cy + 5.5, 'bold 21px "Courier New", monospace', '#FFFDF4');
  ctx.restore();
}

function drawSlotSocket(ctx, x, y, w, h, playable, hovered) {
  fillBox(ctx, x, y, w, h, 8, hovered ? 'rgba(252, 228, 156, 0.16)' : 'rgba(6, 16, 12, 0.42)', hovered ? '#FCE49C' : playable ? 'rgba(242, 211, 136, 0.58)' : 'rgba(215, 178, 98, 0.26)', hovered ? 2.4 : 1.2);
}

function drawCouplerBeam(ctx, x1, y1, x2, y2, time) {
  ctx.save(); ctx.lineCap = 'round';
  seg(ctx, x1, y1, x2, y2, `rgba(255, 216, 108, ${0.52 * (0.78 + 0.22 * Math.sin((time || 0) * 6))})`, 10);
  seg(ctx, x1, y1, x2, y2, '#FFF3BE', 3);
  circ(ctx, (x1 + x2) / 2, (y1 + y2) / 2, 5, '#FFF3BE', '#4A2C08', 1.4);
  ctx.restore();
}

function drawTrackCard(ctx, card, x, y, flip) {
  ctx.save(); ctx.shadowColor = 'rgba(4, 10, 8, 0.62)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 5;
  if (flip?.active) {
    const theta = flip.progress * Math.PI;
    ctx.translate(x + LAYOUT.slotW / 2, y + LAYOUT.slotH / 2 - 18 * Math.sin(theta));
    ctx.scale(Math.max(0.04, Math.abs(Math.cos(theta))), 1 + 0.05 * Math.sin(theta));
    const img = theta < Math.PI / 2 ? renderCardBack(LAYOUT.slotW, LAYOUT.slotH) : renderCardFace(card, LAYOUT.slotW, LAYOUT.slotH);
    ctx.drawImage(img, -LAYOUT.slotW / 2, -LAYOUT.slotH / 2, LAYOUT.slotW, LAYOUT.slotH);
  } else ctx.drawImage(renderCardFace(card, LAYOUT.slotW, LAYOUT.slotH), x, y, LAYOUT.slotW, LAYOUT.slotH);
  ctx.restore();
}

function renderLeftRail(ctx, state) {
  const d = LAYOUT.deckRect, count = state.player.deck.length, layers = Math.min(9, Math.max(2, Math.ceil(count / 2)));
  ctx.save(); ctx.shadowColor = 'rgba(4, 10, 8, 0.52)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
  fillBox(ctx, d.x + layers * 0.9, d.y + layers, d.w, d.h, 6, '#9D8C70');
  ctx.shadowColor = 'transparent';
  for (let i = layers - 1; i >= 0; i--) fillBox(ctx, d.x + i * 0.85, d.y + i * 0.95, d.w, d.h, 6, i % 2 === 0 ? '#DFD3BA' : '#BDAE92', 'rgba(42, 30, 18, 0.35)', 0.6);
  ctx.drawImage(renderCardBack(d.w, d.h), d.x, d.y, d.w, d.h);
  const dcx = d.x + d.w / 2, dcy = d.y + d.h / 2;
  circ(ctx, dcx, dcy, 16, '#10243C', '#FCE49C', 2);
  txt(ctx, String(count), dcx, dcy + 0.5, 'bold 14px "Courier New", monospace', '#FFF8E8');
  txt(ctx, 'DRAW DECK', dcx, d.y + d.h + 15, 'bold 10px "Courier New", monospace', '#D5C5A0');
  ctx.restore();

  const fb = LAYOUT.fireboxRect, gcx = fb.x + fb.w / 2, gcy = fb.y + 46, gr = 38;
  if (state.hoveredFirebox) fillBox(ctx, fb.x, fb.y, fb.w, fb.h, 10, 'rgba(232, 106, 44, 0.2)', '#F2A24B', 2);
  const rim = ctx.createRadialGradient(gcx - 10, gcy - 10, 6, gcx, gcy, gr + 6);
  rim.addColorStop(0, '#FFF0B8'); rim.addColorStop(0.6, '#B88930'); rim.addColorStop(1, '#4A310C');
  circ(ctx, gcx, gcy, gr + 5, rim, '#241608', 1.6);
  circ(ctx, gcx, gcy, gr - 1, '#FAF2DF');
  ctx.strokeStyle = '#C83E2B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gcx, gcy, gr - 6, -0.4, 0.55); ctx.stroke();
  for (let t = 0; t <= 6; t++) {
    const a = Math.PI * 0.78 + (t / 6) * Math.PI * 1.44;
    seg(ctx, gcx + Math.cos(a) * (gr - 10), gcy + Math.sin(a) * (gr - 10), gcx + Math.cos(a) * (gr - 4), gcy + Math.sin(a) * (gr - 4), t >= 5 ? '#C83E2B' : '#2C221A', 1.5);
  }
  const nA = Math.PI * 0.78 + Math.min(1, state.player.steam / Math.max(1, state.player.maxSteam)) * Math.PI * 1.44;
  ctx.lineCap = 'round';
  seg(ctx, gcx, gcy, gcx + Math.cos(nA) * (gr - 9), gcy + Math.sin(nA) * (gr - 9), '#C83E2B', 2.5);
  circ(ctx, gcx, gcy, 4, '#2B1B0C');
  txt(ctx, 'PSI', gcx, gcy - 12, 'bold 10.5px "Courier New", monospace', '#1D1916');
  txt(ctx, `${state.player.steam}/${state.player.maxSteam}`, gcx, gcy + 17, 'bold 13px "Courier New", monospace', '#1D1916');
  txt(ctx, `STEAM ${state.player.steam} / ${state.player.maxSteam}`, gcx, fb.y + 100, 'bold 12px "Courier New", monospace', '#FCE49C');

  const maxP = Math.min(8, state.player.maxSteam), sPx = gcx - ((maxP - 1) * 17) / 2;
  for (let i = 0; i < maxP; i++) circ(ctx, sPx + i * 17, fb.y + 117, 5.2, i < state.player.steam ? '#FF7B38' : '#221C18', i < state.player.steam ? '#FFF0B8' : '#584E43', 1.2);

  const sb = LAYOUT.stokeBtnRect;
  const canStoke = state.selectedHandIndex >= 0 && state.player.stokedThisTurn < (state.passes.some((p) => p.id === 'double_shovel') ? 2 : 1);
  fillBox(ctx, sb.x, sb.y, sb.w, sb.h, 4, canStoke ? '#C83420' : 'rgba(32, 18, 12, 0.84)', canStoke ? '#FCE49C' : '#9E7434', 1.3);
  txt(ctx, state.player.hotCoal > 0 ? `COAL +${state.player.hotCoal} [F]` : 'STOKE FIREBOX [F]', sb.x + sb.w / 2, sb.y + sb.h / 2 + 0.5, 'bold 10px "Courier New", monospace', canStoke ? '#FFF8E6' : '#E5C686');

  const dis = LAYOUT.discardRect;
  fillBox(ctx, dis.x, dis.y, dis.w, dis.h, 6, 'rgba(8, 18, 14, 0.48)', 'rgba(215, 178, 98, 0.36)', 1.2);
  const topDis = state.player.discard[state.player.discard.length - 1];
  if (topDis) {
    const cx = dis.x + dis.w / 2, cy = dis.y + dis.h / 2;
    ctx.save(); ctx.translate(cx - 3, cy + 2); ctx.rotate(0.08);
    ctx.drawImage(renderCardBack(48, 62), -24, -31, 48, 62);
    ctx.restore();
    ctx.save(); ctx.translate(cx + 2, cy - 1); ctx.rotate(-0.07);
    drawMiniManifestCard(ctx, topDis, -26, -34, 52, 68);
    ctx.restore();
  }
  txt(ctx, `DISCARD · ${state.player.discard.length}`, dis.x + dis.w / 2, dis.y + dis.h + 14, 'bold 10px "Courier New", monospace', '#D5C5A0');
}

function renderPlayerPlaque(ctx, state) {
  const p = LAYOUT.playerPlaque, hx = p.x + 12, hw = p.w - 24;
  fillBox(ctx, p.x, p.y, p.w, p.h, 8, 'rgba(14, 11, 9, 0.84)', '#D4A23E', 1.8);

  // Painted Player Conductor Portrait Medallion!
  renderConductorPortrait(ctx, 'player', p.x + 42, p.y + 40, 28, false);
  txt(ctx, 'YOU', p.x + 80, p.y + 28, 'bold 14px Georgia, serif', '#FCE49C', 'left');
  txt(ctx, 'CHIEF ENGINEER', p.x + 80, p.y + 46, 'bold 9.5px "Courier New", monospace', '#A8C4B4', 'left');

  const hy = p.y + 76, hh = 22;
  fillBox(ctx, hx, hy, hw, hh, 4, '#0E1914');
  const pct = Math.max(0, Math.min(1, state.player.hull / state.player.maxHull));
  if (pct > 0) {
    const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy);
    hg.addColorStop(0, '#147A50'); hg.addColorStop(1, '#34C488');
    fillBox(ctx, hx + 1, hy + 1, Math.max(8, (hw - 2) * pct), hh - 2, 3, hg);
  }
  fillBox(ctx, hx, hy, hw, hh, 4, null, '#E5BE67', 1.2);
  drawStatGlyph(ctx, 'hull', hx + 12, hy + 11, 5.5, '#FFF6E4');
  txt(ctx, `${state.player.hull} / ${state.player.maxHull} HULL`, hx + hw / 2 + 4, hy + 11.5, 'bold 11.5px "Courier New", monospace', '#FFF9EC');

  const strike = state.playerCombos ? state.playerCombos.totalStrike : 0;
  const armor = Math.min(18, (state.playerCombos ? state.playerCombos.totalArmor : 0) + (state.passes.some((x) => x.id === 'brass_plate') ? 2 : 0));
  fillBox(ctx, hx, p.y + 108, 90, 28, 4, '#961E14', '#F29A82', 1.1);
  drawStatGlyph(ctx, 'power', hx + 14, p.y + 122, 6, '#FFF6E4');
  txt(ctx, `ATK ${strike}`, hx + 24, p.y + 122.5, 'bold 12px "Courier New", monospace', '#FFF8E8', 'left');

  fillBox(ctx, hx + 98, p.y + 108, 90, 28, 4, '#17457A', '#9AC5ED', 1.1);
  drawStatGlyph(ctx, 'armor', hx + 112, p.y + 122, 6, '#FFF6E4');
  txt(ctx, `SHD +${armor}`, hx + 122, p.y + 122.5, 'bold 12px "Courier New", monospace', '#FFF8E8', 'left');

  const straightLen = state.playerCombos?.straightLen || 0;
  txt(ctx, `CASCADE ×${state.playerCombos?.cascadeCount || 0} · RUN ${straightLen}/${straightLen >= 4 ? 4 : 3}`, p.x + p.w / 2, p.y + 156, 'bold 10.5px "Courier New", monospace', '#FCE49C');
  txt(ctx, 'Drag card or press 1-5 + QWER', p.x + p.w / 2, p.y + 178, 'bold 9.5px "Courier New", monospace', '#A8C4B4');
}
