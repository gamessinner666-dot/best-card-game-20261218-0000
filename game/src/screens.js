// GRAND EXPRESS — Full-bleed cinematic 1928 Night Express Title, Golden Sunburst
// Victory Flourish, Stormy Crimson Defeat, and Conductor's Brief overlay.

import { CANVAS_H, CANVAS_W, ROMAN } from './state.js';
import { SUIT_META, SUITS } from './combos.js';
import {
  circ,
  drawStatGlyph,
  drawSuitEmblem,
  fillBox,
  getLoadedAsset,
  renderCardFace,
  renderConductorPortrait,
  roundedRectPath,
  seg,
  txt,
} from './cardRenderer.js';
import { drawBrassButton, getTableBackdrop } from './tableRenderer.js';

export function renderTitleScreen(ctx, state) {
  drawFramedBackdrop(ctx, 'rgba(6, 18, 24, 0.42)', 'rgba(8, 16, 14, 0.72)');

  // Top Winged Brass Emblem + Massive Embossed Metallic Gold Title (Full-Bleed!)
  drawWingedCrest(ctx, 640, 86, 1.05);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  const tg = ctx.createLinearGradient(0, 118, 0, 188);
  tg.addColorStop(0, '#FFF7D6'); tg.addColorStop(0.5, '#F2C96B'); tg.addColorStop(1, '#B8801C');
  txt(ctx, 'GRAND EXPRESS', 640, 152, 'bold 68px Georgia, serif', tg);
  ctx.restore();

  txt(ctx, 'Couple carriages into Cascades & Straights, stoke the Firebox, and hijack your rival\'s telegraphed track.', 640, 200, 'italic 17.5px Georgia, serif', '#F5EAD0');

  // 4 Oversized Luminous Painted Hero Cards fanned boldly over the alpine viaduct!
  for (const s of [
    { suit: 'steam', rank: 6, cx: 344, cy: 356, rot: -0.12 },
    { suit: 'brake', rank: 4, cx: 540, cy: 342, rot: -0.04 },
    { suit: 'salon', rank: 3, cx: 740, cy: 342, rot: 0.04 },
    { suit: 'signal', rank: 2, cx: 936, cy: 356, rot: 0.12 },
  ]) {
    const card = state.catalog.find((c) => c.suit === s.suit && c.rank === s.rank && !c.edition) || state.catalog[0];
    ctx.save(); ctx.translate(s.cx, s.cy); ctx.rotate(s.rot);
    ctx.shadowColor = 'rgba(255, 224, 130, 0.34)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    ctx.drawImage(renderCardFace(card, 156, 218), -78, -109, 156, 218);
    ctx.restore();
  }

  // Sleek dark-glass 4-Suit & Tour Route Ribbon
  fillBox(ctx, 136, 492, 1008, 106, 10, 'rgba(9, 20, 17, 0.84)', '#D4A23E', 1.6);
  SUITS.forEach((suit, idx) => {
    const m = SUIT_META[suit], sx = 204 + idx * 232;
    drawSuitEmblem(ctx, suit, sx, 518, 12, m.bright, '#0D1E18');
    txt(ctx, `${m.label} · ${m.role}`, sx + 20, 518, 'bold 12px "Courier New", monospace', '#FFF6E0', 'left');
  });

  seg(ctx, 180, 542, 1100, 542, 'rgba(232, 198, 117, 0.28)', 1);
  seg(ctx, 212, 564, 1068, 564, '#D4A23E', 3);
  state.rivals.forEach((r, idx) => {
    const rx = 212 + idx * 95, cleared = idx < state.tourCleared, cur = idx === state.tourCleared % state.rivals.length;
    circ(ctx, rx, 564, cur ? 11 : 7.5, cur ? '#E03B26' : cleared ? '#1B8C5E' : '#182C24', '#FCE49C', cur ? 2.4 : 1.3);
    if (cleared) {
      ctx.strokeStyle = '#FFF8E8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(rx - 3.5, 564); ctx.lineTo(rx - 0.8, 566.8); ctx.lineTo(rx + 4, 561); ctx.stroke();
    } else if (cur) drawSuitEmblem(ctx, 'steam', rx, 564, 5.5, '#FFF8E8', '#E03B26');
    txt(ctx, r.code, rx, 584, `bold ${cur ? 11 : 10}px "Courier New", monospace`, cur ? '#FCE49C' : '#B8CEBF');
  });

  drawBrassButton(ctx, TITLE_BUTTONS.quickDuel, 'QUICK DUEL', 'INSTANT TABLE', { hovered: state.hoveredButton === 'quickDuel' });
  drawBrassButton(ctx, TITLE_BUTTONS.playTour, 'PLAY TOUR', '10 STATIONS · 144 CARDS', { hovered: state.hoveredButton === 'playTour', accent: true });
  drawBrassButton(ctx, TITLE_BUTTONS.puzzles, 'PUZZLES', '12 CHALLENGES', { hovered: state.hoveredButton === 'puzzles' });
  txt(ctx, 'MOUSE DRAG OR KEYS 1-5 · Q/W/E/R TRACK SLOTS · F STOKE FIREBOX · SPACE CLASH', 640, 720, 'bold 11px "Courier New", monospace', '#E5D6B2');
}

