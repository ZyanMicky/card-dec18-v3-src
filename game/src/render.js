// Rendering: one bright festival table, huge readable cards, telegraphed intent.
import { SUITS, KEYWORDS, ALL_CARDS } from "./cards.js";
import { WARDENS, RELICS, MODES } from "./foes.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(card, game, index) {
  const cost = game.cardCost(card);
  const playable = game.canPlay(card);
  return `<button class="card ${playable ? "playable" : "dim"}" data-play="${index}" style="--suit:${card.color};--soft:${card.soft}" aria-label="Play ${esc(card.name)}, cost ${cost}, ${esc(card.text)}">
    <span class="card-top"><b class="cost">${cost}</b><span class="rarity">${card.rarity}</span><b class="power">${card.power}</b></span>
    <span class="card-art">${card.glyph}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="keyword">${card.keyword}</span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-key">${index + 1}</span>
  </button>`;
}

function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><i style="width:${pct}%"></i><span>${hp} / ${max} HP</span></div>`;
}

function ladderHtml(game) {
  return `<div class="ladder" aria-label="Warden ladder">${WARDENS.map((w, i) => {
    const state = i < game.wardenIndex || game.loop > 0 ? "done" : i === game.wardenIndex ? "now" : "";
    return `<span class="rung ${state}" style="--hue:${w.hue}" title="${esc(w.name)}">${i + 1}</span>`;
  }).join('<span class="rung-line"></span>')}</div>`;
}

function headerHtml(game, muted) {
  return `<header class="topbar">
    <div class="brand"><span class="brand-lantern">🏮</span><div><h1>Solstice Lanterns</h1><p>72 cards · 8 wardens · 24 relics · 4 modes · 9 keywords</p></div></div>
    ${ladderHtml(game)}
    <div class="top-actions">
      <span class="score">★ ${game.score.toLocaleString()}</span>
      <button data-act="help">? Help</button>
      <button data-act="pause">⏸ Pause</button>
      <button data-act="mute">${muted ? "🔇" : "🔊"}</button>
    </div>
  </header>`;
}

export function duelHtml(game, muted, paused) {
  const w = game.warden;
  const mult = game.chainMultiplier();
  return `${headerHtml(game, muted)}
  <section class="table">
    <div class="foe-panel">
      <div class="foe-face" style="--hue:${w.hue}"><span>${w.face}</span><i>${SUITS.find((s) => s.id === w.suit)?.glyph || "★"}</i></div>
      <div class="foe-info">
        <p class="foe-kicker">WARDEN ${game.wardenIndex + 1} OF 8${game.loop ? ` · LOOP ${game.loop + 1}` : ""} — ${esc(w.title)}</p>
        <h2>${esc(w.name)}</h2>
        <p class="foe-style">Style: ${esc(w.style)} · Shield ${w.shield}${w.burn ? ` · 🔥 Burn ${w.burn}` : ""}</p>
        ${hpBar(w.hp, w.maxHp, "foe")}
      </div>
      <div class="intent ${game.intent.kind}">
        <small>NEXT INTENT</small><b>${game.intent.kind === "attack" || game.intent.kind === "heavy" ? "⚔" : game.intent.kind === "guard" ? "🛡" : "✚"} ${esc(game.intent.label)}</b>
        <span>${game.intent.kind === "guard" ? "Pierce or Burn through it" : game.intent.kind === "mend" ? "Finish it this turn!" : "Shield, Frost, or kill first"}</span>
      </div>
    </div>

    <div class="midline">
      <div class="chain ${game.chain >= 2 ? "lit" : ""}">COMBO CHAIN <b>×${mult}</b><span>${game.chain} card${game.chain === 1 ? "" : "s"} chained${game.bloomBonus ? ` · Bloom +${game.bloomBonus}` : ""}</span></div>
      <div class="turn-pill">TURN ${game.turn} · ${esc(game.mode.name)}${game.lastPlay ? ` · <span class="last-play">💥 ${esc(game.lastPlay.name)} −${game.lastPlay.damage}</span>` : ""}</div>
      <div class="piles">Deck ${game.drawPile.length} · Discard ${game.discard.length} · Relics ${game.relics.length}/24</div>
    </div>

    <div class="player-row">
      <div class="player-panel">
        <p class="foe-kicker">YOU — LANTERN DUELIST</p>
        ${hpBar(game.hp, game.maxHp, "you")}
        <div class="energy" aria-label="Energy">${Array.from({ length: 6 }, (_, i) => `<i class="${i < game.energy ? "on" : ""}"></i>`).join("")}<b>${game.energy} Energy</b></div>
        <p class="shield-line">🛡 Shield ${game.shield}${game.relics.length ? ` · ${game.relics.map((r) => r.glyph).join(" ")}` : ""}</p>
        <button class="end-turn" data-act="end">END TURN ⏎</button>
        <p class="keys">Keys 1–${game.hand.length} play · E end · H help · P pause</p>
      </div>
      <div class="hand">${game.hand.map((c, i) => cardHtml(c, game, i)).join("")}</div>
    </div>

    <aside class="log"><h3>Festival log</h3>${game.log.map((l) => `<p>${esc(l)}</p>`).join("")}</aside>
  </section>
  ${paused ? overlayHtml("Paused", "The lanterns hold their breath.", `<button class="big-btn" data-act="pause">Resume duel</button><button class="big-btn ghost" data-act="restart">Restart ladder</button>`) : ""}`;
}

export function titleHtml(game, muted) {
  return `${headerHtml(game, muted)}
  <section class="title-screen">
    <div class="title-copy">
      <p class="foe-kicker">A FESTIVAL CARD DUEL FOR THE LONGEST NIGHT</p>
      <h2>Light every lantern.<br>Out-duel all 8 wardens.</h2>
      <p class="lede">Build combo chains from <b>72 unique cards</b> in 4 suits, read each warden's <b>telegraphed intent</b>, counter with 9 keywords, and draft from <b>24 relics</b> between duels.</p>
      <div class="suit-row">${SUITS.map((s) => `<span style="--suit:${s.color};--soft:${s.soft}">${s.glyph} ${s.name}</span>`).join("")}</div>
      <p class="keyword-row">${KEYWORDS.join(" · ")}</p>
    </div>
    <div class="mode-grid">
      ${MODES.map((m) => `<button class="mode-card" data-mode="${m.id}"><b>${m.name}</b><span>${m.text}</span><em>Play →</em></button>`).join("")}
    </div>
    <div class="title-hand">${ALL_CARDS.filter((c) => [7, 25, 43, 61].includes(ALL_CARDS.indexOf(c))).map((c, i) => cardHtml(c, game, i)).join("")}</div>
  </section>`;
}

export function draftHtml(game, muted) {
  const pickingRelic = Boolean(game.draftRelics?.length);
  return `${headerHtml(game, muted)}
  <section class="draft-screen">
    <p class="foe-kicker">WARDEN ${game.wardenIndex + 1} OF 8 DEFEATED · HP ${game.hp}/${game.maxHp} · SCORE ★ ${game.score.toLocaleString()}</p>
    <h2>${pickingRelic ? "Choose 1 of 3 relics" : "Add 1 card to your deck"}</h2>
    <p class="lede">${pickingRelic ? `24 relics exist in the festival chest — you hold ${game.relics.length}. Pick the one your deck wants.` : "Your deck grows stronger for the next warden. Bigger cards, bigger chains."}</p>
    ${pickingRelic
      ? `<div class="relic-grid">${game.draftRelics.map((r, i) => `<button class="relic-card" data-relic="${i}"><span class="relic-glyph">${r.glyph}</span><b>${esc(r.name)}</b><span>${esc(r.text)}</span><em>Claim relic ${i + 1}</em></button>`).join("")}</div>`
      : `<div class="draft-hand">${(game.draftCards || []).map((c, i) => `<div class="draft-pick">${cardHtml(c, game, i)}<button class="big-btn" data-draftcard="${i}">Add to deck</button></div>`).join("")}</div>`}
    <button class="big-btn ghost" data-act="skip-draft">Skip draft → next warden</button>
  </section>`;
}

export function endHtml(game, muted, won) {
  return `${headerHtml(game, muted)}
  <section class="end-screen ${won ? "won" : "lost"}">
    <div class="end-lantern">${won ? "🏮☀🏮" : "🌑🏮🌑"}</div>
    <h2>${won ? "Every lantern is lit!" : "The night wins this time"}</h2>
    <p class="lede">${won
      ? `You out-dueled all 8 wardens of the Solstice festival with ${game.relics.length} relics and a ${game.deck.length}-card deck.`
      : `${esc(game.warden.name)} keeps the lantern. You reached warden ${game.wardenIndex + 1} of 8 with ${game.relics.length} relics.`}</p>
    <div class="end-stats">
      <span><b>★ ${game.score.toLocaleString()}</b>score</span>
      <span><b>${game.hp}/${game.maxHp}</b>HP left</span>
      <span><b>${game.relics.length}/24</b>relics</span>
      <span><b>${game.deck.length}</b>cards in deck</span>
    </div>
    ${game.relics.length ? `<p class="keyword-row">${game.relics.map((r) => `${r.glyph} ${esc(r.name)}`).join(" · ")}</p>` : ""}
    <div class="end-actions">
      <button class="big-btn" data-act="restart">↻ Rematch — new ladder</button>
      <button class="big-btn ghost" data-act="title">Change mode</button>
    </div>
  </section>`;
}

export function overlayHtml(title, body, actions) {
  return `<div class="overlay"><div class="overlay-card"><h2>${title}</h2><p>${body}</p><div class="end-actions">${actions}</div></div></div>`;
}

export function helpHtml(game, muted) {
  return `${headerHtml(game, muted)}
  <section class="help-screen">
    <h2>How to duel</h2>
    <div class="help-grid">
      <article><b>1 · Read the intent</b><p>Every warden telegraphs its next move. Strike incoming? Play Shield or Frost. Guarding? Pierce and Burn ignore the wall. Mending? Finish it now.</p></article>
      <article><b>2 · Chain combos ×5</b><p>Play the same suit twice, or a rising cost, to extend your chain. Each chain step adds +25% damage, up to ×5 (×6 with the Combo Ribbon relic).</p></article>
      <article><b>3 · Spend Energy wisely</b><p>You refill to 3 Energy each turn (5 in Blitz). Cheap 0-cost cards keep chains alive; 6-cost mythics end duels.</p></article>
      <article><b>4 · Draft and climb</b><p>Win a duel, choose 1 of 3 relics from the 24-relic chest, then add a card. Eight wardens, each with a readable style.</p></article>
    </div>
    <h3>9 keywords</h3>
    <p class="keyword-row big">${KEYWORDS.join(" · ")}</p>
    <h3>4 suits, told by colour and shape</h3>
    <div class="suit-row">${SUITS.map((s) => `<span style="--suit:${s.color};--soft:${s.soft}">${s.glyph} ${s.name} — ${s.word}</span>`).join("")}</div>
    <h3>Keyboard &amp; mouse</h3>
    <p class="lede">Click a card or press 1–8 · E / Enter ends the turn · H help · P pause · M mute · R rematch. ${RELICS.length} relics, ${ALL_CARDS.length} cards, ${WARDENS.length} wardens, ${MODES.length} modes — all in this one festival.</p>
    <button class="big-btn" data-act="back">← Back to the duel</button>
  </section>`;
}
