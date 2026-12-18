// GRAND EXPRESS — Combinatorial card catalog: 144 named carriages with 1-line rules,
// 24 wired Brass Passes, and 12 Switchyard Puzzles.

export function buildCardCatalog() {
  const catalog = [];
  let seq = 1;
  for (const suit of Object.keys(ARCHETYPES)) {
    for (const arch of ARCHETYPES[suit]) {
      for (let ei = 0; ei < EDITIONS.length; ei++) {
        const ed = EDITIONS[ei];
        const parts = arch.base.split(' ');
        const stem = (parts[0] === 'GRAND' || parts[0] === 'ALPINE') ? parts[1] : parts[0];
        const name = ei === 0 ? arch.base : `${ed.tag}${stem}`;
        const power = arch.power + ed.pDelta;
        const armor = arch.armor + ed.aDelta;
        const fare = arch.fare + ed.fDelta;
        const kw = arch.kw.startsWith('GUARD ') ? `GUARD ${armor}` : arch.kw;
        catalog.push({
          id: `${suit}_${arch.rank}_${ei}`,
          seq: seq++,
          suit,
          rank: arch.rank,
          cost: Math.min(5, arch.cost + (ei === 3 && arch.cost < 4 ? 1 : 0)),
          name,
          edition: ed.suffix,
          power,
          armor,
          fare,
          draw: arch.draw || 0,
          gainSteam: arch.gainSteam || 0,
          keyword: kw,
          effectText: formatEffectText(arch, power, armor, fare),
          shortBadge: formatShortBadge(arch, armor),
          art: arch.art,
        });
      }
    }
  }
  return catalog;
}

export function buildBrassPasses() {
  return [
    { id: 'turbo_boiler', name: 'TURBO BOILER', suit: 'steam', tag: '+1 MAX STEAM', desc: 'Start every turn with +1 Steam pressure.' },
    { id: 'brass_coupler', name: 'BRASS COUPLER', suit: 'signal', tag: 'CASCADE +1', desc: 'Every Cascade link grants +1 extra Strike.' },
    { id: 'royal_manifest', name: 'ROYAL DINING', suit: 'salon', tag: 'HAND SIZE 6', desc: 'Draw back up to 6 cards each turn.' },
    { id: 'anthracite', name: 'ANTHRACITE', suit: 'steam', tag: 'COAL +3 ATK', desc: 'Firebox stoking buffs next card by +3.' },
    { id: 'brass_plate', name: 'BRASS PLATE', suit: 'brake', tag: '+2 SHIELD/TURN', desc: 'Gain +2 automatic Brake Shield every turn.' },
    { id: 'iron_caboose', name: 'IRON CABOOSE', suit: 'brake', tag: 'END PAIR +6', desc: 'Engine-to-Caboose pairs grant +6 Shield.' },
    { id: 'double_shovel', name: 'DOUBLE SHOVEL', suit: 'steam', tag: 'STOKE TWICE', desc: 'Stoke up to 2 cards into the Firebox per turn.' },
    { id: 'steel_chassis', name: 'STEEL CHASSIS', suit: 'brake', tag: '+6 MAX HULL', desc: 'Reinforce your locomotive with +6 Max Hull.' },
    { id: 'gold_signal', name: 'GOLD SIGNAL', suit: 'signal', tag: '+120 SCORE', desc: 'Signal carriages award bonus Continental fare.' },
    { id: 'velvet_ticket', name: 'VELVET TICKET', suit: 'salon', tag: 'FARE +25%', desc: 'Salon carriages earn extra station prestige.' },
    { id: 'alpine_sand', name: 'ALPINE SAND', suit: 'brake', tag: 'GRIP +2', desc: 'Steadies your Brake shields on steep grades.' },
    { id: 'wire_key', name: 'WIRE KEY', suit: 'signal', tag: 'FAST RELAY', desc: 'Sharpens Switch and Telegraph timings.' },
    { id: 'copper_flue', name: 'COPPER FLUE', suit: 'steam', tag: 'HOT DRAFT', desc: 'Keeps boiler pressure high into late turns.' },
    { id: 'silver_bell', name: 'SILVER BELL', suit: 'salon', tag: 'STRAIGHT +2', desc: 'Rings across the dining car on every Straight.' },
    { id: 'viaduct_pass', name: 'VIADUCT PASS', suit: 'brake', tag: 'HIGH ARCH', desc: 'Grants +1 Shield across mountain viaducts.' },
    { id: 'night_lamp', name: 'NIGHT LAMP', suit: 'signal', tag: 'OPEN +1 HAND', desc: 'Reveals an extra Manifest card in rival hand.' },
    { id: 'champagne_car', name: 'CHAMPAGNE CAR', suit: 'salon', tag: 'TOAST +2', desc: 'Celebratory Salon fare bonus on arrival.' },
    { id: 'steam_whistle', name: 'STEAM WHISTLE', suit: 'steam', tag: 'FIRST STRIKE', desc: 'Adds +1 Strike to express track clashes.' },
    { id: 'rivet_crest', name: 'RIVET CREST', suit: 'brake', tag: 'SOLID FRAME', desc: 'Hardened brass rivets add +1 Shield.' },
    { id: 'dispatch_seal', name: 'DISPATCH SEAL', suit: 'signal', tag: 'CASCADE +1', desc: 'Clears the main line for stronger Cascades.' },
    { id: 'orient_compass', name: 'ORIENT COMPASS', suit: 'salon', tag: 'STRAIGHT +2', desc: 'Guides express straights toward Istanbul.' },
    { id: 'boiler_gauge', name: 'BOILER GAUGE', suit: 'steam', tag: 'REDLINE +1', desc: 'Pushes firebox output +1 Strike per turn.' },
    { id: 'brake_shoe', name: 'BRAKE SHOE', suit: 'brake', tag: 'DEAD STOP', desc: 'Absorbs heavy Ironclad Ram impacts.' },
    { id: 'master_key', name: 'MASTER KEY', suit: 'signal', tag: 'OPEN +1 HAND', desc: 'Reveals an extra Manifest card each turn.' },
  ];
}

