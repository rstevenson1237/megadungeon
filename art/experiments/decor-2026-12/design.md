# Decor kit experiment: design

Written December 6, 2026 for the design phase of the decor kit test (`protocol.md`). Analysis and design only: nothing in the repo was changed and no asset was drawn. Every claim marked **(verified)** comes from a probe I ran in the sandbox `/tmp/artexp`, and its probe files are left there. **(guess)** marks an estimate.

Probe files in the sandbox (throwaway, never to be copied back): `art/lib/decor-probe.js`, `decor-probe2.js`, `probe-decor.js`, `scene-probe.js`; `family-k/base.v9`, `base.v10`, `finish.v3`; `boss-hexmother-yarrow/base.v8` to `base.v10`; `boss-eshkal-the-unmaker/base.v11`; `art/assets/creature/probe-q3d`, `art/assets/character/probe-b3d`, `art/scratch/q3d-full`; images in `probe/`.

## 0. Findings that change the plan

1. **The decorated passes we shipped also redrew the outline.** I compared each Robert-approved shape draft with the version that shipped from it, cell by cell (opaque pixel masks):

   | Asset | Approved shape, then shipped | Mean overlap (IoU) | Pixels more than 2 px outside the other outline, per cell |
   | --- | --- | --- | --- |
   | Old Mawkin | v4, then v5 | 1.00 | 0 |
   | Warlock | v7, then v8 | 0.95 | 1 |
   | Sister Gloam | v6, then v7 | 0.86 | 11 |
   | Kobold (family-k) | v5, then v6 | 0.83 | 8 |
   | Lizard (family-l) | v5, then v6 | 0.81 | 0 |
   | Eshkal | v7, then v9 | 0.73 | 1,458 |
   | Hexmother Yarrow | v4, then v6 | 0.65 | 343 |
   | Old Mawkin (wave 8) | v6, then v8 | 0.58 | 634 |

   The engine's shape keys agree: only Mawkin v5 kept its draft's key. The sources say why: "the one decorated pass. Outline notes fixed first" (Hexmother v5, Warlock v8, Lizard v6, Rat v6). Route A has never been "decoration on a locked silhouette". It has been a mixed shape-and-decoration rewrite.
2. **Measured blind, decoration adds little on average.** The report cites +0.78 from shape draft to first decorated version in the boss batch. Those were own scores (all 55 boss-batch shape approvals had an own score, and only 16 had a blind one). Across the 49 cases where both the approved draft and the next version have a blind score, the gain is **+0.18** (20 up, 17 the same, 12 down). Some drafts scored higher blind than what shipped from them: Kobold v5 got 7 and v6 got 5.5, the Rat got 7.5 then 7, and Mawkin v6 got 6 then 5 (verified, `art/ledger.jsonl`).
3. **Shape drafts are not all flat.** Hexmother v4 is flat fills. Kobold v5 already uses sphere, cylinder and normal shading on its shapes. A lighting layer will add a lot to the first and little to the second.
4. **The kit can decorate an approved shape file without editing it (verified).** A new base file imports the approved version as a module and intercepts `ctx.lib.t2.scene`, `ctx.lib.proc` and `scene.render` before calling its `render`. Proc layers (materialNoise, ao, rimLight, pattern, decal), and changing a part's `shade` or `mat`, changed **0** opaque pixels on Hexmother v4 and Kobold v5. The gate passed, and the engine's shape key stayed identical to the draft's (`0037d20a` and `1fe63480`). A decal circle drawn well past its part is clipped to the part.
5. **The kit can work out part masks (verified).** It re-renders the captured `scene.specs`, with one part on one ramp and the rest on another and no outline. That gives the part's visible pixels in any cell. A hem trim built this way followed Hexmother's ragged hem in every facing and every frame (`probe/hex_hem.png`).
6. **Raw rig poses do not land on the drawn pixels in our boss sources (verified).** A decal at the captured `pose.at('head')` on Eshkal v7 landed on nothing in every cell. The source moves its parts afterwards (a `translate: [dx, 0]` group and its own `pt()` transforms), and it builds two poses per cell. Anchors must come from part masks or from the asset's own `anchors(ctx)`, not from the rig.
7. **3D works for non-bipeds, though only bipeds are documented (verified).** `ctx.lib.rigs.body3d('quadruped')` renders and walks in `scene3d`. For this game's facings, `s/w/n/e` must be passed as `sw/nw/ne/se`; otherwise the iso camera shows the body head-on and side-on (`probe/q3d.png`). The rigged biped template renders at 32 x 40 and passes the gate, but it looks blocky beside `person.v1` (`probe/b3d.png`).
8. **Finish-side lighting and outlines fail this direction's gate (verified).** `px.light.rim`, `px.outline.inner` and `px.outline.selout` on Kobold failed `line` (58.7% dark edge, minimum 85%) and `light`. In base files, `ctx.lib.px` does not exist: only finish files have it.
9. **Facings.** Spec 01b draws two facings (front and back) and mirrors them. `person.v1` and `beast.v1` already do this. The bosses use the engine rig with the default mirror, so they draw s, e and n and mirror only w. The report's "draw twice what ships" applies to the bosses, not to the classes or families.
10. **CLI bug (verified).** `--json` output is cut at 64 KiB when piped: `brief list --json | wc -c` gives 65,536, and the same output written to a file is 107,930 bytes.

