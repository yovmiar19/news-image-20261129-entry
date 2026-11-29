// Deterministic copier for the news-image-20261129 entry.
//
// The image was rendered at build time (HTML/CSS -> headless Chromium ->
// cropped to 1024x1024) and committed as entry.png. At grade time this
// program only copies those exact bytes to the output directory, so
// every run writes identical output. No network, no drawing, no
// randomness, standard library only.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
const png = readFileSync(join(repoRoot, "entry.png"));
writeFileSync(outPath, png);
console.log(`wrote ${png.length} bytes to ${outPath}`);