export function buildSwitchyardPuzzles(catalog) {
  const find = (suit, rank) => catalog.find((c) => c.suit === suit && c.rank === rank && !c.edition);
  const templates = [
    {
      title: 'TRIPLE CASCADE',
      playerHull: 12, rivalHull: 18, rivalArmor: 2, steam: 3,
      playerTrack: [find('steam', 4), find('steam', 2), null, null],
      rivalTrack: [null, find('brake', 3), null, null],
      hand: [find('signal', 3), find('brake', 2), find('salon', 1)],
      rivalHand: [find('steam', 5), find('brake', 3)],
    },
    {
      title: 'THE EXPRESS STRAIGHT',
      playerHull: 14, rivalHull: 20, rivalArmor: 6, steam: 3,
      playerTrack: [find('steam', 3), find('salon', 4), null, null],
      rivalTrack: [find('brake', 4), find('brake', 5), null, null],
      hand: [find('steam', 5), find('brake', 1), find('salon', 2)],
      rivalHand: [find('steam', 6), find('brake', 4)],
    },
    {
      title: 'STOKE TO LETHAL',
      playerHull: 10, rivalHull: 19, rivalArmor: 0, steam: 2,
      playerTrack: [find('steam', 4), null, null, null],
      rivalTrack: [find('steam', 5), null, null, null],
      hand: [find('steam', 6), find('salon', 7), find('signal', 1)],
      rivalHand: [find('steam', 6), find('signal', 2)],
    },
    {
      title: 'UNCOUPLE THE GUARD',
      playerHull: 15, rivalHull: 14, rivalArmor: 8, steam: 3,
      playerTrack: [find('steam', 3), find('steam', 5), null, null],
      rivalTrack: [null, null, find('brake', 5), null],
      hand: [find('signal', 2), find('steam', 2), find('salon', 3)],
      rivalHand: [find('brake', 6), find('steam', 4)],
    },
  ];
  const puzzles = [];
  for (let i = 0; i < 12; i++) {
    const base = templates[i % templates.length];
    puzzles.push({
      ...base,
      title: i < 4 ? base.title : `${base.title} ${['II', 'III'][Math.floor(i / 4) - 1]}`,
      rivalHull: base.rivalHull + Math.floor(i / 4) * 2,
    });
  }
  return puzzles;
}

