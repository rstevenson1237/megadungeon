# Asset packet: class-warlock

- Asset directory in the sandbox: `/tmp/shapegate/art/assets/character/class-warlock` (kind `character`). Run everything from `/tmp/shapegate`.
- Brief height: 1.8 m. Brief notes: the player as a Warlock, on the shared player body so every class has the same proportions. Drawn about 29 px tall at 1x.
- Approved shape (Robert approved it flat at the shape gate): `base.v7`.

## What you write (your arm is in the prompt the caller gave you)

| Arm | Starts from | Writes | Outline rule (checked with `node tools/art-decor/overlap.mjs <dir> <draft> <yours>`) |
| --- | --- | --- | --- |
| 2a | the approved volume draft `base.v11` (shape `base.v7`), or `base.v15` (shape `base.v14`) when the caller says the shape was revised | `base.v12` | keep it: mean overlap at least 0.95, every cell at least 0.90, against the approved shape |
| 2b | the approved shape `base.v7` | `base.v13` | budget: mean overlap at least 0.85, every cell at least 0.75, against `base.v7` |
| shape revision | `base.v7` and Robert's note | `base.v14` | none: this is a new shape draft for the gate |

## What you may read for this asset

Only your starting version(s) above and their renders under `out/`, `brief.json`, and `/tmp/shapegate/art/direction.json`. Do not read any other version file of this asset (the shipped one and the other arms' are in the same folder), `art/ledger.jsonl`, `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, or `/tmp/shapegate/keys-hidden` and `/tmp/shapegate/review`.

## What a fresh blind reviewer said about an earlier decorated version of this asset

The same note the December 6 makers had. Answer it as far as your arm's outline rule allows; name what you could not do.

> Blind score 6.5. Note: works: clean 4-facing read at 1x, horned headpiece + sickle + red pact tome give a distinct hand/head silhouette, egg head and bent elbows follow the rules · biggest problem: the knee-length olive greatcoat with open legs reads as a soldier/ranger, not a warlock, and the dark olive body ramp sits low against dark floors (horns are 1-2 px grey nubs that vanish at 1x) · next: base revision - lengthen into a dark robe/cloak, enlarge horns or hood crown by 2-3 px with a lighter ramp step, lift the body ramp one step; finish later for outline and clusters on the side-facing head

## Size rule (spend rule 4, `docs/15-art-workflow.md`)

This sprite is 29 px tall. Do not spend the pass on one- or two-pixel features (eyes, glints, scales, stitching): blind reviewers did not see them. Spend it on silhouette, gear, head shape and the broad colour planes.
