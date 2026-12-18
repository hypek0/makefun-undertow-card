// DOM rendering for UNDERTOW: title, table, win and loss screens.
// Bright teal full-frame table, giant readable cards, huge score numbers.

import { rankLabel } from "./cards.js";
import { TARGET } from "./rules.js";

function cardEl(card, extraClass = "") {
  const el = document.createElement("div");
  el.className = `card ${extraClass}`;
  el.style.setProperty("--suit", card.color);
  el.innerHTML =
    `<span class="corner">${rankLabel(card.rank)}<small>${card.glyph}</small></span>` +
    `<span class="big-rank">${rankLabel(card.rank)}</span>` +
    `<span class="big-suit">${card.glyph}</span>`;
  return el;
}

function scoreBar(state) {
  return (
    `<div class="scores">` +
    `<div class="score you"><span>YOU</span><strong>${state.playerTide.length}</strong></div>` +
    `<div class="target">first tide pile to<br><strong>${TARGET}</strong></div>` +
    `<div class="score rival"><span>RIVAL</span><strong>${state.rivalTide.length}</strong></div>` +
    `</div>`
  );
}

function renderTitle(root, state, actions) {
  root.innerHTML =
    `<section class="screen title-screen">` +
    `<div class="wave-row">🌊 🐚 ⭐ ⚓ 🌊</div>` +
    `<h1>UNDERTOW</h1>` +
    `<p class="tagline">Win the trick,<br>steal their weakest card.</p>` +
    `<div class="title-cards"></div>` +
    `<button class="play-btn" type="button">▶ PLAY — first to ${TARGET} tide cards</button>` +
    `<p class="how">Click a card (or press 1–7). Higher card wins the trick.<br>` +
    `The winner banks both cards <em>and</em> steals the loser's weakest card.</p>` +
    `</section>`;
  const fan = root.querySelector(".title-cards");
  for (const card of state.player.slice(0, 5)) fan.appendChild(cardEl(card, "fan"));
  root.querySelector(".play-btn").addEventListener("click", actions.start);
}

function renderTable(root, state, actions) {
  root.innerHTML =
    `<section class="screen table-screen">` +
    scoreBar(state) +
    `<div class="hand-label">RIVAL'S HAND</div><div class="hand rival-hand"></div>` +
    `<div class="middle"><div class="played rival-played"></div>` +
    `<div class="banner">${state.message}</div>` +
    `<div class="played player-played"></div></div>` +
    `<div class="hand-label">YOUR HAND — click a card or press 1–7</div>` +
    `<div class="hand player-hand"></div>` +
    `</section>`;

  const rivalHand = root.querySelector(".rival-hand");
  for (const card of state.rival) rivalHand.appendChild(cardEl(card, "small"));

  if (state.playedRival) {
    root.querySelector(".rival-played").appendChild(cardEl(state.playedRival, "played-card"));
  }
  if (state.playedPlayer) {
    root.querySelector(".player-played").appendChild(cardEl(state.playedPlayer, "played-card"));
  }

  const playerHand = root.querySelector(".player-hand");
  state.player.forEach((card, i) => {
    const el = cardEl(card, "playable");
    el.title = `Play the ${rankLabel(card.rank)} (key ${i + 1})`;
    const key = document.createElement("span");
    key.className = "key-hint";
    key.textContent = String(i + 1);
    el.appendChild(key);
    el.addEventListener("click", () => actions.play(i));
    playerHand.appendChild(el);
  });
}

function renderEnd(root, state, actions, won) {
  root.innerHTML =
    `<section class="screen end-screen ${won ? "won" : "lost"}">` +
    `<div class="wave-row">${won ? "🏆 🌊 🐚 ⭐ 🏆" : "🌊 🐚 ⚓ 🌊"}</div>` +
    `<h1>${won ? "THE TIDE IS YOURS!" : "SWEPT AWAY…"}</h1>` +
    `<p class="tagline">${won
      ? "You won the tricks and stole the weakest cards."
      : "The rival's tide pile filled first. The undertow wins this time."}</p>` +
    `<div class="final-scores">` +
    `<div class="score you"><span>YOU</span><strong>${state.playerTide.length}</strong></div>` +
    `<div class="versus">—</div>` +
    `<div class="score rival"><span>RIVAL</span><strong>${state.rivalTide.length}</strong></div>` +
    `</div>` +
    `<button class="play-btn" type="button">↻ PLAY AGAIN</button>` +
    `</section>`;
  root.querySelector(".play-btn").addEventListener("click", actions.restart);
}

export function render(root, state, actions) {
  if (state.phase === "title") renderTitle(root, state, actions);
  else if (state.phase === "table") renderTable(root, state, actions);
  else renderEnd(root, state, actions, state.phase === "win");
}
