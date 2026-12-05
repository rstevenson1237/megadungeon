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
export const meta = { brief: 'class-priest', pass: 'u1', notes: 'shape draft: slim flaring robe with a neck, low peaked mitre, mace hanging at the hip, holy symbol held at the chest', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, knee, back } = k;
    // the 3/4 turn: the near side (viewer's left) a little fuller than the far side; the hem sways with the step
    const near = 1.06, far = 0.94, sway = X((k.P.feet[0] - k.P.feet[1]) * 0.5);
    const asym = side => k.smooth([
      ...side.map(([dx, y, sw = 0]) => [cx + X(dx) * far + sw * sway, y]),
      ...side.slice().reverse().map(([dx, y, sw = 0]) => [cx - X(dx) * near + sw * sway, y]),
    ]);
    k.boots(pal.leather);
    // the alb: sloped shoulders from the neck, a slim waist, then a flowing flare to a curved hem (centre lifted)
    k.add({ type: 'path', name: 'alb', underlay: true, mat: pal.cloth, shade: 'flat', band: 0, round: X(1.5), d: asym([[0, shoulder + Y(0.6)], [1.7, shoulder - Y(0.3)], [3.4, shoulder + Y(0.6)], [4.2, shoulder + Y(2.2)], [3.5, waist - Y(1.5)], [3.6, waist + Y(1)], [4.8, knee, 0.5], [6.4, foot - Y(0.6), 1], [5.2, foot - Y(0.2), 1], [2.6, foot - Y(1.4), 1], [0, foot - Y(1.6), 1]]) });
    if (!back) {
      // the chasuble from the front: over the shoulders, inside the alb's outline, to a rounded point at the knee
      k.add({ type: 'path', name: 'chasuble', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1.5), d: asym([[0, shoulder + Y(1)], [1.8, shoulder], [3.4, shoulder + Y(0.9)], [3.9, shoulder + Y(2.6)], [3.3, waist, 0.3], [3, knee - Y(2), 0.6], [0, knee + Y(0.8), 1]]) });
    } else {
      // from behind: a back panel with a round hem lower down, and the cap's two lappets down the nape
      k.add({ type: 'path', name: 'chasuble-back', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1.5), d: asym([[0, shoulder - Y(0.2)], [3.4, shoulder + Y(0.6)], [4, shoulder + Y(2.6)], [3.5, waist, 0.3], [3.6, knee - Y(1), 0.6], [0, knee + Y(1.8), 1]]) });
      for (const dx of [-1, 1]) k.add({ type: 'rect', name: 'lappet', x: Math.round(cx + X(dx) - X(0.5)), y: Math.round(headY + Y(2.4)), w: Math.max(1, Math.round(X(1))), h: Math.round(Y(3)), mat: pal.accent, shade: 'flat', band: 1 });
    }
    k.neck();
    // an egg-shaped head: a rounded crown, narrowing to the jaw and chin
    k.head(headY, { wide: 3.1, crown: 3.6, jaw: 1.6, chin: 4.3, point: 0.4, eyes: 1.7, hair: pal.cloth.slice(1), ears: !back });
    // the low peaked mitre: a brow band, the sides curving up to a single point a little above the crown
    // a straight-sided gable, not a smooth curve, so the point survives at this size
    const capPts = [[cx, headY - Y(5.1)], [cx + X(2.4), headY - Y(3)], [cx + X(3.4), headY - Y(1.8)], [cx - X(3.4), headY - Y(1.8)], [cx - X(2.4), headY - Y(3)]];
    k.add({ type: 'path', name: 'cap', underlay: true, mat: pal.cloth, shade: 'normal', d: 'M' + capPts.map(p => p.join(' ')).join(' L') + ' Z' });
    k.add({ type: 'rect', name: 'cap-band', x: Math.round(cx - X(3.3)), y: Math.round(headY - Y(2.6)), w: Math.round(X(6.6)), h: 1, mat: pal.accent, shade: 'flat', band: 1 });
    k.off(() => {
      // the left arm bent: elbow out at the side, the hand up at the chest holding the holy symbol out past the shoulder
      const sh = [cx + X(3.6), shoulder + Y(1.2)], el = [cx + X(6.2), waist - Y(2.6)], hd = [cx + X(4.6), shoulder + Y(4.2)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'cyl', a: sh, b: el, r: X(1.4), r1: X(1.25) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'cyl', a: el, b: hd, r: X(1.25), r1: X(1.1) });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' });
      // the sun-disc symbol on a short cross: the cross's arms show round the disc, its foot in the hand
      const sx = hd[0] + X(1.4), sy = hd[1] - Y(3);
      k.add({ type: 'rect', name: 'symbol-upright', underlay: true, x: Math.round(sx - X(0.5)), y: Math.round(sy - Y(2.8)), w: Math.max(1, Math.round(X(1))), h: Math.round(Y(6)), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'rect', name: 'symbol-bar', underlay: true, x: Math.round(sx - X(2.8)), y: Math.round(sy - Y(0.5)), w: Math.round(X(5.6)), h: Math.max(1, Math.round(Y(1))), mat: pal.metal, shade: 'flat', band: 1 });
      k.add({ type: 'circle', name: 'holy-symbol', underlay: true, cx: sx, cy: sy, r: X(1.6), mat: pal.metal, shade: 'flat', band: 0 });
    });
    k.main(() => {
      // the right arm hanging, a slight bend at the elbow, the hand at the hip; the mace hangs head-down and out past the hem
      const sh = [cx - X(3.6), shoulder + Y(1.2)], el = [cx - X(5.6), waist - Y(2.8)], hd = [cx - X(5.4), waist + Y(1)];
      k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, shade: 'cyl', a: sh, b: el, r: X(1.4), r1: X(1.25) });
      k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, shade: 'cyl', a: el, b: hd, r: X(1.25), r1: X(1.1) });
      k.add({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.1), mat: pal.skin, shade: 'sphere' });
      const mx = hd[0] - X(1.8), my = waist + Y(4.6);
      k.pole(pal.leather, hd[0] + X(0.3), hd[1] - Y(1.2), mx + X(0.5), my - Y(1.2), 0.55, 'haft');
      // a flanged mace head: a round core, a flange out to each side
      k.add({ type: 'ellipse', name: 'mace-head', underlay: true, cx: mx, cy: my, rx: X(1.6), ry: Y(1.9), mat: pal.metal, shade: 'sphere' });
      k.add({ type: 'capsule', name: 'mace-flange', underlay: true, a: [mx - X(1.9), my], b: [mx + X(1.9), my], r: Y(0.7), mat: pal.metal, shade: 'cyl' });
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.7, hand: L => [L.cx - L.X(5.4), L.waist + L.Y(1)] });
