// GRAND EXPRESS — 1928 Railway Poster Title, Sunlit Gold Arrival Victory,
// Nocturnal Crimson-Mahogany Defeat Dispatch, and Conductor's Brief overlay.

import { CANVAS_H, CANVAS_W } from './state.js';
import { SUIT_META, SUITS } from './combos.js';
import {
  circ,
  drawRivalPortrait,
  drawStatGlyph,
  drawSuitEmblem,
  fillBox,
  getCardFaceCanvas,
  getPaperGrainCanvas,
  roundedRectPath,
  seg,
  txt,
} from './cardArt.js';
import { drawBrassButton, getTableBackdrop } from './tableRenderer.js';

export const TITLE_BUTTONS = {
  playTour: { x: 520, y: 618, w: 240, h: 62 },
  quickDuel: { x: 312, y: 622, w: 184, h: 54 },
  puzzles: { x: 784, y: 622, w: 184, h: 54 },
};

export const VICTORY_BUTTONS = {
  rewardRects: [
    { x: 350, y: 428, w: 174, h: 168 },
    { x: 553, y: 416, w: 174, h: 172 },
    { x: 756, y: 428, w: 174, h: 168 },
  ],
  nextStation: { x: 414, y: 632, w: 312, h: 58 },
  replay: { x: 744, y: 636, w: 138, h: 50 },
};

export const DEFEAT_BUTTONS = {
  rematch: { x: 408, y: 622, w: 266, h: 58 },
  newTour: { x: 696, y: 626, w: 186, h: 50 },
};

function applyPaperTexture(ctx, x, y, w, h, r) {
  ctx.save(); roundedRectPath(ctx, x, y, w, h, r); ctx.clip();
  const pat = ctx.createPattern(getPaperGrainCanvas(), 'repeat');
  if (pat) { ctx.fillStyle = pat; ctx.fillRect(x, y, w, h); }
  ctx.restore();
}

function drawCornerDeco(ctx, x, y, sx, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = '#C89B3C'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, 0); ctx.lineTo(26, 0);
  ctx.moveTo(6, 18); ctx.lineTo(6, 6); ctx.lineTo(18, 6); ctx.stroke();
  ctx.restore();
}

function drawWingedCrest(ctx, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  const g = ctx.createLinearGradient(-75, 0, 75, 0);
  g.addColorStop(0, '#9E6E1E'); g.addColorStop(0.5, '#F5DC93'); g.addColorStop(1, '#9E6E1E');
  ctx.fillStyle = g;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dir * 18, -6); ctx.lineTo(dir * 86, -12); ctx.lineTo(dir * 72, -2); ctx.lineTo(dir * 58, 4); ctx.lineTo(dir * 18, 8); ctx.closePath(); ctx.fill();
  }
  circ(ctx, 0, 0, 16, '#C83E2B', '#F2D388', 2);
  drawSuitEmblem(ctx, 'steam', 0, 0, 10, '#FAF3E3', '#C83E2B');
  ctx.restore();
}

