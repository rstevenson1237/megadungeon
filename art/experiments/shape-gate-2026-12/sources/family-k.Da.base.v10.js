// family-k base.v10 (2a decorated pass on the approved shape base.v5, volume draft base.v9): the outline is kept.
// Volume carried over: belly 'sphere' (lighter plate), head 'sphere', snout 'cyl' on the x axis, rim light on head and belly.
// Added inside the silhouette: horns both on the leather ramp's lighter steps so they read against the skull, loincloth
// one step darker to separate it from the belly plate, pick head on the metal ramp (a rusty iron head, not cloth).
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
export const meta = { brief: 'family-k', pass: 'g1', notes: '2a decorated on base.v5; was shape draft: dog-snouted kobold, little horns, tail, pick', mirror: false, recolour: 'skin' };
const H = 1.0;
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, L, R } = k;
    k.worn(() => k.add({ type: 'tube', name: 'tail', underlay: true, mat: pal.skin, shade: 'cyl', pts: [[cx + X(3), waist + Y(1)], [cx + X(11), waist + Y(6)], [cx + X(17), foot - Y(2)], [cx + X(22), foot - Y(4)]], w: X(5), w1: X(1.5) }));
    k.legs(pal.skin, 2.8, 2.5); k.boots(pal.skin, 3, 1.6);
    // a curved chest and pot-belly, with a lighter scaled belly plate down the middle
    k.shape('body', pal.skin, [[0, shoulder - Y(1)], [5.5, shoulder], [6.6, shoulder + Y(4)], [7.4, waist - Y(1.5)], [6.4, waist + Y(1.8)], [0, waist + Y(2.6)]]);
    if (!k.back) k.add({ type: 'ellipse', name: 'belly', mat: pal.skin, shade: 'sphere', cx: cx + k.turn * 0.5, cy: waist - Y(2.5), rx: X(3.6), ry: Y(4.4) });
    k.add({ type: 'rect', name: 'loincloth', x: cx - X(5), y: waist, w: X(10), h: Y(4), mat: pal.leather, shade: 'flat', band: 2 });
    k.off(() => k.arm(1, pal.skin, R - X(1), waist - Y(1), { r: 2, wide: 6, handR: 1.6 }));
    // the head in profile toward the facing: a round skull, a 6 px snout tapering forward with a dark mouth line, one
    // eye, two short horns swept back; from behind, the skull and horns, the snout's root showing past it
    // the head: from the front three-quarter to the viewer, a short muzzle angled down toward the facing below two eyes;
    // from behind, the skull and horns, the muzzle's root showing past it
    const hy = headY + Y(2.4), hx = cx + (k.back ? 0 : k.turn * 0.5);
    const snout = k.back
      ? { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'cyl', axis: 'x', d: k.smooth([[hx + 0.5, hy - 1.4], [hx - 2, hy - 0.8], [hx - 4, hy + 0.2], [hx - 4, hy + 1.6], [hx - 2, hy + 2.2], [hx + 0.5, hy + 2.2]]) }
      : { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'cyl', axis: 'x', d: k.smooth([[hx + 0.5, hy - 0.8], [hx - 3, hy - 0.2], [hx - 7.4, hy + 0.8], [hx - 7.6, hy + 2.6], [hx - 3, hy + 3.6], [hx + 1.2, hy + 2.6]]) };
    if (k.back) k.add(snout);
    for (const [dx, band] of (k.back ? [[-1.6, 0], [1.6, 1]] : [[1.8, 1], [-1.4, 0]])) k.add({ type: 'poly', name: 'horn', underlay: true, mat: pal.leather, shade: 'flat', band, pts: [[hx + dx - 1, hy - 1.6], [hx + dx + 3, hy - 3.4], [hx + dx + 2.2, hy - 0.6]] });
    k.add({ type: 'ellipse', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', cx: hx + 0.6, cy: hy, rx: 3.2, ry: 2.6 });
    k.front(() => {
      k.add(snout);
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - 7.4), y: Math.round(hy + 0.8), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'line', name: 'mouth', x0: hx - 6.4, y0: hy + 2.4, x1: hx + 0.2, y1: hy + 2.6, w: 1, color: 'outline' });
      for (const ex of [-1.4, 1.6]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + ex), y: Math.round(hy - 1), w: 1, h: 1, color: 'accent.1' });
    });
    k.main(() => {
      // the hand at the hip, the haft slanting down past the thigh and the pick's head at hip height, well under the chin
      const hx = L + X(3), hy = waist + Y(0.5), py = waist - Y(0.5);
      k.pole(pal.leather, L + X(5), foot - Y(4), L + X(0.5), py, 0.7, 'haft');
      k.arm(-1, pal.skin, hx, hy, { r: 2, wide: 6, handR: 1.6 });
      k.add({ type: 'path', name: 'pick', underlay: true, mat: pal.metal, shade: 'bevel', d: `M${L - X(4.5)} ${py + Y(1.5)} Q${L} ${py - Y(3.5)} ${L + X(4.5)} ${py + Y(1.5)} Q${L} ${py - Y(1)} ${L - X(4.5)} ${py + Y(1.5)} Z` });
    });
  }, { height: H, proc: p => p.add('rimLight', { part: ['head', 'belly'], side: 'lit' }) });
}
export const anchors = ctx => bipedAnchors(ctx, { height: H, headDy: 2.9, hand: L => [L.L + L.X(3), L.waist + L.Y(0.5)] });
