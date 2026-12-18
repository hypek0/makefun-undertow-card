// UNDERTOW rules: win the trick, steal their weakest card.
//
// Both sides hold a hand of suited cards. You lead a card, the rival answers.
// The higher rank wins the trick (the lead suit wins ties). The winner takes
// both played cards into their tide pile AND steals the weakest card left in
// the loser's hand. First tide pile to TARGET cards wins; if the deck and
// hands run out, the bigger tide pile wins.

import { shuffledDeck, sortHand, weakestIndex, rankLabel } from "./cards.js";

export const TARGET = 12;
export const HAND_SIZE = 7;

export function newGame(seed) {
  const deck = shuffledDeck(seed);
  const player = sortHand(deck.splice(0, HAND_SIZE));
  const rival = sortHand(deck.splice(0, HAND_SIZE));
  return {
    phase: "title", // title | table | win | loss
    seed,
    deck,
    player,
    rival,
    playerTide: [],
    rivalTide: [],
    playedPlayer: null,
    playedRival: null,
    message: "Pick a card. Win the trick, steal their weakest card!",
    busy: false,
    tricks: 0,
  };
}

// The rival answers: cheapest card that beats yours, else dumps its weakest.
export function rivalPick(state, ledCard) {
  let best = -1;
  for (let i = 0; i < state.rival.length; i += 1) {
    const c = state.rival[i];
    if (c.rank > ledCard.rank && (best < 0 || c.rank < state.rival[best].rank)) best = i;
  }
  return best >= 0 ? best : weakestIndex(state.rival);
}

// Resolve one full trick after the player chooses hand index `index`.
// Returns a description of what happened for the banner.
export function playTrick(state, index) {
  const mine = state.player.splice(index, 1)[0];
  const rivalIndex = rivalPick(state, mine);
  const theirs = state.rival.splice(rivalIndex, 1)[0];
  state.playedPlayer = mine;
  state.playedRival = theirs;
  state.tricks += 1;

  const playerWins = mine.rank >= theirs.rank; // lead suit wins ties
  const winnerTide = playerWins ? state.playerTide : state.rivalTide;
  const loserHand = playerWins ? state.rival : state.player;
  winnerTide.push(mine, theirs);

  let stolen = null;
  if (loserHand.length > 0) {
    stolen = loserHand.splice(weakestIndex(loserHand), 1)[0];
    winnerTide.push(stolen);
  }

  // Refill both hands from the deck while cards remain.
  while (state.player.length < HAND_SIZE && state.deck.length > 0) {
    state.player.push(state.deck.pop());
  }
  while (state.rival.length < HAND_SIZE && state.deck.length > 0) {
    state.rival.push(state.deck.pop());
  }
  state.player = sortHand(state.player);
  state.rival = sortHand(state.rival);

  const stolenText = stolen ? ` and stole the ${rankLabel(stolen.rank)}${stolen.glyph}` : "";
  state.message = playerWins
    ? `You win the trick${stolenText}! 🌊`
    : `Rival wins the trick${stolenText}. 🌊`;

  if (state.playerTide.length >= TARGET || state.rivalTide.length >= TARGET) {
    state.phase = state.playerTide.length >= state.rivalTide.length ? "win" : "loss";
  } else if (state.player.length === 0 || state.rival.length === 0) {
    state.phase = state.playerTide.length >= state.rivalTide.length ? "win" : "loss";
  }
  return { playerWins, stolen };
}

// Deterministic staged states for screenshots (?shot=...&seed=7).
export function shotState(kind, seed) {
  const state = newGame(seed);
  if (kind === "title") return state;
  state.phase = "table";
  // Stage a mid-game table: some tide cards banked, a trick in the middle.
  state.playerTide = state.deck.splice(0, 7);
  state.rivalTide = state.deck.splice(0, 5);
  state.playedPlayer = state.player[1];
  state.playedRival = state.rival[2];
  state.message = "You win the trick and stole the 3🐚! 🌊";
  if (kind === "win") {
    state.phase = "win";
    state.playerTide = state.deck.splice(0, 14);
    state.rivalTide = state.deck.splice(0, 6);
  }
  if (kind === "loss") {
    state.phase = "loss";
    state.playerTide = state.deck.splice(0, 6);
    state.rivalTide = state.deck.splice(0, 14);
  }
  return state;
}
