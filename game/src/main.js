// GRAND EXPRESS — Entry point, RAF loop, texture pre-bake, and module orchestration.
// Outline-first import order: rules -> combos -> ai -> tableRenderer -> cardArt -> anim -> screens -> audio -> input -> state -> shots.

import { playCardToSlot, resolveEndTurn, stokeCardIntoFirebox } from './rules.js';
import { evaluateTrackCombos } from './combos.js';
import { planRivalTelegraph } from './ai.js';
import { getTableBackdrop, renderPlayTable } from './tableRenderer.js';
import { getCardBackCanvas } from './cardArt.js';
import { createAnimator } from './anim.js';
import {
  renderDefeatScreen,
  renderRulesOverlay,
  renderTitleScreen,
  renderVictoryScreen,
} from './screens.js';
import { createAudioEngine } from './audio.js';
import { bindInput } from './input.js';
import { createInitialState, LAYOUT } from './state.js';
import { applyDeterministicShot } from './shots.js';

function bootGrandExpress() {
  const canvas = document.getElementById('express-table');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Pre-bake physical mahogany & baize textures once at startup
  getTableBackdrop();
  getCardBackCanvas(LAYOUT.deckRect.w, LAYOUT.deckRect.h);

  const state = createInitialState(19281218);
  const anim = createAnimator();
  const audio = createAudioEngine();

  const hooks = {
    onDeal(card, idx) {
      anim.spawnDeal(card, idx);
      audio.dealSlide();
    },
    onPlace(card, slotIndex, combos) {
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      const cy = LAYOUT.playerRowY + LAYOUT.slotH / 2;
      audio.cardSnap();
      anim.triggerShake(3.2);
      anim.spawnSparks(cx, cy, '#FCE49C', 14);
      if (combos.cascadeCount >= 2) {
        audio.couplerClink(combos.cascadeCount);
        anim.spawnFloater(cx, LAYOUT.playerRowY - 12, `CASCADE ×${combos.cascadeCount}!`, '#FCE49C');
      }
      if (combos.straightLen >= 3) {
        anim.spawnFloater(620, 318, `STRAIGHT +${combos.straightBonus}!`, '#F59B42');
      }
    },
    onRivalPlace(card, slotIndex) {
      anim.triggerFlip(`rival-${slotIndex}`);
      audio.cardFlip();
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      anim.spawnSparks(cx, LAYOUT.rivalRowY + LAYOUT.slotH / 2, '#E85D47', 12);
    },
    onUncouple(slotIndex) {
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      anim.spawnSparks(cx, LAYOUT.rivalRowY + LAYOUT.slotH / 2, '#28A06F', 18);
      anim.spawnFloater(cx, LAYOUT.rivalRowY + 40, 'UNCOUPLED!', '#66E3A8');
      audio.couplerClink(4);
    },
    onStoke(card, steamGain, coalGain) {
      audio.stokeCoal();
      anim.triggerShake(2.4);
      anim.spawnSparks(134, 376, '#E86A2C', 18);
      anim.spawnFloater(134, 326, `+${steamGain} STEAM · +${coalGain} COAL`, '#FFBE6B');
    },
    onClash(side, attack, result) {
      if (attack <= 0) return;
      audio.clashHit();
      anim.triggerShake(result.hullDamage >= 6 ? 5.2 : 3.0);
      if (side === 'player') {
        anim.spawnFloater(508, 72, `-${result.hullDamage} HULL`, '#F2D388');
      } else {
        anim.spawnFloater(160, 628, `-${result.hullDamage} HULL`, '#F78A74');
      }
    },
    onVictory() {
      anim.seedVictoryRibbons(false);
      audio.victoryFlourish();
    },
    onDefeat() {
      audio.defeatToll();
    },
    onResumeLoop() {
      lastTs = performance.now();
      requestAnimationFrame(frame);
    },
  };

  bindInput(canvas, state, anim, audio, hooks);

  // Support deterministic ?shot=1..4 capture states directly from URL query
  const params = new URLSearchParams(window.location.search);
  const shotParam = Number(params.get('shot'));
  if (shotParam >= 1 && shotParam <= 4) {
    applyDeterministicShot(state, anim, shotParam);
  }

  let lastTs = performance.now();

  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (!state.isStaticShot) {
      state.time += dt;
      anim.update(dt, state);
      if (state.toast) {
        state.toast.alpha -= dt * 0.9;
        if (state.toast.alpha <= 0) state.toast = null;
      }
    }

    if (state.screen === 'title') {
      renderTitleScreen(ctx, state);
    } else {
      renderPlayTable(ctx, state, anim);
      if (state.screen === 'victory') {
        renderVictoryScreen(ctx, state, anim);
      } else if (state.screen === 'defeat') {
        renderDefeatScreen(ctx, state);
      } else if (state.showRules) {
        renderRulesOverlay(ctx);
      }
    }

    if (!state.isStaticShot) {
      requestAnimationFrame(frame);
    }
  }

  // Expose lightweight debug hooks for local testing
  window.__GRAND_EXPRESS__ = {
    state,
    playCardToSlot,
    stokeCardIntoFirebox,
    resolveEndTurn,
    evaluateTrackCombos,
    planRivalTelegraph,
  };

  frame(lastTs);
}

bootGrandExpress();
