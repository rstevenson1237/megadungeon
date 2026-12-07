# Asset packet: boss-sister-gloam

- Asset directory in the sandbox: `/tmp/shapegate/art/assets/creature/boss-sister-gloam` (kind `creature`). Run everything from `/tmp/shapegate`.
- Brief height: 2.9 m. Brief notes: Sister Gloam, a unique boss of the family-h family, drawn bigger than its family: 1.3x the player as drawn, about 47 px tall. Drawn about 47 px tall at 1x.
- Approved shape (Robert approved it flat at the shape gate): `base.v6`.

## What you write (your arm is in the prompt the caller gave you)

| Arm | Starts from | Writes | Outline rule (checked with `node tools/art-decor/overlap.mjs <dir> <draft> <yours>`) |
| --- | --- | --- | --- |
| 2a | the approved volume draft `base.v9` (shape `base.v6`), or `base.v13` (shape `base.v12`) when the caller says the shape was revised | `base.v10` | keep it: mean overlap at least 0.95, every cell at least 0.90, against the approved shape |
| 2b | the approved shape `base.v6` | `base.v11` | budget: mean overlap at least 0.85, every cell at least 0.75, against `base.v6` |
| shape revision | `base.v6` and Robert's note | `base.v12` | none: this is a new shape draft for the gate |

## What you may read for this asset

Only your starting version(s) above and their renders under `out/`, `brief.json`, and `/tmp/shapegate/art/direction.json`. Do not read any other version file of this asset (the shipped one and the other arms' are in the same folder), `art/ledger.jsonl`, `/home/user/megadungeon/art/experiments/`, `/mnt/project-files/`, or `/tmp/shapegate/keys-hidden` and `/tmp/shapegate/review`.

## What a fresh blind reviewer said about an earlier decorated version of this asset

The same note the December 6 makers had. Answer it as far as your arm's outline rule allows; name what you could not do.

> Blind score 7. Note: Reads at 1x as a hooded crone with a crook staff, about 46 px tall with the staff, which is on the 1.3x brief; four facings tell apart; attack arcs (raise, sweep, ground strike) read · biggest problem: the face is a flat dark-red blob with no eyes or jaw under the hood, and the hands are orange clusters, so the head does not read as a person at 1x · next: in the hood opening, 2 bright eye pixels plus one lighter ramp step on the cheeks and jaw; one darker ramp step in the hood's inner rim; fewer stray dark pixels on the ragged robe hem (stray pixels, jaggies); a cooler hand ramp
