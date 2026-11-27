// Home Ledger — the hand-in program (Node 22, standard library only).
// It copies the site (app/) and its screenshots (screenshots/) from beside
// this file into the output directory and writes the dossier the judge
// reads, using the vendored make.fun library. The library must stay
// untouched: the scorer rebuilds the dossier with its own copy and compares
// the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Resolve against this file's own location, never the working directory:
// the grader runs `node /bot/main.ts` from a directory that is not /bot.
const here = new URL('.', import.meta.url).pathname;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log('Home Ledger handed in to ' + out);

// A second line for the record: the dossier is the only file the program
// writes itself; app/ and screenshots/ are copied, never edited in place.
console.log('Dossier written; app/ and screenshots/ copied unchanged.');
