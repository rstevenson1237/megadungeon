# art-decor: scripts for the decor kit experiment

Node scripts with no dependencies. Run them from the project root (or the sandbox `/tmp/artexp`). The kit itself is `art/lib/decor.v1.js`; makers read `kit-api.md`.

| Script | What it does |
| --- | --- |
| `parts.mjs <asset> <version>` | The part names per facing (visible pixels), parts only in other states, and the anchors |
| `lock.mjs <asset> <shapeV> <decorV> [--decor-dir d] [--out f] [--fast]` | Silhouette lock, exact per cell; writes a diff image (removed red, added green); exit 1 on FAIL |
| `checks.mjs <asset> <version>` | accentBudget, dominantRamp and the colour cap, per cell; exit 1 on FAIL |
| `ab-sheet.mjs <asset> --arms base=vS,A=vA,B=<dir\|id>[:v] [--layers] [--catch <arm>] --keys <file>` | Blind sheets (each edge at most 1568 px) and the sealed key. `--catch <arm>` without `--layers`: one catch pair of that arm and no layer pairs |
| `overlap.mjs <asset> <draftV> <shipV> [--json] [--sheet f.png] [--budget mean,min]` | Outline overlap per cell (IoU of the opaque masks), mean, worst cell, per facing, far pixels (more than 2 px from the other mask, Euclidean as in design.md; Chebyshev beside it); `--sheet` draws draft, ship and difference at 2x. Exit 0 whenever it can read both renders, 1 only outside a given `--budget` |
| `tally.mjs <results dir> [--json]` | Ranks, the decision rule, layer and primitive keep rates, sign tests |
| `tally-gate.mjs <results dir> --versions versions.json --prior <decor results> [--json]` | The shape-gate experiment (`art/experiments/shape-gate-2026-12/plan.md`, section 4): validity, per-asset table, a1-a4, b1-b4 and the verdict |
| `test.mjs [--engine] [--quick]` | Tests for lock, tally, overlap, ab-sheet `--catch`, tally-gate and the kit. The overlap acceptance test (design.md's December table, about a minute) renders in a scratch copy of `art/` under the system temp folder; `--quick` skips it |

Render a decorated version with `DECOR_STATS=1` to print each layer's changed pixel count. At exit the kit warns about part names that matched nothing, and about layers that changed no pixel.

## Results folder

```
results/
  keys/<asset>.json            written by ab-sheet.mjs; reviewers never read it
  answers/<asset>--<reviewer>.json
  groups.json                  optional: { "decoration": [...], "controls": [...], "form": [...] }
  tokens.csv                   optional, columns by header: asset, route, phase and subagent_tokens (or tokens)
```

## Reviewer answer format

Write one file per sheet set and reviewer. Arms are named by the letters on the sheet; pairs by their labels (P1, P2 …).

```json
{
  "asset": "family-k",
  "reviewer": "r1",
  "rank": ["E", "Z", "G"],
  "reasons": { "E": "reads as a kobold at 1x", "Z": "flat but clean", "G": "noisy clusters" },
  "pairs": {
    "P1": { "pick": "left", "confidence": 2, "reason": "the eyes read" },
    "P2": { "pick": "same", "confidence": 1, "reason": "no difference" }
  }
}
```

- `rank`: every arm letter, best first.
- `pick`: `left`, `right` or `same` (no visible difference). Choose the better side; the key says which side carries the layer, so choosing it counts as "keep", choosing the other side as "drop", and `same` counts as neither.
- `confidence`: 1 (unsure) to 3 (sure).
- The catch pair is passed by `same`. A reviewer who fails it on a sheet is left out of that sheet's layer counts, but not out of its arm ranks.

## Shape-gate results folder (tally-gate.mjs)

```
results/
  keys/<asset>.json            ab-sheet keys with arms S, A, V, Da, Db, Ap (gate-*.json skipped); else ../keys-hidden
  answers/<asset>--<r>.json    with scores and the catch pair (packets/REVIEWER.md); else ../review/answers
  overlap-<asset>-<G0|Ap|Da|Db>.json   overlap.mjs --json
  robert.json                  { gate, gate2, drift: { <asset>: { verdict, words } } }
  tokens.csv                   phase,arm,assets,model,effort,subagent_tokens,...; maker rows: phase make or revision,
                               arm 2a or 2b, assets separated by ';'
```
