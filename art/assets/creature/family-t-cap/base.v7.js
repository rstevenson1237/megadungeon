// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v6).
// family-t-cap base.v6 (x1, from base.v5, whose SHAPE Robert approved on 2026-11-27; he chose to fix the form in this
// pass) — the decorated pass, with the reviewers' outline notes fixed first. Same rig (beast.v1 biped at 3.4 m), same
// 64 x 80 frame, ground anchor and animation contract.
// Outline (the notes: "the head is lost, folded into the shoulder line; head plus hair read as two faces, so the
// outline reads as an insect, spider or table; only 42 px; less hunch, 48-52 px; thicker forearms"):
//  - ONE head, its own bump ahead of and above the shoulders on a visible thrust neck: a small cranium, a jaw that juts
//    forward and down past it, a long hooked nose that sticks out ahead of the face, a pointed ear at the back;
//  - the mane no longer hangs in two strands either side of the face (the "second face"): it sweeps back from the
//    crown down the neck onto the hump, away from the face;
//  - less hunch: the shoulder line drops 1.6 units instead of 3.2 and leads by 2.6 instead of 3.2, so the troll stands
//    about 50 px; still lanky: thin trunk, very long arms, hands at the ankles; forearms a little thicker.
// Decoration: the hide stays the recoloured grass ramp (meta.recolour) and the main body area, shaded as forms (normal
// on the trunk, cyl on limbs, sphere on cranium and hands); a hide rag at the hips with a darker hem; pale bone claws
// and tusks; dull red eyes under a lit brow; proc: AO and a faint hide noise on the trunk, a rim of light on the lit
// edges, bony spine knobs (from behind) and dark warts as decals on the body, and the ground shadow.
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-t-cap', pass: 'x1', notes: 'one head as its own bump on a thrust neck (jutting jaw, long hooked nose, ear), mane swept back off the face, less hunch (~50 px), thicker forearms; decorated: form shading, hide rag, bone claws and tusks, red eyes, AO, rim light, hide noise, warts and spine knobs, ground shadow', mirror: false, recolour: 'grass' };
const H = 3.4;
const FX = -2.6, HX = 5.0, HY = 2.8, DN = 1.6; // the shoulders' lead, the head's lead and lift from the shoulder line, the stoop's drop (probe units)
export function render(ctx) {
  const M = {};
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, knee, back, P, h } = k, c = pal.grass, dn = Y(DN);
    const sx = cx + X(FX), sy = shoulder + dn; // the stooped shoulder line's centre
    const floor = h - 1, step = Math.max(1, Math.round(k.u));
    Object.assign(M, { X, Y, sx, sy, cx, waist, back });
    // long thin legs: hip, a knee bent outward, ankle, and a long flat foot on the floor (the far leg drawn first)
    P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, lift = dy * step;
      const hip = [cx + s * X(1.6), waist + Y(0.5)], kn = [baseCx + s * X(3.6), knee - Y(0.5) + lift * 0.5], an = [baseCx + s * X(2.6), floor - Y(1.6) + lift];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: c, shade: 'cyl', a: hip, b: kn, r: X(1.3), r1: X(0.95) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: c, shade: 'cyl', a: kn, b: an, r: X(0.95), r1: X(0.7) });
      k.add({ type: 'path', name: 'foot', underlay: true, mat: c, shade: 'flat', band: 1, d: k.smooth([
        [an[0] + X(1.0), an[1] - Y(0.6)], [an[0] + X(0.9), floor + lift], [an[0] - X(3.2), floor + lift], [an[0] - X(3.4), an[1] + Y(0.4)], [an[0] - X(1.0), an[1] - Y(0.2)]]) });
    });
    // the hide rag at the hips, its hem a band darker
    k.shape('rag', pal.leather, [[0, waist - Y(0.6)], [2.6, waist - Y(0.6)], [2.5, waist + Y(2.4)], [1.2, waist + Y(4.2)], [0, waist + Y(3)]], { shade: 'flat', band: 1 });
    // the head: its own bump on a thrust neck, ahead of and above the shoulders
    const hx = sx - X(HX), hy = sy - Y(HY), t = back ? 0 : k.turn;
    const F = pts => k.smooth(pts.map(([x, y]) => [hx + t + X(x), hy + Y(y)]));
    Object.assign(M, { hx: hx + t, hy });
    const head = () => {
      k.add({ type: 'capsule', name: 'neck', underlay: true, mat: c, shade: 'cyl', a: [sx - X(0.8), sy - Y(1.4)], b: [hx + t + X(1.4), hy + Y(1.2)], r: X(1.3), r1: X(1.1) });
      // the ear, at the back of the skull
      k.add({ type: 'path', name: 'ear', underlay: true, mat: c, shade: 'flat', band: 1, d: F([[2.2, -1], [5, -2.6], [3.4, 1.2]]) });
      // the jutting jaw: forward and down past the cranium
      k.add({ type: 'path', name: 'jaw', underlay: true, mat: c, shade: 'flat', band: 1, d: F([[2.2, 0.6], [2.2, 2.8], [0, 4.6], [-3, 5.2], [-5.2, 4.6], [-5, 3.2], [-2.4, 2.2]]) });
      // the cranium: small, low and long
      k.add({ type: 'path', name: 'head', underlay: true, mat: c, shade: 'sphere', d: F([[0.4, -3.4], [2.8, -2.8], [3.4, -0.2], [2.4, 2], [0, 2.6], [-2.6, 2], [-3.4, -0.4], [-2.4, -2.8]]) });
      if (back) {
        // from behind: the mane covers the skull and falls back down the neck onto the hump
        k.add({ type: 'path', name: 'mane-crown', underlay: true, mat: pal.hair, shade: 'sphere', d: F([[0.2, -3.8], [3, -3.1], [3.8, 0.4], [1.2, 1.6], [-2.4, 0.8], [-3.4, -1], [-2.6, -3]]) });
        for (const [x0, y0, x1, y1] of [[-1.6, -0.4, 1.4, 4.8], [0.4, 0, 3.6, 5.6], [2.4, -0.6, 5.6, 4.4]]) k.add({ type: 'tube', name: 'mane', underlay: true, mat: pal.hair, shade: 'cyl', pts: [[hx + X(x0), hy + Y(y0)], [hx + X(x1), hy + Y(y1)]], w: X(1.4), w1: X(0.5) });
      } else {
        // from the front (3/4, heading to the viewer's left): mane swept back off the face, brow, eyes, nose, tusks
        k.add({ type: 'path', name: 'mane-crown', underlay: true, mat: pal.hair, shade: 'sphere', d: F([[-0.6, -3.9], [2.4, -3.6], [3.8, -1.6], [3.2, 0.4], [1.6, -1.4], [-0.4, -2.4], [-2.4, -2.6]]) });
        for (const [x0, y0, x1, y1] of [[2.6, -2, 6.2, 2.6]]) k.add({ type: 'tube', name: 'mane', underlay: true, mat: pal.hair, shade: 'cyl', pts: [[hx + t + X(x0), hy + Y(y0)], [hx + t + X(x1), hy + Y(y1)]], w: X(1.3), w1: X(0.45) });
        k.add({ type: 'path', name: 'brow', mat: c, shade: 'flat', band: 0, d: F([[-2.8, -1.6], [-1.2, -2.2], [0.8, -1.8], [0.6, -1.2], [-1.2, -1.4]]) });
        for (const [tx, ty] of [[-3.6, 3.6], [-1.2, 4]]) k.add({ type: 'path', name: 'tusk', mat: pal.cloth, shade: 'flat', band: 0, d: F([[tx - 0.6, ty + 0.6], [tx + 0.6, ty + 0.6], [tx - 0.2, ty - 1.8]]) });
        // the long hooked nose: from the brow, out ahead of the face, the tip hanging past the jaw line
        k.add({ type: 'path', name: 'nose', underlay: true, mat: c, shade: 'flat', band: 0, d: F([[-2, -1.2], [-3.6, -0.6], [-5.6, 1.2], [-6, 2.6], [-5, 2.6], [-3.8, 1.8], [-2, 0.6]]) });
      }
    };
    if (back) head();
    // the thin stooped trunk: a pinched waist over the hips, a narrow ribcage leaning forward, a bony hump behind
    k.add({ type: 'path', name: 'body', underlay: true, mat: c, shade: 'normal', round: X(1.6), d: k.smooth([
      [cx - X(2), waist + Y(1)], [cx + X(2), waist + Y(1)], [cx + X(2.2), waist - Y(3)], [cx + X(3), sy + Y(2.6)], [sx + X(4.6), sy - Y(0.2)],
      [sx + X(3), sy - Y(2.8)], [sx + X(0.6), sy - Y(3.2)], [sx - X(2), sy - Y(2)], [sx - X(3.4), sy + Y(0.6)], [sx - X(1.6), sy + Y(3.4)], [cx - X(2.2), waist - Y(3)]]) });
    // the very long thin arms: from the forward shoulders, elbows thrown out, big hands hanging at the ankles
    for (const side of [-1, 1]) {
      const draw = () => {
        const ax = sx + side * X(3.0), ay = sy + Y(0.4), hxx = cx + X(FX * 0.5) + side * X(7.4), hyy = k.foot - Y(3.2);
        const ex = (ax + hxx) / 2 + side * X(3.8), ey = (ay + hyy) / 2 - Y(1.5);
        k.add({ type: 'capsule', name: 'upper-arm', underlay: true, mat: c, shade: 'cyl', a: [ax, ay], b: [ex, ey], r: X(1.35), r1: X(1.0) });
        k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: c, shade: 'cyl', a: [ex, ey], b: [hxx, hyy], r: X(1.25), r1: X(0.9) });
        k.add({ type: 'ellipse', name: 'hand', underlay: true, cx: hxx, cy: hyy + Y(0.9), rx: X(1.8), ry: Y(1.9), mat: c, shade: 'sphere' });
        for (const d of [-1.1, 0, 1.1]) k.add({ type: 'capsule', name: 'claw', underlay: true, a: [hxx + X(d), hyy + Y(2.2)], b: [hxx + X(d * 1.3), hyy + Y(3.6)], r: X(0.45), mat: pal.cloth, shade: 'flat', band: 0 });
      };
      side < 0 ? k.main(draw) : k.off(draw);
    }
    if (!back) head();
  }, { height: H, proc: (p, k) => {
    const { X, Y, sx, sy, cx, waist, back, hx, hy } = M, r = (x, y, w = 1, h = 1) => ({ type: 'rect', x: Math.round(x), y: Math.round(y), w, h });
    p = p.add('ao', { part: ['body', 'head'] })
      .add('materialNoise', { part: ['body'], amount: 0.06, scale: 2 })
      .add('rimLight', { part: ['body', 'head'], side: 'lit' })
      .add('decal', { name: 'rag-hem', part: 'rag', mat: 'leather', band: 2, shape: r(cx - X(2.4), waist + Y(2.2), Math.round(X(4.8)), 1) })
      .add('decal', { name: 'warts', part: 'body', mat: 'grass', band: 2, shape: back ? [r(sx + X(1.4), sy - Y(1.2), 2, 1), r(cx + X(0.6), waist - Y(3.6), 1, 2)] : r(cx + X(0.6), waist - Y(3.6), 1, 2) });
    if (back) p = p.add('decal', { name: 'spine', part: 'body', mat: 'grass', band: 0, shape: [r(sx + X(0.4), sy - Y(2.6), 2, 1), r(sx + X(2.2), sy - Y(2.2), 2, 1), r(sx + X(3.8), sy - Y(0.8), 1, 2)] });
    else p = p.add('decal', { name: 'eyes', part: 'head', mat: 'accent', band: 1, shape: [r(hx - X(2.2), hy), r(hx - X(0.2), hy)] });
    return p;
  } });
}
// the head and face anchors follow the head forward (toward the heading: screen left in s/w, right in e/n)
export const anchors = ctx => {
  const a = bipedAnchors(ctx, { height: H, headDy: 5.5 + DN - HY, eyes: 1.0, hand: L => [L.cx + L.X(FX * 0.5) - L.X(7.4), L.foot - L.Y(3.2)] });
  const u = (H * 16) / 28.8, flip = ctx.facing === 'e' || ctx.facing === 'n', dx = Math.round((FX - HX) * u) * (flip ? -1 : 1);
  for (const n of ['head', 'eye', 'eye2', 'mouth']) if (a[n]) a[n] = [a[n][0] + dx, a[n][1]];
  return a;
};