export function renderTitleScreen(ctx, state) {
  ctx.drawImage(getTableBackdrop(), 0, 0);
  ctx.fillStyle = 'rgba(10, 22, 17, 0.34)';
  ctx.fillRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);

  const px = 144, py = 60, pw = 992, ph = 680;
  ctx.save();
  ctx.shadowColor = 'rgba(5, 10, 8, 0.62)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
  const paper = ctx.createLinearGradient(px, py, px, py + ph);
  paper.addColorStop(0, '#FCF6E8'); paper.addColorStop(0.65, '#F5EBDA'); paper.addColorStop(1, '#E9DBBE');
  fillBox(ctx, px, py, pw, ph, 10, paper);
  ctx.shadowColor = 'transparent';
  applyPaperTexture(ctx, px, py, pw, ph, 10);

  ctx.save(); roundedRectPath(ctx, px + 14, py + 14, pw - 28, ph - 28, 5); ctx.clip();
  ctx.fillStyle = 'rgba(200, 155, 60, 0.085)';
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI + (i * Math.PI) / 14;
    ctx.beginPath(); ctx.moveTo(640, 326);
    ctx.lineTo(640 + Math.cos(a) * 640, 326 + Math.sin(a) * 640);
    ctx.lineTo(640 + Math.cos(a + Math.PI / 28) * 640, 326 + Math.sin(a + Math.PI / 28) * 640);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  fillBox(ctx, px, py, pw, ph, 10, null, '#2B1B0C', 2.6);
  fillBox(ctx, px + 8, py + 8, pw - 16, ph - 16, 7, null, '#C89B3C', 2);
  fillBox(ctx, px + 14, py + 14, pw - 28, ph - 28, 5, null, '#1E436E', 1);
  for (const [cx, cy, sx, sy] of [[px + 22, py + 22, 1, 1], [px + pw - 22, py + 22, -1, 1], [px + 22, py + ph - 22, 1, -1], [px + pw - 22, py + ph - 22, -1, -1]]) {
    drawCornerDeco(ctx, cx, cy, sx, sy);
  }

  drawWingedCrest(ctx, 640, 100);
  txt(ctx, 'GRAND EXPRESS', 642, 156, 'bold 62px Georgia, serif', '#C89B3C');
  txt(ctx, 'GRAND EXPRESS', 640, 154, 'bold 62px Georgia, serif', '#1D1916');
  txt(ctx, 'Couple carriages into Cascades & Straights, stoke the Firebox, and counter your rival\'s telegraphed track.', 640, 198, 'italic 17px Georgia, serif', '#4A3C2C');

  for (const s of [
    { suit: 'steam', rank: 4, cx: 374, cy: 326, rot: -0.11 },
    { suit: 'brake', rank: 4, cx: 551, cy: 315, rot: -0.035 },
    { suit: 'salon', rank: 3, cx: 729, cy: 315, rot: 0.035 },
    { suit: 'signal', rank: 3, cx: 906, cy: 326, rot: 0.11 },
  ]) {
    const card = state.catalog.find((c) => c.suit === s.suit && c.rank === s.rank && !c.edition) || state.catalog[0];
    ctx.save(); ctx.translate(s.cx, s.cy); ctx.rotate(s.rot);
    ctx.shadowColor = 'rgba(20, 14, 8, 0.38)'; ctx.shadowBlur = 15; ctx.shadowOffsetY = 7;
    ctx.drawImage(getCardFaceCanvas(card, 144, 200), -72, -100, 144, 200);
    ctx.restore();
  }

  seg(ctx, 192, 446, 1088, 446, 'rgba(140, 100, 29, 0.35)', 1);
  seg(ctx, 192, 498, 1088, 498, 'rgba(140, 100, 29, 0.35)', 1);
  SUITS.forEach((suit, idx) => {
    const m = SUIT_META[suit], sx = 246 + idx * 212;
    drawSuitEmblem(ctx, suit, sx, 472, 13, m.color, '#FAF3E3');
    txt(ctx, m.label, sx + 22, 465, 'bold 13px Georgia, serif', m.dark, 'left');
    txt(ctx, m.role.toUpperCase(), sx + 22, 481, 'bold 11px "Courier New", monospace', '#574A3B', 'left');
  });

  txt(ctx, 'CONTINENTAL TOUR · 144 CARDS · 10 RIVAL CONDUCTORS · 24 BRASS PASSES · 12 PUZZLES', 640, 520, 'bold 11.5px "Courier New", monospace', '#6E5221');
  seg(ctx, 212, 552, 1068, 552, '#B88D38', 3);
  seg(ctx, 212, 556, 1068, 556, '#B88D38', 3);

  state.rivals.forEach((r, idx) => {
    const rx = 212 + idx * 95, cleared = idx < state.tourCleared, cur = idx === state.tourCleared % state.rivals.length;
    circ(ctx, rx, 554, cur ? 11.5 : 8.5, cur ? '#C83E2B' : cleared ? '#176B4B' : '#E7DAC0', cur ? '#F2D388' : '#3A260C', cur ? 2.4 : 1.5);
    if (cleared) {
      ctx.strokeStyle = '#FAF3E3'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(rx - 4, 554); ctx.lineTo(rx - 1, 557.2); ctx.lineTo(rx + 4.5, 550.8); ctx.stroke();
    } else if (cur) drawSuitEmblem(ctx, 'steam', rx, 554, 5.8, '#FAF3E3', '#C83E2B');
    txt(ctx, r.code, rx, 576, `bold ${cur ? 11.5 : 10.5}px "Courier New", monospace`, cur ? '#9E261A' : '#3A2F24');
  });

  drawBrassButton(ctx, TITLE_BUTTONS.quickDuel, 'QUICK DUEL', 'INSTANT TABLE', { hovered: state.hoveredButton === 'quickDuel' });
  drawBrassButton(ctx, TITLE_BUTTONS.playTour, 'PLAY TOUR', 'ENTER STATION', { hovered: state.hoveredButton === 'playTour', accent: true });
  drawBrassButton(ctx, TITLE_BUTTONS.puzzles, 'PUZZLES', '12 CHALLENGES', { hovered: state.hoveredButton === 'puzzles' });
  txt(ctx, 'MOUSE DRAG OR KEYS 1-5 · Q/W/E/R TRACK SLOTS · F STOKE FIREBOX · SPACE END TURN', 640, 708, 'bold 11px "Courier New", monospace', '#6E5E4B');
  ctx.restore();
}

