// GRAND EXPRESS — Entry point, offline art loader, RAF loop, and module orchestration.

import { playCardToSlot, resolveEndTurn, stokeCardIntoFirebox } from './rules.js';
import { evaluateTrackCombos } from './combos.js';
import { planRivalTelegraph } from './ai.js';
import { CardAnimator } from './cardAnimator.js';
import { ExpressSoundEngine } from './soundEngine.js';
import { preloadCardAssets, renderCardBack } from './cardRenderer.js';
import { getTableBackdrop, renderPlayTable } from './tableRenderer.js';
import {
  renderDefeatScreen,
  renderRulesOverlay,
  renderTitleScreen,
  renderVictoryScreen,
} from './screens.js';
import { bindInput } from './input.js';
import { createInitialState, LAYOUT } from './state.js';
import { loadTourScenario } from './tourScenarios.js';

export async function bootGrandExpress() {
  const canvas = document.getElementById('express-table');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Pre-load local 1928 Art-Deco painted assets & pre-bake baize texture
  await preloadCardAssets();
  getTableBackdrop();
  renderCardBack(LAYOUT.deckRect.w, LAYOUT.deckRect.h);

  const state = createInitialState(19281218);
  const anim = new CardAnimator();
  const audio = new ExpressSoundEngine();
  let lastTs = performance.now();

  const hooks = {
    onDeal(card, idx) {
      anim.dealHand(card, idx);
      audio.playDealSlide();
    },
    onPlace(card, slotIndex, combos) {
      anim.slideCardToSlot(card, slotIndex);
      audio.playCardSnap();
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      if (combos.cascadeCount >= 2) {
        audio.playCouplerClink(combos.cascadeCount);
        anim.spawnFloater(cx, LAYOUT.playerRowY - 12, `CASCADE ×${combos.cascadeCount}!`, '#FCE49C');
      }
      if (combos.straightLen >= 3) {
        anim.spawnFloater(590, 314, `STRAIGHT +${combos.straightBonus}!`, '#FFAE52');
      }
    },
    onRivalPlace(card, slotIndex) {
      anim.flipManifestCard(`rival-${slotIndex}`);
      audio.playCardFlip();
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      anim.spawnClashSparks(cx, LAYOUT.rivalRowY + LAYOUT.slotH / 2, '#FF5D47', 14);
    },
    onUncouple(slotIndex) {
      const cx = LAYOUT.slotsX[slotIndex] + LAYOUT.slotW / 2;
      anim.spawnClashSparks(cx, LAYOUT.rivalRowY + LAYOUT.slotH / 2, '#34C98E', 20);
      anim.spawnFloater(cx, LAYOUT.rivalRowY + 42, 'UNCOUPLED!', '#66F0B4');
      audio.playCouplerClink(4);
    },
    onStoke(card, steamGain, coalGain) {
      audio.playStokeCoal();
      anim.snapIntoTrack(129, 360, '#FF7B38');
      anim.spawnFloater(129, 316, `+${steamGain} STEAM · +${coalGain} COAL`, '#FFBE6B', 15);
    },
    onClash(side, attack, result) {
      if (attack <= 0) return;
      audio.playClashImpact();
      anim.shakeMag = Math.max(anim.shakeMag, result.hullDamage >= 6 ? 5.5 : 3.2);
      if (side === 'player') anim.spawnFloater(490, 74, `-${result.hullDamage}`, '#FF7B54', 26);
      else anim.spawnFloater(148, 636, `-${result.hullDamage}`, '#FF6B4A', 24);
    },
    onVictory() {
      anim.launchVictoryFlourish(false);
      audio.playVictoryFlourish();
    },
    onDefeat() {
      audio.playDefeatToll();
    },
    onResumeLoop() {
      lastTs = performance.now();
      requestAnimationFrame(frame);
    },
  };

  bindInput(canvas, state, anim, audio, hooks);

  const params = new URLSearchParams(window.location.search);
  const shotParam = Number(params.get('shot'));
  if (shotParam >= 1 && shotParam <= 4) {
    loadTourScenario(state, anim, shotParam);
  }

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
      if (state.screen === 'victory') renderVictoryScreen(ctx, state, anim);
      else if (state.screen === 'defeat') renderDefeatScreen(ctx, state);
      else if (state.showRules) renderRulesOverlay(ctx);
    }

    if (!state.isStaticShot) requestAnimationFrame(frame);
  }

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
