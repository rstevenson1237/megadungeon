// family-t-cap base.v5 (u1, from base.v4, the version the user saw) — ONE change (Robert's note, art redo wave 6:
// "Lankier than the ogre: longer arms, stooped, a thinner trunk. Shape gate first."), drawn as a SHAPE DRAFT
// (silhouette and form only: flat grass bands, no proc layers, no ground shadow, no finish, no decals).
// The troll is re-proportioned, not re-rigged: the same biped rig (beast.v1) at 3.4 m, 64 x 80 frame, same animation
// contract. What changed from v4:
//  - a thin trunk: a narrow ribcage tapering to a pinched waist (about half v4's width), no barrel;
//  - a deeper stoop: the shoulders sit further ahead and lower, a bony hump of back rises behind them, and the head
//    hangs on a short thrust neck ahead of and just below the shoulder line (the neck reads between hump and head);
//  - very long thin arms: a thin upper arm, an elbow thrown out and back, a long forearm, and big hands hanging
//    at the ankles, knuckles almost on the floor (v4's hands were at the knees);
//  - long thin legs with knees that bend out, ending in long flat feet that now stand on the pivot row (row 79;
//    v4's lowest row was 77, so the ground point moves 2 px down; the anchors keep their rig positions).
// Far limbs are a band darker so the 3/4 turn reads; from behind (n/w) the head is drawn under the hump so only the
// crown and mane show over the shoulders. The hide stays the recoloured grass ramp, the main body area.
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-t-cap', pass: 'u1', notes: 'shape draft: lankier than the ogre — thin ribcage and pinched waist, deeper stoop with a hump and thrust neck, very long thin arms with hands at the ankles, long bent legs, feet on the pivot row', mirror: false, recolour: 'grass' };
const H = 3.4;
const FX = -3.2, HX = 4.4, HY = -0.6; // the shoulders' lead (probe units), the head's lead and lift from the shoulder line
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, knee, back, P, h } = k, c = pal.grass, dn = Y(3.2);
    const sx = cx + X(FX), sy = shoulder + dn; // the stooped shoulder line's centre
    const floor = h - 1, step = Math.max(1, Math.round(k.u));
    // long thin legs: hip, a knee bent outward, ankle, and a long flat foot on the floor (the far leg a band darker)
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, lift = dy * step, band = i ? 2 : 1;
      const hip = [cx + s * X(1.6), waist + Y(0.5)], kn = [baseCx + s * X(3.6), knee - Y(0.5) + lift * 0.5], an = [baseCx + s * X(2.6), floor - Y(1.6) + lift];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: c, shade: 'flat', band, a: hip, b: kn, r: X(1.3), r1: X(0.95) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: c, shade: 'flat', band, a: kn, b: an, r: X(0.95), r1: X(0.7) });
      k.add({ type: 'path', name: 'foot', underlay: true, mat: c, shade: 'flat', band, d: k.smooth([
        [an[0] + X(1.0), an[1] - Y(0.6)], [an[0] + X(0.9), floor + lift], [an[0] - X(3.2), floor + lift], [an[0] - X(3.4), an[1] + Y(0.4)], [an[0] - X(1.0), an[1] - Y(0.2)]]) });
    });
    k.shape('rag', pal.leather, [[0, waist - Y(0.5)], [2.6, waist - Y(0.5)], [2.4, waist + Y(2.5)], [1, waist + Y(4)], [0, waist + Y(2.8)]], { shade: 'flat', band: 1 });
    // the head on its short thrust neck, ahead of the shoulders and about level with them
    const hx = sx - X(HX), hy2 = sy - Y(HY), t = back ? 0 : k.turn;
    const head = () => {
      if (!back) k.add({ type: 'capsule', name: 'neck', underlay: true, mat: c, shade: 'flat', band: 2, a: [sx - X(0.4), sy - Y(1.4)], b: [hx + X(1.4), hy2 - Y(0.4)], r: X(1.2), r1: X(1.0) });
      const egg = [[0, -3.6], [2.8, -2.8], [3.4, 0.2], [2.6, 2.6], [1.2, 3.8], [-1.2, 3.8], [-2.6, 2.6], [-3.4, 0.2], [-2.8, -2.8]];
      k.add({ type: 'path', name: 'head', underlay: true, mat: c, shade: 'flat', band: 1, d: k.smooth(egg.map(([x, y]) => [hx + t + X(x), hy2 + Y(y)])) });
      const F = pts => k.smooth(pts.map(([x, y]) => [hx + t + X(x), hy2 + Y(y)]));
      if (back) {
        // from behind: a crown of lank mane strands over the skull, hanging onto the hump
        k.add({ type: 'path', name: 'mane-crown', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: F([[0, -3.9], [3, -3], [3.6, 0.4], [-3.6, 0.4], [-3, -3]]) });
        for (const [x0, l] of [[-2.6, 4.2], [-0.9, 5.8], [0.9, 4.6], [2.6, 5.4]]) k.add({ type: 'tube', name: 'mane', underlay: true, mat: pal.hair, shade: 'flat', band: 1, pts: [[hx + X(x0), hy2], [hx + X(x0 * 1.15), hy2 + Y(l)]], w: X(1.3), w1: X(0.4) });
      } else {
        // from the front: mane crown and two side strands, a brow ridge, the long hooked nose and two tusks (form only)
        k.add({ type: 'path', name: 'mane-crown', mat: pal.hair, shade: 'flat', band: 1, d: F([[0, -3.9], [3, -3.1], [3.6, -0.8], [1.6, -2], [0, -2.3], [-1.6, -2], [-3.6, -0.8], [-3, -3.1]]) });
        for (const [x0, l] of [[-3.2, 5], [3.2, 5.6]]) k.add({ type: 'tube', name: 'mane', underlay: true, mat: pal.hair, shade: 'flat', band: 1, pts: [[hx + t + X(x0), hy2 - Y(2)], [hx + t + X(x0 * 1.2), hy2 + Y(l)]], w: X(1.1), w1: X(0.35) });
        k.add({ type: 'path', name: 'brow', mat: c, shade: 'flat', band: 0, d: F([[-3, -1], [0, -1.8], [3, -1], [0, -0.4]]) });
        for (const e of [-1.3, 1.3]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + t + X(e)), y: Math.round(hy2), w: 1, h: 1, color: 'outline' });
        k.add({ type: 'path', name: 'nose', mat: c, shade: 'flat', band: 2, d: F([[-0.5, -0.6], [0.7, -0.4], [0.9, 2.6], [0.2, 5], [-1.1, 4.4], [-0.9, 1.8]]) });
        for (const e of [-1.9, 1.9]) k.add({ type: 'path', name: 'tusk', mat: pal.cloth, shade: 'flat', band: 0, d: F([[e - 0.6, 3.4], [e + 0.6, 3.4], [e + (e > 0 ? 0.4 : -0.4), 1.4]]) });
      }
    };
    if (back) head();
    // the thin stooped trunk: a pinched waist over the hips, a narrow ribcage leaning forward, a bony hump behind
    k.add({ type: 'path', name: 'body', underlay: true, mat: c, shade: 'flat', band: 1, d: k.smooth([
      [cx - X(2), waist + Y(1)], [cx + X(2), waist + Y(1)], [cx + X(2.2), waist - Y(3)], [cx + X(3), sy + Y(2.6)], [sx + X(4.6), sy - Y(0.2)],
      [sx + X(3), sy - Y(2.8)], [sx + X(0.6), sy - Y(3.2)], [sx - X(2), sy - Y(2)], [sx - X(3.4), sy + Y(0.6)], [sx - X(1.6), sy + Y(3.4)], [cx - X(2.2), waist - Y(3)]]) });
    // the spine's ridge: a light band along the top of the hump (the plane facing the light)
    k.add({ type: 'path', name: 'hump', mat: c, shade: 'flat', band: 0, d: k.smooth([[sx - X(1.6), sy - Y(1.9)], [sx + X(0.6), sy - Y(2.9)], [sx + X(2.8), sy - Y(2.5)], [sx + X(1), sy - Y(1.9)]]) });
    // the very long thin arms: from the forward shoulders, elbows thrown out, big hands hanging at the ankles
    for (const side of [-1, 1]) {
      const band = side < 0 ? 1 : 2;
      const draw = () => {
        const ax = sx + side * X(3.0), ay = sy + Y(0.4), hxx = cx + X(FX * 0.5) + side * X(7.4), hyy = k.foot - Y(3.2);
        const ex = (ax + hxx) / 2 + side * X(4.4), ey = (ay + hyy) / 2 - Y(3.5);
        k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: c, shade: 'flat', band, a: [ax, ay], b: [ex, ey], r: X(1.35), r1: X(0.9) });
        k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: c, shade: 'flat', band, a: [ex, ey], b: [hxx, hyy], r: X(1.0), r1: X(0.7) });
        k.add({ type: 'ellipse', name: 'hand', underlay: true, cx: hxx, cy: hyy + Y(0.9), rx: X(1.7), ry: Y(1.9), mat: c, shade: 'flat', band });
        for (const d of [-1.1, 0, 1.1]) k.add({ type: 'capsule', name: 'claw', underlay: true, a: [hxx + X(d), hyy + Y(2.2)], b: [hxx + X(d * 1.3), hyy + Y(3.6)], r: X(0.45), mat: c, shade: 'flat', band });
      };
      side < 0 ? k.main(draw) : k.off(draw);
    }
    if (!back) head();
  }, { height: H, shadow: false });
}
// the head and face anchors follow the head forward (toward the heading: screen left in s/w, right in e/n)
export const anchors = ctx => {
  const a = bipedAnchors(ctx, { height: H, headDy: 5.5 + 3.2 - HY, eyes: 1.3, hand: L => [L.cx + L.X(FX * 0.5) - L.X(7.4), L.foot - L.Y(3.2)] });
  const u = (H * 16) / 28.8, flip = ctx.facing === 'e' || ctx.facing === 'n', dx = Math.round((FX - HX) * u) * (flip ? -1 : 1);
  for (const n of ['head', 'eye', 'eye2', 'mouth']) if (a[n]) a[n] = [a[n][0] + dx, a[n][1]];
  return a;
};