## A. The decoration layer model

**Where a layer lives.** One file per decorated version, `base.vN.js`, which imports the approved shape version and the kit:

```js
import * as shape from './base.v7.js';                      // the approved shape, never edited
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'light',  intent: 'light',    op: 'reshade',  parts: { coat: 'normal', 'upper-arm': 'cyl', head: 'sphere' } },
  { id: 'form',   intent: 'light',    op: 'formShadow', parts: ['coat', 'hood'] },
  { id: 'ink',    intent: 'outline',  op: 'innerLine', between: [['coat', 'belt'], ['head', 'collar']] },
  { id: 'eyes',   intent: 'face',     op: 'eyes',     kind: 'glow', when: 'front' },
  { id: 'hem',    intent: 'clothing', op: 'trim',     part: 'coat', edge: 'bottom', w: 1, mat: 'accent', band: 1 },
  { id: 'tone',   intent: 'colour',   op: 'tone',     part: 'hood', shift: -1 },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS);
```

A declarative list keeps a pass to a few lines, gives every layer a stable id that the A/B sheet can switch off, and lets a script read what was done. `decorate` must re-export `params` and `meta`: without `params`, Eshkal's `pal[prm.hide]` failed (verified).

**What `decorate` does in each cell** (all verified in the probes, apart from the single combined part-index render):

1. Wraps `ctx.lib` so that the shape module's `t2.scene`, `proc` and `scene.render` calls pass through the kit. Bosses call `s.render()` directly, and `person` and `beast` call `ctx.lib.proc(s)`. Both paths were probed.
2. Captures the scene's `specs`, which hold every part by name, including nested group children.
3. Renders the part masks once per cell. Each part gets its own (ramp, band) pair, with no outline, underlay or ink. Twelve ramps of three steps give about 35 distinct parts.
4. Applies the layers in order, in three kinds:
   - **spec edits**: `shade`, `axis`, `mat` and `band` only, never geometry;
   - **proc layers**: the engine's own;
   - **decals**: pixel lists that the kit computes from part masks, on a ramp and band.
5. Lets the original `render` finish rasterising.

Layers that only do these three things cannot move the silhouette. That was verified for spec edits, proc layers and decals.

**Anchors.** In order of trust:
- part-mask anchors: a part's top, bottom, left or right edge, its centroid, and its lit or shaded edge;
- the asset's own `anchors(ctx)` (head, eye, eye2, mouth, hand, ground), which the shape files already export;
- for `person.v1` assets only, its exported `layout(ctx)` (headY, shoulder, waist and so on).

Raw rig poses are not used (finding 6).

**Facing masks.** `when: 'front' | 'back' | 'all' | ['s','w']`, where front means s and e and back means w and n. In `person` and `beast` assets, decoration is computed on the unflipped drawing and flips with it, so asymmetric marks such as a sash stay consistent. In engine-rig bosses, w is mirrored from e by the engine, so a layer applied to e shows mirrored on w.

**Intent mapped to engine facilities.** "Usable" means callable from project code in a base file.

