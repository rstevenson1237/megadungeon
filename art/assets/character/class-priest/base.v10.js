// base.v10: the same source as base.v9, recorded under Robert's choice (Robert approved this version on the wave 4 card ('Approve all 3', 2026-11-26) and on 2026-11-30 20:12 UTC asked to approve the blocked items and ship them: ship base.v9).
// class-priest base.v9 (x1, from base.v8) — the retry after the blind miss on base.v8, on the shape Robert approved
// (base.v7), each outline change 1-2 px:
// - the mitre is cloth, not metal: a cream (skin-pale) cloth face lit from the upper left, its far side in a cool cloth
//   shadow, two points with a clear centre notch (a split mitre), a small accent cross on the front in place of the
//   crest stripe, its top no higher than v8's; from behind the mitre's back comes lower and the two lappets hang to the
//   nape over mid-tone hair, so no dark visor band shows;
// - the held items: the holy symbol is a 4 px pale metal sun disc with a dark rim, held at the chest and showing 1-2 px
//   past the body; the mace head is a larger flanged head with a lit top on a longer, visible haft from the hand;
// - the light is turned the right way up: the alb (skirt) drops a cloth step to the mid tone with its far side in the
//   dark step, its hem curved, and the light sits on the mitre, the face and the near shoulder from the upper left;
// - the torso tapers from rounder, lower shoulders to the waist (dark sides, lit centre);
// - from behind the stole is a yoke across the shoulders, not a full-length stripe.
// class-priest base.v8 (x1, DECORATED, from base.v7) — the shape Robert approved on base.v7 (2026-11-26 14:55 UTC) is
// decorated, and the reviewer's outline notes he approved fixing in this pass are applied, each moving the outline by
// 1-2 px only:
// - the cap: the brow-wide red band is gone; the low gable becomes a peaked mitre whose sides narrow to a 2-3 px point
//   (its brow lowered to just above the eyes, its top no higher than v7's point); a pale cloth mitre, its far side in
//   shadow, with a single accent orphrey up its front, two dark accent lappets behind;
// - the shoulder-high pale blob (the held sun disc, read as a pauldron or lantern) comes down: the left hand now holds a
//   small metal sun disc at the chest, inside the outline, and the mace hangs from the right hand at the hip, head down
//   by the knee, on a visible leather haft (pale metal head against the robe);
// - the back (n/w) shows the back of the mitre with its lappets over dark hair, a plain back panel with a centre
//   orphrey, and no chest symbol (the disc is hidden behind the body);
// - the chasuble's shoulders are rounder and lower, and the alb's lower third widens about 1 px a side into a tapered hem.
// Decoration: the waist is shaded (dark sides, a lit centre), a dark accent stole down the front and a back orphrey
// (decals on the chasuble), the alb's far side in shadow with two folds, flat mid-tone sleeves (fewer specks), a painted
// face (skin mid step, lit brow and cheek, two eye pixels, nose, mouth, jaw shadow) and a rim light on the left.
// No glow, no gold. The ears are dropped so the mitre's brow reads wider than the head.
// class-priest base.v7 (u1, from base.v6, SHAPE DRAFT) — Robert rejected the outline of base.v6 (2026-11-21 23:46 UTC):
// "body too wide with no neck, cap reads as a fez, both arms up at idle". Redrawn silhouette, nothing else: the robe
// narrows to the shared body's width (shoulders about 4 px from the centre, like the other slim classes), the shoulders
// slope down from a visible neck and the head is the egg shape; the robe tapers from those narrow shoulders and the
// waist to a curved, flaring hem (its centre lifted, its corners swept out with the step); the chasuble lies inside the
// alb's outline. The fez-like two-lobed cap becomes a low peaked mitre: its sides curve up from a brow band to one
// point. Both arms come down: the right hand hangs at the hip with the flanged mace pointing down and out past the hem,
// the left elbow bends out and holds the sun-disc holy symbol (a disc on a short cross) up at the chest, just past the
// shoulder line so it shows in the outline. Flat materials, no decoration, no glow.
// class-priest base.v6 (u1, from base.v3, SHAPE DRAFT) — Robert's redo note: a flowing robe with a tapered hem, a low
// mitre-like cap, mace and holy symbol, no glow.
// class-priest base.v3 (r3, from base.v2) — the n/w back views show a hood/hair mass, the stole's back a band.
// class-priest base.v2 (r2, from base.v1) — the vestment tapers at the waist and flares at the hem.
// base.v1 (r1) — the Priest on the shared player body (art/lib/person.v1.js).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-priest', pass: 'x1', notes: 'cream cloth split mitre with a cross, mid-tone alb, tapered chasuble lit at the shoulder, stole as a yoke from behind, pale sun disc at the chest, flanged mace at the hip, no glow', mirror: false };

