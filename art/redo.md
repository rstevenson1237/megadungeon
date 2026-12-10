# Art redo list

Approved and exported assets that are worth redrawing, with one proposed fix each. Robert approved batches 1 and 2 as
they were (October 12 and 13, 2026), so each one here is a candidate, not a fault in the build: an asset leaves this
list when Robert asks for its redo and the new version is approved, or when he says to keep it. Every redo is drawn
under the current settings (body rigs, the v1 lineup check, the blind gate) and needs no game code change, since the
asset contracts only grow.

Scores are own / blind, out of 10; the bar (`review.approveMin`) is 6.5 on the blind score. Source: `artgen status`
and the roster reviews in `art/ledger.jsonl`, October 18, 2026.

## Below the bar (0)

The art redo wave 3 (November 21, 2026) took the 7 terrain rows: Robert approved the new teleporter (base.v8, 7 / 6.5),
stairs down (base.v5, 7 / 6.5) and shallow water (base.v7, 6.5 / 6), and kept the shipped floor, stairs up, deep water
and rubble, so none of the terrain is on this list any more. Wave 4 (November 26, 2026) took the thief and
beastmaster (approved, 6 / 6.5 and 6.5 / 6.5) and the sorcerer (Robert kept the shipped one after the bareheaded
redraw missed the blind check twice), and Robert approved the new priest (6.5 / 6.5), warlock (7 / 6.5) and trader
(6.5 / 6). artgen's shape gate (image_tools issue #68) held those three back until November 30, 2026, when Robert
approved the outline the gate was waiting on, and they shipped. Wave 5 (November 27, 2026) took the nine small families: Robert approved the new lizard (6 / 6.5), rat (6.5 / 7), bat (5.5 / 6.5), eel (5.5 / 6.5), fungus horror (6.5 / 6.5), kobold (5 / 5.5) and insect swarm (6 / 6), and kept the shipped wolf and bear after their redraws only tied them on the blind check.
Wave 6 (November 30, 2026) took the eight large families: Robert approved the new giant (6.5 / 6.5), troll (6 / 6.5),
vampire (6.5 / 6.5), hydra (6.5 / 6.5), golem (6 / 6.5), dragon (6.5 / 6.5), orc (6.5 / 6.5) and wraith (6.5 / 6). The
wraith is still under the bar: both reviewers find it small, and its brief height (2 m) caps it at 36 px; a larger
brief height (about 2.7 m) would let it grow.

The final redo (December 9 to 10, 2026) also took the shipped assets still under the bar. Robert approved the new floor (7), stairs up (7.5), shallow water (7), deep water (7.5) and debris (7.5); the sorcerer (7), trader (6.5), wraith (7, now drawn at 2.7 m), giant wasp swarm (6.5, brief `pieces: 9`) and cave bear (6.5), all in two drawn facings. The kobold (5.5) and wolf (6) missed after two attempts and keep their shipped sprites; their unapproved attempts are in `art/candidates/`. Wave 5 (December 10, 2026) redrew Eshkal (base.v11, blind 6, a tie with the shipped 6: the head and wings grew, but the legs and rump still read as before) and Old Mawkin (base.v13, a long low trunk with three necks, blind 4.5: it read as a llama), so both keep their shipped sprites; the attempts are in `art/candidates/`.

## Next pass (December 10, 2026)

Robert said to ship what exists and keep the rest here for later. Each was tried twice under the spend rules, so the next try needs a new approach, not another tweak, and a capped budget approved first.

| Asset | Shipped | Last attempts (blind) | Note for the next pass |
| --- | --- | --- | --- |
| family-armour | glyph | v5 5, v6 5 | Pale lump either way. Needs a reference silhouette (a hauberk with sleeves seen from above) or a hand-placed pixel sketch before drawing. |
| family-quest-item | glyph | v3 to v5: 5, 5.5, 6 | Reads as bundle or bottle. Try a rolled scroll or a sealed tube with a cord, not a cloth bundle. |
| fx-miss | glyph | v4 6, finish.v1 5.5, v5 5.5 | Reads as rock or a blade swipe. Start from `artgen fx` dust and the stone ramp; show a puff expanding in 4 frames with no arc. |
| icon-slowed | glyph | v5 5, v6 4 | At 9 x 9 the snail fails. Try a turtle shell side-on, or a downward chevron with a drip. |
| icon-asleep | glyph | v5 4.5, v6 4 | Dark block. Try a bold white "Z" pair on transparent ground with no eye. |
| icon-held | glyph | v5 5, v6 6 | Closest: two linked rings read as shackle. Open one ring and darken the holes. |
| family-k (kobold) | v8 | v9 6, v10 5.5 | Attempts in `art/candidates/family-k`. Dark blob; needs a separate head, one dominant ramp and a lighter body. |
| family-q (wolf, boar, nightmare) | finish.v3 | v9 5.5, v10 6 | Attempts in `art/candidates/family-q`. Lumpy; needs a spine curve, visible leg pairs and a tail. |
| boss-eshkal-the-unmaker | v10 | v11 6 (tie) | Attempt in `art/candidates/`. Use `form.loft` for the legs and rump, which the maker skipped. |
| boss-old-mawkin | v12 | v13 4.5 | Attempt in `art/candidates/`. Show three necks in every idle and walk frame; make the body broader. |