| Intent | Engine facility | Usable from project code | Used in the kit |
| --- | --- | --- | --- |
| light | t2 `shade` modes (flat, cyl, sphere, normal, linear, bevel) | Yes, by editing captured specs (verified) | `reshade` |
| light | proc `rimLight`, `ao`, `materialNoise` | Yes (verified) | `rim`, `ao`, `grain` |
| light | t2 `cast`, proc `castShadow`, `groundShadow` | Yes (documented; groundShadow verified) | not needed: drafts carry it |
| outline | direction line pass, `underlay` ink | Yes, but these are geometry and part order | not touched |
| outline | `px.outline.inner` / `selout` (finish) | Finish files only; failed the gate here (verified) | replaced by `innerLine` decals |
| face | `rect` shapes at anchors; finish `patch` | Decals of 1 px rects work in base files (Kobold v6 does this) | `eyes`, `mouth` |
| clothing, accoutrement | `decal` (part-clipped, ramp, band, Bayer opacity) | Yes (verified) | `trim`, `belt`, `strap`, `brooch` |
| pattern | proc `pattern` (stripes, planks, bricks, grid, checker, rivets), `detail` (seeded mask) | Yes (pattern verified, detail documented) | rivets only; scales written fresh |
| colour | spec `mat` swap; decal over a whole part with `band: 'keep'` | Yes (verified) | `tone` |
| any | `Scene.shapeMask(spec, M, ss)` | Internal, needs a matrix (verified it throws without one) | not used |
| any | `ctx.lib.post.outline/selout/quantize` | Present in the base lib (read in the bundle); not probed | not used in v1 |

**Written fresh:** the interceptor, the part-mask render, edge and band selectors, form shadow from the light vector, inner lines between named parts, scale and plate stamps, eye sets, trims, the colour checks, and the two scripts in section C. I estimate about 400 lines for the library **(guess)**.

**Where the report's proposal is wrong or needs care**
- "Anchored to rig bones": in our hand-written boss sources, rig bones are not in pixel space (finding 6). Use part masks.
- "Pixels outside the outline may not change, within a pixel or two": decoration built from spec edits, proc layers and decals changes zero pixels, so a tolerance only hides shape edits. The lock should be exact, with a declared allowance only for accoutrements that must stick out (section C).
- Accessories that stick out, such as a lantern, quiver or plume, are new silhouette, which is the thing Robert approves at the shape gate. Keep them out of v1. None of the six briefs needs one.
- "Clean-up becomes opt-in" is right. In v1, the kit never calls `fix.*`.

## B. The v1 primitive set

The form primitives in the report (limb, torso, head, blend, membrane, chain, horn, hand, panel) **cannot be tested in route B**, because they change the silhouette and route B locks it. They belong to route C and to a later plugin phase. The report's plan to write limb, head, blend and membrane first, before the experiment, would spend kit effort that the experiment cannot measure. v1 is cut to what the six test assets need.

"How" means: S = spec edit, P = engine proc layer, D = decal computed from part masks. All are project-side JS; none needs an engine change.

