// npc-trader base.v6 (u1, from base.v5) — SHAPE DRAFT, Robert rejected base.v5's outline ("hat brim merges with the pack
// top, front and back are the same boxy rectangle"). ONE change, the pack against the hat: the pack's top drops below the
// brim with a clear gap (the head shows between them), the brim widens 2-3 px past the pack poles, and the load narrows
// toward the hips (a wedge, not a slab) with the bedroll hanging down one side and the pot off the other.
// npc-trader base.v5 (u1, from base.v3, the version the user saw) — SHAPE DRAFT for Robert's art redo (wave 4): "a pack
// or laden frame on the back so the role reads at 1x". ONE change, the pack and the hat: the load reads by width and
// depth, not height — a laden frame wider than the shoulders that shows on both sides of the body in every facing, its
// top at the hat crown, a bedroll lashed across its top with both ends out past the sides and a pot hanging off one side; the frame sits off the spine for
// the 3/4 turn. The hat brim is wider (past the shoulders) with a low crown, so the whole figure stays within 33 px.
// Silhouette and form only: flat materials, no proc layers, no finish. Body, coat, stick, frame size, anchors and
// animation unchanged.
// npc-trader base.v3 (r3, from base.v1) — the s/e head is the shared egg on a neck.
// npc-trader base.v1 (r1) — a travelling trader on the shared person body (art/lib/person.v1.js): frame pack, broad
// felt hat, long padded coat with pouches at the belt, and a tall walking stick in the right hand. Walks only.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'npc-trader', pass: 'u1', notes: 'shape draft: wedge frame pack below a wide brim, bedroll and pot off its sides, wide-brimmed hat, coat, walking stick', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, knee, L, R } = k;
    const top = headY + Y(3.2); // the top of the load: below the hat brim with a clear gap, beside the head
    // the body is turned 3/4, so the frame sits off the spine: toward the far shoulder from the front, the near one from behind
    const pc = cx + X(k.back ? -1 : 1);
    k.worn(() => {
      // the load, a wedge: wider than the shoulders at the top, narrowing toward the hips
      k.add({ type: 'path', name: 'pack', mat: pal.leather, shade: 'normal', round: X(1.5), underlay: true, d: k.smooth([[pc - X(7.6), top], [pc + X(7.6), top], [pc + X(8), shoulder + Y(1)], [pc + X(4.2), waist + Y(1.5)], [pc - X(4.2), waist + Y(1.5)], [pc - X(8), shoulder + Y(1)]]) });
      // the frame's two poles, splayed at the top, down past the hips (its legs)
      [-1, 1].forEach(s => k.pole(pal.leather, pc + s * X(7), top - Y(0.3), pc + s * X(3.8), waist + Y(3.5), 0.7, 'frame-pole'));
      // the bedroll hanging down one side of the load, the pot off the other
      k.add({ type: 'capsule', name: 'bedroll', a: [pc - X(9), top + Y(1)], b: [pc - X(8.4), shoulder + Y(4.5)], r: X(1.7), mat: pal.accent, shade: 'cyl', underlay: true });
      k.add({ type: 'circle', name: 'pot', cx: pc + X(7.6), cy: waist - Y(0.5), r: X(2), mat: pal.metal, shade: 'sphere', underlay: true });
    });
    k.legs(pal.leather, 2.4, 1.7); k.boots(pal.leather);
    k.shape('coat', pal.cloth, [[0, shoulder - Y(0.5)], [5.2, shoulder], [5.6, waist], [6, knee + Y(1)], [0, knee + Y(1.5)]]);
    k.add({ type: 'rect', name: 'belt', x: cx - X(5.4), y: waist - Y(0.4), w: X(10.8), h: Y(1.2), mat: pal.leather, shade: 'flat', band: 2 });
    k.front(() => [-3, 2.4].forEach(dx => k.add({ type: 'ellipse', name: 'pouch', cx: cx + X(dx), cy: waist + Y(2), rx: X(1.4), ry: Y(1.6), mat: pal.leather, shade: 'sphere', underlay: true })));
    k.neck();
    k.head(headY + Y(0.5), { wide: 3.2, crown: 4.6, jaw: 1.6, chin: 4.2, point: 0.3, eyes: 1.8 });
    // a wide, flat-brimmed hat: the brim 2-3 px past the pack poles, a low crown
    k.add({ type: 'ellipse', name: 'hat-brim', cx, cy: headY - Y(2.6), rx: X(11), ry: Y(1.3), mat: pal.hair, shade: 'normal', round: X(1), underlay: true });
    k.add({ type: 'ellipse', name: 'hat-crown', cx, cy: headY - Y(3.3), rx: X(3.8), ry: Y(1.5), mat: pal.hair, shade: 'sphere', underlay: true });
    k.off(() => k.arm(1, pal.cloth, R - X(2.5), shoulder + Y(1.5), { r: 1.5 }));
    k.main(() => {
      k.arm(-1, pal.cloth, L + X(1), waist - Y(2), { r: 1.5 });
      k.pole(pal.leather, L, foot - Y(0.5), L - X(0.5), headY + Y(3.5), 0.6, 'stick'); // its top well below the brim
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.8, headDy: 0.5, hand: L => [L.L + L.X(1), L.waist - L.Y(2)] });
