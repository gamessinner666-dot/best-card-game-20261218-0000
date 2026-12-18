// GRAND EXPRESS — Entry hand-in script for make.fun best-card-game-20261218-0000
// Copies static game/ and screenshots/ into the output directory and writes dossier.json.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function verifyStaticTree(dir: string): void {
  const indexPath = join(dir, 'game', 'index.html');
  if (!existsSync(indexPath)) {
    throw new Error('Missing game/index.html in output directory');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    throw new Error('Missing screenshots/ directory in output directory');
  }
  const shotFiles = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.') && lstatSync(join(shotsDir, name)).isFile())
    .sort();
  if (shotFiles.length < 3 || shotFiles.length > 4) {
    throw new Error(`Expected 3 or 4 screenshots, found ${shotFiles.length}`);
  }
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(rootDir, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(rootDir, 'screenshots'))) {
    cpSync(join(rootDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  verifyStaticTree(outDir);
  try {
    const dossierJson = buildDossier(outDir, DOSSIER_CAPS);
    writeFileSync(join(outDir, 'dossier.json'), dossierJson);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`GRAND EXPRESS dossier check refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