| Primitive (API) | What it draws | How | Status | Priority | Used by |
| --- | --- | --- | --- | --- | --- |
| `reshade(parts: {name: mode})` | Volume on flat drafts (cyl limbs, sphere heads, normal masses) | S | Verified (Hexmother) | 1 | Gloam, Mawkin, Eshkal, Lizard |
| `formShadow(parts, {depth})` | Shade band on the side away from `camera.light`, following the part's own mask edge | D | Designed | 1 | all six |
| `rim(parts)` | Lit edge on the light side | P (`rimLight`) | Verified | 1 | all six |
| `specular(part, {n})` | 1 to 2 px of the top light step on metal, horn or an orb, at the most lit pixel | D | Designed | 2 | Warlock, Gloam, Eshkal |
| `glowBleed(src, {r})` | Neighbouring parts one step lighter within r px of a glow or accent part | D | Designed | 2 | Eshkal (void crack), Gloam (orb) |
| `innerLine([[a, b]...])` | Darkest step of part a where it touches part b | D | Designed | 1 | all six ("ink between parts", 25 notes) |
| `eyes({kind: dot / slit / glow / pair, anchor})` | Eye pixels at the `eye` and `eye2` anchors or the head mask's facing side; front only | D | Designed (1 px decals verified) | 1 | all six |
| `mouth({kind: line / fangs / jaw})` | Mouth line or 1 px fangs below the eyes | D | Designed | 2 | Kobold, Eshkal, Mawkin |
| `trim(part, {edge: bottom / top / cuff, w, mat, band})` | Band along a part's own edge (hem, collar, cuff) | D | Verified (Hexmother hem) | 1 | Gloam, Warlock, Kobold |
| `belt(part, {y, buckle})` | Leather band across a part at a height, with a 1 to 2 px metal buckle at the front | D | Designed | 1 | Warlock, Kobold |
| `strap(part, {from, to})` | Diagonal band (sash, chain or tome strap) | D | Designed | 3 | Warlock |
| `scales(part, {step, band})` | Staggered 1 px darker marks inside the mask, sparse near the outline | D | Designed | 1 | Kobold, Lizard, Eshkal |
| `plates(part, {n})` | Separate lit plates with dark seams along a ridge or back | D | Designed | 2 | Mawkin, Eshkal |
| `tone(part, {shift / ramp})` | Moves a part one step, or onto another ramp, keeping its shading | S or D | Verified (mat swap) | 1 | Gloam, Lizard, Hexmother-type "one value block" notes |
| checks (script): `accentBudget`, `dominantRamp` | Fails when there is more than one accent cluster per cell, or when the recolour ramp loses its lead | script | Designed | 1 | all families and bosses |

That is 14 primitives and 2 checks. **Later (v2 or the plugin):** fur, feathers, mail, hide wrinkles; folds (they need a fold direction per part, which part masks do not give); pouch, quiver, lantern, crest, plume and pauldron spikes (silhouette); and every form primitive.

**Size warning.** The Kobold and the Lizard are about 16 px tall and the Warlock about 29 px. At that size every decoration primitive is 1 to 2 px, and the direction's `minFeaturePx` is 2. The primitives must work in whole pixels, with no supersampled vector shapes, which is why most are decals computed from masks.

## C. The silhouette lock and the A/B sheet

**Silhouette lock, defined.** For each cell (every state, every facing as exported, every frame), compare the opaque mask (alpha 255; artgen output has no partial alpha) of the decorated version with the approved shape version:

- **removed pixels:** in the shape, not in the decor version. Must be 0.
- **added pixels:** in the decor version, not in the shape. Must be 0, except where a layer declares `outside: true`. A declared layer may add at most 2% of the cell's shape area, and every added pixel must touch that layer's own part.
- The `ground` anchor and the animation contract must not change.

There is no 1 to 2 px tolerance, for the reason given in section A.

**Fast path:** `artgen stages <id> --version vX --json` returns `keys.shape`. It hashes the same per-cell masks, minus the outer line pixels. If the two versions' keys are equal, the lock passes (verified: equal keys for the wrapped probes). Do not use the `states.shape` field: it compares with the newest approval, which for every one of the six assets is the shipped version, not the draft (verified: drafts show "changed").

**Slow path, for the report:** read `out/<version>.png`, a 1 x n strip of cells (verified: Kobold is 1,280 x 40, that is 40 cells of 32 x 40). Cells are in renderAsset's order: state, then facing in the brief's order (`s, w, n, e` for 4 directions), then frame (read in the bundle and checked against the image). Diff the masks and write a mask image showing removed pixels in red and added pixels in green.

**Can it be a standalone script?** Yes. `tools/art-decor/lock.mjs`, in Node with no dependencies, using `node:zlib` to decode the PNG (the renders are RGBA8, not interlaced, verified). It needs no engine internals, runs in the sandbox, and writes no ledger lines (`render` writes none, verified). It becomes an engine stage only in the plugin phase (F2).

**A/B sheet.** `tools/art-decor/ab-sheet.mjs <asset> --arms base=vS,A=vA,B=vB[,C=dir] --layers`, no model call:

