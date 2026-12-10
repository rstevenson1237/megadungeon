// family-q base.v10 (new drawing, not an edit of v9; blind: lumpy pillow shading, head ambiguous): a lean wolf in a side-on stride.
// A level back on a slim torso tube (dark belly tube under it, a lighter dorsal band on top), four thin separate legs
// with gaps between them, a pointed snout on a wedge head held level with the back, two pointed ears and a bushy tail.
import { creature, groundAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-q', pass: 'x1', notes: 'v10 new drawing: lean stride, slim torso, four separate legs, pointed snout, two ears, bushy tail, dorsal highlight, dark belly', mirror: false, recolour: 'grass' };
const BH = 5.6;
export function render(ctx) {
  return creature(ctx, k => {
    const { pal, depth, step } = k, at = (u, v = 0, h = 0) => k.at(u * 0.72, v, h), c = pal.grass, L = k.P.lunge * 8, op = k.P.open;
    const near = v => (k.back ? v > 0 : v < 0);
    // four legs, thin, spread along the body with a v offset so each shows (stride: fore pair reaching, hind pair pushing)
    for (const [kind, u, v, ph] of [['fore', 5, -1.9, 0], ['fore', 5, 1.9, 0.5], ['hind', -5.5, -1.9, 0.5], ['hind', -5.5, 1.9, 0]]) {
      const s = step(ph, 2.2, 1.4), mat = near(v) ? c : [c[2], c[2], c[2]], u0 = u + L;
      const pts = kind === 'fore'
        ? [at(u0, v, 5), at(u0 + 0.4 + s.du * 0.4, v, 2.4), at(u0 + 1 + s.du, v, s.dh)]
        : [at(u0, v, 5.2), at(u0 - 1.6 + s.du * 0.4, v, 2.6), at(u0 - 0.4 + s.du, v, s.dh)];
      const dz = depth(u0, v) + (near(v) ? 0.3 : -3);
      k.add({ type: 'tube', name: 'leg', underlay: true, mat, shade: 'cyl', pts, w: kind === 'fore' ? 2.4 : 3, w1: 1.8 }, dz);
      const p = pts[2];
      k.add({ type: 'ellipse', name: 'paw', underlay: true, mat, shade: 'flat', band: 1, cx: p[0] - 0.8, cy: p[1] - 0.3, rx: 2, ry: 1.3 }, dz + 0.02);
    }
    // bushy tail: thick tube trailing back and down
    k.add({ type: 'tube', name: 'tail', underlay: true, mat: c, shade: 'cyl', pts: [at(-8 + L, 0, BH + 1.4), at(-11.5 + L, 0, BH - 0.4), at(-13 + L, 0, BH - 4)], w: 3.6, w1: 4.4 }, depth(-10 + L) + (k.back ? 2 : -0.5));
    // torso: slim barrel (dark belly tube beneath, then the body tube, then a light dorsal band)
    k.add({ type: 'tube', name: 'belly', underlay: true, mat: c, shade: 'flat', band: 2, pts: [at(-6.5 + L, 0, BH - 0.6), at(0 + L, 0, BH - 1.6), at(5.5 + L, 0, BH - 0.4)], w: 5.4, w1: 4.2 }, depth(0 + L));
    k.add({ type: 'tube', name: 'body', underlay: true, mat: c, shade: 'cyl', pts: [at(-7.5 + L, 0, BH + 1.2), at(-1 + L, 0, BH + 1.6), at(6 + L, 0, BH + 1.8)], w: 5.4, w1: 5.2 }, depth(0.1 + L));
    k.add({ type: 'tube', name: 'dorsal', mat: c, shade: 'flat', band: 0, pts: [at(-6.5 + L, 0, BH + 3), at(-1 + L, 0, BH + 3.4), at(5.5 + L, 0, BH + 3.4)], w: 2, w1: 2 }, depth(0.2 + L) + 0.01);
    // neck and head: wedge level with the back, skull then a pointed snout
    const hd = at(10 + L, 0, BH + 1.4), sn = at(15 + L + op * 0.6, 0, BH + 0.4);
    const dx = sn[0] - hd[0], dy = sn[1] - hd[1], dl = Math.hypot(dx, dy), d = [dx / dl, dy / dl], p = [-d[1], d[0]];
    const Q = (a, b) => [hd[0] + d[0] * a + p[0] * b, hd[1] + d[1] * a + p[1] * b];
    const hz = k.back ? depth(5 + L) - 0.6 : depth(11 + L);
    k.add({ type: 'tube', name: 'neck', underlay: true, mat: c, shade: 'cyl', pts: [at(5 + L, 0, BH + 1.6), at(8 + L, 0, BH + 2.2)], w: 4.6, w1: 4 }, hz - 0.1);
    k.add({ type: 'poly', name: 'head', underlay: true, mat: c, shade: 'flat', band: 1, pts: [Q(-2.6, -2.4), Q(1, -2.8), Q(dl, -0.6), Q(dl, 0.6), Q(1, 2.8), Q(-2.6, 2.4)] }, hz);
    if (!k.back) {
      k.add({ type: 'poly', name: 'muzzle', mat: c, shade: 'flat', band: 0, pts: [Q(2, -1.6), Q(dl - 0.4, -0.5), Q(dl - 0.4, 0.4), Q(2, 1.2)] }, hz + 0.1);
      const n = Q(dl - 0.4, 0);
      k.add({ type: 'rect', name: 'nose', x: Math.round(n[0]) - 1, y: Math.round(n[1]) - 1, w: 3, h: 2, color: 'outline' }, hz + 0.2);
      k.add({ type: 'line', name: 'mouth', x0: n[0], y0: n[1] + 1.2, x1: Q(1, 1.6)[0], y1: Q(1, 1.6)[1], w: 1, color: 'outline' }, hz + 0.2);
    }
    if (op > 0.5) k.add({ type: 'capsule', name: 'jaw', underlay: true, mat: pal.accent, shade: 'flat', band: 2, a: Q(1, 1), b: Q(dl - 0.5, 2.6), r: 1.2 }, hz - 0.01);
    // two pointed ears, tall
    for (const v of [-1.5, 1.5]) {
      const b0 = at(8.6 + L, v - 1.2, BH + 3.4), tip = at(8 + L, v * 1.4, BH + 7), b1 = at(10.6 + L, v + 1.2, BH + 3.2);
      k.add({ type: 'poly', name: 'ear', underlay: true, mat: c, shade: 'flat', band: k.back ? 1 : 0, pts: [b0, tip, b1] }, hz + (k.back ? 0.1 : -0.1));
    }
  });
}
export const anchors = ctx => groundAnchors(ctx, { head: [10, 0, BH + 2.4], hand: [15, 0, BH + 0.4] }, { lunge: 8 });