function formatEffectText(arch, power, armor, fare) {
  if (arch.kw === 'PIERCE') return `Deal ${power} · Pierces Shield`;
  if (arch.kw === 'UNCOUPLE') return `Uncouple Rival Slot`;
  if (arch.kw === 'HIJACK') return `Steal Rival Carriage`;
  if (arch.kw === 'REPAIR') return `Block ${armor} · Repair +3`;
  if (arch.kw.startsWith('COUPLE')) return `Links Any Suit · ${arch.kw}`;
  if (arch.gainSteam) return `Gain +${arch.gainSteam} Steam · Strike ${power}`;
  if (arch.draw >= 2) return `Draw 2 · +${fare} Fare`;
  if (arch.draw === 1) return `Draw 1 · ${armor > 1 ? `Block ${armor}` : `Strike ${power}`}`;
  if (arch.kw.startsWith('GUARD')) return `Block ${armor} · Holds Line`;
  return `Strike ${power} · Express Link`;
}

function formatShortBadge(arch, armor) {
  if (arch.kw === 'PIERCE') return 'PIERCE SHIELD';
  if (arch.kw === 'UNCOUPLE') return 'UNCOUPLE SLOT';
  if (arch.kw === 'HIJACK') return 'HIJACK CAR';
  if (arch.kw === 'REPAIR') return 'REPAIR +3';
  if (arch.kw.startsWith('COUPLE')) return arch.kw;
  if (arch.gainSteam) return `+${arch.gainSteam} STEAM`;
  if (arch.draw >= 2) return 'DRAW +2';
  if (arch.draw === 1) return 'DRAW +1';
  if (arch.kw.startsWith('GUARD')) return `GUARD +${armor}`;
  return 'EXPRESS LINK';
}

