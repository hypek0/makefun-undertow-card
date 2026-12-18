// Card definitions, a seeded shuffle and rank helpers for UNDERTOW.

export const SUITS = [
  { id: "wave", glyph: "🌊", name: "Waves", color: "#0077b6" },
  { id: "shell", glyph: "🐚", name: "Shells", color: "#e63946" },
  { id: "star", glyph: "⭐", name: "Stars", color: "#f59e0b" },
  { id: "anchor", glyph: "⚓", name: "Anchors", color: "#5b21b6" },
];

export function rankLabel(rank) {
  if (rank === 14) return "A";
  if (rank === 13) return "K";
  if (rank === 12) return "Q";
  if (rank === 11) return "J";
  return String(rank);
}

// Small deterministic PRNG so ?seed= always deals the same game.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank += 1) {
      deck.push({ suit: suit.id, glyph: suit.glyph, color: suit.color, rank });
    }
  }
  return deck;
}

export function shuffledDeck(seed) {
  const deck = buildDeck();
  const rng = makeRng(seed);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function sortHand(hand) {
  return [...hand].sort((a, b) => b.rank - a.rank);
}

export function weakestIndex(hand) {
  let best = 0;
  for (let i = 1; i < hand.length; i += 1) {
    if (hand[i].rank < hand[best].rank) best = i;
  }
  return best;
}