export function renderVictoryScreen(ctx, state, anim) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 34, 24, 0.56)';
  ctx.fillRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);
  const bloom = ctx.createRadialGradient(640, 120, 40, 640, 340, 560);
  bloom.addColorStop(0, 'rgba(255, 224, 130, 0.38)'); bloom.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = bloom; ctx.fillRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);
  if (anim) anim.renderRibbons(ctx);

  const x = 164, y = 74, w = 952, h = 652;
  ctx.shadowColor = 'rgba(8, 16, 11, 0.55)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#FFFBF0'); grad.addColorStop(1, '#F2E5C6');
  fillBox(ctx, x, y, w, h, 10, grad);
  ctx.shadowColor = 'transparent';
  applyPaperTexture(ctx, x, y, w, h, 10);
  fillBox(ctx, x, y, w, h, 10, null, '#C89B3C', 3);
  fillBox(ctx, x + 9, y + 9, w - 18, h - 18, 6, null, '#176B4B', 1.4);

  drawWingedCrest(ctx, 258, 128, 0.68);
  txt(ctx, `${state.rivalMeta.station} CLEARED`, 616, 108, 'bold 13px "Courier New", monospace', '#176B4B');
  txt(ctx, 'EXPRESS VICTORY', 618, 148, 'bold 46px Georgia, serif', '#C89B3C');
  txt(ctx, 'EXPRESS VICTORY', 616, 146, 'bold 46px Georgia, serif', '#1D1916');

  ctx.save(); ctx.translate(988, 128); ctx.rotate(-0.18);
  fillBox(ctx, -84, -26, 168, 52, 6, '#B93122', '#F2D388', 2.2);
  fillBox(ctx, -78, -20, 156, 40, 4, null, 'rgba(250, 243, 227, 0.65)', 1);
  txt(ctx, 'ARRIVED · VICTORY', 0, -5, 'bold 12px "Courier New", monospace', '#FAF3E3');
  txt(ctx, 'STAMPED 1928', 0, 10, 'bold 10px "Courier New", monospace', '#F2D388');
  ctx.restore();

  seg(ctx, 204, 184, 1076, 184, 'rgba(184, 141, 56, 0.45)', 1.2);

  const winCards = state.winningCards.length ? state.winningCards : state.catalog.slice(0, 3);
  [{ cx: 294, cy: 292, rot: -0.14 }, { cx: 400, cy: 282, rot: 0 }, { cx: 506, cy: 292, rot: 0.14 }].forEach((f, idx) => {
    const c = winCards[idx % winCards.length];
    ctx.save(); ctx.translate(f.cx, f.cy); ctx.rotate(f.rot);
    ctx.shadowColor = 'rgba(24, 16, 8, 0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.drawImage(getCardFaceCanvas(c, 110, 154), -55, -77, 110, 154);
    ctx.shadowColor = 'transparent'; ctx.beginPath(); ctx.rect(-55, -77, 110, 154); ctx.clip();
    const sx = -70 + (((state.time || 0.7) * 90 + idx * 40) % 210);
    const sg = ctx.createLinearGradient(sx, -77, sx + 36, 77);
    sg.addColorStop(0, 'rgba(255, 240, 180, 0)'); sg.addColorStop(0.5, 'rgba(255, 240, 180, 0.34)'); sg.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = sg; ctx.fillRect(-55, -77, 110, 154);
    ctx.restore();
  });

  [
    { l: 'FINAL SCORE', v: state.score.toLocaleString('en-US'), c: '#9F660D', i: 'salon' },
    { l: 'HULL LEFT', v: `${state.player.hull} / ${state.player.maxHull}`, c: '#176B4B', i: 'hull' },
    { l: 'MAX CASCADE', v: `×${state.stats.bestCascade}`, c: '#C83E2B', i: 'power' },
    { l: 'TURNS TAKEN', v: String(state.turn), c: '#1E436E', i: 'steam' },
  ].forEach((m, i) => {
    const mx = 610 + (i % 2) * 232, my = 208 + Math.floor(i / 2) * 80;
    fillBox(ctx, mx, my, 214, 66, 6, '#FAF2DE', '#C89B3C', 1.4);
    fillBox(ctx, mx + 3, my + 3, 208, 60, 4, null, 'rgba(200, 155, 60, 0.35)', 0.8);
    ctx.save(); ctx.globalAlpha = 0.2;
    if (m.i === 'hull' || m.i === 'power') drawStatGlyph(ctx, m.i, mx + 182, my + 34, 16, m.c);
    else drawSuitEmblem(ctx, m.i, mx + 182, my + 34, 16, m.c, '#FAF2DE');
    ctx.restore();
    txt(ctx, m.l, mx + 14, my + 20, 'bold 10.5px "Courier New", monospace', '#6B5A42', 'left');
    txt(ctx, m.v, mx + 14, my + 46, 'bold 24px "Courier New", monospace', m.c, 'left');
  });

  txt(ctx, 'CHOOSE 1 OF 3 BRASS PASS UPGRADES FOR YOUR TOUR', 640, 400, 'bold 12px "Courier New", monospace', '#4A3A24');
  const choices = state.rewardChoices.length ? state.rewardChoices : state.allPasses.slice(0, 3);
  const hoveredReward = VICTORY_BUTTONS.rewardRects.findIndex((_, i) => state.hoveredButton === `reward-${i}`);
  VICTORY_BUTTONS.rewardRects.forEach((r, idx) => {
    const pass = choices[idx % choices.length], m = SUIT_META[pass.suit] || SUIT_META.salon;
    const lifted = hoveredReward >= 0 ? idx === hoveredReward : idx === 1;
    ctx.save();
    ctx.shadowColor = lifted ? 'rgba(200, 155, 60, 0.48)' : 'rgba(20, 14, 8, 0.25)'; ctx.shadowBlur = lifted ? 16 : 8; ctx.shadowOffsetY = 4;
    fillBox(ctx, r.x, r.y, r.w, r.h, 8, lifted ? '#FFFDF6' : '#F6EDDA', lifted ? '#C89B3C' : m.color, lifted ? 2.8 : 1.6);
    ctx.shadowColor = 'transparent';
    fillBox(ctx, r.x + 6, r.y + 6, r.w - 12, 26, 4, m.color);
    txt(ctx, pass.tag, r.x + r.w / 2, r.y + 19.5, 'bold 10.5px "Courier New", monospace', '#FAF3E3');
    drawSuitEmblem(ctx, pass.suit, r.x + r.w / 2, r.y + 62, 19, m.color, '#FFFDF6');
    txt(ctx, pass.name, r.x + r.w / 2, r.y + 100, 'bold 13.5px Georgia, serif', '#1D1916');
    const words = pass.desc.split(' '), mid = Math.ceil(words.length / 2);
    txt(ctx, words.slice(0, mid).join(' '), r.x + r.w / 2, r.y + 122, '11px Georgia, serif', '#4A3E30');
    txt(ctx, words.slice(mid).join(' '), r.x + r.w / 2, r.y + 138, '11px Georgia, serif', '#4A3E30');
    if (lifted) {
      fillBox(ctx, r.x + 28, r.y + r.h - 14, r.w - 56, 20, 4, '#176B4B', '#F2D388', 1.2);
      txt(ctx, 'SELECTED PASS', r.x + r.w / 2, r.y + r.h - 3.5, 'bold 9.5px "Courier New", monospace', '#FAF3E3');
    }
    ctx.restore();
  });

  const nextRival = state.rivals[(state.stationIndex + 1) % state.rivals.length];
  drawBrassButton(ctx, VICTORY_BUTTONS.nextStation, `NEXT STATION → ${nextRival.city}`, 'CLAIM PASS & DEPART', { hovered: state.hoveredButton === 'nextStation', accent: true });
  drawBrassButton(ctx, VICTORY_BUTTONS.replay, 'REPLAY', 'THIS LEG', { hovered: state.hoveredButton === 'replay' });
  ctx.restore();
}

