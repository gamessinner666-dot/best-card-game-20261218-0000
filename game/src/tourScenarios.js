// GRAND EXPRESS — Continental Tour showcase & challenge scenario loader.

import { evaluateTrackCombos } from './combos.js';
import { ROMAN } from './state.js';

export function loadTourScenario(state, anim, scenarioId) {
  state.isStaticShot = true;
  state.time = 1.25;
  state.stationIndex = 3; // Station IV · Vienna vs Baron V. Kronos
  state.rivalMeta = state.rivals[3];
  state.tourCleared = 3;

  const cat = state.catalog;
  state.turn = 5;
  state.score = 1840;
  state.passes = [state.allPasses[0], state.allPasses[9]]; // Turbo Boiler + Velvet Ticket
  state.stats = { cardsPlayed: 12, cardsStoked: 3, bestCascade: 4, damageDealt: 19 };

  // Coherent high-tension Turn-5 clash: SWITCH LOCK snaps into Slot IV to complete
  // a 2-3-4-5 Full Straight & Cascade ×4, swinging the duel right before Baron's Ironclad Ram!
  const snapCard = { ...pick(cat, 'signal', 2, 'pt-3'), slotIndex: 3 };
  state.player = {
    hull: 15, maxHull: 30, armor: 4,
    steam: 4, maxSteam: 6, hotCoal: 0, stokedThisTurn: 0,
    deck: cat.slice(0, 14).map((c, i) => ({ ...c, uid: `sd-${i}` })),
    discard: cat.slice(14, 20).map((c, i) => ({ ...c, uid: `sdis-${i}` })),
    track: [
      { ...pick(cat, 'steam', 4, 'pt-0'), hotCoal: 2, slotIndex: 0 }, // BOILER RAM (Rank 4)
      { ...pick(cat, 'signal', 3, 'pt-1'), slotIndex: 1 },            // SEMAPHORE (Rank 3)
      { ...pick(cat, 'salon', 5, 'pt-2'), slotIndex: 2 },             // SLEEPER CAR (Rank 5)
      snapCard,                                                        // SWITCH LOCK (Rank 2, mid-snap!)
    ],
    hand: [
      pick(cat, 'brake', 4, 'ph-0'),   // STEEL BUFFER
      pick(cat, 'steam', 7, 'ph-1'),   // ALPINE ENGINE
      pick(cat, 'salon', 3, 'ph-3'),   // VELVET SALON
      pick(cat, 'brake', 6, 'ph-4'),   // MAIL ARMOR
    ],
  };

  state.rival = {
    hull: 24, maxHull: 30, armor: 4,
    deck: cat.slice(24, 36).map((c, i) => ({ ...c, uid: `rd-${i}` })),
    discard: cat.slice(36, 41).map((c, i) => ({ ...c, uid: `rdis-${i}` })),
    track: [
      { ...pick(cat, 'steam', 2, 'rt-0'), slotIndex: 0 },  // COAL TENDER
      { ...pick(cat, 'brake', 3, 'rt-1'), slotIndex: 1 },  // IRON GUARD
      null,                                                 // Slot III — Vivid IRONCLAD RAM incoming!
      { ...pick(cat, 'signal', 4, 'rt-3'), slotIndex: 3 }, // TELEGRAPH
    ],
    hand: [
      pick(cat, 'steam', 6, 'rh-0'),   // IRONCLAD RAM
      pick(cat, 'salon', 4, 'rh-1'),   // DINING CAR
      pick(cat, 'brake', 5, 'rh-2'),
      pick(cat, 'signal', 5, 'rh-3'),
    ],
  };

  state.rivalRevealedCount = 2;
  state.rivalTelegraph = {
    handIndex: 0,
    card: state.rival.hand[0],
    slot: 2,
    counterTip: `UNCOUPLE SLOT ${ROMAN[2]} OR OUT-CLASH`,
  };
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.selectedHandIndex = -1;
  state.hoveredSlot = -1;

  if (scenarioId === 1) {
    state.screen = 'play';
    state.phase = 'play';
    state.showcaseEffects = {
      snappingCard: snapCard,
      snapSlot: 3,
      threatArc: true,
      damageHit: '-6',
      manifestFlip: true,
    };
    return;
  }

  state.showcaseEffects = null;
  if (scenarioId === 2) {
    state.screen = 'title';
    return;
  }

  if (scenarioId === 3) {
    state.screen = 'victory';
    state.phase = 'victory';
    state.turn = 6;
    state.score = 2680;
    state.player.hull = 24;
    state.rival.hull = 0;
    state.rival.armor = 0;
    state.stats.bestCascade = 4;
    state.winningCards = [
      pick(cat, 'steam', 4, 'wc-0'),
      pick(cat, 'signal', 3, 'wc-1'),
      pick(cat, 'salon', 5, 'wc-2'),
    ];
    state.rewardChoices = [state.allPasses[3], state.allPasses[2], state.allPasses[1]];
    anim.launchVictoryFlourish(true);
    return;
  }

  if (scenarioId === 4) {
    state.screen = 'defeat';
    state.phase = 'defeat';
    state.turn = 6;
    state.score = 1420;
    state.player.hull = 0;
    state.rival.hull = 9;
    state.stats.bestCascade = 2;
    state.lastFatalCandidate = {
      card: pick(cat, 'steam', 6, 'fatal-0'),
      damage: 8,
      slot: 2,
    };
  }
}

function pick(catalog, suit, rank, uid) {
  const base = catalog.find((c) => c.suit === suit && c.rank === rank && !c.edition) || catalog[0];
  return { ...base, uid };
}
