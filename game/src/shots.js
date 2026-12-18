// GRAND EXPRESS — Deterministic ?shot=1..4 showcase states rendered directly
// by the live game engine & renderer for authentic desktop verification captures.

import { evaluateTrackCombos } from './combos.js';
import { ROMAN } from './state.js';

function pick(catalog, suit, rank, uid) {
  const base = catalog.find((c) => c.suit === suit && c.rank === rank && !c.edition) || catalog[0];
  return { ...base, uid };
}

export function applyDeterministicShot(state, anim, shotNum) {
  state.isStaticShot = true;
  state.time = 1.25;
  state.stationIndex = 3; // Station IV · Vienna vs Baron V. Kronos
  state.rivalMeta = state.rivals[3];
  state.tourCleared = 3;

  const cat = state.catalog;

  // Shared dramatic Turn-5 table state for Shot 1 (and backdrop of Shots 3 & 4)
  state.turn = 5;
  state.score = 1840;
  state.passes = [state.allPasses[0], state.allPasses[1]];
  state.stats = { cardsPlayed: 11, cardsStoked: 3, bestCascade: 3, damageDealt: 19 };

  state.player = {
    hull: 24,
    maxHull: 30,
    armor: 5,
    steam: 4,
    maxSteam: 6,
    hotCoal: 0,
    stokedThisTurn: 0,
    deck: cat.slice(0, 14).map((c, i) => ({ ...c, uid: `sd-${i}` })),
    discard: cat.slice(14, 20).map((c, i) => ({ ...c, uid: `sdis-${i}` })),
    track: [
      { ...pick(cat, 'steam', 4, 'pt-0'), hotCoal: 2, slotIndex: 0 }, // BOILER RAM (Rank 4)
      { ...pick(cat, 'signal', 3, 'pt-1'), slotIndex: 1 },            // SEMAPHORE (Rank 3, links both!)
      { ...pick(cat, 'salon', 5, 'pt-2'), slotIndex: 2 },             // SLEEPER CAR (Rank 5 -> Straight 3-4-5 + Cascade x3!)
      null,
    ],
    hand: [
      pick(cat, 'brake', 4, 'ph-0'),   // STEEL BUFFER
      pick(cat, 'steam', 7, 'ph-1'),   // ALPINE ENGINE
      pick(cat, 'signal', 2, 'ph-2'),  // SWITCH LOCK (lifted & ready for Slot IV!)
      pick(cat, 'salon', 3, 'ph-3'),   // VELVET SALON
      pick(cat, 'brake', 6, 'ph-4'),   // MAIL ARMOR
    ],
  };

  state.rival = {
    hull: 17,
    maxHull: 30,
    armor: 3,
    deck: cat.slice(24, 36).map((c, i) => ({ ...c, uid: `rd-${i}` })),
    discard: cat.slice(36, 41).map((c, i) => ({ ...c, uid: `rdis-${i}` })),
    track: [
      { ...pick(cat, 'steam', 2, 'rt-0'), slotIndex: 0 },  // COAL TENDER
      { ...pick(cat, 'brake', 3, 'rt-1'), slotIndex: 1 },  // IRON GUARD
      null,                                                 // Slot III open — Rival Dispatch target!
      { ...pick(cat, 'signal', 4, 'rt-3'), slotIndex: 3 }, // TELEGRAPH
    ],
    hand: [
      pick(cat, 'steam', 6, 'rh-0'),   // IRONCLAD RAM (Telegraphed!)
      pick(cat, 'salon', 4, 'rh-1'),   // DINING CAR (Manifest revealed)
      pick(cat, 'brake', 5, 'rh-2'),   // Hidden back
      pick(cat, 'signal', 5, 'rh-3'),  // Hidden back
    ],
  };

  state.rivalRevealedCount = 2;
  state.rivalTelegraph = {
    handIndex: 0,
    card: state.rival.hand[0],
    slot: 2, // Slot III
    counterTip: `GUARD SLOT ${ROMAN[2]} WITH BRAKE`,
  };
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.selectedHandIndex = 2; // Lift SWITCH LOCK with dotted brass target arc to Slot IV
  state.hoveredSlot = -1;

  if (shotNum === 1) {
    state.screen = 'play';
    state.phase = 'play';
    return;
  }

  if (shotNum === 2) {
    state.screen = 'title';
    state.selectedHandIndex = -1;
    return;
  }

  if (shotNum === 3) {
    state.screen = 'victory';
    state.phase = 'victory';
    state.turn = 6;
    state.score = 2680;
    state.rival.hull = 0;
    state.rival.armor = 0;
    state.stats.bestCascade = 4;
    state.winningCards = [
      pick(cat, 'steam', 4, 'wc-0'),
      pick(cat, 'signal', 3, 'wc-1'),
      pick(cat, 'salon', 5, 'wc-2'),
    ];
    state.rewardChoices = [
      state.allPasses[0], // TURBO BOILER
      state.allPasses[2], // ROYAL DINING
      state.allPasses[1], // BRASS COUPLER
    ];
    anim.seedVictoryRibbons(true);
    return;
  }

  if (shotNum === 4) {
    state.screen = 'defeat';
    state.phase = 'defeat';
    state.turn = 6;
    state.score = 1420;
    state.player.hull = 0;
    state.rival.hull = 9;
    state.stats.bestCascade = 2;
    state.lastFatalCandidate = {
      card: pick(cat, 'steam', 6, 'fatal-0'), // IRONCLAD RAM
      damage: 8,
      slot: 2,
    };
  }
}
