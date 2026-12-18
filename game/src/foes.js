// The 8-warden ladder, the 24 relics, and the 4 modes of Solstice Lanterns.
export const WARDENS = [
  { name: "Pip the Paperboy", title: "Warden of First Light", hp: 36, hue: "#f2a03d", face: "◕‿◕", style: "eager jabs", base: 5, suit: "ember" },
  { name: "Mara of the Ferry", title: "Warden of the Crossing", hp: 46, hue: "#1479c9", face: "◔_◔", style: "shield tides", base: 6, suit: "tide" },
  { name: "Old Bram Rootbeard", title: "Warden of the Orchard", hp: 58, hue: "#1d9e57", face: "⌒‿⌒", style: "slow mending", base: 7, suit: "root" },
  { name: "Sister Vela", title: "Warden of Bells", hp: 68, hue: "#8b3fd9", face: "✦‿✦", style: "echo chimes", base: 9, suit: "star" },
  { name: "Captain Rusk", title: "Warden of Embers", hp: 80, hue: "#e8442e", face: "◣_◢", style: "burn rushes", base: 10, suit: "ember" },
  { name: "The Drowned Choir", title: "Wardens of the Deep", hp: 92, hue: "#0e6e8c", face: "≋‿≋", style: "frost hymns", base: 12, suit: "tide" },
  { name: "Queen Thistledown", title: "Warden of Thorns", hp: 104, hue: "#c2187a", face: "♛‿♛", style: "thorn blooms", base: 13, suit: "root" },
  { name: "The Solstice Keeper", title: "Final Warden of the Longest Night", hp: 126, hue: "#ffb300", face: "☀‿☀", style: "every lantern at once", base: 15, suit: "star" },
];

export const RELICS = [
  ["Brass Wick", "+4 damage on your first card each duel."],
  ["Paper Moon", "Draw 1 extra card on turn 1."],
  ["River Charm", "Gain 6 Shield at each duel start."],
  ["Ember Seed", "Burn effects deal +3."],
  ["Root Crown", "Mend 4 HP after every victory."],
  ["Star Compass", "Combo chains start at ×2."],
  ["Festival Drum", "+1 Energy every third turn."],
  ["Glass Kite", "Pierce cards deal +5."],
  ["Honey Lantern", "Mend effects heal +4."],
  ["Tide Pearl", "Frost reduces intent by +3 more."],
  ["Thorn Ribbon", "When hit, reflect 3 damage."],
  ["Echo Bell", "Echo hits one extra time."],
  ["Sun Medallion", "+10 max HP, heal 10 now."],
  ["Moon Medallion", "+10 max HP, heal 10 now."],
  ["Surge Battery", "Surge also draws a card."],
  ["Bloom Basket", "Bloom bonus doubles."],
  ["Shield Kite", "Shield cards grant +5 more."],
  ["Drawstring Pouch", "Hand size +1."],
  ["Combo Ribbon", "Chain multiplier cap rises to ×6."],
  ["Warden's Key", "Foes start with 8 less HP."],
  ["Lantern Oil", "Cards cost 1 less on turn 1."],
  ["Festival Mask", "First hit each duel is halved."],
  ["Golden Abacus", "+25 score per card played."],
  ["Solstice Heart", "Revive once at 20 HP."],
].map(([name, text], i) => ({ id: `relic-${i}`, name, text, glyph: ["✦", "☾", "≋", "▲", "♛", "✧", "◉", "◇", "⬢", "●", "✿", "♪", "☀", "☽", "⚡", "❀", "⬟", "▣", "∞", "⚷", "✺", "◐", "▦", "♥"][i] }));

export const MODES = [
  { id: "ladder", name: "Lantern Ladder", text: "Climb all 8 wardens. Draft a relic after each win.", hp: 78 },
  { id: "endless", name: "Endless Festival", text: "Wardens return stronger forever. How far can the lights go?", hp: 78 },
  { id: "daily", name: "Daily Lantern", text: "One seeded ladder for today — same shuffle for everyone.", hp: 78 },
  { id: "blitz", name: "Blitz Duels", text: "Half HP both sides, 5 Energy. Fast, bright, brutal.", hp: 36 },
];

export function intentFor(warden, turn, rng) {
  // Telegraphed intent: the player always sees what is coming and can counter it.
  const roll = rng();
  const base = warden.base + Math.floor(turn / 3);
  if (roll < 0.55) return { kind: "attack", amount: base + Math.floor(rng() * 5), label: `Strike ${base}` };
  if (roll < 0.72) return { kind: "heavy", amount: base + 7, label: `Heavy blow ${base + 7}` };
  if (roll < 0.86) return { kind: "guard", amount: 10 + Math.floor(rng() * 8), label: "Raising Shield" };
  return { kind: "mend", amount: 8 + Math.floor(rng() * 7), label: "Mending lanterns" };
}