1. **Renders.** Each arm with `artgen render`. The per-layer variants are scratch copies under `art/scratch/<id>--off-<layer>/`, each holding a full `brief.json` with a new id and a `base.v1.js` that calls the decor version with `ctx.brief.decorOff = [layer]`. The kit reads that list (verified: brief.json keys reach `ctx.brief`, and a directory under `art/` renders on its own). No version files, no ledger lines.
2. **Cells.** Idle frame 0 in each drawn facing (s and w for `person` and `beast` assets; s, e and n for engine-rig bosses), plus the attack contact frame (the longest attack duration).
3. **Panels.**
   - The arms at 1x on the theme's floor tile (the `terrain-floor` render), then at 3x nearest-neighbour. The scale is lowered to 2x or 1x to keep the sheet under `budget.maxSheetEdge` (1,568). Eshkal's 128 x 160 cells need 1x and 2x.
   - The same-kind anchor row from `art/anchors/`.
   - **Per-layer pairs:** "B" and "B without layer L", left or right at random.
   - **One catch pair:** two identical renders.
4. **Blinding.** Arms get random letters. The key goes to `results/keys/<asset>.json`, which reviewers never read.

The reviewer answers in JSON: a rank of the arms, a reason for each rank, keep or drop with a confidence of 1 to 3 for each layer pair, and the catch pair. A script tallies the answers.

## D. The six test assets

The controls are swapped where the data says to. **Lizard (family-l) instead of "a wave 6 family":** the families were in wave 5 (ledger, 2026-11-27). The Rat (blind 7) is only 0.25 m, about 4 to 6 px tall, too small to decorate. The Lizard is 1 m, a quadruped (unlike the biped Kobold), and shares the `scales` primitive with the Kobold and Eshkal. **Sister Gloam instead of Hexmother:** Hexmother's shipped version moved 35% of its draft's outline, so A against B there would mostly measure an outline change. Gloam moved little (IoU 0.86) and is the same kind of asset: a humanoid boss in robes with a staff.

| Group | Asset | Robert-approved shape (date, card) | Shipped (blind score) | Outline drift from draft | Ledger cost of the decorated pass (code + image tokens) |
| --- | --- | --- | --- | --- | --- |
| Hard | `boss-eshkal-the-unmaker` | base.v7 (2026-12-05, wave 9 "Detail Eshkal and Wyrm") | base.v10 = v9 (6) | IoU 0.73 | 42k (v8, v9) |
| Hard | `boss-old-mawkin` | base.v4 (2026-11-13, "all 11 rescaled outlines") | base.v12 = v5 (6) | 1.00 | 13.5k |
| Hard | `family-k` | base.v5 (2026-11-27, wave 5 "Approve 9, fix 4 in detail") | base.v8 = v6 (5.5) | 0.83 | 20k (v6, v7) |
| Control | `class-warlock` | base.v7 (2026-11-26, "Approve all 3") | base.v9 = v8 (6.5) | 0.95 | 14.5k |
| Control | `family-l` | base.v5 (2026-11-27, wave 5) | base.v7 = v6 (6.5) | 0.81 | 13.3k |
| Control | `boss-sister-gloam` | base.v6 (2026-12-02, wave 8 "Approve 4, detail Gloam and Qorra") | base.v8 = v7 (7) | 0.86 | 14.3k |

Mawkin v6 (approved 2026-12-02) and Eshkal v9 also have approval records. I chose v4 for Mawkin because it is the one asset where A is a truly silhouette-locked decoration, so it gives the cleanest comparison of A against B. Mawkin's v10 and v11 approvals are gate bookkeeping only ("unseen outline", image_tools #68). Do not use them.

**Decoration plans (route B)**, each aimed at the shipped blind note:

- **Warlock** (note: "greatcoat reads as a soldier", "dark olive sinks", "horns vanish"):
  - `tone`: coat one step lighter, hood one step darker;
  - `formShadow` and `rim` on coat, hood and arms;
  - `innerLine` between coat and belt, and between collar and head;
  - `belt` with a metal buckle;
  - `trim`: accent lining down the front split and a coat hem band;
  - `eyes: glow` (front);
  - `specular` on the circlet horns and the dagger;
  - `strap` for the tome chain.
- **Lizard** ("legs 1 px sticks", "dark body sinks"; leg thickness is form and cannot change):
  - `tone` belly one step lighter;
  - `rim` on the back;
  - `scales` on body and tail;
  - `innerLine` between legs and body;
  - `eyes: dot` in gold-free accent.
