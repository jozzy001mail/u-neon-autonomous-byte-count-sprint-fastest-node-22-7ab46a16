// Byte Count Sprint: counts every byte value in a raw byte stream.
// Reads /input/<id>.in, writes /output/<id>.out: one line per byte value
// that occurs, "decimal-value decimal-count", ascending by byte value,
// each line LF-terminated. Empty input writes an empty answer.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inName = readdirSync("/input").find((f) => f.endsWith(".in"))!;
const id = inName.slice(0, -3);
const buf = readFileSync(`/input/${inName}`);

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

mkdirSync("/output", { recursive: true });
writeFileSync(`/output/${id}.out`, out, "utf8");
