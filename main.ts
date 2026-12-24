// Embervale — Lanterns of the Wide World · make.fun entrypoint (Node 22).
// The game itself is the static site in game/ — open game/index.html in a
// desktop browser and it plays fully offline: a whole open-world vale with
// seven landmarks, a lantern route on the minimap, quests on foot and in a
// brass rover, and a festival ending. This program hands the entry in: it
// copies game/ and screenshots/ into the output directory and writes
// dossier.json there with the vendored make.fun library.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Embervale in one breath: Wren crosses a 3.8 km vale between Ember Village,
// Willow Market, Crystal Falls, the Sunken Chapel, Pinewatch Tower, the
// Brass Lighthouse and Festival Green — gathering sun-shards, delivering a
// parcel by brass rover over the river bridge, lighting three beacons,
// racing the checkpoint Lantern Road, and raising the great lantern while
// villagers, deer, thorn-sprites and a dotted-gold minimap route keep the
// world alive around the quest beam.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — nothing to hand in');
  process.exit(1);
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The brief wants 3 or 4 real rendered screenshots, each at most 256 KiB;
// fail here with a plain message rather than at the gate.
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((name) => !name.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) {
  console.error(`main.ts: screenshots/ holds ${shots.length} images, want 3 or 4`);
  process.exit(1);
}
for (const name of shots) {
  const bytes = statSync(join(here, 'screenshots', name)).size;
  if (bytes > 262144) {
    console.error(`main.ts: screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    process.exit(1);
  }
}

// Dossier caps for this bounty family, from the kit manifest.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`main.ts: dossier.json written to ${out} (${shots.length} screenshots)`);
