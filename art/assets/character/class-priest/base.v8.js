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
export const meta = { brief: 'class-priest', pass: 'x1', notes: 'decorated: peaked mitre with an orphrey, flaring alb under a chasuble with a stole, mace hanging at the hip, sun disc held at the chest, no glow', mirror: false };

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
    // the alb: sloped shoulders from the neck, a slim waist, then a flare that widens through the lower third to a
    // tapered, curved hem (centre lifted)
    const albD = asym([[0, shoulder + Y(0.6)], [1.7, shoulder - Y(0.3)], [3.4, shoulder + Y(0.6)], [4.2, shoulder + Y(2.2)], [3.5, waist - Y(1.5)], [3.6, waist + Y(1)], [5.1, knee, 0.5], [7.1, foot - Y(0.8), 1], [5.8, foot - Y(0.1), 1], [2.8, foot - Y(1.4), 1], [0, foot - Y(1.6), 1]]);
    k.add({ type: 'path', name: 'alb', underlay: true, mat: pal.cloth, shade: 'flat', band: 0, d: albD });
    // the alb's form: the far side in shadow from the waist down, two folds and a hem trim
    k.add({ type: 'group', name: 'alb-shade', clip: { type: 'path', d: albD }, children: [
      { type: 'poly', name: 'alb-shadow', color: 'cloth.1', pts: [[cx + X(2.6), waist], [cx + X(9), waist], [cx + X(9), Y(40)], [cx + X(4.6), Y(40)]] },
      { type: 'tube', name: 'alb-fold', color: 'cloth.1', w: 1, d: `M${cx - X(2.6)} ${knee + Y(1)} Q${cx - X(3.6)} ${knee + Y(4)} ${cx - X(4.6)} ${foot - Y(1)}` },
      { type: 'tube', name: 'alb-fold', color: 'cloth.1', w: 1, d: `M${cx + X(0.6)} ${knee + Y(1.6)} L${cx + X(0.8)} ${foot - Y(2)}` },
    ] });
    if (!back) {
      // the chasuble from the front: rounded, lower shoulders, inside the alb's outline, to a rounded point at the knee
      const chD = asym([[0, shoulder + Y(1)], [1.6, shoulder + Y(0.3)], [3, shoulder + Y(1)], [3.7, shoulder + Y(2.8)], [3.2, waist, 0.3], [3, knee - Y(2), 0.6], [0, knee + Y(0.8), 1]]);
      k.add({ type: 'path', name: 'chasuble', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1.5), d: chD });
      // a waist: the sides darken toward it and the centre stays lit
      k.add({ type: 'group', name: 'chasuble-shade', clip: { type: 'path', d: chD }, children: [
        { type: 'path', name: 'waist-shadow', color: 'cloth.2', d: `M${cx + X(2)} ${shoulder + Y(3)} Q${cx + X(1.6)} ${waist} ${cx + X(2.2)} ${knee} L${cx + X(6)} ${knee} L${cx + X(6)} ${shoulder + Y(3)} Z` },
        { type: 'path', name: 'waist-shadow', color: 'cloth.2', d: `M${cx - X(3.2)} ${shoulder + Y(3.4)} Q${cx - X(2.4)} ${waist} ${cx - X(3.2)} ${knee - Y(1)} L${cx - X(6)} ${knee} L${cx - X(6)} ${shoulder + Y(3)} Z` },
      ] });
      // the stole: two dark accent bands down the front below the held disc (decals on the chasuble, added below)
      stole = [-1, 1].map(s => ({ type: 'poly', pts: [[cx + s * X(0.7) - 1, shoulder + Y(4.6)], [cx + s * X(1.7) - 1, shoulder + Y(4.6)], [cx + s * X(1.9) - 1 + sway * 0.3, knee - Y(2)], [cx + s * X(0.9) - 1 + sway * 0.3, knee - Y(2)]] }));
    } else {
      // from behind: a back panel with a round hem lower down and a centre orphrey (a decal, below)
      k.add({ type: 'path', name: 'chasuble-back', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1.5), d: asym([[0, shoulder - Y(0.2)], [3.2, shoulder + Y(0.8)], [3.8, shoulder + Y(2.8)], [3.5, waist, 0.3], [3.6, knee - Y(1), 0.6], [0, knee + Y(1.8), 1]]) });
      orphrey = [{ type: 'rect', x: Math.round(cx - X(1)), y: Math.round(shoulder + Y(1)), w: Math.round(X(2)), h: Math.round(knee - shoulder - Y(1)) }];
    }
    k.neck();
    // an egg-shaped head: a rounded crown, narrowing to the jaw and chin; dark hair shows below the mitre from behind
    k.head(headY, { wide: 3.1, crown: 3.6, jaw: 1.6, chin: 4.3, point: 0.4, eyes: 1.7, hair: pal.hair.slice(1), ears: false });
    k.front(() => {
      // the face, painted over the sphere shading so it reads: a mid-skin face under the mitre's brow, a lit brow and
      // near cheek, two eye pixels, a shadow nose and mouth, the far jaw in shadow and the chin narrowing to the neck
      const fx = Math.round(cx) - 1, fy = Math.round(headY);
      k.add({ type: 'rect', name: 'face', x: fx - 2, y: fy, w: 5, h: 2, color: 'skin.1' });
      k.add({ type: 'rect', name: 'chin', x: fx - 1, y: fy + 2, w: 3, h: 2, color: 'skin.1' });
      k.add({ type: 'rect', name: 'brow', x: fx, y: fy, w: 1, h: 1, color: 'skin.0' });
      k.add({ type: 'rect', name: 'cheek', x: fx - 2, y: fy + 1, w: 1, h: 1, color: 'skin.0' });
      k.add({ type: 'rect', name: 'jaw-shadow', x: fx + 2, y: fy + 2, w: 1, h: 1, color: 'skin.2' });
      for (const dx of [-1, 2]) k.add({ type: 'rect', name: 'eye', x: fx + dx, y: fy, w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: fx + 1, y: fy + 1, w: 1, h: 1, color: 'skin.2' });
      k.add({ type: 'rect', name: 'mouth', x: fx + 1, y: fy + 3, w: 1, h: 1, color: 'skin.2' });
    });
    // the peaked mitre: straight sides from a brow just above the eyes, narrowing to a 2-3 px point no higher than v7's
    const capPts = [[cx - X(1), headY - Y(4.5)], [cx + X(1), headY - Y(4.5)], [cx + X(3.5), headY - Y(0.6)], [cx - X(3.5), headY - Y(0.6)]];
    const capD = 'M' + capPts.map(p => p.join(' ')).join(' L') + ' Z';
    k.add({ type: 'path', name: 'cap', underlay: true, mat: pal.cloth, shade: 'flat', band: 0, d: capD });
    // the far side of the mitre in shadow, so it reads as a folded cone and not a dome
    k.add({ type: 'group', name: 'cap-shade', clip: { type: 'path', d: capD }, children: [{ type: 'poly', name: 'cap-shadow', color: 'cloth.1', pts: [[cx + X(0.6), headY - Y(6)], [cx + X(5), headY - Y(6)], [cx + X(5), headY], [cx + X(1.6), headY]] }] });
    if (!back) {
      // the orphrey: one accent stripe up the mitre's front, set a pixel toward the turned face
      k.add({ type: 'rect', name: 'cap-orphrey', x: Math.round(cx) - 1, y: Math.round(headY - Y(4.4)), w: 1, h: Math.round(Y(3.4)), color: 'accent.1' });
    } else {
      // the back of the mitre: a seam down its middle, the two lappets falling from it down the nape
      k.add({ type: 'rect', name: 'cap-seam', x: Math.round(cx), y: Math.round(headY - Y(4.2)), w: 1, h: Math.round(Y(3)), color: 'cloth.1' });
      for (const dx of [-1, 1]) k.add({ type: 'rect', name: 'lappet', x: Math.round(cx + X(dx) - X(0.5)), y: Math.round(headY + Y(2.4)), w: Math.max(1, Math.round(X(1))), h: Math.round(Y(3)), mat: pal.accent, shade: 'flat', band: 2 });
    }
    k.off(() => {
      // the left arm bent across the body, the hand at the chest holding a small sun disc, inside the outline
      const sh = [cx + X(3.6), shoulder + Y(1.2)], el = [cx + X(5.4), waist - Y(2.4)], hd = [cx + X(2.8), waist - Y(3.6)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: sh, b: el, r: X(1.4), r1: X(1.25) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: el, b: hd, r: X(1.25), r1: X(1.1) });
      const sx = hd[0] - X(1.2), sy = hd[1] - Y(2.4);
      k.add({ type: 'star', name: 'holy-symbol', underlay: true, cx: sx, cy: sy, r: X(2.3), r2: X(1.5), n: 8, rot: 0, mat: pal.metal, shade: 'flat', band: 0 });
      k.add({ type: 'rect', name: 'symbol-core', x: Math.round(sx) - 1, y: Math.round(sy) - 1, w: 2, h: 2, color: 'metal.1' });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' });
    });
    k.main(() => {
      // the right arm hanging, a slight bend at the elbow, the hand at the hip; the mace hangs head-down by the knee
      const sh = [cx - X(3.6), shoulder + Y(1.2)], el = [cx - X(5.6), waist - Y(2.8)], hd = [cx - X(5.4), waist - Y(0.2)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: sh, b: el, r: X(1.4), r1: X(1.25) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'flat', band: 1, a: el, b: hd, r: X(1.25), r1: X(1.1) });
      const mx = hd[0] - X(1.9), my = hd[1] + Y(4.9);
      k.pole(pal.leather, hd[0] + X(0.4), hd[1] - Y(1.5), mx + X(0.3), my - Y(1.2), 0.55, 'haft');
      // a flanged mace head: a pale round core, a flange out to each side
      k.add({ type: 'capsule', name: 'mace-flange', underlay: true, a: [mx - X(1.7), my], b: [mx + X(1.7), my], r: Y(0.6), mat: pal.metal, shade: 'cyl' });
      k.add({ type: 'ellipse', name: 'mace-head', underlay: true, cx: mx, cy: my, rx: X(1.4), ry: Y(1.7), mat: pal.metal, shade: 'sphere' });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' });
    });
  }, { proc: p => {
    p = p.add('rimLight', { part: 'alb', side: 'left' });
    if (stole.length) p = p.add('decal', { name: 'stole', part: 'chasuble', mat: 'accent', band: 2, shape: stole });
    if (orphrey.length) p = p.add('decal', { name: 'orphrey', part: 'chasuble-back', mat: 'accent', band: 2, shape: orphrey });
    return p;
  } });
}
const back = ctx => ctx.facing === 'n' || ctx.facing === 'w';
export const anchors = ctx => personAnchors(ctx, { eyes: 1.7, hand: L => [L.cx - L.X(5.4), L.waist - L.Y(0.2)] });
