// base.v9: the same source as base.v8, recorded under Robert's choice (Robert approved this version on the wave 4 card ('Approve all 3', 2026-11-26) and on 2026-11-30 20:12 UTC asked to approve the blocked items and ship them: ship base.v8).
// npc-trader base.v8 (x1 retry, from base.v7, on the shape Robert approved in base.v6; ONE change: the front view's load
// no longer boxes the head in). Front views only (the back views are kept as they were): the frame's uprights and the
// pack top stop at the shoulder line, so the cranium and a neck stand clear; the load shows asymmetrically instead, a
// rounded red bundle (the bedroll's end, accent) over the right shoulder (viewer's left) behind the head's side, and
// the pot past the other hip; the coat's sides curve in at the waist (no rectangle); the face is lifted a ramp step
// (skin light/mid over the hat's shadow), a narrower jaw and shorter chin show a neck; the brim is a step lighter and a
// pixel deeper so it reads wide on dark floors; the front bedroll's stray red pixels beside the shoulders are gone.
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
export const meta = { brief: 'npc-trader', pass: 'x1', notes: 'front: frame below the shoulders, head and neck clear, red bundle over one shoulder, pot past the other hip, round waisted coat, lighter face, lighter deeper brim; back views kept', mirror: false };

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
    const top = back ? headY + Y(3.2) : shoulder; // front: the pack sits behind the shoulders, its top on their line
    const poleTop = back ? top - Y(3.2) : shoulder + Y(0.5);
    const pc = cx + X(k.back ? -1 : 1);
    k.worn(() => {
      // the load, a wedge with rounded shoulders (the flank bulges no longer square)
      k.add({ type: 'path', name: 'pack', mat: pal.leather, shade: 'normal', round: X(2.5), underlay: true, d: k.smooth([[pc - X(6.4), top], [pc + X(6.4), top], [pc + X(7.8), shoulder + Y(1.5)], [pc + X(4.2), waist + Y(1.5)], [pc - X(4.2), waist + Y(1.5)], [pc - X(7.8), shoulder + Y(1.5)]]) });
      // the frame's two uprights, now rising 3 px above the load beside the head (under the brim), down past the hips
      [-1, 1].forEach(s => k.add({ type: 'capsule', name: 'frame-pole', underlay: true, mat: pal.leather, shade: 'flat', band: 1, a: [pc + s * X(7), poleTop], b: [pc + s * X(3.8), waist + Y(3.5)], r: X(0.7) }));
      if (back) {
        [-1, 1].forEach(s => k.add({ type: 'circle', name: 'pole-cap', cx: pc + s * X(7), cy: poleTop, r: X(0.8), mat: pal.leather, shade: 'flat', band: 0 }));
        k.add({ type: 'capsule', name: 'bedroll', a: [pc - X(9), top + Y(1)], b: [pc - X(8.4), shoulder + Y(4.5)], r: X(1.7), mat: pal.accent, shade: 'cyl', underlay: true });
      } else {
        // from the front the load shows on one side only: the bedroll's rounded end over the right shoulder, behind the head's side
        k.add({ type: 'ellipse', name: 'bundle', cx: cx - X(6.4), cy: shoulder - Y(2.2), rx: X(2.4), ry: Y(2.2), mat: pal.accent, shade: 'sphere', underlay: true });
      }
      // the pot hangs past the hip on a short cord
      if (back) k.add({ type: 'capsule', name: 'pot-cord', a: [pc + X(7.2), shoulder + Y(3)], b: [pc + X(8.4), waist], r: X(0.45), mat: pal.leather, shade: 'flat', band: 0 });
      k.add({ type: 'circle', name: 'pot', cx: pc + X(8.4), cy: waist + Y(1.6), r: X(2), mat: pal.metal, shade: 'sphere', underlay: true });
    });
    k.legs(pal.leather, 2.4, 1.7); k.boots(pal.leather);
    // the coat, shaded round across: dark sides, a lit centre, so the waist reads
    // the coat: round shoulders, sides curving in to the waist and out to the hem (no rectangle)
    k.shape('coat', pal.cloth, back ? [[0, shoulder - Y(0.5)], [5.2, shoulder], [5.6, waist], [6, knee + Y(1)], [0, knee + Y(1.5)]]
      : [[0, shoulder + Y(0.3)], [4.4, shoulder], [5.8, shoulder + Y(2.5)], [4.8, waist - Y(0.5)], [6.2, knee], [5.6, knee + Y(1.5)], [0, knee + Y(1.5)]], { shade: 'flat', band: 1 });
    k.add({ type: 'rect', name: 'belt', x: cx - X(back ? 5.4 : 5), y: waist - Y(0.4), w: X(back ? 10.8 : 10), h: Y(1.2), mat: pal.leather, shade: 'flat', band: 2 });
    k.front(() => [-3, 2.4].forEach(dx => k.add({ type: 'ellipse', name: 'pouch', cx: cx + X(dx), cy: waist + Y(2), rx: X(1.4), ry: Y(1.6), mat: pal.leather, shade: 'sphere', underlay: true })));
    k.neck();
    k.head(headY + Y(0.5), { wide: 3.2, crown: 4.6, jaw: back ? 1.6 : 1.2, chin: back ? 4.2 : 3.7, point: 0.3, eyes: 1.8, hair: pal.leather });
    k.add({ type: 'ellipse', name: 'hat-brim', cx, cy: headY - Y(2.9), rx: X(11), ry: Y(1.6), mat: pal.hair, shade: 'flat', band: 1, underlay: true });
    k.add({ type: 'ellipse', name: 'hat-crown', cx, cy: headY - Y(3.4), rx: X(3.8), ry: Y(1.5), mat: pal.hair, shade: 'sphere', underlay: true });
    k.off(() => k.arm(1, pal.cloth, R - X(2.5), shoulder + Y(1.5), { r: 1.5 }));
    k.main(() => {
      k.arm(-1, pal.cloth, L + X(1), waist - Y(2), { r: 1.5 });
      k.add({ type: 'capsule', name: 'stick', underlay: true, mat: pal.leather, shade: 'flat', band: 0, a: [L, foot - Y(0.5)], b: [L - X(0.5), headY + Y(3.5)], r: X(0.6) });
    });

    // decals: marks on their parts, the outline untouched
    // the brim's lit top edge, a step lighter so the wide brim reads on dark floors
    decals.push({ name: 'brim-light', part: 'hat-brim', mat: 'hair', band: 0, shape: pt(cx - X(10), headY - Y(4.4), Rn(X(20)), 1) });
    decals.push({ name: 'hat-band', part: 'hat-crown', mat: 'accent', band: 2, shape: pt(cx - X(3.6), headY - Y(2.6), Rn(X(7.2)), 1) });
    decals.push({ name: 'pot-rim', part: 'pot', mat: 'metal', band: 0, shape: pt(pc + X(7.2), waist + Y(0.2), 3, 1) });
    if (back) {
      decals.push({ name: 'bedroll-ties', part: 'bedroll', mat: 'leather', band: 2, shape: [pt(pc - X(10.6), top + Y(2.4), 4, 1), pt(pc - X(10.4), shoulder + Y(2.6), 4, 1)] });
      // the pack from behind: a lighter top flap, two lashing straps and a buckle
      decals.push({ name: 'pack-flap', part: 'pack', mat: 'leather', band: 0, shape: pt(pc - X(4.6), top + Y(3), Rn(X(9.2)), 1) });
      decals.push({ name: 'pack-straps', part: 'pack', mat: 'leather', band: 2, shape: [pt(pc - X(3), top + Y(4), 1, Rn(Y(8))), pt(pc + X(2.4), top + Y(4), 1, Rn(Y(8)))] });
      decals.push({ name: 'buckle', part: 'pack', mat: 'metal', band: 0, shape: [pt(pc - X(3), top + Y(7)), pt(pc + X(2.4), top + Y(7))] });
    } else {
      // the face a ramp step lighter than the hat's shadow: skin mid over the whole face, no dark band under the brim
      decals.push({ name: 'face', part: 'head', mat: 'skin', band: 1, shape: pt(cx - X(3), headY - Y(1), Rn(X(6)), Rn(Y(6))) });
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
