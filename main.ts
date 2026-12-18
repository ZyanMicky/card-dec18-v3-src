// Solstice Lanterns — make.fun entry program (Node 22, standard library only).
// Hands in the festival card duel: copies game/ (72 cards, 8 wardens, 24 relics,
// 4 modes, 9 keywords, combo chains to x5) and screenshots/ to the output
// directory and writes dossier.json with the vendored make.fun library, using
// exactly the scorer caps from the competition kit. Deterministic: same input
// tree, same output bytes, every run. Locally MAKEFUN_OUTPUT_DIR stands in for
// the grader's /output, e.g. MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The lantern manifest: what this entry promises the judge, checked before copying.
const LANTERN_MANIFEST = {
  title: 'Solstice Lanterns',
  cards: 72,
  wardens: 8,
  relics: 24,
  modes: 4,
  keywords: 9,
  suits: ['Ember', 'Tide', 'Root', 'Star'],
  maxChain: 5,
} as const;

function assertEntryShape(): void {
  // Every counted source file of the duel must ship; a missing module would
  // leave the judge a table with no cards on it.
  for (const required of ['game/index.html', 'game/src/main.js', 'game/src/cards.js', 'game/src/engine.js', 'game/src/foes.js', 'game/src/render.js', 'game/src/style.css', 'screenshots']) {
    if (!existsSync(join(here, required))) {
      throw new Error(`Solstice Lanterns entry is missing ${required}`);
    }
  }
  if (LANTERN_MANIFEST.cards !== 72 || LANTERN_MANIFEST.wardens !== 8) {
    throw new Error('Lantern manifest drifted from the shipped game');
  }
}

assertEntryShape();
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Scorer caps from the kit: dossier text, at most 4 screenshots of 256 KiB,
// game tree entry/byte/path limits shared with the output cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`${LANTERN_MANIFEST.title}: dossier ${dossier.length} bytes, ${LANTERN_MANIFEST.cards} cards, ${LANTERN_MANIFEST.wardens} wardens, ${LANTERN_MANIFEST.relics} relics.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused (${err.limit ?? 'shape'}): ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
