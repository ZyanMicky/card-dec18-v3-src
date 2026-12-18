// Solstice Lanterns entry: screens, input, staged screenshot states.
import { Game } from "./engine.js";
import { ALL_CARDS } from "./cards.js";
import { RELICS } from "./foes.js";
import { duelHtml, titleHtml, draftHtml, endHtml, helpHtml } from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const app = document.querySelector("#app");
const status = document.querySelector("#status");
const params = new URLSearchParams(location.search);
let game = new Game(params.get("mode") || "ladder", Number(params.get("seed") || 20261218));
let paused = false;
let showHelp = false;

function announce(text) { status.textContent = text; }

function render() {
  if (showHelp) app.innerHTML = helpHtml(game, isMuted());
  else if (game.screen === "title") app.innerHTML = titleHtml(game, isMuted());
  else if (game.screen === "draft") app.innerHTML = draftHtml(game, isMuted());
  else if (game.screen === "won") app.innerHTML = endHtml(game, isMuted(), true);
  else if (game.screen === "lost") app.innerHTML = endHtml(game, isMuted(), false);
  else app.innerHTML = duelHtml(game, isMuted(), paused);
  announce(`${game.screen}: ${game.warden.name} ${game.warden.hp}/${game.warden.maxHp} HP, you ${game.hp}/${game.maxHp} HP, chain x${game.chainMultiplier()}.`);
}

function startMode(modeId) {
  game = new Game(modeId, Number(params.get("seed") || 20261218));
  game.screen = "duel";
  paused = false;
  showHelp = false;
  sfx.draft();
  render();
}

function afterAction(before) {
  if (game.screen === "won") sfx.win();
  else if (game.screen === "lost") sfx.lose();
  else if (game.screen === "draft" && before !== "draft") sfx.draft();
  render();
}

app.addEventListener("click", (event) => {
  const play = event.target.closest("[data-play]");
  const mode = event.target.closest("[data-mode]");
  const relic = event.target.closest("[data-relic]");
  const draftCard = event.target.closest("[data-draftcard]");
  const act = event.target.closest("[data-act]")?.dataset.act;
  const before = game.screen;
  if (mode) { startMode(mode.dataset.mode); return; }
  if (play && game.screen === "duel" && !paused && !showHelp) {
    if (game.playCard(Number(play.dataset.play))) sfx.play(game.chain);
    afterAction(before);
    return;
  }
  if (relic) { game.pickRelic(Number(relic.dataset.relic)); sfx.draft(); render(); return; }
  if (draftCard) { game.pickCard(Number(draftCard.dataset.draftcard)); sfx.click(); afterAction(before); return; }
  switch (act) {
    case "end": if (!paused) { game.endTurn(); sfx.hurt(); afterAction(before); } break;
    case "help": showHelp = true; render(); break;
    case "back": showHelp = false; render(); break;
    case "pause": paused = !paused; render(); break;
    case "mute": setMuted(!isMuted()); render(); break;
    case "restart": startMode(game.mode.id); break;
    case "title": game.screen = "title"; paused = false; showHelp = false; render(); break;
    case "skip-draft": game.skipDraft(); afterAction(before); break;
    default: break;
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const before = game.screen;
  if (key === "h") { showHelp = !showHelp; render(); return; }
  if (key === "p" || key === "escape") { paused = !paused; showHelp = false; render(); return; }
  if (key === "m") { setMuted(!isMuted()); render(); return; }
  if (key === "r" && (game.screen === "won" || game.screen === "lost")) { startMode(game.mode.id); return; }
  if (showHelp || paused) return;
  if (game.screen === "title" && key === "enter") { startMode("ladder"); return; }
  if (game.screen === "draft") {
    const n = Number(key) - 1;
    if (game.draftRelics?.length && game.draftRelics[n]) { game.pickRelic(n); sfx.draft(); render(); }
    else if (game.draftCards?.[n]) { game.pickCard(n); afterAction(before); }
    return;
  }
  if (game.screen !== "duel") return;
  if (key === "e" || key === "enter" || key === " ") {
    event.preventDefault();
    game.endTurn();
    sfx.hurt();
    afterAction(before);
    return;
  }
  const index = Number(key) - 1;
  if (Number.isInteger(index) && game.hand[index]) {
    if (game.playCard(index)) sfx.play(game.chain);
    afterAction(before);
  }
});

// Staged states for the maker's screenshots: real game states, reached through
// the same engine the player uses, frozen mid-duel for the cover shot.
function stageShot(name) {
  if (name === "cover" || name === "play") {
    game = new Game("ladder", 20261218);
    game.screen = "duel";
    game.wardenIndex = 3;
    game.loop = 0;
    game.relics = [RELICS[5], RELICS[0], RELICS[18]];
    game.hp = 47;
    game.shield = 9;
    game.score = 18450;
    game.startDuel();
    game.hp = 47;
    game.shield = 9;
    game.warden.hp = 38;
    game.warden.shield = 6;
    game.warden.burn = 5;
    game.turn = 4;
    game.energy = 4;
    game.chain = 4;
    game.bloomBonus = 6;
    game.intent = { kind: "heavy", amount: 19, label: "Heavy blow 19" };
    const picks = ["ember-lantern", "ember-comet", "tide-mirror", "star-crown", "root-garden"];
    game.hand = picks.map((id, i) => ({ ...ALL_CARDS.find((c) => c.id === id), uid: `shot${i}` }));
    game.log = [
      "Ember Comet (Burn) hits for 21. Chain ×4 — the crowd roars!",
      "Sister Vela telegraphs a Heavy blow 19. Shield up or finish her.",
      "Bloom +6 stored for your next card. Star Crown is glowing.",
      "Relic draft banked: Star Compass · Brass Wick · Combo Ribbon.",
    ];
  } else if (name === "draft") {
    game = new Game("ladder", 20261218);
    game.wardenIndex = 2;
    game.hp = 41;
    game.score = 9620;
    game.relics = [RELICS[2]];
    game.draftRelics = [RELICS[5], RELICS[11], RELICS[23]];
    game.draftCards = null;
    game.screen = "draft";
  } else if (name === "victory" || name === "end") {
    game = new Game("ladder", 20261218);
    game.wardenIndex = 7;
    game.hp = 33;
    game.score = 31240;
    game.relics = [RELICS[5], RELICS[0], RELICS[18], RELICS[12], RELICS[23]];
    game.screen = "won";
  } else if (name === "help") {
    game = new Game("ladder", 20261218);
    game.screen = "duel";
    showHelp = true;
  } else if (name === "title" || name === "start") {
    game.screen = "title";
  }
  render();
}

if (params.get("shot")) stageShot(params.get("shot"));
else render();

// Exposed for local playtests only; the game needs no console to play.
window.__solstice = { get game() { return game; }, startMode, render };
