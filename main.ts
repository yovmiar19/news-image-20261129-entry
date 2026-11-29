// Deterministic copier: reads the committed entry.png and writes it to the
// output directory. Standard library only. No network, no randomness, no
// clock: the same input bytes always produce the same output bytes.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY = 'entry.png';
const MAX_BYTES = 1048576;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, ENTRY);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const target = join(outDir, ENTRY);

const png = readFileSync(source);

if (png.length > MAX_BYTES) {
  throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB limit`);
}
if (!png.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error('entry.png is not a PNG file');
}
const chunkType = png.subarray(12, 16).toString('ascii');
if (chunkType !== 'IHDR') {
  throw new Error('entry.png has no IHDR chunk');
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, png);