## Lineup notes on assets above the bar

- **The casters look alike:** done in wave 4 for the illusionist (brimmed hat, half mask, split cape, mirror),
  necromancer (deep cowl, skull staff) and hermit (bent old man, beard, stick); the sorcerer keeps its red robe and
  orb as the one glowing caster; the new warlock (horned hood) shipped on November 30, 2026.
- **The golem** (family-c-cap) reads as a mech; with the metal and stone ramps now allowed for creatures, redraw it in
  stone or iron. Done in wave 6 (stone, glowing eye slits).
- **The giant's recolour ramp** covers a small area, so the per-row colour barely shows. Wave 6 made the hides and jerkin the leather recolour ramp.

## Batch 3: not approved, below the bar (6)

Task 6.7 ran one capped revision per asset (October 23, 2026). Robert approved the 21 above the bar and sent these 24 here. The art redo wave 1 (November 20, 2026) approved 7 more (coins, gems, weapon, book, bolt, push, die lost); the 5 floor items and effects it left below the bar carry its notes. Wave 2 (November 21, 2026) approved 4 more (sign, sarcophagus, Spirit Totem, cursed); the 3 features and 5 status icons it left carry its notes, after one revision and one retry each. They are not exported, so the game draws their glyph until a redo is approved.


The final redo (December 9, 2026) approved seven of the 13 here: ammunition (6.5) and clothing (6.5) in wave 1, and the altar (7.5), floor rune (6.5), wall rune (6.5), hasted (7) and poisoned (6.5) in wave 2, under the new line exception (`review.lineMin` 0.65), the venom ramp and the stone ramp for effects (Spec 01b). Still open after two attempts each: armour (blind 5, 5), quest item (5.5, 6), miss (5.5, 5.5), slowed (5, 4), asleep (4.5, 4) and held (5, 6). Per the spend rules, a third attempt needs a new approach.

| Asset | Final | Score | Proposed fix |
| --- | --- | --- | --- |
| family-armour | base.v1 | 6 / 6 | Wave 1 (Nov 20): v3 front-on shirt (blind 5) and v4 1px checker (own 4.5, a speckled rock) both lost to v1. Keep v1's flat folded pose, smaller; mail as 2px ring clusters, not a 1px checker; sleeves, collar notch and hem |
| family-quest-item | base.v2 | 7 / 6 | Wave 1: v3 read as a bottle, v4 as rubble (own 5). Big cloth planes (light top, mid side, dark under), one unbroken cord with a knot, a raised tied end or tag |
| fx-miss | base.v4 | 6.5 / 6 | Wave 1: reads as snow or rock mounds. Needs warm dusty grey-brown and an open (not closed) outline; effects lack stone/dirt ramps and the line gate wants a dark outline, so this needs a direction decision first |
| icon-slowed | base.v3 | 6.5 / 5 | Wave 2: v3 reads as a boot or tag (tall grey body, slash spiral); retry v4 made the shell boxy (own 5.5). v2 is still the best snail. |
| icon-asleep | base.v4 | 6.5 / 6 | Wave 2: v4 (lid arc plus a z) is the first to read as sleep; the z's dark plate is heavy. Closest to the bar: shrink the z, widen the lid, three lashes. |
| icon-held | base.v4 | 5.5 / - | Wave 2: v3 read as a ring on a stem, v4 as a chair or padlock; the line check leaves no room for an open cuff at 9 x 9. |

Open lineup notes from batch 3:

