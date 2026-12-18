# Solstice Lanterns — 72-Card Festival Duel: 8 Wardens, 24 Relics, 4 Modes, 9 Keywords, Combo ×5 Chains

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ZyanMicky/card-dec18-v3-src/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ZyanMicky/card-dec18-v3-src/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A complete browser card game built for the [make.fun best card game bounty](https://make.fun/c/best-card-game-20261218-0000).

## The game

Light every lantern on the longest night. Duel **8 wardens** up a festival ladder with a deck built from **72 unique cards** (4 suits told apart by colour and shape: ▲ Ember, ● Tide, ■ Root, ★ Star). Every warden telegraphs its next intent — strike, heavy blow, guard, or mend — so each hand is a decision: shield the blow, Frost it smaller, Pierce the guard, or finish the duel first.

- **Combo chains ×5** (×6 with the Combo Ribbon): same suit or rising cost extends the chain, +25% damage per step.
- **9 keywords**: Burn, Shield, Draw, Mend, Pierce, Echo, Surge, Frost, Bloom — every card carries one.
- **24 relics** drafted 1-of-3 between duels, plus a card draft that grows your deck.
- **4 modes**: Lantern Ladder, Endless Festival, Daily Lantern (seeded), Blitz Duels.
- Title screen, mid-duel table with both HP bars and intent, relic draft, victory and defeat screens, rematch, help, pause, mute, WebAudio chimes, full keyboard play (1–8 play, E end turn, H help, P pause, M mute, R rematch).

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in / build the dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell
- `game/src/cards.js` — the 72-card pool, suits, 9 keywords
- `game/src/foes.js` — 8 wardens, 24 relics, 4 modes, telegraphed intents
- `game/src/engine.js` — duel rules: energy, chains, keywords, drafts
- `game/src/render.js` — festival table, huge readable cards
- `game/src/main.js` — screens and keyboard/mouse input
- `game/src/audio.js` — WebAudio chimes, no audio files
- `main.ts` — entry program that writes the dossier

MIT licensed. Built on [make.fun](https://make.fun/r/3p4skphc).
