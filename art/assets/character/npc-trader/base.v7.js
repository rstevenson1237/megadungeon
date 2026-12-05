// npc-trader base.v7 (x1, from base.v6, the shape Robert approved on 2026-11-26) — DECORATION, plus the reviewer's three
// outline notes kept to 1-3 px: the frame's two uprights rise 3 px above the pack (above the shoulders, beside the head,
// below the brim) so the frame reads from the front; the pot hangs lower and 1 px further out, past the left hip
// (viewer's right), on a short cord; the pack's square flank bulges are rounded (pulled in at the top corners, rounder).
// Decoration: the coat shaded round (`cyl` across: dark sides, lit centre, a waist) with wool noise and a front fold;
// shoulder straps (decals on the coat) carry the load from the front; the pack has a lighter flap, two lashing straps
// and a buckle (decals), leather noise; the bedroll has its ties; the pot a lit rim; the stick is in leather's light
// step so it reads against the dark coat; grey hair under the hat from behind (not a hat-coloured dome); a hat band.
// npc-trader base.v6 (u1, from base.v5) — SHAPE DRAFT: the pack's top below the brim with a gap, a wedge load, bedroll
// down one side and pot off the other. base.v5 — laden frame wider than the shoulders, wide brim. base.v3 — the s/e
// head is the shared egg on a neck. base.v1 — a travelling trader on the shared person body (art/lib/person.v1.js).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'npc-trader', pass: 'x1', notes: 'decorated: frame uprights above the pack, pot past the hip, round coat with straps, lashed pack, light stick, grey hair from behind', mirror: false };