- **Gloam** ("value block" type notes on robed bosses):
  - `reshade`: robe normal, mantle sphere, staff cyl;
  - `formShadow` on robe and hood;
  - `trim`: ragged hem band and mantle edge;
  - `glowBleed` from the orb;
  - `eyes: glow` under the hood;
  - `innerLine` between mantle and robe;
  - `specular` on the crook.
- **Kobold** (5.5: "no snout or horns", "noisy clusters"; v5 itself got blind 7):
  - `scales` (sparse);
  - `belt` (rope) on the loincloth;
  - `eyes: slit`;
  - `mouth: line` with 1 px fangs;
  - `rim` on the head and horns;
  - `innerLine` between head and snout;
  - no grain, because noise was the complaint.
- **Old Mawkin** ("boxy pillar legs", "mechanical belly band"; both are form):
  - `reshade`: legs cyl, torso normal;
  - `plates` along the ridge;
  - `scales` on the necks;
  - `tone`: belly band one step closer to the body;
  - `eyes: glow` on every head;
  - `mouth: jaw` on every head.
  - Expect a small gain at best.
- **Eshkal** ("rubbery tubes", "pillow shading", "legs as pills"; form):
  - `reshade`: torso normal, limbs cyl with axis;
  - `formShadow` and `innerLine` at the leg and body joins;
  - `glowBleed` from the void crack;
  - `specular` on the horns;
  - `scales` on the underbelly;
  - membrane spars as `innerLine` between wing and wing-finger.
  - Expect a small gain at best.

**Route C (two assets).**
- **Warlock, as a rigged 3D biped** (`fp/character-rigged`, facings remapped from s/w/n/e to sw/nw/ne/se, the face anchors on both front facings). Why: the 20 classes share one body, so if 3D can hold the class look, it pays off across a whole roster. The probe says it currently looks blocky, so the maker must follow `person.v1`'s proportions: egg head, slim limbs, the coat as a flared capsule.
- **Old Mawkin, in the 3D scene mode on `body3d('quadruped')`** (verified to work), with three necks as capsule chains from the shoulders. Why Mawkin and not Eshkal: Mawkin's recurring failure is that the facings look like different creatures and the front has no head, and one model fixes exactly that. Eshkal's failure is tube limbs, and toon-shaded 3D capsules are tubes too. Its 128 x 160 frame with wings would also cost the most.

**Estimated agent work per asset (guess, total tokens including cached reads):**

| Item | Route B | Route C | Review (2 blind reviewers) |
| --- | --- | --- | --- |
| Small (Kobold, Lizard, Warlock) | 60k to 100k for one pass plus one revision | 150k to 250k | 2 x 25k |
| Boss (Gloam, Mawkin, Eshkal) | 100k to 150k | 200k to 300k (Mawkin) | 2 x 35k |

What keeps route B cheap: the maker reads the kit's API page (about 3k tokens), a part list printed by a script (`tools/art-decor/parts.mjs`: part names per facing and anchors, about 1k) and the last blind note. It does not read the shape source: Gloam's is 13 KB and Eshkal's 16.5 KB. It writes 20 to 40 lines.

Building the kit and the scripts at Opus medium: 300k to 600k. Sheets and tallies: scripts, no model.

## E. Risks, and how the test could mislead us

1. **Reviewer noise against a small effect.** The blind gain from decoration is about +0.2 (finding 2). Kobold v5 and v6 have near-identical heads, yet one blind reviewer saw "a snout and horns" and the next saw "no snout or horns" (1.5 points apart). With 6 assets, 4 wins out of 6 happen by chance 34% of the time (sign test). Even 6 out of 6 has p ≈ 0.03. The asset-level verdict can only detect a large effect. The 70 or so per-layer choices are the real data. The catch pair measures each reviewer's bias toward claiming a difference where there is none.
2. **A is best of many; B gets one or two tries.** A is the survivor of up to 10 versions (Eshkal) and the winner of the blind selection. That favours A, so a B win is conservative. But A's tokens cover all those tries, and A's agent tokens were never recorded (9 of 1,296 scores carry them). The token half of the success rule would compare a measured number with a guess. **Fix:** run A′ (one current-route decorated pass from the same approved shape, same model tier, tokens measured) on the two cheapest assets, the Warlock and the Lizard.
3. **Outline drift.** On Eshkal (and Hexmother, had it been chosen), A changed the outline and B cannot. A B loss there may mean "the outline needed changing", not "the kit is worse". Report the drift figure beside each result, and score the hard form assets apart from the rest (decision rule below).
4. **Shape-draft differences.** Flat drafts (Gloam, Mawkin, Eshkal) give `reshade` much to do. Shaded drafts (the Kobold) give it little. The base arm, the approved draft with no decoration, separates "decoration helped" from "this draft was already good". For the Kobold, the draft beat what shipped.
5. **3D out of style.** Toon-shaded capsules read as plastic tubes beside the hand-drawn anchors, and the reviewer is right to mark that down. Show the anchor row. A C loss on style alone should be reported as "needs a style pass", separately from facing consistency, which is measured by the facings check plus the reviewer's "the facings are one creature" question.
6. **Leakage.** Reviewers must not read `ledger.jsonl`, `results/keys` or the other arms' sources. Use fresh reviewers, as in blind mode.
7. **The kit as a moving target.** Freeze `decor.v1.js` before any maker starts. Changes go into v2, like `beast.v1`.

