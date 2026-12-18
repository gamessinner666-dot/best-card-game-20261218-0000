// GRAND EXPRESS — Pointer drag/click & full keyboard controller.

import { CANVAS_H, CANVAS_W, LAYOUT, popUndoSnapshot, startMatch, startPuzzle } from './state.js';
import { playCardToSlot, resolveEndTurn, stokeCardIntoFirebox } from './rules.js';
import { getHandCardGeometry } from './tableRenderer.js';
import { DEFEAT_BUTTONS, TITLE_BUTTONS, VICTORY_BUTTONS } from './screens.js';

export function bindInput(canvas, state, anim, audio, hooks) {
  const toCanvas = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * CANVAS_W, y: ((ev.clientY - r.top) / r.height) * CANVAS_H };
  };
  const showToast = (text) => { state.toast = { text, alpha: 1.6 }; };

  const hitHandCard = (px, py) => {
    for (let i = state.player.hand.length - 1; i >= 0; i--) {
      const g = getHandCardGeometry(state, i);
      if (px >= g.cx - LAYOUT.handW / 2 && px <= g.cx + LAYOUT.handW / 2 && py >= g.cy - LAYOUT.handH / 2 && py <= g.cy + LAYOUT.handH / 2) return i;
    }
    return -1;
  };

  const hitPlayerSlot = (px, py) => {
    if (py < LAYOUT.playerRowY - 12 || py > LAYOUT.playerRowY + LAYOUT.slotH + 10) return -1;
    for (let i = 0; i < 4; i++) {
      const sx = LAYOUT.slotsX[i];
      if (px >= sx - 10 && px <= sx + LAYOUT.slotW + 10) return i;
    }
    return -1;
  };

  const attemptPlay = (hi, slot) => {
    const res = playCardToSlot(state, hi, slot, hooks);
    if (!res.ok) { showToast(res.reason); anim.snapIntoTrack(590, 520, '#E85D47'); }
  };

  const attemptStoke = (hi) => {
    const res = stokeCardIntoFirebox(state, hi, hooks);
    if (!res.ok) { showToast(res.reason); anim.snapIntoTrack(130, 350, '#E85D47'); }
  };

  const resumeIfStatic = () => {
    if (state.isStaticShot) {
      state.isStaticShot = false;
      state.showcaseEffects = null;
      if (hooks.onResumeLoop) hooks.onResumeLoop();
    }
  };

  const updateHover = (px, py) => {
    state.hoveredButton = null;
    state.hoveredEndTurn = false;
    state.hoveredFirebox = false;
    if (state.screen === 'title') {
      if (inRect(px, py, TITLE_BUTTONS.playTour)) state.hoveredButton = 'playTour';
      else if (inRect(px, py, TITLE_BUTTONS.quickDuel)) state.hoveredButton = 'quickDuel';
      else if (inRect(px, py, TITLE_BUTTONS.puzzles)) state.hoveredButton = 'puzzles';
      canvas.style.cursor = state.hoveredButton ? 'pointer' : 'default';
      return;
    }
    if (state.screen === 'victory') {
      VICTORY_BUTTONS.rewardRects.forEach((r, i) => { if (inRect(px, py, r)) state.hoveredButton = `reward-${i}`; });
      if (inRect(px, py, VICTORY_BUTTONS.nextStation)) state.hoveredButton = 'nextStation';
      else if (inRect(px, py, VICTORY_BUTTONS.replay)) state.hoveredButton = 'replay';
      canvas.style.cursor = state.hoveredButton ? 'pointer' : 'default';
      return;
    }
    if (state.screen === 'defeat') {
      if (inRect(px, py, DEFEAT_BUTTONS.rematch)) state.hoveredButton = 'rematch';
      else if (inRect(px, py, DEFEAT_BUTTONS.newTour)) state.hoveredButton = 'newTour';
      canvas.style.cursor = state.hoveredButton ? 'pointer' : 'default';
      return;
    }
    if (state.showRules) { canvas.style.cursor = 'pointer'; return; }

    const prev = state.hoveredHandIndex;
    state.hoveredHandIndex = state.dragging ? -1 : hitHandCard(px, py);
    if (state.hoveredHandIndex >= 0 && state.hoveredHandIndex !== prev) audio.playHoverBrush();
    state.hoveredSlot = hitPlayerSlot(px, py);
    state.hoveredFirebox = inRect(px, py, LAYOUT.fireboxRect);
    state.hoveredEndTurn = inRect(px, py, LAYOUT.endTurnRect);

    const active = state.hoveredHandIndex >= 0 || state.hoveredEndTurn ||
      (state.selectedHandIndex >= 0 && (state.hoveredSlot >= 0 || state.hoveredFirebox)) ||
      inCircle(px, py, LAYOUT.rulesBtn) || inCircle(px, py, LAYOUT.audioBtn) || inCircle(px, py, LAYOUT.undoBtn);
    canvas.style.cursor = state.dragging ? 'grabbing' : active ? 'pointer' : 'default';
  };

  canvas.addEventListener('pointermove', (ev) => {
    const p = toCanvas(ev);
    if (state.dragging) {
      const dx = p.x - state.dragging.x;
      state.dragging.x = p.x; state.dragging.y = p.y;
      state.dragging.rot = Math.max(-0.26, Math.min(0.26, dx * 0.015));
      state.dragging.moved = state.dragging.moved || Math.hypot(p.x - state.dragging.startX, p.y - state.dragging.startY) > 10;
    }
    updateHover(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (ev) => {
    canvas.focus();
    const p = toCanvas(ev);
    resumeIfStatic();

    if (ev.button === 2) {
      if (state.screen === 'play' && !state.showRules) {
        const hiR = hitHandCard(p.x, p.y);
        if (hiR >= 0) attemptStoke(hiR);
      }
      return;
    }

    if (state.screen === 'title') {
      if (inRect(p.x, p.y, TITLE_BUTTONS.playTour)) {
        audio.playCardSnap();
        startMatch(state, { mode: 'tour', stationIndex: state.tourCleared % state.rivals.length });
        state.player.hand.forEach((c, i) => anim.dealHand(c, i));
      } else if (inRect(p.x, p.y, TITLE_BUTTONS.quickDuel)) {
        audio.playCardSnap();
        startMatch(state, { mode: 'quick', stationIndex: 3, seedOffset: Math.floor(state.time * 100) });
        state.player.hand.forEach((c, i) => anim.dealHand(c, i));
      } else if (inRect(p.x, p.y, TITLE_BUTTONS.puzzles)) {
        audio.playCardSnap();
        startPuzzle(state, 0);
      }
      return;
    }

    if (state.screen === 'victory') {
      const choices = state.rewardChoices.length ? state.rewardChoices : state.allPasses.slice(0, 3);
      for (let i = 0; i < VICTORY_BUTTONS.rewardRects.length; i++) {
        if (inRect(p.x, p.y, VICTORY_BUTTONS.rewardRects[i])) {
          const picked = choices[i % choices.length];
          if (picked && !state.passes.some((x) => x.id === picked.id)) state.passes.push(picked);
          audio.playCouplerClink(3);
          if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex + 1);
          else startMatch(state, { mode: state.mode, stationIndex: (state.stationIndex + 1) % state.rivals.length, keepScore: true });
          return;
        }
      }
      if (inRect(p.x, p.y, VICTORY_BUTTONS.nextStation)) {
        const picked = choices[1] || choices[0];
        if (picked && !state.passes.some((x) => x.id === picked.id)) state.passes.push(picked);
        audio.playCardSnap();
        if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex + 1);
        else startMatch(state, { mode: state.mode, stationIndex: (state.stationIndex + 1) % state.rivals.length, keepScore: true });
      } else if (inRect(p.x, p.y, VICTORY_BUTTONS.replay)) {
        audio.playCardSnap();
        if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex);
        else startMatch(state, { mode: state.mode, stationIndex: state.stationIndex });
      }
      return;
    }

    if (state.screen === 'defeat') {
      if (inRect(p.x, p.y, DEFEAT_BUTTONS.rematch)) {
        audio.playCardSnap();
        if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex);
        else startMatch(state, { mode: state.mode, stationIndex: state.stationIndex });
      } else if (inRect(p.x, p.y, DEFEAT_BUTTONS.newTour)) {
        audio.playCardSnap();
        state.screen = 'title';
      }
      return;
    }

    if (state.showRules) { state.showRules = false; return; }
    if (inCircle(p.x, p.y, LAYOUT.rulesBtn)) { state.showRules = !state.showRules; return; }
    if (inCircle(p.x, p.y, LAYOUT.audioBtn)) { state.muted = !state.muted; audio.setMuted(state.muted); return; }
    if (inCircle(p.x, p.y, LAYOUT.undoBtn)) { if (popUndoSnapshot(state)) audio.playCardFlip(); return; }
    if (inRect(p.x, p.y, LAYOUT.endTurnRect)) { resolveEndTurn(state, hooks); return; }

    const hi = hitHandCard(p.x, p.y);
    if (hi >= 0) {
      state.dragging = { handIndex: hi, card: state.player.hand[hi], startX: p.x, startY: p.y, x: p.x, y: p.y, rot: 0, moved: false };
      audio.playHoverBrush();
      return;
    }

    if (state.selectedHandIndex >= 0) {
      const slot = hitPlayerSlot(p.x, p.y);
      if (slot >= 0) { attemptPlay(state.selectedHandIndex, slot); return; }
      if (inRect(p.x, p.y, LAYOUT.fireboxRect)) attemptStoke(state.selectedHandIndex);
    }
  });

  window.addEventListener('pointerup', (ev) => {
    if (!state.dragging) return;
    const p = toCanvas(ev), d = state.dragging;
    state.dragging = null;
    if (!d.moved) { state.selectedHandIndex = state.selectedHandIndex === d.handIndex ? -1 : d.handIndex; return; }
    const slot = hitPlayerSlot(p.x, p.y);
    if (slot >= 0) attemptPlay(d.handIndex, slot);
    else if (inRect(p.x, p.y, LAYOUT.fireboxRect)) attemptStoke(d.handIndex);
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    resumeIfStatic();
    if (key === 'm') { state.muted = !state.muted; audio.setMuted(state.muted); return; }
    if (key === '?' || key === 'h') { if (state.screen === 'play') state.showRules = !state.showRules; return; }
    if (key === 'escape') {
      state.dragging = null;
      if (state.showRules) state.showRules = false;
      else if (state.selectedHandIndex >= 0) state.selectedHandIndex = -1;
      else if (state.screen !== 'title') state.screen = 'title';
      return;
    }
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
      ev.preventDefault(); audio.playCardSnap();
      startMatch(state, { mode: 'tour', stationIndex: state.tourCleared % state.rivals.length });
      return;
    }
    if (state.screen === 'victory' && (key === 'enter' || key === ' ')) {
      ev.preventDefault();
      const choices = state.rewardChoices.length ? state.rewardChoices : state.allPasses.slice(0, 3);
      const picked = choices[1] || choices[0];
      if (picked && !state.passes.some((x) => x.id === picked.id)) state.passes.push(picked);
      if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex + 1);
      else startMatch(state, { mode: state.mode, stationIndex: (state.stationIndex + 1) % state.rivals.length, keepScore: true });
      return;
    }
    if (state.screen === 'defeat' && (key === 'enter' || key === ' ' || key === 'r')) {
      ev.preventDefault();
      if (state.mode === 'puzzle') startPuzzle(state, state.puzzleIndex);
      else startMatch(state, { mode: state.mode, stationIndex: state.stationIndex });
      return;
    }
    if (state.screen !== 'play' || state.showRules) return;
    if (key >= '1' && key <= '6') {
      const idx = Number(key) - 1;
      if (idx < state.player.hand.length) { state.selectedHandIndex = state.selectedHandIndex === idx ? -1 : idx; audio.playHoverBrush(); }
      return;
    }
    const slotMap = { q: 0, w: 1, e: 2, r: 3 };
    if (key in slotMap && state.selectedHandIndex >= 0) { attemptPlay(state.selectedHandIndex, slotMap[key]); return; }
    if (key === 'f' && state.selectedHandIndex >= 0) { attemptStoke(state.selectedHandIndex); return; }
    if (key === 'u') { if (popUndoSnapshot(state)) audio.playCardFlip(); return; }
    if (key === ' ' || key === 'enter') { ev.preventDefault(); state.dragging = null; resolveEndTurn(state, hooks); }
  });
}

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function inCircle(px, py, c) {
  return Math.hypot(px - c.x, py - c.y) <= c.r + 3;
}
