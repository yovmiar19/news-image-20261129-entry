// Deterministic copier for the news-image-20261129 entry.
//
// The image was rendered at build time (HTML/CSS -> headless Chromium ->
// cropped to 1024x1024) and committed as entry.png. At grade time this
// program only copies those exact bytes to the output directory, so
// every run writes identical output. No network, no drawing, no
// randomness, standard library only. Before writing, the PNG signature
// (first 8 bytes) is checked so a truncated or non-PNG file fails
// loudly instead of being silently copied as a broken entry.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.png");

// PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

mkdirSync(outDir, { recursive: true });
const png = readFileSync(join(repoRoot, "entry.png"));
if (png.length < PNG_SIGNATURE.length || !png.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png is not a valid PNG: bad or missing PNG signature");
}
writeFileSync(outPath, png);
console.log(`wrote ${png.length} bytes to ${outPath}`);
