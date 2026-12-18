// GRAND EXPRESS — Core turn resolution, coupling, Firebox stoking, and clash rules.

import { evaluateTrackCombos } from './combos.js';
import { executeRivalTurn, planRivalTelegraph } from './ai.js';
import { drawFromDeck, nextRand, pushUndoSnapshot, ROMAN } from './state.js';

export function hasPass(state, passId) {
  return state.passes.some((p) => p.id === passId);
}

export function canPlayCard(state, card) {
  if (!card || state.phase !== 'play') return false;
  return state.player.steam >= card.cost;
}

export function playCardToSlot(state, handIndex, slotIndex, hooks = {}) {
  if (state.phase !== 'play') return { ok: false, reason: 'Wait for your turn.' };
  const card = state.player.hand[handIndex];
  if (!card) return { ok: false, reason: 'Select a carriage first.' };
  if (slotIndex < 0 || slotIndex > 3) return { ok: false, reason: 'Pick Track Slot I to IV.' };
  if (state.player.steam < card.cost) {
    return { ok: false, reason: `Needs ${card.cost} Steam — stoke a card into the Firebox!` };
  }

  pushUndoSnapshot(state);

  state.player.steam -= card.cost;
  state.player.hand.splice(handIndex, 1);

  const replaced = state.player.track[slotIndex];
  if (replaced) {
    state.player.discard.push(replaced);
  }

  const coalBuff = state.player.hotCoal || 0;
  state.player.hotCoal = 0;

  const placed = {
    ...card,
    hotCoal: coalBuff,
    playedTurn: state.turn,
    slotIndex,
  };
  state.player.track[slotIndex] = placed;
  state.stats.cardsPlayed += 1;
  state.selectedHandIndex = -1;

  // Immediate card arrival triggers
  let effectNote = `${card.name} coupled to Slot ${ROMAN[slotIndex]}`;
  if (coalBuff > 0) effectNote += ` (+${coalBuff} Coal)`;

  if (card.draw > 0) {
    for (let i = 0; i < card.draw && state.player.hand.length < 6; i++) {
      const drawn = drawFromDeck(state.player, state.rng);
      if (drawn && hooks.onDeal) hooks.onDeal(drawn, state.player.hand.length - 1);
    }
    effectNote = `${card.name}: drew ${card.draw}`;
  }

  if (card.gainSteam > 0) {
    state.player.steam = Math.min(state.player.maxSteam + 2, state.player.steam + card.gainSteam);
  }

  if (card.keyword === 'UNCOUPLE') {
    const foeCard = state.rival.track[slotIndex];
    if (foeCard) {
      state.rival.track[slotIndex] = null;
      state.rival.discard.push(foeCard);
      state.score += 120;
      effectNote = `Uncoupled rival ${foeCard.name} from Slot ${ROMAN[slotIndex]}!`;
      if (hooks.onUncouple) hooks.onUncouple(slotIndex, foeCard);
    }
  } else if (card.keyword === 'HIJACK') {
    const foeCard = state.rival.track[slotIndex];
    if (foeCard) {
      state.rival.track[slotIndex] = null;
      if (state.player.hand.length < 6) {
        state.player.hand.push({ ...foeCard, uid: `hj-${state.turn}-${state.stats.cardsPlayed}`, cost: Math.max(0, foeCard.cost - 1) });
      } else {
        state.player.discard.push(foeCard);
      }
      state.score += 180;
      effectNote = `Hijacked ${foeCard.name} into your hand!`;
      if (hooks.onUncouple) hooks.onUncouple(slotIndex, foeCard);
    }
  } else if (card.keyword === 'REPAIR') {
    state.player.hull = Math.min(state.player.maxHull, state.player.hull + 3);
    effectNote = `${card.name}: repaired +3 Hull`;
  }

  const combos = evaluateTrackCombos(state.player.track, state.passes);
  state.playerCombos = combos;
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  if (combos.cascadeCount > state.stats.bestCascade) {
    state.stats.bestCascade = combos.cascadeCount;
  }

  if (combos.cascadeCount >= 2) {
    state.score += combos.cascadeCount * 65;
  }
  if (combos.straightLen >= 3) {
    state.score += combos.straightLen * 90;
  }

  state.lastBanner = combos.headline || effectNote;
  state.log.unshift(effectNote);
  if (state.log.length > 8) state.log.pop();

  if (hooks.onPlace) hooks.onPlace(placed, slotIndex, combos);
  return { ok: true, placed, combos, note: effectNote };
}

