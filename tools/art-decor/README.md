# art-decor: scripts for the decor kit experiment

Node scripts with no dependencies. Run them from the project root (or the sandbox `/tmp/artexp`). The kit itself is `art/lib/decor.v1.js`; makers read `kit-api.md`.

| Script | What it does |
| --- | --- |
| `parts.mjs <asset> <version>` | The part names per facing (visible pixels), parts only in other states, and the anchors |
| `lock.mjs <asset> <shapeV> <decorV> [--decor-dir d] [--out f] [--fast]` | Silhouette lock, exact per cell; writes a diff image (removed red, added green); exit 1 on FAIL |
| `checks.mjs <asset> <version>` | accentBudget, dominantRamp and the colour cap, per cell; exit 1 on FAIL |
| `ab-sheet.mjs <asset> --arms base=vS,A=vA,B=<dir\|id>[:v] [--layers] --keys <file>` | Blind sheets (each edge at most 1568 px) and the sealed key |
| `tally.mjs <results dir> [--json]` | Ranks, the decision rule, layer and primitive keep rates, sign tests |
| `test.mjs [--engine]` | Tests for lock, tally and the kit |

Render a decorated version with `DECOR_STATS=1` to print each layer's changed pixel count. At exit the kit warns about part names that matched nothing, and about layers that changed no pixel.

## Results folder

```
results/
  keys/<asset>.json            written by ab-sheet.mjs; reviewers never read it
  answers/<asset>--<reviewer>.json
  groups.json                  optional: { "decoration": [...], "controls": [...], "form": [...] }
  tokens.csv                   optional: asset,route,phase,tokens (route B, A' and so on)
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
