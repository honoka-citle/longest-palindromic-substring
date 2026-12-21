// Longest palindromic substring length per line, via Manacher's algorithm
// (linear time) run directly on the input bytes. Characters are printable
// ASCII, so one byte is one character and comparisons are exact.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in")) || readdirSync(inDir)[0];
const data = readFileSync(join(inDir, name));

// Split into lines on LF. The file ends with LF; the empty piece after the
// final LF is not a line. Empty lines inside the file are real lines.
const lines = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    lines.push([start, i]);
    start = i + 1;
  }
}
if (start < data.length) lines.push([start, data.length]);

// Reused radius buffer; lines are at most 5000 bytes by the brief, but
// size it from the longest line actually seen so nothing can overflow.
let maxLine = 0;
for (const [s, e] of lines) if (e - s > maxLine) maxLine = e - s;
const d = new Int32Array(Math.max(1, maxLine));

function longest(s, e) {
  const n = e - s;
  if (n < 2) return n;
  let best = 1;
  // Odd-length palindromes: d[i] = radius count around centre i.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && data[s + i - k] === data[s + i + k]) k++;
    d[i] = k--;
    if (i + k > r) {
      l = i - k;
      r = i + k;
    }
    const len = 2 * k + 1;
    if (len > best) {
      best = len;
      if (best === n) return n;
    }
  }
  // Even-length palindromes: d[i] = radius count around centre between i-1, i.
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && data[s + i - k - 1] === data[s + i + k]) k++;
    d[i] = k--;
    if (i + k > r) {
      l = i - k - 1;
      r = i + k;
    }
    const len = 2 * (k + 1);
    if (len > best) {
      best = len;
      if (best === n) return n;
    }
  }
  return best;
}

const out = new Array(lines.length);
for (let i = 0; i < lines.length; i++) out[i] = longest(lines[i][0], lines[i][1]);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.replace(/\.in$/, ".out")), out.join("\n") + (out.length ? "\n" : ""));