const ARCHETYPES = {
  steam: [
    { rank: 1, cost: 1, base: 'SPARK PLUG', power: 3, armor: 0, fare: 0, draw: 0, kw: 'FAST', art: 'coal' },
    { rank: 2, cost: 1, base: 'COAL TENDER', power: 4, armor: 0, fare: 0, draw: 0, kw: 'STOKED', art: 'coal' },
    { rank: 3, cost: 2, base: 'PISTON VAN', power: 5, armor: 0, fare: 0, draw: 0, kw: 'STRIKE', art: 'boiler' },
    { rank: 4, cost: 2, base: 'BOILER RAM', power: 6, armor: 0, fare: 0, draw: 0, kw: 'PIERCE', art: 'boiler' },
    { rank: 5, cost: 3, base: 'FLYWHEEL CAR', power: 7, armor: 0, fare: 1, draw: 0, kw: 'SURGE', art: 'boiler' },
    { rank: 6, cost: 3, base: 'IRONCLAD RAM', power: 8, armor: 1, fare: 0, draw: 0, kw: 'PIERCE', art: 'ironclad' },
    { rank: 7, cost: 4, base: 'ALPINE ENGINE', power: 9, armor: 1, fare: 0, draw: 0, kw: 'PIERCE', art: 'boiler' },
    { rank: 8, cost: 4, base: 'TURBINE HEAD', power: 10, armor: 0, fare: 1, draw: 0, kw: 'PIERCE', art: 'ironclad' },
    { rank: 9, cost: 5, base: 'GRAND MOGUL', power: 12, armor: 2, fare: 1, draw: 0, kw: 'PIERCE', art: 'ironclad' },
  ],
  brake: [
    { rank: 1, cost: 1, base: 'CHOCK CAR', power: 1, armor: 3, fare: 0, draw: 0, kw: 'GUARD 3', art: 'buffer' },
    { rank: 2, cost: 1, base: 'SAND BOX', power: 2, armor: 4, fare: 0, draw: 0, kw: 'GUARD 4', art: 'buffer' },
    { rank: 3, cost: 2, base: 'IRON GUARD', power: 2, armor: 5, fare: 0, draw: 0, kw: 'GUARD 5', art: 'buffer' },
    { rank: 4, cost: 2, base: 'STEEL BUFFER', power: 3, armor: 6, fare: 0, draw: 0, kw: 'REPAIR', art: 'buffer' },
    { rank: 5, cost: 3, base: 'VAULT VAN', power: 3, armor: 7, fare: 1, draw: 0, kw: 'GUARD 7', art: 'mail' },
    { rank: 6, cost: 3, base: 'MAIL ARMOR', power: 4, armor: 7, fare: 1, draw: 0, kw: 'REPAIR', art: 'mail' },
    { rank: 7, cost: 4, base: 'VIADUCT CAR', power: 5, armor: 8, fare: 0, draw: 0, kw: 'GUARD 8', art: 'mail' },
    { rank: 8, cost: 4, base: 'DREADNOUGHT', power: 6, armor: 9, fare: 0, draw: 0, kw: 'GUARD 9', art: 'ironclad' },
    { rank: 9, cost: 5, base: 'FORTRESS CAB', power: 7, armor: 10, fare: 1, draw: 0, kw: 'REPAIR', art: 'mail' },
  ],
  salon: [
    { rank: 1, cost: 1, base: 'TICKET BOOTH', power: 1, armor: 1, fare: 2, draw: 1, kw: 'DRAW 1', art: 'salon' },
    { rank: 2, cost: 1, base: 'TEA COUPE', power: 2, armor: 1, fare: 2, draw: 1, kw: 'DRAW 1', art: 'salon' },
    { rank: 3, cost: 2, base: 'VELVET SALON', power: 3, armor: 1, fare: 3, draw: 1, kw: 'DRAW 1', art: 'salon' },
    { rank: 4, cost: 2, base: 'DINING CAR', power: 3, armor: 2, fare: 3, draw: 1, kw: 'REPAIR', art: 'salon' },
    { rank: 5, cost: 2, base: 'SLEEPER CAR', power: 4, armor: 2, fare: 4, draw: 0, kw: 'STEAM +1', gainSteam: 1, art: 'sleeper' },
    { rank: 6, cost: 3, base: 'CRYSTAL BAR', power: 5, armor: 2, fare: 4, draw: 1, kw: 'DRAW 1', art: 'salon' },
    { rank: 7, cost: 3, base: 'ROYAL SUITE', power: 5, armor: 3, fare: 5, draw: 1, kw: 'STEAM +1', gainSteam: 1, art: 'sleeper' },
    { rank: 8, cost: 4, base: 'OPERA COACH', power: 6, armor: 3, fare: 6, draw: 2, kw: 'DRAW 2', art: 'salon' },
    { rank: 9, cost: 5, base: 'IMPERIAL CAR', power: 8, armor: 4, fare: 7, draw: 2, kw: 'DRAW 2', art: 'sleeper' },
  ],
  signal: [
    { rank: 1, cost: 1, base: 'FLAGMAN', power: 2, armor: 1, fare: 0, draw: 1, kw: 'COUPLE +2', art: 'signal' },
    { rank: 2, cost: 1, base: 'SWITCH LOCK', power: 3, armor: 1, fare: 0, draw: 0, kw: 'UNCOUPLE', art: 'signal' },
    { rank: 3, cost: 2, base: 'SEMAPHORE', power: 4, armor: 1, fare: 1, draw: 0, kw: 'COUPLE +3', art: 'signal' },
    { rank: 4, cost: 2, base: 'TELEGRAPH', power: 4, armor: 2, fare: 1, draw: 1, kw: 'DRAW 1', art: 'telegraph' },
    { rank: 5, cost: 2, base: 'SHUNT LEVER', power: 5, armor: 1, fare: 0, draw: 0, kw: 'UNCOUPLE', art: 'signal' },
    { rank: 6, cost: 3, base: 'RELAY VAN', power: 6, armor: 2, fare: 1, draw: 1, kw: 'COUPLE +3', art: 'telegraph' },
    { rank: 7, cost: 3, base: 'TURNTABLE', power: 6, armor: 2, fare: 1, draw: 0, kw: 'HIJACK', art: 'signal' },
    { rank: 8, cost: 4, base: 'MASTER BELL', power: 7, armor: 3, fare: 2, draw: 1, kw: 'UNCOUPLE', art: 'telegraph' },
    { rank: 9, cost: 4, base: 'GRAND SIGNAL', power: 8, armor: 3, fare: 2, draw: 1, kw: 'HIJACK', art: 'signal' },
  ],
};

const EDITIONS = [
  { tag: '', pDelta: 0, aDelta: 0, fDelta: 0, suffix: '' },
  { tag: 'BRASS ', pDelta: 1, aDelta: 0, fDelta: 0, suffix: 'MK II' },
  { tag: 'ROYAL ', pDelta: 0, aDelta: 1, fDelta: 1, suffix: 'LTD' },
  { tag: 'ALPINE ', pDelta: 1, aDelta: 1, fDelta: 0, suffix: 'EXP' },
];