export function renderDefeatScreen(ctx, state) {
  ctx.save();
  const vig = ctx.createRadialGradient(640, 380, 120, 640, 400, 740);
  vig.addColorStop(0, 'rgba(64, 18, 18, 0.72)'); vig.addColorStop(1, 'rgba(22, 6, 8, 0.88)');
  ctx.fillStyle = vig; ctx.fillRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);

  const x = 164, y = 74, w = 952, h = 652;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 12;
  fillBox(ctx, x, y, w, h, 10, '#2B1312', '#C83E2B', 2.6);
  ctx.shadowColor = 'transparent';

  fillBox(ctx, x + 10, y + 10, w - 20, 96, 6, '#471514', '#C89B3C', 1.4);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 12, y + 98, w - 24, 6); ctx.clip();
  ctx.fillStyle = 'rgba(200, 155, 60, 0.35)';
  for (let hx = x + 10; hx < x + w; hx += 18) {
    ctx.beginPath(); ctx.moveTo(hx, y + 104); ctx.lineTo(hx + 8, y + 98); ctx.lineTo(hx + 14, y + 98); ctx.lineTo(hx + 6, y + 104); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  txt(ctx, `${state.rivalMeta.station} — LINE SEVERED`, 560, 108, 'bold 12px "Courier New", monospace', '#E8A58C');
  txt(ctx, 'EXPRESS DERAILED', 560, 146, 'bold 44px Georgia, serif', '#FAF3E3');

  ctx.save(); ctx.translate(988, 130); ctx.rotate(0.15);
  fillBox(ctx, -84, -26, 168, 52, 6, '#240B0C', '#E85D47', 2.4);
  txt(ctx, 'DERAILED · DEFEAT', 0, -5, 'bold 12px "Courier New", monospace', '#F78A74');
  txt(ctx, 'DISPATCH HALTED', 0, 10, 'bold 10px "Courier New", monospace', '#D7B262');
  ctx.restore();

  fillBox(ctx, x + 22, 192, w - 44, 412, 7, '#EFE3CC');
  applyPaperTexture(ctx, x + 22, 192, w - 44, 412, 7);
  fillBox(ctx, x + 22, 192, w - 44, 412, 7, null, '#9E2A1E', 1.8);

  drawRivalPortrait(ctx, state.rivalMeta, 266, 266, 52, true);
  txt(ctx, 'VICTORIOUS CONDUCTOR', 336, 230, 'bold 11px "Courier New", monospace', '#7D1E16', 'left');
  txt(ctx, state.rivalMeta.name, 336, 256, 'bold 22px Georgia, serif', '#1D1916', 'left');
  txt(ctx, `"${state.rivalMeta.quote}"`, 336, 286, 'italic 14px Georgia, serif', '#4A3C2E', 'left');

  fillBox(ctx, 336, 304, 156, 24, 4, '#852114');
  drawStatGlyph(ctx, 'hull', 352, 316, 5.5, '#FAF3E3');
  txt(ctx, `RIVAL HULL ${state.rival.hull}/${state.rival.maxHull}`, 364, 316.5, 'bold 11.5px "Courier New", monospace', '#FAF3E3', 'left');

  fillBox(ctx, 210, 352, 462, 114, 6, '#E8E2D0', '#1E436E', 1.6);
  fillBox(ctx, 214, 356, 454, 106, 4, null, 'rgba(30, 67, 110, 0.35)', 0.9);
  circ(ctx, 656, 368, 4.2, '#C89B3C', '#4A310E', 1);
  drawSuitEmblem(ctx, 'brake', 238, 380, 12, '#1E436E', '#E8E2D0');
  txt(ctx, 'COUNTER DISPATCH · NEXT ATTEMPT', 258, 380.5, 'bold 13px "Courier New", monospace', '#1E436E', 'left');
  const hw = state.rivalMeta.counterHint.split(' '), split = Math.ceil(hw.length / 2);
  txt(ctx, hw.slice(0, split).join(' '), 228, 416, '14px Georgia, serif', '#241E18', 'left');
  txt(ctx, hw.slice(split).join(' '), 228, 439, '14px Georgia, serif', '#241E18', 'left');

  [
    { l: 'SCORE', v: state.score.toLocaleString('en-US') },
    { l: 'TURNS', v: String(state.turn) },
    { l: 'YOUR HULL', v: `${state.player.hull} / ${state.player.maxHull}` },
    { l: 'BEST CASCADE', v: `×${Math.max(1, state.stats.bestCascade)}` },
  ].forEach((s, idx) => {
    const sx = 210 + idx * 117;
    fillBox(ctx, sx, 490, 110, 74, 5, '#E4D4B6', '#9D8868', 1.1);
    txt(ctx, s.l, sx + 55, 511, 'bold 9.5px "Courier New", monospace', '#5E4B38');
    txt(ctx, s.v, sx + 55, 540, 'bold 17px "Courier New", monospace', '#1D1916');
  });

  seg(ctx, 700, 214, 700, 578, 'rgba(158, 42, 30, 0.32)', 1);
  txt(ctx, 'DECISIVE CARRIAGE', 886, 224, 'bold 13px "Courier New", monospace', '#7D1E16');
  const fatal = state.lastFatalCandidate || { card: state.catalog.find((c) => c.suit === 'steam' && c.rank === 6) || state.catalog[0], damage: 8 };
  const cg = ctx.createRadialGradient(886, 360, 24, 886, 360, 140);
  cg.addColorStop(0, 'rgba(200, 62, 43, 0.48)'); cg.addColorStop(1, 'rgba(200, 62, 43, 0)');
  circ(ctx, 886, 360, 140, cg);

  ctx.save(); ctx.shadowColor = 'rgba(85, 16, 12, 0.52)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.drawImage(getCardFaceCanvas(fatal.card, 158, 222), 807, 248, 158, 222);
  ctx.restore();

  fillBox(ctx, 782, 488, 208, 34, 6, '#B93122', '#F2D388', 1.6);
  txt(ctx, `-${fatal.damage} HULL · FATAL HIT`, 886, 505.5, 'bold 13px "Courier New", monospace', '#FAF3E3');
  txt(ctx, 'Study Rival Dispatch to block before impact.', 886, 548, 'italic 12px Georgia, serif', '#574636');

  drawBrassButton(ctx, DEFEAT_BUTTONS.rematch, `REMATCH ${state.rivalMeta.city}`, 'RETRY STATION', { hovered: state.hoveredButton === 'rematch', accent: true });
  drawBrassButton(ctx, DEFEAT_BUTTONS.newTour, 'TITLE / TOUR', 'RETURN HUB', { hovered: state.hoveredButton === 'newTour' });
  ctx.restore();
}

