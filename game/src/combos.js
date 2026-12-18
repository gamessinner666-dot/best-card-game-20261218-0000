// GRAND EXPRESS — Multi-axis card combination evaluator and live placement previewer.
// Evaluates Suit Cascades, Express Straights, Engine-to-Caboose Pairs, and Hot Coal surges.

export const SUITS = ['steam', 'brake', 'salon', 'signal'];

export const SUIT_META = {
  steam: {
    id: 'steam',
    label: 'STEAM',
    role: 'Strike',
    color: '#C83E2B',
    dark: '#852114',
    tint: '#F5D8D0',
    bright: '#E85D47',
  },
  brake: {
    id: 'brake',
    label: 'BRAKE',
    role: 'Armor',
    color: '#1E436E',
    dark: '#102742',
    tint: '#D4E1EE',
    bright: '#356BA8',
  },
  salon: {
    id: 'salon',
    label: 'SALON',
    role: 'Gold / Draw',
    color: '#9F660D',
    dark: '#694105',
    tint: '#F4E5C2',
    bright: '#D6992A',
  },
  signal: {
    id: 'signal',
    label: 'SIGNAL',
    role: 'Couple +1',
    color: '#176B4B',
    dark: '#0D422E',
    tint: '#CDE8DC',
    bright: '#28A06F',
  },
};

function suitsLink(a, b) {
  if (!a || !b) return false;
  return a.suit === b.suit || a.suit === 'signal' || b.suit === 'signal';
}

export function evaluateTrackCombos(track, passes = []) {
  const passIds = new Set(passes.map((p) => p.id));
  const links = [];
  const coupledMask = [false, false, false, false];
  let longestChain = 0;
  let currentChain = 0;
  let chainStart = -1;
  let bestSpan = null;

  for (let i = 0; i < 4; i++) {
    const card = track[i];
    if (!card) {
      currentChain = 0;
      chainStart = -1;
      continue;
    }
    if (i > 0 && track[i - 1] && suitsLink(track[i - 1], card)) {
      links.push({ from: i - 1, to: i, suit: card.suit === 'signal' ? track[i - 1].suit : card.suit });
      coupledMask[i - 1] = true;
      coupledMask[i] = true;
      if (currentChain === 0) {
        currentChain = 2;
        chainStart = i - 1;
      } else {
        currentChain += 1;
      }
      if (currentChain > longestChain) {
        longestChain = currentChain;
        bestSpan = [chainStart, i];
      }
    } else {
      currentChain = 1;
      chainStart = i;
    }
  }

  const cascadeCount = longestChain >= 2 ? longestChain : 0;
  const extraLink = (passIds.has('brass_coupler') ? 1 : 0) + (passIds.has('dispatch_seal') ? 1 : 0) + (passIds.has('wire_key') ? 1 : 0);
  const cascadePerLink = 3 + extraLink;
  const cascadeBonus = cascadeCount >= 2 ? (cascadeCount - 1) * cascadePerLink + (cascadeCount >= 3 ? 3 : 0) : 0;

  // Express Straight: 3 or 4 consecutive ranks across present slots (in order or sorted)
  const occupied = [];
  for (let i = 0; i < 4; i++) {
    if (track[i]) occupied.push({ slot: i, rank: track[i].rank });
  }
  let straightLen = 0;
  let straightRanks = [];
  if (occupied.length >= 3) {
    const sorted = [...occupied].sort((a, b) => a.rank - b.rank);
    let run = [sorted[0].rank];
    let bestRun = [...run];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].rank === sorted[i - 1].rank + 1) {
        run.push(sorted[i].rank);
        if (run.length > bestRun.length) bestRun = [...run];
      } else if (sorted[i].rank !== sorted[i - 1].rank) {
        run = [sorted[i].rank];
      }
    }
    if (bestRun.length >= 3) {
      straightLen = bestRun.length;
      straightRanks = bestRun;
    }
  }
  const straightPass = (passIds.has('silver_bell') ? 2 : 0) + (passIds.has('orient_compass') ? 2 : 0);
  const straightBonus = (straightLen === 4 ? 10 : straightLen === 3 ? 6 : 0) + (straightLen >= 3 ? straightPass : 0);

  // Engine-to-Caboose Pair: Slot 0 and Slot 3 share suit or rank
  const engine = track[0];
  const caboose = track[3];
  const hasEndPair = Boolean(
    engine && caboose && (engine.suit === caboose.suit || engine.rank === caboose.rank)
  );
  const endPairArmor = hasEndPair ? (passIds.has('iron_caboose') ? 6 : 4) : 0;

  const steamPass = (passIds.has('copper_flue') ? 1 : 0) + (passIds.has('boiler_gauge') ? 1 : 0) + (passIds.has('steam_whistle') ? 1 : 0);
  const armorPass = (passIds.has('alpine_sand') ? 1 : 0) + (passIds.has('viaduct_pass') ? 1 : 0) + (passIds.has('rivet_crest') ? 1 : 0) + (passIds.has('brake_shoe') ? 1 : 0);
  const farePass = (passIds.has('velvet_ticket') ? 1 : 0) + (passIds.has('champagne_car') ? 1 : 0) + (passIds.has('gold_signal') ? 1 : 0);

  let totalStrike = steamPass;
  let totalArmor = endPairArmor + armorPass;
  let totalFare = farePass;
  let totalPierce = straightLen >= 3;

  for (let i = 0; i < 4; i++) {
    const c = track[i];
    if (!c) continue;
    const coalBoost = c.hotCoal || 0;
    const sigBoost = c.keyword === 'COUPLE +3' ? 3 : c.suit === 'signal' ? 2 : 1;
    const linkBoost = coupledMask[i] ? sigBoost : 0;
    totalStrike += (c.power || 0) + coalBoost + (c.power > 0 ? linkBoost : 0);
    totalArmor += (c.armor || 0) + (coupledMask[i] && c.suit === 'brake' ? 1 : 0);
    totalFare += (c.fare || 0) + (coupledMask[i] && c.suit === 'salon' ? 1 : 0);
    if (c.keyword === 'PIERCE') totalPierce = true;
  }

  totalStrike += cascadeBonus + straightBonus;

  const labels = [];
  if (cascadeCount >= 2) labels.push(`CASCADE x${cascadeCount}`);
  if (straightLen >= 3) labels.push(`STRAIGHT ${straightRanks.join('-')}`);
  if (hasEndPair) labels.push('END-TO-END');

  return {
    links,
    coupledMask,
    cascadeCount,
    bestSpan,
    cascadeBonus,
    straightLen,
    straightRanks,
    straightBonus,
    hasEndPair,
    endPairArmor,
    totalStrike,
    totalArmor,
    totalFare,
    totalPierce,
    labels,
    headline:
      straightLen === 4 && cascadeCount >= 2
        ? `FULL STRAIGHT ×4 · +${cascadeBonus + straightBonus} EXPRESS`
        : cascadeCount >= 2 && straightLen >= 3
          ? `CASCADE ×${cascadeCount} + STRAIGHT · +${cascadeBonus + straightBonus}`
          : cascadeCount >= 2
            ? `CASCADE ×${cascadeCount} · +${cascadeBonus} EXPRESS`
            : straightLen >= 3
              ? `EXPRESS STRAIGHT · +${straightBonus} PIERCE`
              : hasEndPair
                ? `ENGINE-CABOOSE · +${endPairArmor} ARMOR`
                : '',
  };
}

