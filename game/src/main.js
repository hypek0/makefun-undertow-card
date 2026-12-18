// UNDERTOW entry point: wires state, input and rendering together.
// Supports deterministic screenshot states: ?shot=title|table|win|loss&seed=7

import { newGame, playTrick, shotState } from "./rules.js";
import { render } from "./render.js";

const root = document.getElementById("game");
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get("seed") ?? "7", 10) || 7;
const shot = params.get("shot");

let state = shot ? shotState(shot, seed) : newGame(seed);
let gameCount = 0;

function draw() {
  render(root, state, actions);
}

const actions = {
  start() {
    state.phase = "table";
    draw();
  },
  restart() {
    gameCount += 1;
    state = newGame(seed + gameCount * 101);
    state.phase = "table";
    draw();
  },
  play(index) {
    if (state.phase !== "table" || state.busy) return;
    if (index < 0 || index >= state.player.length) return;
    state.busy = true;
    playTrick(state, index);
    draw();
    // Let the trick sit on the table a beat before the next pick / end screen.
    setTimeout(() => {
      state.busy = false;
      if (state.phase === "table") {
        state.playedPlayer = null;
        state.playedRival = null;
      }
      draw();
    }, 1100);
  },
};

document.addEventListener("keydown", (event) => {
  if (state.phase === "title" && (event.key === "Enter" || event.key === " ")) {
    actions.start();
  } else if ((state.phase === "win" || state.phase === "loss") && event.key === "Enter") {
    actions.restart();
  } else if (state.phase === "table" && /^[1-9]$/.test(event.key)) {
    actions.play(Number(event.key) - 1);
  }
});

draw();