export function stokeCardIntoFirebox(state, handIndex, hooks = {}) {
  if (state.phase !== 'play') return { ok: false, reason: 'Wait for your turn.' };
  const card = state.player.hand[handIndex];
  if (!card) return { ok: false, reason: 'Pick a card to feed the Firebox.' };
  if (state.player.stokedThisTurn >= (hasPass(state, 'double_shovel') ? 2 : 1)) {
    return { ok: false, reason: 'Firebox already stoked this turn.' };
  }

  pushUndoSnapshot(state);

  state.player.hand.splice(handIndex, 1);
  state.player.discard.push(card);
  state.player.stokedThisTurn += 1;

  const steamGain = card.rank >= 6 ? 2 : 1;
  const coalGain = hasPass(state, 'anthracite') ? 3 : 2;
  state.player.steam = Math.min(state.player.maxSteam + 2, state.player.steam + steamGain);
  state.player.hotCoal = (state.player.hotCoal || 0) + coalGain;
  state.selectedHandIndex = -1;
  state.stats.cardsStoked += 1;
  state.score += 40;

  const note = `Stoked ${card.name} -> +${steamGain} Steam & +${coalGain} Hot Coal`;
  state.lastBanner = note;
  state.log.unshift(note);
  if (state.log.length > 8) state.log.pop();

  if (hooks.onStoke) hooks.onStoke(card, steamGain, coalGain);
  return { ok: true, steamGain, coalGain, note };
}

function applyDamage(target, amount, pierce) {
  let remaining = Math.max(0, amount);
  let absorbed = 0;
  if (!pierce && target.armor > 0) {
    absorbed = Math.min(target.armor, remaining);
    target.armor -= absorbed;
    remaining -= absorbed;
  }
  target.hull = Math.max(0, target.hull - remaining);
  return { hullDamage: remaining, absorbed };
}

export function resolveEndTurn(state, hooks = {}) {
  if (state.phase !== 'play') return { ok: false };

  const playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.playerCombos = playerCombos;

  // Step 1: Player armor & fare accrual
  state.player.armor = Math.min(18, playerCombos.totalArmor + (hasPass(state, 'brass_plate') ? 2 : 0));
  if (playerCombos.totalFare > 0) {
    state.score += playerCombos.totalFare * 85;
  }

  // Step 2: Player Track fires at Rival
  const rivalCombosBefore = evaluateTrackCombos(state.rival.track, []);
  const playerAttack = playerCombos.totalStrike;
  const dealt = applyDamage(state.rival, playerAttack, playerCombos.totalPierce);
  state.stats.damageDealt += dealt.hullDamage;
  state.score += dealt.hullDamage * 45 + (playerCombos.cascadeCount >= 2 ? 120 : 0);

  if (hooks.onClash) {
    hooks.onClash('player', playerAttack, dealt, playerCombos);
  }

  // Check immediate player victory
  if (state.rival.hull <= 0) {
    finishVictory(state, playerCombos, hooks);
    return { ok: true, outcome: 'victory' };
  }

  // Step 3: Rival executes its telegraphed play & fires back
  const rivalAction = executeRivalTurn(state, hooks);
  const rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.rivalCombos = rivalCombos;
  state.rival.armor = Math.min(16, rivalCombos.totalArmor);

  const rivalAttack = rivalCombos.totalStrike;
  const taken = applyDamage(state.player, rivalAttack, rivalCombos.totalPierce);
  if (taken.hullDamage > 0 && rivalAction.playedCard) {
    state.lastFatalCandidate = {
      card: rivalAction.playedCard,
      damage: taken.hullDamage,
      slot: rivalAction.slot,
    };
  } else if (taken.hullDamage > 0) {
    const strongest = state.rival.track
      .filter(Boolean)
      .sort((a, b) => (b.power || 0) - (a.power || 0))[0];
    if (strongest) {
      state.lastFatalCandidate = {
        card: strongest,
        damage: taken.hullDamage,
        slot: strongest.slotIndex ?? 0,
      };
    }
  }

  if (hooks.onClash) {
    hooks.onClash('rival', rivalAttack, taken, rivalCombos);
  }

  // Check defeat (or puzzle fail after turn 1)
  if (state.player.hull <= 0 || (state.mode === 'puzzle' && state.turn >= state.puzzleMaxTurns)) {
    finishDefeat(state, hooks);
    return { ok: true, outcome: 'defeat' };
  }

  // Step 4: Advance turn, age carriages (wear-down oldest if board full), refill Steam & Hands
  state.turn += 1;
  state.player.maxSteam = Math.min(8, 3 + Math.floor((state.turn + 1) / 2) + (hasPass(state, 'turbo_boiler') ? 1 : 0));
  state.player.steam = state.player.maxSteam;
  state.player.stokedThisTurn = 0;

  // Wear down 1 oldest carriage on each side if 4 slots are packed so boards stay fluid
  wearFullTrack(state.player, state.turn);
  wearFullTrack(state.rival, state.turn);

  // Refill player hand back to 5
  const handTarget = hasPass(state, 'royal_manifest') ? 6 : 5;
  while (state.player.hand.length < handTarget) {
    const drawn = drawFromDeck(state.player, state.rng);
    if (!drawn) break;
    if (hooks.onDeal) hooks.onDeal(drawn, state.player.hand.length - 1);
  }

  // Refill rival hand back to 4 and reveal Manifest cards
  while (state.rival.hand.length < 4) {
    const drawn = drawFromDeck(state.rival, state.rng);
    if (!drawn) break;
  }
  state.rivalRevealedCount = Math.min(hasPass(state, 'night_lamp') || hasPass(state, 'master_key') ? 3 : 2, state.rival.hand.length);

  // Plan and telegraph rival's next move so the player can read & counter it
  state.rivalTelegraph = planRivalTelegraph(state);
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.undoStack = [];

  const summary = `Turn ${state.turn}: You hit ${dealt.hullDamage} · Rival hit ${taken.hullDamage}`;
  state.lastBanner = summary;
  state.log.unshift(summary);
  if (state.log.length > 8) state.log.pop();

  if (hooks.onNewTurn) hooks.onNewTurn(state.turn);
  return { ok: true, outcome: 'continue', rivalCombosBefore };
}