export function previewPlacement(state, card, slotIndex) {
  if (!card || slotIndex < 0 || slotIndex > 3) return null;
  const before = evaluateTrackCombos(state.player.track, state.passes);
  const nextTrack = state.player.track.slice();
  const staged = { ...card, hotCoal: (card.hotCoal || 0) + (state.player.hotCoal || 0) };
  nextTrack[slotIndex] = staged;
  const after = evaluateTrackCombos(nextTrack, state.passes);
  const strikeDelta = after.totalStrike - before.totalStrike;
  const armorDelta = after.totalArmor - before.totalArmor;
  const newCascade = after.cascadeCount > before.cascadeCount && after.cascadeCount >= 2;
  const newStraight = after.straightLen > before.straightLen && after.straightLen >= 3;
  const newPair = after.hasEndPair && !before.hasEndPair;

  let badge = `+${strikeDelta} ATK`;
  if (newCascade) badge = `CASCADE ×${after.cascadeCount}!`;
  else if (newStraight) badge = `STRAIGHT +${after.straightBonus}!`;
  else if (newPair) badge = `END PAIR +${after.endPairArmor}`;
  else if (armorDelta > strikeDelta) badge = `+${armorDelta} ARMOR`;

  const blocksTelegraph =
    state.rivalTelegraph &&
    state.rivalTelegraph.slot === slotIndex &&
    (card.suit === 'brake' || card.keyword === 'UNCOUPLE' || card.keyword === 'HIJACK');

  return {
    before,
    after,
    strikeDelta,
    armorDelta,
    newCascade,
    newStraight,
    newPair,
    blocksTelegraph,
    badge,
  };
}
