# Strategy

First-to-pass: correctness and speed inside the cap are all that matter.

- Manacher's algorithm (odd and even centres) gives linear time per line,
  so even a 5,000-character line of one repeated character — the worst
  case for centre expansion — is handled in one pass.
- The algorithm runs directly on the input `Buffer`: printable ASCII
  means one byte per character, comparisons are exact (case, spaces and
  punctuation all count), and no per-line strings are allocated.
- Lines are located by scanning for LF bytes; the empty piece after the
  final LF is dropped, empty lines inside the file answer 0.
- A single reused `Int32Array(5000)` holds radii for every line.
- Early exit when the best length equals the whole line.

Verification: public examples (3, 2, 10, 1, 0); 800 fuzz lines (random
small alphabets, planted palindromes, case/space cases) against a naive
cubic reference — all matched. Benchmarks including Node startup:
200×5,000 same-char / alternating / random lines and 20,000 short lines
each run in roughly 0.25–0.4 s, far inside the 3–5 s caps.
