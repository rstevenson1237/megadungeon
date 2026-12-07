# Decor kit v1: maker API

The kit decorates an approved shape version without editing it. Its source is `art/lib/decor.v1.js`, and it is frozen. You write one file of 20 to 40 lines: a list of layers. Do not read the shape source. Read the part list instead:

`node tools/art-decor/parts.mjs <asset> <shape version>`

## The file

```js
// art/assets/<kind>/<id>/base.vN.js: decor pass on base.v7 (the approved shape). Say which note each layer answers.
import * as shape from './base.v7.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'eyes', op: 'eyes', kind: 'glow' },
  // ...
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor: ...' } });
```

Every layer needs a unique `id` (the A/B sheet switches layers off by id) and an `op`. You can also give it `when` and a free-text `intent`.

**Order.** `reshade` runs before rasterising, then `rim` and `proc` run in the engine's procedural pass. The pixel layers come last, in list order, and a later layer paints over an earlier one.

**The silhouette is locked.** Pixel layers only recolour pixels that are already opaque. They never touch transparent or outline pixels. `reshade` changes shading only, never geometry. The lock (`tools/art-decor/lock.mjs`) must pass, and it will, unless you edit the shape some other way. Do not do that.

## Facing rule

`when` takes one of these values:
- `'front'`: s and e;
- `'back'`: w and n;
- `'all'`: every facing (the default);
- a list, such as `['s']`.

`eyes` and `mouth` default to `'front'`.

- **Person and beast assets** (parts.mjs says "meta.mirror false"): the lib flips e and n from its own drawing, and the decoration flips with it. An off-centre sash stays on the same side of the body.
- **Engine-rig bosses**: the shape draws s, e and n, and the engine mirrors w from e.

## Parts

A part name selects every node with that name, plus everything inside a group of that name. For example, `shin` selects both shins, `hand` selects both hands, and `head` selects the whole head group. You cannot pick one side.

`parts` / `part` take a name or a list of names. A name that matches nothing in any cell is reported when the render exits.

## Colours

`mat` is a ramp name. Use only the ramps of the asset's kind:
- **character:** skin, hair, cloth, leather, metal, accent;
- **creature:** skin, hair, cloth, leather, grass, accent, metal, stone, glow, gold.

A ramp from outside that list throws an error. Characters have no `glow`: glow eyes fall back to `accent`.

`band` takes one of these values:
- a step index: 0 is the lightest, and the last is the darkest;
- `'light'`, `'mid'` or `'dark'`;
- `'ink'`: the darkest step of the pixel's ramp, or the outline colour where the pixel is already at that step;
- `'keep'`: the pixel's own step, on the new ramp;
- `{ shift: n }`: the pixel's own step plus n.

Never write hex.

## Primitives

All sizes are in whole pixels. In the calls below, the value after each option is its default.

**reshade**: volume on flat parts (a spec edit).
`{ op: 'reshade', parts: { robe: 'normal', head: 'sphere', staff: 'cyl', hat: 'cyl-y' } }`
- Modes: `flat`, `cyl`, `cyl-x`, `cyl-y`, `sphere`, `normal`, `linear`, `bevel`, or `{ shade, axis, round, gain }`.
- The innermost listed name wins. Parts drawn with a colour token (an outline eye) are skipped.
- If a part is already shaded, reshade changes little.

**formShadow**: one step darker on the side away from the light, which is lower right.
`{ op: 'formShadow', parts: ['coat'], depth: 1, shift: 1 }`

