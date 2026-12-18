// GRAND EXPRESS — Match state, deterministic PRNG, layout geometry, and tour progression.

import { buildCardCatalog, buildBrassPasses, buildSwitchyardPuzzles } from './cards.js';
import { evaluateTrackCombos } from './combos.js';
import { planRivalTelegraph } from './ai.js';
import { CONTINENTAL_RIVALS } from './rivals.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const ROMAN = ['I', 'II', 'III', 'IV'];

// Single source of truth for pixel-exact, zero-overlap Art Direction coordinates
export const LAYOUT = {
  bezel: 28,
  topRailBottom: 112,
  slotsX: [312, 478, 644, 810],
  slotW: 118,
  slotH: 152,
  rivalRowY: 132,
  telegraphLaneY: 298,
  meridianPlaque: { x: 486, y: 331, w: 268, h: 34 },
  playerRowY: 412,
  handCentersX: [364, 492, 620, 748, 876],
  handRestY: [604, 598, 596, 598, 604],
  handTilts: [-0.061, -0.031, 0, 0.031, 0.061],
  handW: 116,
  handH: 164,
  handLiftY: 22,
  deckRect: { x: 78, y: 128, w: 104, h: 138 },
  fireboxRect: { x: 44, y: 292, w: 180, h: 164 },
  stokeBtnRect: { x: 74, y: 432, w: 120, h: 24 },
  discardRect: { x: 84, y: 474, w: 92, h: 86 },
  telegraphRect: { x: 1006, y: 126, w: 228, h: 302 },
  endTurnRect: { x: 1006, y: 446, w: 228, h: 72 },
  suitKeyRect: { x: 1006, y: 536, w: 228, h: 136 },
  playerPlaque: { x: 44, y: 604, w: 232, h: 152 },
  rulesBtn: { x: 1174, y: 58, r: 15 },
  audioBtn: { x: 1212, y: 58, r: 15 },
  undoBtn: { x: 1136, y: 58, r: 15 },
};

export function createRng(seed) {
  return { a: (seed >>> 0) || 19280417 };
}

