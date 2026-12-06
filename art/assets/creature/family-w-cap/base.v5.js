// family-w-cap base.v5 (u1, SHAPE DRAFT, from base.v3) — Robert's note (2026-11-27): "wraiths: Ragged trailing hem and a
// clear hooded head; check it in the scene view against dark floors. Shape gate first." Silhouette and form only: flat
// materials, no proc layers (the ground shadow is off), no finish, no decals.
// Changed: (1) HOOD: v3's round dome is redrawn as a clear cowl: a peaked hood whose point falls back behind the head,
// a deep face opening turned toward the heading (3/4 in s, its mirror e), a narrowed throat where the hood meets the
// shoulders; from behind (w, n) the hood's point stands up and a long pointed liripipe hangs down the back.
// (2) HEM: v3's four soft capsule tails become a ragged, trailing hem: sharp torn strips of uneven length that stream
// behind the wraith (screen right in s/w; e/n mirror), the longest brushing the floor on the pivot row, swaying on the
// walk. (3) The figure leans into its heading and the arms reach forward in front views and tuck behind the shroud in
// back views, so the four facings differ; the attack is a raised-claw rake (high back, sweep, held reach, recovery).
// Height: the layout is 1.9 m (v3 drew 2.2 m) so hood to floor-trailing hem measures 35 px against the brief's 2 m
// (32 px, +9 %); the ground anchor stays the frame's foot row (78); the floor strip reaches the pivot row 79.
// The hand anchor now follows the drawn leading claw.
// base.v3 (r3, from base.v2) — curved shroud: narrow chest, flared ragged hem. base.v2 — tall grim shroud, long arms.
// v1: wraiths and shades (glyph W, 2 m) on the biped layout (art/lib/beast.v1.js) at the large frame, floating with no
// legs. The shroud is the recoloured ramp (recolour: grass) and stays the main body area.
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-w-cap', pass: 'u1', notes: 'shape draft: peaked hood with a deep face opening, ragged hem trailing behind', mirror: false, recolour: 'grass' };
const H = 1.9;
const poly = pts => 'M' + pts.map(p => p.map(v => Math.round(v * 2) / 2).join(' ')).join(' L') + ' Z';

// main (screen-left, leading) hand per attack frame, in body units from cx and the shoulder line
const RAKE = [[-3, -6.5, -6.5, -3], [-10.5, -4, -8, -1], [-12.5, 6, -8.5, 2], [-9.5, 10, -7.5, 5]]; // hand dx, dy; elbow dx, dy

