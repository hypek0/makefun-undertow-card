// UNDERTOW build entry: copy the static game and its screenshots to the
// output directory and write the make.fun dossier next to them.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(root, {
  text_max_bytes: 262144,
  screenshots: { max: 8, max_bytes: 262144 },
  game_max_files: 64,
  game_max_bytes: 1048576,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, "dossier.json"), dossier);

console.log(`UNDERTOW dossier written to ${join(out, "dossier.json")} (${dossier.length} bytes)`);
