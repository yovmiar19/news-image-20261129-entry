// news-image-20261129 v3 — deterministic entry copier.
// Reads the pre-rendered entry.png next to this file, validates that it is a
// genuine 1024x1024 PNG under 1 MiB, and writes the exact same bytes to
// /output/entry.png. Standard library only, no network. Running it twice
// produces identical output bytes.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MAX_BYTES = 1048576;

const root = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(root, "entry.png");
const data = readFileSync(sourcePath);

if (data.length < 33) {
  throw new Error("entry.png is too short to be a PNG");
}
if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png does not start with the PNG signature");
}
if (data.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("entry.png is missing its IHDR chunk");
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
}
if (data.length > MAX_BYTES) {
  throw new Error(`entry.png is ${data.length} bytes, over the 1 MiB limit`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", data);
console.log(`wrote /output/entry.png (${data.length} bytes, ${width}x${height})`);
