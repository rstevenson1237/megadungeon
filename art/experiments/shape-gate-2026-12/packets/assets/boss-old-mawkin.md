# Asset packet: boss-old-mawkin

- Asset directory in the sandbox: `/tmp/shapegate/art/assets/creature/boss-old-mawkin` (kind `creature`). Run everything from `/tmp/shapegate`.
- Brief height: 3.9 m. Brief notes: Old Mawkin, a unique boss of the family-h-cap family, drawn bigger than its family: 1.7x the player as drawn, about 62 px tall. Drawn about 62 px tall at 1x.
- Approved shape (Robert approved it flat at the shape gate): `base.v4`.

## What you write (your arm is in the prompt the caller gave you)

| Arm | Starts from | Writes | Outline rule (checked with `node tools/art-decor/overlap.mjs <dir> <draft> <yours>`) |
| --- | --- | --- | --- |
| 2a | the approved volume draft `base.v13` (shape `base.v4`), or `base.v17` (shape `base.v16`) when the caller says the shape was revised | `base.v14` | keep it: mean overlap at least 0.95, every cell at least 0.90, against the approved shape |
| 2b | the approved shape `base.v4` | `base.v15` | budget: mean overlap at least 0.85, every cell at least 0.75, against `base.v4` |
| shape revision | `base.v4` and Robert's note | `base.v16` | none: this is a new shape draft for the gate |

## What you may read for this asset

Only your starting version(s) above and their renders under `out/`, `brief.json`, and `/tmp/shapegate/art/direction.json`. Do not read any other version file of this asset (the shipped one and the other arms' are in the same folder), `art/ledger.jsonl`, `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, or `/tmp/shapegate/keys-hidden` and `/tmp/shapegate/review`.

## What a fresh blind reviewer said about an earlier decorated version of this asset

The same note the December 6 makers had. Answer it as far as your arm's outline rule allows; name what you could not do.

> Blind score 6. Note: Reads as a many-headed beast at 1x with a horned central head, side heads and four facings that tell apart, at about the 62 px brief height, with the body ramp dominant for recolour. Biggest problem: the four legs are straight boxy pillars and the striped belly band looks mechanical, so it reads as a statue or robot, which breaks the no-boxy-bodies and organic-shape rules. Next: a base revision with bent, tapered haunches and clawed feet, a rounder barrel body without the hard bands, and thicker necks that sweep into the shoulders; then a finishing pass on pillow shading on the torso.