**rim**: a lit edge on the light side (the engine's `rimLight`).
`{ op: 'rim', parts: ['head', 'shawl'], side: 'lit' }`

**specular**: 1 or 2 px at the part's most lit inner pixel.
`{ op: 'specular', part: 'crook', n: 1, band: 0, mat }`
- Without `mat`, it skips pixels already at step 0.

**glowBleed**: lightens pixels within `r` of a glow part.
`{ op: 'glowBleed', src: 'orb', r: 2, into: ['hand', 'staff'], shift: 1 }`
- Without `into`, it reaches any part. It never changes `src` itself.
- Instead of `shift`, you can give `mat` and `band`.

**innerLine**: paints part a's pixels where they touch part b.
`{ op: 'innerLine', between: [['coat', 'belt'], ['head', 'collar']], band: 'ink', mat }`
- It skips places where b's pixel is already dark. A seam that the draft already inked gives 0 px; the render warns about that.

**eyes**: one or two eye pixels.
`{ op: 'eyes', kind: 'dot' | 'slit' | 'glow' | 'pair', part: 'head', anchor: 'eye', anchor2: 'eye2', dx: 0, dy: 0, count: 2, row: 0.45, mat, band, core: false, dir: -1 }`
- **Position:** the `eye` and `eye2` anchors, snapped to the nearest head pixel within 2 px. Without anchors, the kit puts a pair 2 px apart at `row` of the head's box. Fix that with `dx` / `dy`, or limit it with `when`.
- **Kinds:**
  - `dot`: 1 px of ink;
  - `slit`: 2 x 1 px of ink, the second pixel at `dir`;
  - `glow`: the glow ramp at step 1, plus a step 0 pixel above when `core` is true;
  - `pair`: a dot with two eyes forced.
- Use `part: 'face'` or `'hood'` where the head group is big.

**mouth**: a line below the eyes.
`{ op: 'mouth', kind: 'line' | 'fangs' | 'jaw', part: 'head', w: 2, dx: 0, dy: 0, dir: 1, band: 'ink', fangMat: 'hair', fangBand: 0 }`
- **Position:** the `mouth` anchor, or 2 px below the eyes.
- `fangs` adds 1 px light at each end, under the line.
- `jaw` runs `w` px (60% of the head's width by default) from the mouth toward `dir`.
- It is clipped to `part`.

**trim**: a band along a part's own edge.
`{ op: 'trim', part: 'robe', edge: 'bottom', w: 1, mat: 'accent', band: 'keep' }`
- `edge` is `bottom` (hem), `top` (collar), `left`, `right`, or `cuff` (the part's lowest `w` rows).
- It follows a ragged edge column by column.

**belt**: a band across a part, with a buckle.
`{ op: 'belt', part: 'coat', y: 0.5, row, h: 1, mat: 'leather', band: 1, buckle: true, buckleMat: 'metal', buckleBand: 0, buckleW: 1, buckleDx: 0, buckleWhen: 'front' }`
- `y` is a fraction of the part's box height, and `row` is an absolute pixel row.
- The buckle sits at the middle of the band: 2 px wide if the band is at least 8 px, and only on the front.

**strap**: a diagonal band across a part's box (a sash, chain or tome strap).
`{ op: 'strap', part: 'robe', from: 'tl', to: 'br', w: 1, mat: 'leather', band: 1, chain: false, band2: 2 }`
- `from` / `to` take `tl`, `tr`, `bl`, `br`, or `[fx, fy]` fractions of the box.
- `chain` alternates `band` and `band2`.

**scales**: staggered 1 px marks.
`{ op: 'scales', parts: ['tail', 'body'], step: 2, margin: 1, density: 1, shift: 1 }`
- The lattice is fixed to the part's box, and its phase is seeded by the layer id, so it is deterministic.
- `margin` keeps marks that many px clear of the part's edge and of the outline. Use `margin: 0` on parts under 6 px wide.
- `density` below 1 thins the marks (seeded).
- Instead of `shift`, you can give `mat` and `band`.

**plates**: `n` plates along the part's long axis, with an ink seam between plates.
`{ op: 'plates', part: 'torso', n: 3, axis: 'x' | 'y', seamBand: 'ink', ridge: true }`
- The first row on each plate's lit side is one step lighter.

**tone**: moves a whole part.
`{ op: 'tone', part: 'hood', shift: -1 }` or `{ op: 'tone', part: 'belly', ramp: 'leather' }`
- `shift: -1` is one step lighter.
- `ramp` moves the part to another ramp at the same step. You can give both.

**proc**: an escape hatch, any engine procedural layer.
`{ op: 'proc', layer: 'ao', opts: { part: 'robe' } }`

## Size warning

The Kobold and the Lizard are about 16 px tall, and the Warlock about 29 px. A head is 5 to 8 px, so every feature is 1 to 2 px.

- At 1x, `scales` with `step: 2` is close to noise: try `step: 3` with `density: 0.6`.
- A trim wider than 1 px eats a small part.
- Check every pass at 1x on the review sheet.

## Checks you must pass

1. **The gate.** It caps a kind's palette at **19 colours, the outline included**. `reshade` adds the full ramp of every part it touches, and `specular`, `tone` and `glowBleed` add steps. One test decoration reached 20 and failed.
2. **The lock.** Run `lock.mjs`.
3. **The colour checks.** Run `node tools/art-decor/checks.mjs <asset> <version>`:
   - **accentBudget**: at most one accent cluster (accent and glow, not the recolour ramp) per cell. Clusters within 3 px count as one, so two eyes 3 px apart are one cluster.
   - **dominantRamp**: the recolour ramp (`meta.recolour`) keeps the largest area.
4. **Pixel counts.** Render with `DECOR_STATS=1` to see each layer's changed pixels. A layer with 0 px is wasted.

## What the kit cannot do

- Change the outline, move a part, or add silhouette. A plume, quiver, lantern, horn, spike or longer snout is a shape revision for Robert's gate.
- Fix form notes such as tube limbs, pillar legs or a boxy body. Only `reshade` and `formShadow` can soften them.
- Draw folds, fur, feathers, mail or wrinkles. They are not in v1, and `scales` is not fur.
- Address one side of a paired part, or a part that has no name.
- Key the face per state or frame. The same face is drawn on every frame, so the face shows no expression.
- Use a ramp outside the kind palette.
- Paint over outline or underlay ink. To recolour an inked seam, use a finish pass, not this kit.

## Full example (Warlock, on base.v7)

```js
// class-warlock base.v10: decor pass on base.v7 (approved shape). Blind note: "greatcoat reads as a soldier", "dark
// olive sinks", "horns vanish". Coat lifted a step, hood darker, lining and hem in accent, glowing eyes, lit horns.
import * as shape from './base.v7.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'coat', intent: 'colour', op: 'tone', part: 'coat', shift: -1 },
  { id: 'form', intent: 'light', op: 'formShadow', parts: ['coat', 'upper-arm'] },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['coat', 'head'] },
  { id: 'ink', intent: 'outline', op: 'innerLine', between: [['coat', 'belt'], ['head', 'collar']] },
  { id: 'belt', intent: 'clothing', op: 'belt', part: 'belt', y: 0, band: 2 },
  { id: 'hem', intent: 'clothing', op: 'trim', part: 'coat', edge: 'bottom', mat: 'accent', band: 2 },
  { id: 'eyes', intent: 'face', op: 'eyes', kind: 'glow' },
  { id: 'horns', intent: 'light', op: 'specular', parts: ['circlet-horn', 'dagger'] },
  { id: 'chain', intent: 'accoutrement', op: 'strap', part: 'tome', from: 'tl', to: 'br', mat: 'metal', band: 1, chain: true },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v7' } });
```

Then run, in order:

1. `node tools/artgen/artgen.js render <asset> --version base.v10`
2. `node tools/art-decor/lock.mjs <asset> base.v7 base.v10`
3. `node tools/art-decor/checks.mjs <asset> base.v10`

The usual review follows.
