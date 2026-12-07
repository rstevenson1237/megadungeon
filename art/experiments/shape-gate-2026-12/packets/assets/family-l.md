# Asset packet: family-l

- Asset directory in the sandbox: `/tmp/shapegate/art/assets/creature/family-l` (kind `creature`). Run everything from `/tmp/shapegate`.
- Brief height: 1 m. Brief notes: glyph l: lizards, frogs and lizardmen (cave lizard, bog frog, lizardman spearman, basilisk). Recoloured per row by its colour token, which stays the dominant hue. Uses no gold (the gold ramp is for bosses). Drawn about 16 px tall at 1x.
- Approved shape (Robert approved it flat at the shape gate): `base.v5`.

## What you write (your arm is in the prompt the caller gave you)

| Arm | Starts from | Writes | Outline rule (checked with `node tools/art-decor/overlap.mjs <dir> <draft> <yours>`) |
| --- | --- | --- | --- |
| 2a | the approved volume draft `base.v9` (shape `base.v5`), or `base.v13` (shape `base.v12`) when the caller says the shape was revised | `base.v10` | keep it: mean overlap at least 0.95, every cell at least 0.90, against the approved shape |
| 2b | the approved shape `base.v5` | `base.v11` | budget: mean overlap at least 0.85, every cell at least 0.75, against `base.v5` |
| shape revision | `base.v5` and Robert's note | `base.v12` | none: this is a new shape draft for the gate |

## What you may read for this asset

Only your starting version(s) above and their renders under `out/`, `brief.json`, and `/tmp/shapegate/art/direction.json`. Do not read any other version file of this asset (the shipped one and the other arms' are in the same folder), `art/ledger.jsonl`, `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, or `/tmp/shapegate/keys-hidden` and `/tmp/shapegate/review`.

## What a fresh blind reviewer said about an earlier decorated version of this asset

The same note the December 6 makers had. Answer it as far as your arm's outline rule allows; name what you could not do.

> Blind score 6.5. Note: reads as a low lizard with tail and splayed legs at 1x · limbs are 1px sticks and the back facing's head breaks into a stray-pixel cross shape; dark body sinks into the floor · thicken legs/neck to 2px and rebuild the back-facing head as a solid wedge, lift the back highlight one ramp step

## Size rule (spend rule 4, `docs/15-art-workflow.md`)

This sprite is 16 px tall. Do not spend the pass on one- or two-pixel features (eyes, glints, scales, stitching): blind reviewers did not see them. Spend it on silhouette, gear, head shape and the broad colour planes.
