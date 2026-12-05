// Byte Count Sprint: counts every byte value in a raw byte stream.
// Reads /input/<id>.in, writes /output/<id>.out: one line per byte value
// that occurs, "decimal-value decimal-count", ascending by byte value,
// each line LF-terminated. Empty input writes an empty answer.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

// The harness mounts the case at /input and /output in its sandbox and
// tells the entry where they are on the host through these variables
// (the process driver points them at host temp dirs instead).
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const inName = readdirSync(inputDir).find((f) => f.endsWith(".in"))!;
const id = inName.slice(0, -3);
const buf = readFileSync(`${inputDir}/${inName}`);

const counts = new Uint32Array(256);
const n = buf.length;
// Four-way unrolled count: independent increments let the JIT pipeline the
// loads instead of serialising on one counter slot per iteration.
let i = 0;
const m = n - (n % 4);
for (; i < m; i += 4) {
  counts[buf[i]]++;
  counts[buf[i + 1]]++;
  counts[buf[i + 2]]++;
  counts[buf[i + 3]]++;
}
for (; i < n; i++) counts[buf[i]]++;

let out = "";
for (let b = 0; b < 256; b++) {
  const c = counts[b];
  if (c) out += `${b} ${c}\n`;
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/${id}.out`, out, "utf8");