**Decision rule (revised).**
- **Decoration-limited set** (Warlock, Lizard, Gloam, Kobold). Adopt the kit and its stage if all three hold:
  - B is ranked over A by both reviewers on at least 3 of the 4, with no control where both prefer A;
  - B is ranked over the base arm on at least 3 of the 4;
  - B's measured tokens per asset are at most A′'s.
- **Layers.** Keep a primitive in the kit if it is kept in at least two-thirds of its pairs, counting only reviewers who passed the catch pair.
- **Form-limited set** (Eshkal, Mawkin). Report B on these, but do not count it toward adoption. Route C earns a plugin phase for 3D creature rigs if both reviewers rank C over A on Mawkin and the facings read as one creature. The rigged biped earns a style phase if the Warlock C is ranked at least level with A.
- **A null result** means "no large effect", not "no effect". Say so in the review.

## F. What artgen would need for each part to become a real stage (plugin-side)

- **F1. Decorate stage (from A).** A version kind bound to an approved shape version, the way finish binds to a base (`decor.vN.js`, or `base.vN` with `export const shape = 'base.v7'`). The pass machine places it after the shape gate. The engine composes shape, then decor, then finish, so no interception of `ctx.lib` is needed.
- **F2. Hard silhouette lock (from C).** A `shape-lock` stage check that compares the shape key with the **bound** version, not the newest approval, and diffs per cell with declared `outside` allowances. It fails on any undeclared change.
- **F3. Public part masks (from A and B).** `proc.mask(part)` returning visible pixels with nested names, decals addressing nested parts, and part-edge selectors. This replaces the kit's re-render trick.
- **F4. Stable anchors (from A).** A way for sources to register named points after group transforms (`scene.anchor(name, pt)`), so layers can anchor to bones in hand-written sources (finding 6).
- **F5. A/B review (from C).** `review --ab vA vB [--layers]`: blinded letters, a sealed key, a catch pair, and a new `choice` ledger line type instead of a score. `analytics` reports the layer keep rates.
- **F6. Layer toggles (from C).** `render --set decorOff=face`, or a documented `ctx.brief` override, instead of scratch copies.
- **F7. 3D for this camera (from D).** Document `body3d` for every plan, add a facing map so iso games with diagonal facings get the 3/4 views, put the face anchors on every front facing, and add 3D creature rigs with necks, tails and wings as chains.
- **F8. Gate-aware finish ops (from finding 8).** `selout` and `rim` break the `line` and `light` checks under a dark-outline direction. Either make the ops respect the direction's line rule or exempt them per op (this joins the report's P9).
- **F9. CLI output (finding 10).** Flush `--json` output fully when stdout is a pipe.
- **F10. Form primitives (later phase).** Smooth union, tapered jointed limb, lofted torso, head presets and a wing membrane in the 2D set, measured by their own experiment once the decorate stage exists.
- **F11. Facings policy (from finding 9).** `directions: 2` (front and back, mirrored by the engine using the game's diagonal convention), so engine-rig creatures stop drawing a third facing that the spec does not ask for.

What I could not verify: whether `proc.detail` and `ctx.lib.post.*` behave as documented (not probed); the combined part-index render (only the one-part re-render was probed); and every token figure marked as a guess.
