// The Clockwork Conservatory — entry program (Node 22+, standard library only).
//
// The game itself is the static site under game/: two hand-painted canvas
// panels per scene, four scenes, thirty differences, no network requests.
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file into /output (MAKEFUN_OUTPUT_DIR stands in for /output
// outside the grader) and writes /output/dossier.json with the vendored
// make.fun library, so the judge reads the same summary the gate rebuilds.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game with:
//   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots of at most 256 KiB, a game tree of at
// most 993 entries / 48 MiB, paths within 1000 bytes. Passing the same caps
// here means a local run refuses exactly what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): boolean {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
    return true;
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    console.error('Fix the named file (screenshot count/size, game tree caps) and run again.');
    return false;
  }
}

copyEntryTree();
if (!writeDossier()) {
  process.exitCode = 1;
} else {
  console.log(`The Clockwork Conservatory: game/, screenshots/ and dossier.json written to ${outputDir}`);
}
