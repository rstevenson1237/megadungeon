// family-k base.v10 (new drawing; blind: dark blob, head and torso not separate, jaggy tail): an upright-hunched reptile, a large dog head set apart on a thin neck with a light snout and frill, a narrow light-bellied torso, a thin curving tail, a small spear held out.
// (v9 notes follow) family-k base.v9 (redraw, blind 6 -> 6.5 bar; from base.v8): a hunched kobold with a bigger dog-like head (skull 4.2 x 3.4) on a short
// snout (about 4 px), a frill of three swept crest spikes behind the skull in the skin's light step, a thinner tail, legs a touch
// thinner, and the head dropped and thrust forward for the hunch.
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-k', pass: 'x1', notes: 'v10 new drawing; v9 hunched, big dog head, short snout, frill; dog-snouted kobold, little horns, tail, crude spear, scales, loincloth', mirror: false, recolour: 'skin' };
const H = 1.0;
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, L, R } = k;
    k.worn(() => k.add({ type: 'tube', name: 'tail', underlay: true, mat: pal.skin, shade: 'cyl', pts: [[cx + X(3), waist + Y(2)], [cx + X(9), waist + Y(5)], [cx + X(13), waist - Y(1)], [cx + X(18), waist - Y(5)]], w: X(2.2), w1: X(0.9) }));
    const marks = { back: k.back, cx, waist, shoulder, foot, X, Y };
    k.legs(pal.skin, 3, 2.1);
    // the feet sit on the ground line (row 38), not 2 px above it: flat clawed feet, toes toward the facing
    k.P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'foot', cx: k.baseCx + (i ? 1 : -1) * X(2.8) - (k.back ? 0 : 0.5), cy: foot - 0.5 + dy, rx: X(3.2), ry: 1.4, mat: pal.skin, shade: 'sphere' }));
    // a curved chest and pot-belly, with a lighter scaled belly plate down the middle
    k.shape('body', pal.skin, [[0, shoulder - Y(1)], [4.2, shoulder], [4.8, shoulder + Y(4)], [5.2, waist - Y(1.5)], [4.6, waist + Y(1.8)], [0, waist + Y(2.6)]]);
    if (!k.back) k.add({ type: 'ellipse', name: 'belly', mat: pal.skin, shade: 'flat', band: 0, cx: cx + k.turn * 0.5, cy: waist - Y(2.5), rx: X(2.8), ry: Y(5) });
    // the loincloth: a hide wrap with a rope belt band on top and a flap hanging in front
    k.add({ type: 'rect', name: 'loincloth', x: cx - X(5), y: waist, w: X(10), h: Y(4), mat: pal.leather, shade: 'cyl', axis: 'x' });
    if (!k.back) k.add({ type: 'poly', name: 'flap', mat: pal.leather, shade: 'flat', band: 1, pts: [[cx + k.turn - X(2), waist + Y(3)], [cx + k.turn + X(2), waist + Y(3)], [cx + k.turn + X(1.2), waist + Y(7.5)], [cx + k.turn - X(1.4), waist + Y(7.8)]] });
    k.off(() => k.arm(1, pal.skin, R - X(1), waist - Y(1), { r: 2, wide: 6, handR: 1.6 }));
    // the head: from the front three-quarter to the viewer, a long muzzle angled toward the facing below two glinting
    // eyes; from behind, the skull and horns, the muzzle's root showing past it. A touch smaller than v5 and 1 px lower, so the height holds with the feet on the ground.
    const hy = headY + Y(2.4) + 2.2, hx = cx + (k.back ? 0 : k.turn * 1.5);
    const snout = k.back
      ? { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'normal', round: 1, d: k.smooth([[hx + 0.5, hy - 1.2], [hx - 2, hy - 0.7], [hx - 3.6, hy + 0.2], [hx - 3.6, hy + 1.5], [hx - 2, hy + 2], [hx + 0.5, hy + 2]]) }
      : { type: 'path', name: 'snout', underlay: true, mat: pal.skin, shade: 'flat', band: 0, round: 1, d: k.smooth([[hx + 0.5, hy - 0.8], [hx - 3, hy - 0.2], [hx - 7, hy + 1], [hx - 7, hy + 2.8], [hx - 3, hy + 3.8], [hx + 1.2, hy + 2.8]]) };
    if (k.back) k.add(snout);
    for (const [dx, dy] of [[1.5, -4.2], [3.5, -2.6], [4.8, -0.4]]) k.add({ type: 'poly', name: 'crest', underlay: true, mat: pal.skin, shade: 'flat', band: 0, pts: [[hx + dx - 1.4, hy - 1.2 + dy * 0.2], [hx + dx + 2.4, hy + dy], [hx + dx + 1.2, hy + 1.2]] });
    k.add({ type: 'ellipse', name: 'head', underlay: true, mat: pal.skin, shade: 'flat', band: 0, cx: hx + 0.5, cy: hy, rx: 4.4, ry: 3.4 });
    k.add({ type: 'capsule', name: 'neck', underlay: true, mat: pal.skin, shade: 'cyl', a: [hx + 1, hy + 3], b: [cx, shoulder + Y(1)], r: 1.6 });
    k.front(() => {
      k.add(snout);
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - 6.6), y: Math.round(hy + 1), w: 1, h: 1, color: 'outline' });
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