- **Coins:** Robert chose gold on October 24, 2026. `art/direction.json` now has a `gold` ramp for props (the gold material maps to it), so the redo draws the coins in `gold`, not the metal or accent ramp.
- **fx-hit and icon-blessed:** done in wave 2 (November 21, 2026): icon-blessed is now a sun with eight rays (base.v4, blind 6.5).
- **The outline check and small art:** the line check needs 85% of edge pixels in the outline colour. Carved runes and 9 x 9 icons can't meet it and still read; a per-kind exception would need Robert's approval.

## Batch 4: approved below the bar (2)

Robert approved all 44 task 6.9 assets on November 18, 2026. These 16 carried a blind score under 6.5 in their approval
warnings (`art/ledger.jsonl`). Robert asked on November 20, 2026 to work through the whole list, so they are added here.
The common complaint: boxy bodies, thin or small for a boss, facings that differ little.

Wave 7 (December 1, 2026) redrew the first eight: Robert approved the new Drowned Duke (base.v9, 6.5 / 6.5), Tallow King
(base.v7, 6.5 / 6.5), Grask (base.v7, 7 / 6.5), Hexmother Yarrow (base.v7, 7 / 7), Azhul (base.v5, 6.5 / 6.5), Hrolf
(base.v5, 6.5 / 6.5) and Morrigan Dusk (base.v7, 6.5 / 6.5), and kept the shipped Eshkal after both redraws missed the
blind check. The reviewers' remaining notes on the seven: tube-like arms and legs, and Morrigan's staff touches the
frame edge in two attack frames.

Wave 8 (December 2, 2026) redrew the other eight: Robert approved the new Varn Ironmouth (base.v8, 6.5 / 7), Hollow Abbot
(base.v7, 7 / 7), Lantern Man (base.v5, 6.5 / 7), Hungering Dark (base.v5, 6.5 / 6.5), Sister Gloam (base.v8, 7 / 7) and
Qorra of the Lake (base.v6, 7 / 7). Old Mawkin's detail pass missed the blind check after its retry (v8, 6.5 / 5.5), and
the Gilded Wyrm's redrawn outline stayed weak (v5, 5.5 / 6), so both keep their shipped sprites. The reviewers' remaining
notes: Hungering Dark's eye competes with its maw and its body is shaded in flat facets; Qorra's back-view neck is still a
straight pillar and the coil bands carry dash noise; Gloam's face and hands blur at 1x. Clearing artgen's shape gate
(image_tools #68) needed the rejected outlines of Gloam (v5), Qorra (v3) and the Wyrm (v4) recorded as approved, with
Robert's yes on December 2, 2026; none of them ships.

Wave 9 (December 3 to 5, 2026) took the last three. Robert approved the new Gilded Wyrm (base.v12 = v11, 6.5 / 7), now in
gold, and the new Eshkal (base.v10 = v9, 6.5 / 6). Eshkal ties its shipped sprite on the blind score, but it drops the frog
read. Old Mawkin missed again (outline v10 4 / 4, retry v11 5 / 5) and keeps its shipped sprite (base.v12 = v5). Shipping
them needed artgen's redo limit overridden (`feedback --force`) and two outlines Robert never saw (Mawkin v10, Wyrm v9)
recorded as approved to clear the shape gate (image_tools #68), both with his yes on December 5, 2026. Neither ships.

| Asset | Final | Blind | Proposed fix |
| --- | --- | --- | --- |
| boss-eshkal-the-unmaker | base.v10 (= v9) | 6 | Wave 5 (December 10): v11 kept the frame and grew the head and wings (blind 6, a tie); it needs real form tools (`form.loft` for legs and rump), which the maker did not use. The legs are still tubes with capped highlights, the back-view rump reads as a balloon, and the head and wings are small for a 3.7x boss; taper and join the legs into the hips, taper the rump into the tail, and make the frayed wings and echo cracks readable at 1x |
| boss-old-mawkin | base.v12 (= v5) | 6 | Wave 5 (December 10): the crocodile-body plan (v13) scored 4.5: one neck shows in idle and walk, and the body is small. Missed in waves 8 and 9 (v8 6.5 / 5.5, v11 5 / 5): front and back read as a hunched ape whatever the neck layout. Try a different body plan: a long, low, crocodile-like trunk seen mostly from the side, with three slim necks clearly apart, or a brief change to a two-headed beast |

## Lineup notes only (0)

Above the bar, but redrawn in the same pass for the lineup notes above: class-warlock (the casters, shipped November 30,
2026) and family-c-cap (stone golem, not a mech, approved in wave 6). Wave 4 approved the illusionist, necromancer, hermit and
bandit (masked, blade raised).
icon-blessed was redrawn and approved in wave 2.
