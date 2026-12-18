// GRAND EXPRESS — Readable, counterable Rival Conductor AI & Dispatch Telegraph planner.

import { evaluateTrackCombos } from './combos.js';
import { ROMAN } from './state.js';

export function planRivalTelegraph(state) {
  const rival = state.rival;
  if (!rival.hand.length) return null;

  const persona = state.rivalMeta.ai || { aggro: 1, armor: 1, disrupt: 1, cascade: 1.2 };
  const budget = Math.min(8, 3 + Math.floor((state.turn + 1) / 2) + (state.stationIndex >= 5 ? 1 : 0));

  let best = null;
  let bestScore = -Infinity;

  for (let hi = 0; hi < rival.hand.length; hi++) {
    const card = rival.hand[hi];
    if (card.cost > budget + 1) continue;

    for (let slot = 0; slot < 4; slot++) {
      const simTrack = rival.track.slice();
      const replacing = simTrack[slot];
      simTrack[slot] = card;
      const evalAfter = evaluateTrackCombos(simTrack, []);

      let score = evalAfter.totalStrike * 2.1 * persona.aggro;
      score += evalAfter.totalArmor * 1.4 * persona.armor;
      score += evalAfter.cascadeCount * 5.0 * persona.cascade;
      score += evalAfter.straightLen >= 3 ? 11 : 0;
      if (evalAfter.hasEndPair) score += 5;

      // Prefer empty slots unless replacing a much weaker carriage
      if (!replacing) score += 6.5;
      else if ((replacing.power || 0) >= (card.power || 0)) score -= 8;

      // Counter player's strong track lane
      const playerOpposite = state.player.track[slot];
      if (playerOpposite && card.keyword === 'UNCOUPLE') {
        score += 12 * persona.disrupt;
      }
      if (playerOpposite && card.suit === 'brake') {
        score += 4 * persona.armor;
      }
      if (!playerOpposite && card.suit === 'steam') {
        score += 3 * persona.aggro;
      }

      if (score > bestScore) {
        bestScore = score;
        best = {
          handIndex: hi,
          card,
          slot,
          counterTip: buildCounterTip(card, slot, state),
        };
      }
    }
  }

  if (!best) {
    const card = rival.hand[0];
    const emptySlot = rival.track.findIndex((c) => !c);
    const slot = emptySlot >= 0 ? emptySlot : 0;
    best = {
      handIndex: 0,
      card,
      slot,
      counterTip: buildCounterTip(card, slot, state),
    };
  }

  return best;
}

function buildCounterTip(card, slot, state) {
  const sName = ROMAN[slot];
  if (card.keyword === 'PIERCE') {
    return `UNCOUPLE SLOT ${sName} OR OUTRACE`;
  }
  if (card.keyword === 'UNCOUPLE' || card.keyword === 'HIJACK') {
    return `KEEP KEY CAR OUT OF SLOT ${sName}`;
  }
  if (card.suit === 'steam' || (card.power || 0) >= 5) {
    return `GUARD SLOT ${sName} WITH BRAKE`;
  }
  if (card.suit === 'signal') {
    return `BREAK CASCADE AT SLOT ${sName}`;
  }
  if (state.rival.track[slot]) {
    return `STRIKE BEFORE SLOT ${sName} LOCKS`;
  }
  return `CLAIM SLOT ${sName} OR BUILD CASCADE`;
}

export function executeRivalTurn(state, hooks = {}) {
  const rival = state.rival;
  let plan = state.rivalTelegraph;

  // Verify telegraphed card is still in rival hand by uid (survives Undo cloning!)
  let hi = plan?.card ? rival.hand.findIndex((c) => c.uid === plan.card.uid) : -1;
  if (!plan || hi < 0) {
    plan = planRivalTelegraph(state);
    hi = plan?.card ? rival.hand.findIndex((c) => c.uid === plan.card.uid) : -1;
  }
  if (!plan) return { playedCard: null, slot: -1 };

  if (hi >= 0) rival.hand.splice(hi, 1);

  const slot = plan.slot;
  if (rival.track[slot]) {
    rival.discard.push(rival.track[slot]);
  }
  const placed = {
    ...plan.card,
    playedTurn: state.turn,
    slotIndex: slot,
  };
  rival.track[slot] = placed;

  // Rival arrival effects
  if ((placed.keyword === 'UNCOUPLE' || placed.keyword === 'HIJACK') && state.player.track[slot]) {
    const knocked = state.player.track[slot];
    state.player.track[slot] = null;
    if (placed.keyword === 'HIJACK' && rival.hand.length < 5) rival.hand.push({ ...knocked, uid: `rhj-${state.turn}-${slot}` });
    else state.player.discard.push(knocked);
    state.log.unshift(`Rival ${placed.keyword === 'HIJACK' ? 'hijacked' : 'uncoupled'} your ${knocked.name} in Slot ${ROMAN[slot]}!`);
  } else if (placed.keyword === 'REPAIR') {
    rival.hull = Math.min(rival.maxHull, rival.hull + 2);
  }

  if (hooks.onRivalPlace) {
    hooks.onRivalPlace(placed, slot);
  }

  return { playedCard: placed, slot };
}