export function render(ctx) {
  const decals = [];
  const proc = p => {
    p = p.add('materialNoise', { part: ['coat', 'pack'], amount: 0.07, scale: 2, seed: ctx.variant ?? 0 });
    for (const d of decals) p = p.add('decal', d);
    return p;
  };
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, knee, L, R, back } = k;
    const Rn = Math.round, pt = (x, y, w = 1, h = 1) => ({ type: 'rect', x: Rn(x), y: Rn(y), w, h });
    const top = headY + Y(3.2);
    const pc = cx + X(k.back ? -1 : 1);
    k.worn(() => {
      // the load, a wedge with rounded shoulders (the flank bulges no longer square)
      k.add({ type: 'path', name: 'pack', mat: pal.leather, shade: 'normal', round: X(2.5), underlay: true, d: k.smooth([[pc - X(6.4), top], [pc + X(6.4), top], [pc + X(7.8), shoulder + Y(1.5)], [pc + X(4.2), waist + Y(1.5)], [pc - X(4.2), waist + Y(1.5)], [pc - X(7.8), shoulder + Y(1.5)]]) });
      // the frame's two uprights, now rising 3 px above the load beside the head (under the brim), down past the hips
      [-1, 1].forEach(s => k.add({ type: 'capsule', name: 'frame-pole', underlay: true, mat: pal.leather, shade: 'flat', band: 1, a: [pc + s * X(7), top - Y(3.2)], b: [pc + s * X(3.8), waist + Y(3.5)], r: X(0.7) }));
      [-1, 1].forEach(s => k.add({ type: 'circle', name: 'pole-cap', cx: pc + s * X(7), cy: top - Y(3.2), r: X(0.8), mat: pal.leather, shade: 'flat', band: 0 }));
      k.add({ type: 'capsule', name: 'bedroll', a: [pc - X(9), top + Y(1)], b: [pc - X(8.4), shoulder + Y(4.5)], r: X(1.7), mat: pal.accent, shade: 'cyl', underlay: true });
      // the pot hangs past the hip on a short cord
      k.add({ type: 'capsule', name: 'pot-cord', a: [pc + X(7.2), shoulder + Y(3)], b: [pc + X(8.4), waist], r: X(0.45), mat: pal.leather, shade: 'flat', band: 0 });
      k.add({ type: 'circle', name: 'pot', cx: pc + X(8.4), cy: waist + Y(1.6), r: X(2), mat: pal.metal, shade: 'sphere', underlay: true });
    });
    k.legs(pal.leather, 2.4, 1.7); k.boots(pal.leather);
    // the coat, shaded round across: dark sides, a lit centre, so the waist reads
    k.shape('coat', pal.cloth, [[0, shoulder - Y(0.5)], [5.2, shoulder], [5.6, waist], [6, knee + Y(1)], [0, knee + Y(1.5)]], { shade: 'flat', band: 1 });
    k.add({ type: 'rect', name: 'belt', x: cx - X(5.4), y: waist - Y(0.4), w: X(10.8), h: Y(1.2), mat: pal.leather, shade: 'flat', band: 2 });
    k.front(() => [-3, 2.4].forEach(dx => k.add({ type: 'ellipse', name: 'pouch', cx: cx + X(dx), cy: waist + Y(2), rx: X(1.4), ry: Y(1.6), mat: pal.leather, shade: 'sphere', underlay: true })));
    k.neck();
    k.head(headY + Y(0.5), { wide: 3.2, crown: 4.6, jaw: 1.6, chin: 4.2, point: 0.3, eyes: 1.8, hair: pal.leather });
    k.add({ type: 'ellipse', name: 'hat-brim', cx, cy: headY - Y(2.6), rx: X(11), ry: Y(1.3), mat: pal.hair, shade: 'normal', round: X(1), underlay: true });
    k.add({ type: 'ellipse', name: 'hat-crown', cx, cy: headY - Y(3.3), rx: X(3.8), ry: Y(1.5), mat: pal.hair, shade: 'sphere', underlay: true });
    k.off(() => k.arm(1, pal.cloth, R - X(2.5), shoulder + Y(1.5), { r: 1.5 }));
    k.main(() => {
      k.arm(-1, pal.cloth, L + X(1), waist - Y(2), { r: 1.5 });
      k.add({ type: 'capsule', name: 'stick', underlay: true, mat: pal.leather, shade: 'flat', band: 0, a: [L, foot - Y(0.5)], b: [L - X(0.5), headY + Y(3.5)], r: X(0.6) });
    });

    // decals: marks on their parts, the outline untouched
    decals.push({ name: 'hat-band', part: 'hat-crown', mat: 'accent', band: 2, shape: pt(cx - X(3.6), headY - Y(2.6), Rn(X(7.2)), 1) });
    decals.push({ name: 'pot-rim', part: 'pot', mat: 'metal', band: 0, shape: pt(pc + X(7.2), waist + Y(0.2), 3, 1) });
    if (back) {
      decals.push({ name: 'bedroll-ties', part: 'bedroll', mat: 'leather', band: 2, shape: [pt(pc - X(10.6), top + Y(2.4), 4, 1), pt(pc - X(10.4), shoulder + Y(2.6), 4, 1)] });
      // the pack from behind: a lighter top flap, two lashing straps and a buckle
      decals.push({ name: 'pack-flap', part: 'pack', mat: 'leather', band: 0, shape: pt(pc - X(4.6), top + Y(3), Rn(X(9.2)), 1) });
      decals.push({ name: 'pack-straps', part: 'pack', mat: 'leather', band: 2, shape: [pt(pc - X(3), top + Y(4), 1, Rn(Y(8))), pt(pc + X(2.4), top + Y(4), 1, Rn(Y(8)))] });
      decals.push({ name: 'buckle', part: 'pack', mat: 'metal', band: 0, shape: [pt(pc - X(3), top + Y(7)), pt(pc + X(2.4), top + Y(7))] });
    } else {
      // the shoulder straps that carry the load, down the chest
      decals.push({ name: 'straps', part: 'coat', mat: 'leather', band: 1, shape: [pt(cx - X(3.4), shoulder, 1, Rn(waist - shoulder - Y(0.5))), pt(cx + X(2.6), shoulder, 1, Rn(waist - shoulder - Y(0.5)))] });
      const side = (sgn, w0, w1) => ({ type: 'poly', pts: [[cx + sgn * X(5.6), waist - Y(3)], [cx + sgn * X(5.4 - w0), waist - Y(3)], [cx + sgn * X(4.6 - w0 * 0.5), waist - Y(1)], [cx + sgn * X(6 - w1), knee + Y(1.5)], [cx + sgn * X(6.2), knee + Y(1.5)], [cx + sgn * X(5.8), waist]].map(([x, y]) => [Rn(x), Rn(y)]) });
      decals.push({ name: 'coat-sides', part: 'coat', mat: 'cloth', band: 2, shape: [side(-1, 1, 1.2), side(1, 1.8, 2)] });
      decals.push({ name: 'coat-light', part: 'coat', mat: 'cloth', band: 0, shape: [pt(cx - X(2.4), shoulder + Y(1), 2, 1), pt(cx - X(1.6), shoulder + Y(2), 1, 2), pt(cx - X(2.6), waist + Y(2), 1, 3)] });
      decals.push({ name: 'coat-fold', part: 'coat', mat: 'cloth', band: 2, shape: [pt(cx + X(0.4), waist + Y(1.5), 1, 3), pt(cx - X(1.8), knee - Y(2), 1, 2)] });
    }
  }, { proc });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.8, headDy: 0.5, hand: L => [L.L + L.X(1), L.waist - L.Y(2)] });