export function renderVictoryScreen(ctx, state, anim) {
  // Warm radiant golden-amber sunrise triumph backdrop (distinct from cool sapphire Title!)
  drawFramedBackdrop(ctx, 'rgba(132, 74, 12, 0.56)', 'rgba(44, 22, 6, 0.8)');

  // Dramatic Golden Sunburst Rays radiating from upper center
  ctx.save();
  ctx.beginPath(); ctx.rect(26, 26, CANVAS_W - 52, CANVAS_H - 52); ctx.clip();
  const bloom = ctx.createRadialGradient(640, 145, 25, 640, 260, 650);
  bloom.addColorStop(0, 'rgba(255, 232, 136, 0.58)');
  bloom.addColorStop(0.5, 'rgba(244, 178, 56, 0.22)');
  bloom.addColorStop(1, 'rgba(44, 22, 6, 0)');
  ctx.fillStyle = bloom; ctx.fillRect(26, 26, CANVAS_W - 52, CANVAS_H - 52);
  ctx.fillStyle = 'rgba(255, 236, 164, 0.16)';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    ctx.beginPath(); ctx.moveTo(640, 145);
    ctx.lineTo(640 + Math.cos(a) * 900, 145 + Math.sin(a) * 900);
    ctx.lineTo(640 + Math.cos(a + Math.PI / 20) * 900, 145 + Math.sin(a + Math.PI / 20) * 900);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Render bright 3D confetti & golden ribbons cleanly BEHIND text & UI cards (zero occlusion!)
  if (anim) anim.renderRibbons(ctx);

  // Huge Metallic Gold VICTORY Headline + Crimson Arrival Stamp
  txt(ctx, `${state.rivalMeta.station} CLEARED`, 640, 72, 'bold 14px "Courier New", monospace', '#FFE49E');
  ctx.save();
  ctx.shadowColor = 'rgba(255, 206, 86, 0.65)'; ctx.shadowBlur = 26;
  const vg = ctx.createLinearGradient(0, 86, 0, 152);
  vg.addColorStop(0, '#FFFDF0'); vg.addColorStop(0.5, '#F8D064'); vg.addColorStop(1, '#C48414');
  txt(ctx, 'EXPRESS VICTORY', 640, 118, 'bold 60px Georgia, serif', vg);
  ctx.restore();

  ctx.save(); ctx.translate(1062, 106); ctx.rotate(-0.16);
  fillBox(ctx, -84, -24, 168, 48, 6, '#B9291C', '#FCE49C', 2.2);
  txt(ctx, 'ARRIVED · VICTORY', 0, -4, 'bold 12px "Courier New", monospace', '#FFF8E8');
  txt(ctx, 'STAMPED 1928', 0, 11, 'bold 9.5px "Courier New", monospace', '#FCE49C');
  ctx.restore();

  // Left: Hero Winning 3-Card Cascade Fan — cleanly spaced with ZERO clipped text!
  const winCards = state.winningCards.length ? state.winningCards : state.catalog.slice(0, 3);
  [{ cx: 162, cy: 274, rot: -0.06 }, { cx: 300, cy: 262, rot: 0 }, { cx: 438, cy: 274, rot: 0.06 }].forEach((f, idx) => {
    const c = winCards[idx % winCards.length];
    ctx.save(); ctx.translate(f.cx, f.cy); ctx.rotate(f.rot);
    ctx.shadowColor = 'rgba(255, 220, 110, 0.58)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.drawImage(renderCardFace(c, 126, 174), -63, -87, 126, 174);
    ctx.restore();
  });

  // Right: Sleek Dark-Bronze Glass Proof Ledger + Defeated Rival Medallion
  renderConductorPortrait(ctx, 'baron', 596, 264, 46, false);
  fillBox(ctx, 550, 314, 92, 22, 4, '#7D1912', '#FCE49C', 1.2);
  txt(ctx, `0 / ${state.rival.maxHull} HULL`, 596, 325.5, 'bold 10.5px "Courier New", monospace', '#FFF6E4');

  [
    { l: 'FINAL SCORE', v: state.score.toLocaleString('en-US'), c: '#FCE49C' },
    { l: 'HULL LEFT', v: `${state.player.hull} / ${state.player.maxHull}`, c: '#66E8AD' },
    { l: 'MAX CASCADE', v: `×${state.stats.bestCascade}`, c: '#FF8A6B' },
    { l: 'TURNS TAKEN', v: String(state.turn), c: '#9AD4FF' },
  ].forEach((m, i) => {
    const mx = 684 + (i % 2) * 236, my = 186 + Math.floor(i / 2) * 80;
    fillBox(ctx, mx, my, 222, 68, 8, 'rgba(24, 16, 10, 0.88)', '#E6B954', 1.7);
    txt(ctx, m.l, mx + 16, my + 20, 'bold 10.5px "Courier New", monospace', '#E5CBA0', 'left');
    txt(ctx, m.v, mx + 16, my + 47, 'bold 25px "Courier New", monospace', m.c, 'left');
  });

  // Bottom: 3 Gleaming Brass Pass Upgrade Cards
  txt(ctx, 'CHOOSE 1 OF 3 BRASS PASS UPGRADES FOR YOUR TOUR', 640, 396, 'bold 12.5px "Courier New", monospace', '#FFF0BA');
  const choices = state.rewardChoices.length ? state.rewardChoices : state.allPasses.slice(0, 3);
  const hoveredReward = VICTORY_BUTTONS.rewardRects.findIndex((_, i) => state.hoveredButton === `reward-${i}`);
  VICTORY_BUTTONS.rewardRects.forEach((r, idx) => {
    const pass = choices[idx % choices.length], m = SUIT_META[pass.suit] || SUIT_META.salon;
    const lifted = hoveredReward >= 0 ? idx === hoveredReward : idx === 1;
    ctx.save();
    ctx.shadowColor = lifted ? 'rgba(255, 214, 102, 0.72)' : 'rgba(12, 8, 4, 0.6)'; ctx.shadowBlur = lifted ? 24 : 10; ctx.shadowOffsetY = 6;
    fillBox(ctx, r.x, r.y, r.w, r.h, 9, lifted ? 'rgba(42, 29, 14, 0.96)' : 'rgba(22, 16, 10, 0.92)', lifted ? '#FCE49C' : m.bright, lifted ? 2.8 : 1.6);
    ctx.shadowColor = 'transparent';
    fillBox(ctx, r.x + 8, r.y + 8, r.w - 16, 25, 4, m.color);
    txt(ctx, pass.tag, r.x + r.w / 2, r.y + 20.5, 'bold 10.5px "Courier New", monospace', '#FFF8E8');
    drawSuitEmblem(ctx, pass.suit, r.x + r.w / 2, r.y + 62, 19, m.bright, '#1E150C');
    txt(ctx, pass.name, r.x + r.w / 2, r.y + 98, 'bold 14px Georgia, serif', '#FFF8E6');
    const words = pass.desc.split(' '), mid = Math.ceil(words.length / 2);
    txt(ctx, words.slice(0, mid).join(' '), r.x + r.w / 2, r.y + 120, '11.5px Georgia, serif', '#EFE0C4');
    txt(ctx, words.slice(mid).join(' '), r.x + r.w / 2, r.y + 136, '11.5px Georgia, serif', '#EFE0C4');
    if (lifted) {
      fillBox(ctx, r.x + 30, r.y + r.h - 14, r.w - 60, 20, 4, '#1B8C5E', '#FCE49C', 1.3);
      txt(ctx, 'SELECTED PASS', r.x + r.w / 2, r.y + r.h - 3.5, 'bold 9.5px "Courier New", monospace', '#FFF8E8');
    }
    ctx.restore();
  });

  const nextRival = state.rivals[(state.stationIndex + 1) % state.rivals.length];
  const nextLabel = state.mode === 'puzzle' ? 'NEXT SWITCHYARD PUZZLE' : `NEXT STATION → ${nextRival.city}`;
  drawBrassButton(ctx, VICTORY_BUTTONS.nextStation, nextLabel, state.mode === 'puzzle' ? 'NEXT CHALLENGE' : 'CLAIM PASS & DEPART', { hovered: state.hoveredButton === 'nextStation', accent: true });
  drawBrassButton(ctx, VICTORY_BUTTONS.replay, 'REPLAY', 'THIS LEG', { hovered: state.hoveredButton === 'replay' });
}

