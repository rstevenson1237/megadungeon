// base.v8: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-k base.v6 (x1, decorate, from base.v5 whose shape Robert approved 2026-11-27): the one decorated pass. Shape
// notes fixed: the head is a touch smaller (skull 3.0 x 2.4, 1 px lower; the snout as v5), the feet are drawn on the ground line
// (both legs reach row 38), and the blue pick is now a crude spear held off the body (a leather-wrapped haft, a stone point out in
// front of the hip toward the facing, below the snout). Decoration: scale dots down the tail (dark decals), a lighter belly plate, a
// loincloth with a rope belt band and a front flap, horns in leather, red accent eyes (no longer lost under the snout), a lit stone
// spear point (rim light); the ground shadow comes from the rig. The body stays one skin ramp (recolour: skin).
// family-k base.v5 (u1, shape draft, from base.v4) - Robert's note: thicken the body and push the snout and tail so it
// holds up at 1x. The torso, belly, legs, feet and arms are wider; the muzzle is a long, near-level snout reaching well
// past the skull toward the facing (from behind its root still shows); the tail is longer and thicker, sweeping out
// past the feet on the far side. Horns are shorter and swept back so the height stays inside 1 m. Silhouette only.
// family-k base.v4 (x1, from base.v3): the blind re-score's point - the front view turns three-quarter to the viewer
// (a 5 px muzzle angled down-left below two eyes, instead of a side profile), the pick drops to hip height (hand
// at the waist, its head well under the chin), and the torso is a curved pot-belly with a lighter belly plate.
// family-k base.v3 (r3, from base.v2): the head is redrawn in profile toward the facing (a round skull, a 6 px snout
// with a dark mouth line, one eye, two short swept-back horns), and the shoulder lid-shield blob is dropped.
// family-k base.v2 (r2, from base.v1): the pick is held lower, its hand at shoulder height and its head below the
// chin, so the head clears; the snout is a longer 3-4 px muzzle pointing toward the facing.
// family-k base.v1 (r1) — kobolds (glyph k, 1.0 m): a small dog-headed kobold on the biped rig
// (art/lib/beast.v1.js): a long snout, small horns, a scaly body in a loincloth, a long tail, a rusty pick held up in
// the right hand and a small round lid for a shield. The scales are the recoloured ramp (recolour: skin).
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-k', pass: 'x1', notes: 'dog-snouted kobold, little horns, tail, crude spear, scales, loincloth', mirror: false, recolour: 'skin' };
const H = 1.0;
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, L, R } = k;
    k.worn(() => k.add({ type: 'tube', name: 'tail', underlay: true, mat: pal.skin, shade: 'cyl', pts: [[cx + X(3), waist + Y(1)], [cx + X(11), waist + Y(6)], [cx + X(17), foot - Y(2)], [cx + X(22), foot - Y(4)]], w: X(5), w1: X(1.5) }));
    const marks = { back: k.back, cx, waist, shoulder, foot, X, Y };
    k.legs(pal.skin, 2.8, 2.5);
    // the feet sit on the ground line (row 38), not 2 px above it: flat clawed feet, toes toward the facing
    k.P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'foot', cx: k.baseCx + (i ? 1 : -1) * X(2.8) - (k.back ? 0 : 0.5), cy: foot - 0.5 + dy, rx: X(3.2), ry: 1.4, mat: pal.skin, shade: 'sphere' }));
    // a curved chest and pot-belly, with a lighter scaled belly plate down the middle
    k.shape('body', pal.skin, [[0, shoulder - Y(1)], [5.5, shoulder], [6.6, shoulder + Y(4)], [7.4, waist - Y(1.5)], [6.4, waist + Y(1.8)], [0, waist + Y(2.6)]]);
    if (!k.back) k.add({ type: 'ellipse', name: 'belly', mat: pal.skin, shade: 'flat', band: 0, cx: cx + k.turn * 0.5, cy: waist - Y(2.5), rx: X(3.6), ry: Y(4.4) });
    // the loincloth: a hide wrap with a rope belt band on top and a flap hanging in front
    k.add({ type: 'rect', name: 'loincloth', x: cx - X(5), y: waist, w: X(10), h: Y(4), mat: pal.leather, shade: 'cyl', axis: 'x' });
    if (!k.back) k.add({ type: 'poly', name: 'flap', mat: pal.leather, shade: 'flat', band: 1, pts: [[cx + k.turn - X(2), waist + Y(3)], [cx + k.turn + X(2), waist + Y(3)], [cx + k.turn + X(1.2), waist + Y(7.5)], [cx + k.turn - X(1.4), waist + Y(7.8)]] });
    k.off(() => k.arm(1, pal.skin, R - X(1), waist - Y(1), { r: 2, wide: 6, handR: 1.6 }));
    // the head: from the front three-quarter to the viewer, a long muzzle angled toward the facing below two glinting
    // eyes; from behind, the skull and horns, the muzzle's root showing past it. A touch smaller than v5 and 1 px lower, so the height holds with the feet on the ground.
    const hy = headY + Y(2.4) + 1, hx = cx + (k.back ? 0 : k.turn * 0.5);
    const snout = k.back
      ? { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'normal', round: 1, d: k.smooth([[hx + 0.5, hy - 1.2], [hx - 2, hy - 0.7], [hx - 3.6, hy + 0.2], [hx - 3.6, hy + 1.5], [hx - 2, hy + 2], [hx + 0.5, hy + 2]]) }
      : { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'normal', round: 1, d: k.smooth([[hx + 0.5, hy - 0.8], [hx - 3, hy - 0.2], [hx - 7.2, hy + 0.8], [hx - 7.4, hy + 2.6], [hx - 3, hy + 3.6], [hx + 1.2, hy + 2.6]]) };
    if (k.back) k.add(snout);
    for (const [dx, band] of (k.back ? [[-1.4, 0], [1.4, 1]] : [[1.6, 1], [-1.2, 0]])) k.add({ type: 'poly', name: 'horn', underlay: true, mat: pal.leather, shade: 'flat', band, pts: [[hx + dx - 0.9, hy - 1.4], [hx + dx + 2.8, hy - 2.7], [hx + dx + 2, hy - 0.5]] });
    k.add({ type: 'ellipse', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', cx: hx + 0.5, cy: hy, rx: 3.0, ry: 2.4 });
    k.front(() => {
      k.add(snout);
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - 7.2), y: Math.round(hy + 0.8), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'line', name: 'mouth', x0: hx - 6.2, y0: hy + 2.4, x1: hx + 0.2, y1: hy + 2.6, w: 1, color: 'outline' });
      for (const ex of [-1.2, 1.6]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + ex), y: Math.round(hy - 1), w: 1, h: 1, color: 'accent.1' });
    });
    k.main(() => {
      // a crude spear: the hand at the hip, the leather-wrapped haft slanting from behind the heel up past the hand and
      // out in front of the body, a knapped stone point well clear of the torso toward the facing
      const hx = L + X(3), hy = waist + Y(0.5);
      const tip = [L - X(9.5), waist + Y(0.5)], base = [L - X(4.5), waist + Y(1.5)];
      k.pole(pal.leather, L + X(10), foot - Y(2), base[0], base[1], 0.7, 'haft');
      k.arm(-1, pal.skin, hx, hy, { r: 2, wide: 6, handR: 1.6 });
      const dx = tip[0] - base[0], dy = tip[1] - base[1], n = Math.hypot(dx, dy), px = -dy / n * 1.6, py = dx / n * 1.6;
      k.add({ type: 'poly', name: 'spearhead', underlay: true, mat: pal.stone, shade: 'bevel', pts: [[base[0] + px, base[1] + py], tip, [base[0] - px, base[1] - py], [base[0] + dx / n * -1, base[1] + dy / n * -1]] });
    });
    k.marks = marks;
  }, { height: H, proc: (p, k) => {
    const { back, cx, waist, shoulder, foot, X, Y } = k.marks;
    p = p.add('rimLight', { part: ['spearhead'], side: 'lit' });
    // scale rows down the tail (the body's scales are its ramp; in front the belly plate stays clean, from behind the
    // arms cover the back)
    p = p.add('decal', { name: 'tail-scales', part: 'tail', mat: 'skin', band: 2, shape: [0.25, 0.4, 0.55, 0.7, 0.85].map(t => ({ type: 'rect', x: Math.round(cx + X(3 + 17 * t)), y: Math.round(waist + Y(1) + (foot - Y(3) - waist) * t), w: 1, h: 1 })) });
    // the loincloth's rope belt: a lighter band along its top edge
    if (!back) p = p.add('decal', { name: 'belt', part: 'loincloth', mat: 'leather', band: 0, shape: { type: 'rect', x: Math.round(cx - X(5)) + 1, y: Math.round(waist), w: Math.round(X(10)) - 1, h: 1 } });
    return p;
  } });
}
export const anchors = ctx => bipedAnchors(ctx, { height: H, headDy: 4.7, hand: L => [L.L + L.X(3), L.waist + L.Y(0.5)] });