export function render(ctx) {
  let stole = [], orphrey = [];
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, knee, back } = k;
    // the 3/4 turn: the near side (viewer's left) a little fuller than the far side; the hem sways with the step
    const near = 1.06, far = 0.94, sway = X((k.P.feet[0] - k.P.feet[1]) * 0.5);
    const asym = side => k.smooth([
      ...side.map(([dx, y, sw = 0]) => [cx + X(dx) * far + sw * sway, y]),
      ...side.slice().reverse().map(([dx, y, sw = 0]) => [cx - X(dx) * near + sw * sway, y]),
    ]);
    k.boots(pal.leather);
    // the alb: rounder shoulders sloping from the neck, a slim waist, a flare through the lower third to a hem that
    // curves up to the centre; the mid cloth step, so the light sits on the head and shoulders, not the skirt
    const albD = asym([[0, shoulder + Y(0.6)], [1.6, shoulder - Y(0.1)], [3.0, shoulder + Y(0.5)], [3.9, shoulder + Y(1.7)], [4.1, shoulder + Y(3.2)], [3.5, waist - Y(1.5)], [3.6, waist + Y(1)], [5.1, knee, 0.5], [7.0, foot - Y(1.1), 1], [6.0, foot - Y(0.2), 1], [3.2, foot - Y(1.2), 1], [0, foot - Y(2.2), 1]]);
    k.add({ type: 'path', name: 'alb', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, d: albD });
    // the alb's form: the far side in the dark step from the waist down, two folds
    k.add({ type: 'group', name: 'alb-shade', clip: { type: 'path', d: albD }, children: [
      { type: 'poly', name: 'alb-shadow', color: 'cloth.2', pts: [[cx + X(2.8), waist], [cx + X(9), waist], [cx + X(9), Y(40)], [cx + X(4.4), Y(40)]] },
      { type: 'tube', name: 'alb-fold', color: 'cloth.2', w: 1, d: `M${cx - X(2.6)} ${knee + Y(1)} Q${cx - X(3.6)} ${knee + Y(4)} ${cx - X(4.4)} ${foot - Y(1.4)}` },
    ] });
    if (!back) {
      // the chasuble from the front: tapering from round shoulders to the waist, then to a rounded point at the knee
      const chD = asym([[0, shoulder + Y(1)], [1.6, shoulder + Y(0.4)], [3.0, shoulder + Y(1.1)], [3.7, shoulder + Y(2.8)], [2.9, waist - Y(0.5), 0.3], [2.9, knee - Y(2.4), 0.6], [0, knee + Y(0.6), 1]]);
      k.add({ type: 'path', name: 'chasuble', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, d: chD });
      // the light from the upper left on the near shoulder and the breast, the sides darkening toward the waist
      k.add({ type: 'group', name: 'chasuble-shade', clip: { type: 'path', d: chD }, children: [
        { type: 'path', name: 'shoulder-light', color: 'cloth.0', d: `M${cx - X(4)} ${shoulder + Y(2.6)} Q${cx - X(2.6)} ${shoulder + Y(0.2)} ${cx - X(0.4)} ${shoulder + Y(0.6)} L${cx - X(0.4)} ${shoulder} L${cx - X(4)} ${shoulder} Z` },
        { type: 'path', name: 'waist-shadow', color: 'cloth.2', d: `M${cx + X(1.8)} ${shoulder + Y(2.6)} Q${cx + X(1.4)} ${waist} ${cx + X(2.0)} ${knee} L${cx + X(6)} ${knee} L${cx + X(6)} ${shoulder + Y(2.6)} Z` },
        { type: 'path', name: 'waist-shadow', color: 'cloth.2', d: `M${cx - X(3.4)} ${shoulder + Y(4)} Q${cx - X(2.2)} ${waist} ${cx - X(3.0)} ${knee - Y(1)} L${cx - X(6)} ${knee} L${cx - X(6)} ${shoulder + Y(4)} Z` },
      ] });
      // the stole: two dark accent bands down the front (decals on the chasuble, added below)
      stole = [-1, 1].map(s => ({ type: 'poly', pts: [[cx + s * X(0.7) - 1, shoulder + Y(3.6)], [cx + s * X(1.7) - 1, shoulder + Y(3.6)], [cx + s * X(1.7) - 1 + sway * 0.3, knee - Y(2.4)], [cx + s * X(0.7) - 1 + sway * 0.3, knee - Y(2.4)]] }));
    } else {
      // from behind: a back panel lit on the near shoulder, its stole a yoke across the shoulders (a decal, below)
      const bkD = asym([[0, shoulder - Y(0.2)], [3.0, shoulder + Y(0.8)], [3.7, shoulder + Y(2.8)], [3.2, waist, 0.3], [3.4, knee - Y(1), 0.6], [0, knee + Y(1.6), 1]]);
      k.add({ type: 'path', name: 'chasuble-back', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, d: bkD });
      k.add({ type: 'group', name: 'chasuble-back-shade', clip: { type: 'path', d: bkD }, children: [
        { type: 'poly', name: 'back-shadow', color: 'cloth.2', pts: [[cx + X(1.6), shoulder + Y(3)], [cx + X(6), shoulder + Y(3)], [cx + X(6), knee + Y(2)], [cx + X(2.2), knee + Y(2)]] },
      ] });
      orphrey = [{ type: 'path', d: `M${cx - X(3.4)} ${shoulder + Y(0.6)} L${cx} ${shoulder + Y(3.2)} L${cx + X(3.4)} ${shoulder + Y(0.6)} L${cx + X(3.4)} ${shoulder + Y(2.2)} L${cx} ${shoulder + Y(4.8)} L${cx - X(3.4)} ${shoulder + Y(2.2)} Z` }];
    }
    k.neck();
    // an egg-shaped head; from behind the mitre's back and its lappets cover it down to a bare nape (no dark hair band)
    k.head(headY, { wide: 3.1, crown: 3.6, jaw: 1.6, chin: 4.3, point: 0.4, eyes: 1.7, hair: false, ears: false });
    k.front(() => {
      // the face, lit from the upper left: a mid-skin face, a lit brow and near cheek, eyes, nose, mouth, a jaw shadow
      const fx = Math.round(cx) - 1, fy = Math.round(headY);
      k.add({ type: 'rect', name: 'face', x: fx - 2, y: fy, w: 5, h: 2, color: 'skin.1' });
      k.add({ type: 'rect', name: 'chin', x: fx - 1, y: fy + 2, w: 3, h: 2, color: 'skin.1' });
      k.add({ type: 'rect', name: 'brow', x: fx, y: fy, w: 1, h: 1, color: 'skin.0' });
      k.add({ type: 'rect', name: 'cheek', x: fx - 2, y: fy + 1, w: 2, h: 1, color: 'skin.0' });
      k.add({ type: 'rect', name: 'jaw-shadow', x: fx + 2, y: fy + 1, w: 1, h: 2, color: 'skin.2' });
      for (const dx of [-1, 1]) k.add({ type: 'rect', name: 'eye', x: fx + dx, y: fy, w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: fx, y: fy + 1, w: 1, h: 1, color: 'skin.2' });
      k.add({ type: 'rect', name: 'mouth', x: fx, y: fy + 3, w: 1, h: 1, color: 'skin.2' });
    });
    // the split mitre, of cloth, set pixel by pixel so the notch and the taper survive at this size: two points with a
    // notch between them over a body that widens to the brow; lit cream on the near side, a cool cloth shadow on the far
    // side; from behind it comes a row lower
    const C = Math.round(cx) - 1, B = Math.round(headY) - 1 + (back ? 2 : 0);
    const px = (name, x, y, w, h, color) => k.add({ type: 'rect', name, x, y, w, h, color });
    const mitreRows = [[-4, [[-1, 1], [1, 1]]], [-3, [[-2, 5]]], [-2, [[-3, 7]]], [-1, [[-3, 7]]], [0, [[-3, 7]]], ...(back ? [[1, [[-3, 7]]], [2, [[-3, 7]]]] : [])].map(([dy, r]) => [dy - (back ? 2 : 0), r]);
    for (const [dy, runs] of mitreRows) for (const [x0, w] of runs) {
      px('mitre', C + x0, B + dy, w, 1, 'skin.0');
      const sh = Math.max(C + 2, C + x0), end = C + x0 + w;
      if (end > sh) px('mitre-shadow', sh, B + dy, end - sh, 1, 'cloth.0');
    }
    if (!back) {
      // a small cross in the dark accent on the front, under the notch
      px('mitre-cross', C, B - 3, 1, 4, 'accent.2');
      px('mitre-cross', C - 1, B - 2, 3, 1, 'accent.2');
    } else {
      // the two lappets: narrow red bands hanging from the mitre's back to the nape over mid-tone hair
      px('nape', C - 1, B + 1, 3, 2, 'skin.1');
      for (const dx of [-2, 2]) px('lappet', C + dx, B + 1, 1, 2, dx < 0 ? 'accent.1' : 'accent.2');
    }
    k.off(() => {
      // the left arm: hanging to the elbow, the forearm up to the hand at the chest, holding a pale sun disc that shows
      // a pixel or two past the body
      const sh = [cx + X(3.3), shoulder + Y(1.8)], el = [cx + X(4.8), waist - Y(0.6)], hd = [cx + X(3.6), waist - Y(3.2)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: sh, b: el, r: X(1.3), r1: X(1.2) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: el, b: hd, r: X(1.2), r1: X(1.1) });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'flat', band: 1 });
      // the sun disc: a 4 x 4 disc (corners cut) in the light metal step, its lower right a step darker, a dark rim
      const sx = Math.round(hd[0] - X(1.2)), sy = Math.round(hd[1] - Y(1.8));
      k.add({ type: 'union', name: 'holy-symbol', underlay: true, mat: pal.metal, shade: 'flat', band: 0, shapes: [
        { type: 'rect', x: sx + 1, y: sy, w: 2, h: 4 }, { type: 'rect', x: sx, y: sy + 1, w: 4, h: 2 }] });
      k.add({ type: 'rect', name: 'symbol-boss', x: sx + 2, y: sy + 2, w: 1, h: 1, color: 'metal.1' });
    });
    k.main(() => {
      // the right arm hanging, the hand at the hip; the mace hangs from it, its flanged head below and out from the hand
      const sh = [cx - X(3.3), shoulder + Y(1.8)], el = [cx - X(5.2), waist - Y(2.8)], hd = [cx - X(5.4), waist - Y(0.2)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: sh, b: el, r: X(1.3), r1: X(1.2) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: el, b: hd, r: X(1.2), r1: X(1.1) });
      const mx = hd[0] - X(2.8), my = hd[1] + Y(6.6);
      k.add({ type: 'capsule', name: 'haft', underlay: true, mat: pal.leather, shade: 'flat', band: 0, a: hd, b: [mx + X(0.3), my - Y(1.6)], r: X(0.55) });
      // the flanged head: a metal body lit on top, a flange out to each side
      k.add({ type: 'capsule', name: 'mace-flange', underlay: true, a: [mx - X(2.4), my + Y(0.2)], b: [mx + X(2.4), my + Y(0.2)], r: Y(0.8), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'ellipse', name: 'mace-head', underlay: true, cx: mx, cy: my, rx: X(1.9), ry: Y(2.2), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'rect', name: 'mace-top', x: Math.round(mx) - 1, y: Math.round(my - Y(1.6)), w: 2, h: 1, color: 'metal.0' });
      k.add({ type: 'rect', name: 'mace-shade', x: Math.round(mx) - 1, y: Math.round(my + Y(1)), w: 2, h: 1, color: 'metal.2' });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'flat', band: 1 });
    });
  }, { proc: p => {
    p = p.add('rimLight', { part: 'alb', side: 'left' });
    if (stole.length) p = p.add('decal', { name: 'stole', part: 'chasuble', mat: 'accent', band: 2, shape: stole });
    if (orphrey.length) p = p.add('decal', { name: 'yoke', part: 'chasuble-back', mat: 'accent', band: 2, shape: orphrey });
    return p;
  } });
}
const back = ctx => ctx.facing === 'n' || ctx.facing === 'w';
export const anchors = ctx => personAnchors(ctx, { eyes: 1.7, hand: L => [L.cx - L.X(5.4), L.waist - L.Y(0.2)] });
