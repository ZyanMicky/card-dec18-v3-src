// Solstice Lanterns card pool: 4 suits x 18 forms = 72 unique playable cards.
// Every card carries a cost, a power value, one of 9 keywords, and suit art told
// apart by colour AND shape so the hand reads at thumbnail size.
export const SUITS = [
  { id: "ember", name: "Ember", glyph: "▲", color: "#e8442e", soft: "#ffe3d6", word: "fire" },
  { id: "tide", name: "Tide", glyph: "●", color: "#1479c9", soft: "#d9efff", word: "water" },
  { id: "root", name: "Root", glyph: "■", color: "#1d9e57", soft: "#dcf7e3", word: "earth" },
  { id: "star", name: "Star", glyph: "★", color: "#8b3fd9", soft: "#f0e2ff", word: "light" },
];

export const KEYWORDS = [
  "Burn", "Shield", "Draw", "Mend", "Pierce", "Echo", "Surge", "Frost", "Bloom",
];

const FORMS = [
  ["Spark", 0, 3], ["Petal", 0, 4], ["Chime", 1, 6], ["Kite", 1, 7],
  ["Drum", 1, 8], ["Banner", 2, 10], ["Mirror", 2, 11], ["Lantern", 2, 12],
  ["Comet", 3, 15], ["Garden", 3, 16], ["Tempest", 3, 17], ["Crown", 4, 21],
  ["Phoenix", 4, 23], ["Harbour", 4, 24], ["Monsoon", 5, 29], ["Eclipse", 5, 31],
  ["Solstice", 6, 38], ["Worldtree", 6, 42],
];

const FLAVOUR = {
  ember: "Light it and the whole street looks up.",
  tide: "The river keeps every promise twice.",
  root: "Slow hands, deep roots, bright fruit.",
  star: "Counted once, it never goes dark.",
};

function keywordFor(suitIndex, formIndex) {
  return KEYWORDS[(suitIndex * 3 + formIndex) % KEYWORDS.length];
}

export const ALL_CARDS = SUITS.flatMap((suit, si) =>
  FORMS.map(([form, cost, power], fi) => ({
    id: `${suit.id}-${form.toLowerCase()}`,
    name: `${suit.name} ${form}`,
    suit: suit.id,
    glyph: suit.glyph,
    color: suit.color,
    soft: suit.soft,
    cost,
    power: power + (si === 3 && fi > 12 ? 2 : 0),
    keyword: keywordFor(si, fi),
    text: describeKeyword(keywordFor(si, fi), power),
    flavour: FLAVOUR[suit.id],
    rarity: fi >= 15 ? "Mythic" : fi >= 11 ? "Rare" : fi >= 6 ? "Festival" : "Common",
  })),
);

export function describeKeyword(keyword, power) {
  const n = Math.max(2, Math.round(power / 3));
  switch (keyword) {
    case "Burn": return `Deal ${power}. Burn ${n} next turn.`;
    case "Shield": return `Deal ${power}. Gain ${n + 3} Shield.`;
    case "Draw": return `Deal ${power}. Draw 1 card.`;
    case "Mend": return `Deal ${power}. Mend ${n} HP.`;
    case "Pierce": return `Deal ${power} through Shield.`;
    case "Echo": return `Deal ${power}, then Echo ${n}.`;
    case "Surge": return `Deal ${power}. Gain 1 Energy.`;
    case "Frost": return `Deal ${power}. Frost: foe intent −${n}.`;
    case "Bloom": return `Deal ${power}. Bloom: +${n} to next card.`;
    default: return `Deal ${power}.`;
  }
}

export function starterDeck(rng) {
  // A fair 24-card opening deck drawn from the 72-card pool: cheap cards first,
  // a few festival pieces, no mythics until relic drafts open the pool.
  const pool = ALL_CARDS.filter((c) => c.cost <= 3);
  const deck = [];
  const used = new Set();
  while (deck.length < 24) {
    const card = pool[Math.floor(rng() * pool.length)];
    if (used.has(card.id) && rng() < 0.7) continue;
    used.add(card.id);
    deck.push({ ...card, uid: `${card.id}#${deck.length}` });
  }
  return deck;
}

export function draftCardChoices(rng, count = 3) {
  const pool = ALL_CARDS.filter((c) => c.cost >= 2);
  const picks = [];
  while (picks.length < count) {
    const card = pool[Math.floor(rng() * pool.length)];
    if (!picks.some((p) => p.id === card.id)) picks.push(card);
  }
  return picks;
}