export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, back } = k, c = pal.grass, P = k.P;
    const f = k.frame, idle = k.state === 'idle', atk = k.state === 'attack';
    const hover = idle ? Y(f) : 0, sway = P.walking ? Math.sin(P.phase * Math.PI * 2) : (idle ? f * 0.6 : 0);
    const sh = shoulder - hover, hd = headY - hover, chest = sh + (waist - sh) * 0.5, hemY = waist + Y(4) - hover;
    const lean = back ? -X(0.6) : -X(1.2), hx = cx + lean; // the hood leans into the heading (screen left)
    const flat = (name, d, band = 1) => k.add({ type: 'path', name, underlay: true, mat: c, shade: 'flat', band, d });

    // ARMS: thin bone arms in torn sleeves; behind the shroud from the back, reaching out in front of it from the front
    const arms = () => {
      for (const side of [-1, 1]) {
        const lead = side < 0, sx = cx + side * X(4.4), sy = sh + Y(1.4);
        let hand, elbow;
        if (atk && lead) { const [a, b, e, g] = RAKE[f % 4]; hand = [cx + X(a), sh + Y(b)]; elbow = [cx + X(e), sh + Y(g)]; }
        else if (back) { hand = [cx + side * X(lead ? 6.5 : 5.5), waist + Y(1)]; elbow = [cx + side * X(7.2), chest]; }
        else if (lead) { const r = P.walking ? sway * 0.8 : 0; hand = [cx - X(10 + r), waist + Y(1.5)]; elbow = [cx - X(7.8), chest + Y(0.5)]; }
        else { hand = [cx + X(6.8), waist + Y(3)]; elbow = [cx + X(6.8), chest + Y(1)]; }
        // the sleeve: wide at the elbow, torn into a point hanging below it
        flat('sleeve', poly([[sx - X(1.4), sy - Y(0.6)], [sx + X(1.4), sy + Y(0.6)], [elbow[0] + X(1.8) * -side, elbow[1] + Y(1.2)], [elbow[0] + X(0.6) * side, elbow[1] + Y(3.2)], [elbow[0] - X(1.6) * -side, elbow[1] + Y(1.6)], [elbow[0] - X(1.2) * side, elbow[1] - Y(0.8)]]), 2);
        k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: c, shade: 'flat', band: 1, a: elbow, b: hand, r: X(0.75), r1: X(0.55) });
        // three hooked claws, pointing away from the forearm
        const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
        for (const s of [-0.5, 0, 0.5]) {
          const ax = ux * Math.cos(s) - uy * Math.sin(s), ay = ux * Math.sin(s) + uy * Math.cos(s);
          k.add({ type: 'capsule', name: 'claw', mat: c, shade: 'flat', band: 0, a: hand, b: [hand[0] + ax * X(2.8 - Math.abs(s) * 1.4), hand[1] + ay * Y(2.8 - Math.abs(s) * 1.4)], r: X(0.4) });
        }
      }
    };
    if (back) arms();

    // RAGGED HEM: torn strips of uneven length streaming behind (screen right), the longest on the floor
    const strips = back
      ? [[-5.2, -3.2, -6.4, 5, 0.4], [-3.4, -0.8, -3, 7.5, -0.6], [-1.2, 1.6, 1, 9.5, 0.5], [1, 4, 5.4, 7, -0.4], [2.6, 7, 9.6, 99, 0.6], [5.6, 7.6, 12, 9, -0.5]]
      : [[-5, -3, -5.8, 4, 0.5], [-3.2, -0.6, -2, 6, -0.5], [-1, 1.8, 2.2, 8, 0.6], [1.2, 4.2, 6.5, 10.5, -0.4], [2.8, 7.2, 10.5, 99, 0.5], [5.6, 7.4, 12.5, 7, -0.6]];
    strips.forEach(([x0, x1, tip, len, ph], i) => {
      const s = sway * ph * 1.6, floor = len === 99, ty = floor ? foot + 2.5 : hemY + Y(len);
      // the floor strip ends in a 2 px torn tip lying on the pivot row; the others end in a point
      const end = floor ? [[cx + X(tip) + s + 1, ty], [cx + X(tip) + s - 1.5, ty]] : [[cx + X(tip) + s, ty]];
      flat('hem', poly([[cx + X(x0), hemY - Y(2)], [cx + X(x1), hemY - Y(2)], ...end]), floor ? 1 : i % 2 ? 2 : 1);
    });

    // SHROUD: off the shoulders, narrow at the chest, flaring out and back to the hem
    flat('shroud', k.smooth([
      [hx - X(1), sh - Y(1.4)], [cx + X(4.6), sh + Y(0.2)], [cx + X(5.2), sh + Y(2)], [cx + X(3.8), chest], [cx + X(5), waist],
      [cx + X(7.4), hemY - Y(0.6)], [cx + X(4), hemY + Y(0.4)], [cx, hemY], [cx - X(4), hemY + Y(0.4)], [cx - X(6), hemY - Y(1)],
      [cx - X(4.2), waist], [cx - X(3.6), chest], [cx - X(5), sh + Y(2)], [cx - X(4.4), sh + Y(0.2)],
    ]), 1);

    // HOOD: a peaked cowl; from the front its point falls back (screen right) and the face opening turns toward the heading
    const hood = back
      ? [[hx, hd - Y(4.8)], [hx + X(3.2), hd - Y(2.8)], [hx + X(4.4), hd + Y(0.4)], [hx + X(3.6), sh + Y(0.6)], [hx + X(1.6), sh + Y(1.4)], [hx - X(1.6), sh + Y(1.4)], [hx - X(3.6), sh + Y(0.6)], [hx - X(4.4), hd + Y(0.4)], [hx - X(3), hd - Y(3.4)]]
      : [[hx + X(6.2), hd - Y(4.8)], [hx + X(4.4), hd - Y(1.6)], [hx + X(4.4), hd + Y(1.2)], [hx + X(3.4), sh + Y(0.8)], [hx - X(1.2), sh + Y(0.4)], [hx - X(3.4), hd + Y(3)], [hx - X(4.6), hd + Y(0.2)], [hx - X(3.8), hd - Y(3)], [hx - X(0.6), hd - Y(3.6)], [hx + X(2.8), hd - Y(4.2)]];
    k.add({ type: 'path', name: 'hood', underlay: true, mat: c, shade: 'flat', band: 1, d: k.smooth(hood) });
    k.rear(() => flat('liripipe', poly([[hx - X(1.6), hd - Y(2)], [hx + X(1.6), hd - Y(2)], [hx + X(0.6), waist + Y(1)]]), 2));
    k.front(() => {
      k.add({ type: 'path', name: 'void', color: 'outline', d: k.smooth([[hx - X(4.4), hd - Y(1.6)], [hx - X(1.6), hd - Y(3.4)], [hx + X(1.2), hd - Y(2)], [hx + X(1), hd + Y(2.6)], [hx - X(1.4), hd + Y(3.6)], [hx - X(3.8), hd + Y(2)]]) });
      [-2.6, -0.6].forEach(e => k.add({ type: 'rect', name: 'eye-point', x: Math.round(hx + X(e) - 0.5), y: Math.round(hd - Y(0.4)), w: 1, h: 1, color: 'grass.0' }));
      arms();
    });
  }, { height: H, shadow: false });
}
// the hand anchor follows the drawn leading claw (this asset poses its own arm instead of the rig's rotation)
export const anchors = ctx => {
  const out = bipedAnchors(ctx, { height: H, face: false }), L = bipedLayout(ctx, H), back = ctx.facing === 'n' || ctx.facing === 'w';
  const sh = L.shoulder - (ctx.state === 'idle' ? L.Y(ctx.frame) : 0);
  const [x, y] = ctx.state === 'attack' ? [L.cx + L.X(RAKE[ctx.frame % 4][0]), sh + L.Y(RAKE[ctx.frame % 4][1])] : back ? [L.cx - L.X(6.5), L.waist + L.Y(1)] : [L.cx - L.X(10), L.waist + L.Y(1.5)];
  const px = Math.round(x);
  out.hand = [ctx.facing === 'e' || ctx.facing === 'n' ? L.w - 1 - px : px, Math.round(y)];
  return out;
};