export function nextRand(rng) {
  rng.a = (rng.a + 0x6d2b79f5) >>> 0;
  let t = Math.imul(rng.a ^ (rng.a >>> 15), 1 | rng.a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(rng) * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function drawFromDeck(side, rng) {
  if (side.deck.length === 0) {
    if (side.discard.length === 0) return null;
    side.deck = shuffleInPlace(side.discard.splice(0), rng);
  }
  const card = side.deck.pop();
  if (card) side.hand.push(card);
  return card;
}

export function buildStarterDeck(catalog, rng, biasSuit = null, prefix = 'p') {
  const bySuit = { steam: [], brake: [], salon: [], signal: [] };
  for (const c of catalog) bySuit[c.suit].push(c);
  const deck = [];
  let uid = 1;

  for (const suit of ['steam', 'brake', 'salon', 'signal']) {
    const pool = shuffleInPlace(bySuit[suit].slice(), rng);
    const count = biasSuit === suit ? 9 : biasSuit ? 5 : 6;
    for (let i = 0; i < count; i++) {
      const base = pool[i % pool.length];
      deck.push({ ...base, uid: `${prefix}-${suit}-${uid++}` });
    }
  }
  return shuffleInPlace(deck, rng);
}

export function createInitialState(seed = 19281218) {
  const catalog = buildCardCatalog();
  const allPasses = buildBrassPasses();
  const puzzles = buildSwitchyardPuzzles(catalog);
  const state = {
    seed,
    rng: createRng(seed),
    catalog,
    allPasses,
    puzzles,
    rivals: CONTINENTAL_RIVALS,
    screen: 'title', // 'title' | 'play' | 'victory' | 'defeat'
    mode: 'tour', // 'tour' | 'quick' | 'puzzle'
    phase: 'play',
    showRules: false,
    showCodex: false,
    stationIndex: 0,
    tourCleared: 0,
    puzzleIndex: 0,
    puzzleMaxTurns: 1,
    puzzlesSolved: new Set(),
    turn: 1,
    score: 0,
    targetScore: 2500,
    passes: [],
    rewardChoices: [],
    selectedHandIndex: -1,
    hoveredHandIndex: -1,
    hoveredSlot: -1,
    hoveredFirebox: false,
    dragging: null,
    player: null,
    rival: null,
    rivalMeta: CONTINENTAL_RIVALS[0],
    rivalRevealedCount: 2,
    rivalTelegraph: null,
    playerCombos: null,
    rivalCombos: null,
    winningCards: [],
    lastFatalCandidate: null,
    lastBanner: '',
    toast: null,
    log: [],
    stats: { cardsPlayed: 0, cardsStoked: 0, bestCascade: 0, damageDealt: 0 },
    undoStack: [],
    muted: false,
    time: 0,
    isStaticShot: false,
  };
  startMatch(state, { mode: 'tour', stationIndex: 0, keepScreen: true });
  return state;
}

export function startMatch(state, opts = {}) {
  const mode = opts.mode || state.mode || 'tour';
  state.mode = mode;
  state.stationIndex = opts.stationIndex ?? state.stationIndex ?? 0;
  state.rng = createRng((state.seed + state.stationIndex * 7919 + (opts.seedOffset || 0)) >>> 0);
  state.rivalMeta = state.rivals[state.stationIndex % state.rivals.length];

  const playerDeck = buildStarterDeck(state.catalog, state.rng, null, 'p');
  const rivalDeck = buildStarterDeck(state.catalog, state.rng, state.rivalMeta.favSuit, 'r');

  const bonusHull = state.passes.some((p) => p.id === 'steel_chassis') ? 6 : 0;
  const startSteam = 4 + (state.passes.some((p) => p.id === 'turbo_boiler') ? 1 : 0);

  state.player = {
    hull: 30 + bonusHull,
    maxHull: 30 + bonusHull,
    armor: 0,
    steam: startSteam,
    maxSteam: startSteam,
    hotCoal: 0,
    stokedThisTurn: 0,
    deck: playerDeck,
    hand: [],
    discard: [],
    track: [null, null, null, null],
  };

  state.rival = {
    hull: state.rivalMeta.hull,
    maxHull: state.rivalMeta.hull,
    armor: 0,
    deck: rivalDeck,
    hand: [],
    discard: [],
    track: [null, null, null, null],
  };

  for (let i = 0; i < 5; i++) drawFromDeck(state.player, state.rng);
  for (let i = 0; i < 4; i++) drawFromDeck(state.rival, state.rng);

  // Rival opens with 1 lead carriage on the brass track for immediate tactical reads
  const opener = state.rival.hand.pop();
  if (opener) {
    state.rival.track[1] = { ...opener, playedTurn: 1, slotIndex: 1 };
    drawFromDeck(state.rival, state.rng);
  }

  state.turn = 1;
  state.score = opts.keepScore ? state.score : 0;
  state.targetScore = 1800 + state.stationIndex * 350;
  state.phase = 'play';
  state.selectedHandIndex = -1;
  state.hoveredHandIndex = -1;
  state.hoveredSlot = -1;
  state.dragging = null;
  state.rivalRevealedCount = 2;
  state.lastFatalCandidate = null;
  state.undoStack = [];
  state.stats = { cardsPlayed: 0, cardsStoked: 0, bestCascade: 0, damageDealt: 0 };
  state.rivalTelegraph = planRivalTelegraph(state);
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.lastBanner = `Departing ${state.rivalMeta.station} vs ${state.rivalMeta.name}`;
  state.log = [state.lastBanner];
  if (!opts.keepScreen) state.screen = 'play';
}

export function startPuzzle(state, puzzleIndex = 0) {
  const idx = ((puzzleIndex % state.puzzles.length) + state.puzzles.length) % state.puzzles.length;
  const pz = state.puzzles[idx];
  state.mode = 'puzzle';
  state.puzzleIndex = idx;
  state.puzzleMaxTurns = 1;
  state.stationIndex = idx % state.rivals.length;
  state.rivalMeta = state.rivals[state.stationIndex];

  state.player = {
    hull: pz.playerHull,
    maxHull: 30,
    armor: 0,
    steam: pz.steam,
    maxSteam: pz.steam,
    hotCoal: 0,
    stokedThisTurn: 0,
    deck: buildStarterDeck(state.catalog, state.rng).slice(0, 6),
    hand: pz.hand.map((c, i) => ({ ...c, uid: `pz-h-${i}` })),
    discard: [],
    track: pz.playerTrack.map((c, i) => (c ? { ...c, uid: `pz-pt-${i}`, slotIndex: i } : null)),
  };

  state.rival = {
    hull: pz.rivalHull,
    maxHull: pz.rivalHull,
    armor: pz.rivalArmor || 0,
    deck: buildStarterDeck(state.catalog, state.rng).slice(0, 6),
    hand: pz.rivalHand.map((c, i) => ({ ...c, uid: `pz-rh-${i}` })),
    discard: [],
    track: pz.rivalTrack.map((c, i) => (c ? { ...c, uid: `pz-rt-${i}`, slotIndex: i } : null)),
  };

  state.turn = 1;
  state.score = 600;
  state.phase = 'play';
  state.screen = 'play';
  state.selectedHandIndex = -1;
  state.undoStack = [];
  state.rivalRevealedCount = 2;
  state.rivalTelegraph = planRivalTelegraph(state);
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  state.lastBanner = `PUZZLE ${idx + 1}/12: ${pz.title} — Win in 1 Turn!`;
  state.log = [state.lastBanner];
}

export function pushUndoSnapshot(state) {
  const cloneSide = (s) => ({
    ...s,
    hand: s.hand.map((c) => ({ ...c })),
    deck: s.deck.map((c) => ({ ...c })),
    discard: s.discard.map((c) => ({ ...c })),
    track: s.track.map((c) => (c ? { ...c } : null)),
  });
  state.undoStack.push({
    player: cloneSide(state.player),
    rival: cloneSide(state.rival),
    score: state.score,
    stats: { ...state.stats },
    lastBanner: state.lastBanner,
  });
  if (state.undoStack.length > 6) state.undoStack.shift();
}

export function popUndoSnapshot(state) {
  if (state.phase !== 'play' || state.undoStack.length === 0) return false;
  const snap = state.undoStack.pop();
  state.player = snap.player;
  state.rival = snap.rival;
  state.score = snap.score;
  state.stats = snap.stats;
  state.lastBanner = 'Undid last play';
  state.selectedHandIndex = -1;
  state.playerCombos = evaluateTrackCombos(state.player.track, state.passes);
  state.rivalCombos = evaluateTrackCombos(state.rival.track, []);
  return true;
}