export function renderDefeatScreen(ctx, state) {
  // Full-bleed stormy nocturnal crimson-charcoal derailment drama!
  drawFramedBackdrop(ctx, 'rgba(54, 12, 12, 0.72)', 'rgba(18, 4, 6, 0.9)');

  // Glowing vermilion emergency signal flare aura
  const flare = ctx.createRadialGradient(896, 360, 24, 896, 360, 290);
  flare.addColorStop(0, 'rgba(235, 62, 42, 0.48)');
  flare.addColorStop(0.55, 'rgba(185, 34, 24, 0.16)');
  flare.addColorStop(1, 'rgba(18, 4, 6, 0)');
  ctx.fillStyle = flare; ctx.fillRect(26, 26, CANVAS_W - 52, CANVAS_H - 52);

  txt(ctx, `${state.rivalMeta.station} — LINE SEVERED`, 640, 74, 'bold 13px "Courier New", monospace', '#FF9F88');
  ctx.save();
  ctx.shadowColor = 'rgba(220, 46, 32, 0.65)'; ctx.shadowBlur = 22;
  txt(ctx, 'DEFEAT — DERAILED', 640, 120, 'bold 56px Georgia, serif', '#FFF3E0');
  ctx.restore();

  ctx.save(); ctx.translate(1062, 108); ctx.rotate(0.14);
  fillBox(ctx, -82, -24, 164, 48, 6, '#380C0C', '#FF6852', 2.4);
  txt(ctx, 'DERAILED · DEFEAT', 0, -4, 'bold 12px "Courier New", monospace', '#FF9A84');
  txt(ctx, 'DISPATCH HALTED', 0, 11, 'bold 9.5px "Courier New", monospace', '#E5BE67');
  ctx.restore();

  // Left: Large Painted Baron V. Kronos Portrait + Dark-Glass Counter Dispatch + Run Stats
  fillBox(ctx, 134, 178, 566, 412, 10, 'rgba(24, 10, 11, 0.86)', '#B83424', 1.8);
  renderConductorPortrait(ctx, 'baron', 228, 268, 60, true);
  txt(ctx, 'VICTORIOUS CONDUCTOR', 310, 224, 'bold 11px "Courier New", monospace', '#FF8E76', 'left');
  txt(ctx, state.rivalMeta.name, 310, 252, 'bold 24px Georgia, serif', '#FFF6E4', 'left');
  txt(ctx, `"${state.rivalMeta.quote}"`, 310, 284, 'italic 14.5px Georgia, serif', '#E8D5C0', 'left', 370);
  fillBox(ctx, 310, 304, 162, 24, 4, '#9E2218', '#FCE49C', 1.1);
  drawStatGlyph(ctx, 'hull', 326, 316, 5.5, '#FFF6E4');
  txt(ctx, `RIVAL HULL ${state.rival.hull}/${state.rival.maxHull}`, 338, 316.5, 'bold 11.5px "Courier New", monospace', '#FFF6E4', 'left');

  fillBox(ctx, 162, 356, 510, 96, 8, 'rgba(14, 34, 28, 0.9)', '#4CD89B', 1.6);
  drawSuitEmblem(ctx, 'signal', 190, 382, 11.5, '#66E8AD', '#0E221C');
  txt(ctx, 'COUNTER DISPATCH · NEXT ATTEMPT', 212, 382.5, 'bold 12.5px "Courier New", monospace', '#7CF0BA', 'left');
  const hw = state.rivalMeta.counterHint.split(' '), split = Math.ceil(hw.length / 2);
  txt(ctx, hw.slice(0, split).join(' '), 180, 412, '14px Georgia, serif', '#F5EFE0', 'left', 474);
  txt(ctx, hw.slice(split).join(' '), 180, 434, '14px Georgia, serif', '#F5EFE0', 'left', 474);

  [
    { l: 'SCORE', v: state.score.toLocaleString('en-US') },
    { l: 'TURNS', v: String(state.turn) },
    { l: 'YOUR HULL', v: `${state.player.hull} / ${state.player.maxHull}` },
    { l: 'BEST CASCADE', v: `×${state.stats.bestCascade}` },
  ].forEach((s, idx) => {
    const sx = 162 + idx * 130;
    fillBox(ctx, sx, 478, 120, 82, 6, 'rgba(38, 16, 16, 0.88)', '#C89B3C', 1.2);
    txt(ctx, s.l, sx + 60, 502, 'bold 9.5px "Courier New", monospace', '#E5B8A0');
    txt(ctx, s.v, sx + 60, 534, 'bold 18px "Courier New", monospace', '#FFF8E8');
  });

  // Right: Spotlighted Oversized Painted DECISIVE CARRIAGE
  txt(ctx, 'DECISIVE CARRIAGE', 920, 198, 'bold 14px "Courier New", monospace', '#FF9F88');
  const fatal = state.lastFatalCandidate || { card: state.catalog.find((c) => c.suit === 'steam' && c.rank === 6) || state.catalog[0], damage: 8, slot: 2 };
  const fatalCard = fatal.card || state.catalog[0];
  ctx.save();
  ctx.shadowColor = 'rgba(240, 68, 46, 0.78)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
  ctx.drawImage(renderCardFace(fatalCard, 184, 258), 828, 224, 184, 258);
  ctx.restore();

  fillBox(ctx, 810, 504, 220, 36, 6, '#C8281E', '#FCE49C', 1.8);
  txt(ctx, `-${fatal.damage} HULL · FATAL HIT`, 920, 522.5, 'bold 13.5px "Courier New", monospace', '#FFF8E8');
  txt(ctx, `Counter Rival Intent in Slot ${ROMAN[fatal.slot ?? 2]} before clash.`, 920, 564, 'italic 13px Georgia, serif', '#F0D8C4');

  drawBrassButton(ctx, DEFEAT_BUTTONS.rematch, `REMATCH ${state.rivalMeta.city}`, 'RETRY STATION', { hovered: state.hoveredButton === 'rematch', accent: true });
  drawBrassButton(ctx, DEFEAT_BUTTONS.newTour, 'TITLE / TOUR', 'RETURN HUB', { hovered: state.hoveredButton === 'newTour' });
}