function wearFullTrack(side, turn) {
  const filled = side.track.filter(Boolean);
  if (filled.length < 4) return;
  let oldestIdx = 0;
  let oldestTurn = Infinity;
  for (let i = 0; i < 4; i++) {
    const c = side.track[i];
    if (c && (c.playedTurn || 0) < oldestTurn) {
      oldestTurn = c.playedTurn || 0;
      oldestIdx = i;
    }
  }
  if (turn - oldestTurn >= 2) {
    side.discard.push(side.track[oldestIdx]);
    side.track[oldestIdx] = null;
  }
}

function finishVictory(state, combos, hooks) {
  state.dragging = null;
  state.phase = 'victory';
  state.screen = 'victory';
  state.score += state.player.hull * 35 + 400;
  state.winningCards = state.player.track.filter(Boolean).slice(0, 3);
  while (state.winningCards.length < 3 && state.player.hand.length > 0) {
    state.winningCards.push(state.player.hand[state.winningCards.length % state.player.hand.length]);
  }
  if (state.mode === 'tour') {
    state.tourCleared = Math.max(state.tourCleared, state.stationIndex + 1);
  }
  if (state.mode === 'puzzle') {
    state.puzzlesSolved.add(state.puzzleIndex);
  }
  state.rewardChoices = pickRewardPasses(state);
  if (hooks.onVictory) hooks.onVictory(combos);
}

function finishDefeat(state, hooks) {
  state.dragging = null;
  state.phase = 'defeat';
  state.screen = 'defeat';
  if (!state.lastFatalCandidate) {
    const fallback = state.rival.track.find(Boolean) || state.rival.hand[0] || state.catalog[0];
    state.lastFatalCandidate = {
      card: fallback,
      damage: fallback?.power || 6,
      slot: 2,
    };
  }
  if (hooks.onDefeat) hooks.onDefeat(state.lastFatalCandidate);
}

function pickRewardPasses(state) {
  const owned = new Set(state.passes.map((p) => p.id));
  const pool = state.allPasses.filter((p) => !owned.has(p.id));
  const out = [];
  const copy = pool.slice();
  while (out.length < 3 && copy.length > 0) {
    const idx = Math.floor(nextRand(state.rng) * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}