export function renderRulesOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 14, 0.72)'; ctx.fillRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);
  const rx = 250, ry = 136, rw = 780, rh = 528;
  fillBox(ctx, rx, ry, rw, rh, 10, '#F7EFE0');
  applyPaperTexture(ctx, rx, ry, rw, rh, 10);
  fillBox(ctx, rx, ry, rw, rh, 10, null, '#C89B3C', 3);
  txt(ctx, 'GRAND EXPRESS — CONDUCTOR\'S BRIEF', 640, ry + 44, 'bold 28px Georgia, serif', '#1D1916');

  [
    ['1. COUPLE ONTO THE BRASS TRACK', 'Drag or click a card (keys 1-5) into Track Slots I-IV (keys Q/W/E/R) using Steam.'],
    ['2. FOUR WAYS CARDS COMBINE', 'Adjacent same-suit (or Signal) cards trigger Suit Cascades; 3+ consecutive ranks fire a Piercing Straight; matching Slot I & IV grants End-to-End Armor.'],
    ['3. STOKE THE FIREBOX [F]', 'Feed any card in hand into the Firebox once per turn for +1/+2 instant Steam and +2 Hot Coal power on your next carriage.'],
    ['4. READ & COUNTER RIVAL DISPATCH', 'The right-rail Telegraph reveals your rival\'s exact next carriage & slot. Uncouple, Brake-guard, or outrace it before pressing Space!'],
  ].forEach(([head, body], idx) => {
    const by = ry + 104 + idx * 92;
    txt(ctx, head, rx + 42, by, 'bold 14px "Courier New", monospace', '#9E261A', 'left');
    const words = body.split(' '), cut = Math.ceil(words.length / 2);
    txt(ctx, words.slice(0, cut).join(' '), rx + 42, by + 24, '15px Georgia, serif', '#2B241C', 'left');
    txt(ctx, words.slice(cut).join(' '), rx + 42, by + 44, '15px Georgia, serif', '#2B241C', 'left');
  });
  txt(ctx, 'CLICK ANYWHERE OR PRESS [?] / [ESC] TO RESUME PLAY', 640, ry + rh - 32, 'bold 13px "Courier New", monospace', '#1E436E');
  ctx.restore();
}