export function renderRulesOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 14, 11, 0.8)'; ctx.fillRect(26, 26, CANVAS_W - 52, CANVAS_H - 52);
  const rx = 240, ry = 136, rw = 800, rh = 528;
  fillBox(ctx, rx, ry, rw, rh, 10, '#10241C', '#E5BE67', 2.6);
  txt(ctx, 'GRAND EXPRESS — CONDUCTOR\'S BRIEF', 640, ry + 44, 'bold 28px Georgia, serif', '#FCE49C');
  [
    ['1. COUPLE ONTO THE BRASS TRACK', 'Drag or click a card (keys 1-5) into Track Slots I-IV (keys Q/W/E/R) using Steam.'],
    ['2. FOUR WAYS CARDS COMBINE', 'Adjacent same-suit (or Signal) cards trigger Suit Cascades; 3+ consecutive ranks fire a Piercing Straight; matching Slot I & IV grants End-to-End Shield.'],
    ['3. STOKE THE FIREBOX [F]', 'Feed any card in hand into the Firebox once per turn for +1/+2 instant Steam and +2 Hot Coal power on your next carriage.'],
    ['4. READ & COUNTER RIVAL INTENT', 'The right sidebar and crimson track arrow reveal your rival\'s exact next carriage & slot. Uncouple, Brake-guard, or outrace it before pressing Space!'],
  ].forEach(([head, body], idx) => {
    const by = ry + 104 + idx * 92;
    txt(ctx, head, rx + 42, by, 'bold 14px "Courier New", monospace', '#FF9F88', 'left');
    const words = body.split(' '), cut = Math.ceil(words.length / 2);
    txt(ctx, words.slice(0, cut).join(' '), rx + 42, by + 26, '15px Georgia, serif', '#F5EFE0', 'left');
    txt(ctx, words.slice(cut).join(' '), rx + 42, by + 46, '15px Georgia, serif', '#F5EFE0', 'left');
  });
  txt(ctx, 'CLICK ANYWHERE OR PRESS [?] / [ESC] TO RESUME PLAY', 640, ry + rh - 32, 'bold 13px "Courier New", monospace', '#FCE49C');
  ctx.restore();
}

function drawFramedBackdrop(ctx, tintTop, tintBottom) {
  ctx.drawImage(getTableBackdrop(), 0, 0);
  const b = 26, bw = CANVAS_W - b * 2, bh = CANVAS_H - b * 2;
  ctx.save();
  roundedRectPath(ctx, b, b, bw, bh, 8); ctx.clip();
  const img = getLoadedAsset('backdrop');
  if (img) ctx.drawImage(img, b, b, bw, bh);
  const g = ctx.createLinearGradient(0, b, 0, b + bh);
  g.addColorStop(0, tintTop); g.addColorStop(1, tintBottom);
  ctx.fillStyle = g; ctx.fillRect(b, b, bw, bh);
  ctx.restore();
  fillBox(ctx, b + 8, b + 8, bw - 16, bh - 16, 6, null, 'rgba(242, 211, 136, 0.42)', 1.2);
}

function drawWingedCrest(ctx, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  const g = ctx.createLinearGradient(-75, 0, 75, 0);
  g.addColorStop(0, '#A8741E'); g.addColorStop(0.5, '#FFF0B8'); g.addColorStop(1, '#A8741E');
  ctx.fillStyle = g;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dir * 18, -6); ctx.lineTo(dir * 86, -12); ctx.lineTo(dir * 72, -2); ctx.lineTo(dir * 58, 4); ctx.lineTo(dir * 18, 8); ctx.closePath(); ctx.fill();
  }
  circ(ctx, 0, 0, 16, '#C8281E', '#FCE49C', 2.2);
  drawSuitEmblem(ctx, 'steam', 0, 0, 10, '#FFF8E8', '#C8281E');
  ctx.restore();
}

export const TITLE_BUTTONS = {
  quickDuel: { x: 266, y: 622, w: 204, h: 60 },
  playTour: { x: 496, y: 616, w: 288, h: 68 },
  puzzles: { x: 810, y: 622, w: 204, h: 60 },
};

export const VICTORY_BUTTONS = {
  rewardRects: [
    { x: 320, y: 424, w: 192, h: 168 },
    { x: 544, y: 412, w: 192, h: 174 },
    { x: 768, y: 424, w: 192, h: 168 },
  ],
  nextStation: { x: 404, y: 632, w: 324, h: 60 },
  replay: { x: 748, y: 636, w: 144, h: 52 },
};

export const DEFEAT_BUTTONS = {
  rematch: { x: 404, y: 626, w: 276, h: 60 },
  newTour: { x: 702, y: 630, w: 192, h: 52 },
};
