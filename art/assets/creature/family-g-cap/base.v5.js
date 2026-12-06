// family-g-cap base.v5 (u1, SHAPE DRAFT, from base.v4) — Robert's note (2026-11-27): "giants: Grim, not villager: armour
// or hides, and the colour token (not skin) as the main body colour. Shape gate first." Silhouette and form only: flat
// materials (one band per part), no proc layers (no ground shadow), no finish, no decals.
// Changed: v4's bald villager in a sleeveless tunic with bare legs is redressed as a grim hide-clad giant. The body
// ramp (recolour: leather) now covers the main body: a ragged fur-hide mantle over the shoulders (a ruff in front, a
// cloak to the hips behind), a hide jerkin that swells at the chest and nips in at the belt over a ragged hide kilt,
// hide leggings and leather bracers. Skin is left to the face, the neck, the upper arms and the hands. An iron
// pauldron sits on the near shoulder. The head is grim: a heavy square jaw, a low brow, long lank hair to the
// shoulders and a short thick beard, on a visible thick neck. The maul now has a stone head.
// Body rules: a 3/4 turn in s and w (the head turned toward the heading, the near shoulder wider than the far one,
// the far arm drawn behind the body); the maul hand is the creature's right, so it is on the viewer's left from the
// front and on the right from behind; the elbows bend out and the knees bend, with bracer and boot breaks to read them.
// The feet now reach the frame's bottom row (79, the pivot row) and the `ground` anchor moves from row 78 to row 79.
// family-g-cap base.v4 (x1) — hill giant on the biped layout: egg head, beard, broad bare shoulders, tunic, low maul.
// base.v3 (r3) — barrel torso. base.v2 (r2) — tapered tunic, egg head. base.v1 (r1) — giants and titans (glyph G, 4.5 m).
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-g-cap', pass: 'u1', notes: 'SHAPE DRAFT: grim hide-clad giant, fur mantle, iron pauldron, hide jerkin and kilt, stone maul; leather is the body ramp', mirror: false, recolour: 'leather' };
const H = 4.5;
const FOOT = 79; // the lowest row of the boots: the pivot row

// Per state and frame, px from the body centre (x, the maul side negative as seen from the front) and absolute y:
// maul arm elbow, fist, maul head; off arm elbow, fist.
const ARMS = {
  idle: [
    { e: [-19, 37], f: [-16, 49], m: [-21, 72], oe: [19, 37], of: [17, 49] },
    { e: [-19, 38], f: [-16, 50], m: [-21, 72], oe: [19, 38], of: [17, 50] },
  ],
  walk: [
    { e: [-19, 37], f: [-14, 48], m: [-18, 71], oe: [20, 36], of: [19, 47] },
    { e: [-19, 37], f: [-16, 49], m: [-21, 72], oe: [19, 37], of: [17, 49] },
    { e: [-20, 36], f: [-18, 47], m: [-24, 71], oe: [19, 37], of: [15, 48] },
    { e: [-19, 37], f: [-16, 49], m: [-21, 72], oe: [19, 37], of: [17, 49] },
  ],
  attack: [
    { e: [-21, 30], f: [-18, 19], m: [-21, 7], oe: [19, 35], of: [16, 45] },  // anticipation: maul raised high at the side
    { e: [-22, 33], f: [-22, 27], m: [-24, 10], oe: [20, 35], of: [18, 44] }, // swing: over and out
    { e: [-21, 38], f: [-19, 48], m: [-19, 70], oe: [20, 37], of: [20, 47] }, // contact: smashed down beside the feet
    { e: [-19, 38], f: [-17, 49], m: [-22, 72], oe: [19, 37], of: [17, 49] }, // recovery
  ],
};
const armsOf = ctx => { const a = ARMS[ctx.state] ?? ARMS.idle; return a[(ctx.logical ?? ctx.frame) % a.length]; };

// a ragged hem: points along a line from a to b, every other one dropped by `drop`
const ragged = (a, b, n, drop) => {
  const out = [];
  for (let i = 1; i < n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (i % 2 ? drop : 0)]); }
  return out;
};
const poly = pts => 'M' + pts.map(p => p.map(v => +v.toFixed(2)).join(' ')).join(' L') + ' Z';

export function render(ctx) {
  return biped(ctx, k => {
    const { pal, cx, P, back, smooth } = k, A = armsOf(ctx);
    const up = Math.max(-1, k.shoulder - (k.foot - k.Y(21)));
    // the maul (right) hand: viewer's left from the front, viewer's right from behind; both are the far side in the 3/4 turn
    const ms = back ? 1 : -1, near = -ms;
    const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
    const sx = s => (s === ms ? 11 : 14); // far shoulder narrower than the near one
    const hx = cx - 3, hy = 12 + up;
    const at = ([dx, y], side, dy = up) => [cx + side * Math.abs(dx) * (side === ms ? 0.92 : 1), y + dy];

    const arm = (side, E, F, isMaul) => {
      const sh = [cx + side * sx(side), 26 + up], e = at(E, side), f = at(F, side);
      if (isMaul) {
        const m = [cx + ms * Math.abs(A.m[0]) * 0.95, A.m[1] + (A.m[1] > 60 ? 0 : up)];
        const dx = m[0] - f[0], dy = m[1] - f[1], len = Math.hypot(dx, dy), n = [dx / len, dy / len], ang = (Math.atan2(dy, dx) * 180) / Math.PI;
        k.add({ type: 'capsule', name: 'haft', underlay: true, ...flat(pal.hair, 1), a: [f[0] - n[0] * 3, f[1] - n[1] * 3], b: m, r: 1.3 });
        k.add({ type: 'rect', name: 'maul', underlay: true, x: m[0] - 4, y: m[1] - 6, w: 8, h: 12, r: 1.2, ...flat(pal.stone, 1), rotate: ang, origin: m });
      }
      k.add({ type: 'tube', name: 'upper-arm', underlay: true, ...flat(pal.skin, 1), pts: [sh, e], w: 7.4, w1: 6.2 });
      // the leather bracer starts just below the elbow, so the bend reads as a break
      const b0 = [e[0] + (f[0] - e[0]) * 0.18, e[1] + (f[1] - e[1]) * 0.18];
      k.add({ type: 'tube', name: 'forearm', underlay: true, ...flat(pal.skin, 1), pts: [e, b0], w: 5.6, w1: 5.4 });
      k.add({ type: 'tube', name: 'bracer', underlay: true, ...flat(pal.leather, 1), pts: [b0, f], w: 6.6, w1: 5.6 });
      k.add({ type: 'ellipse', name: 'fist', underlay: true, cx: f[0], cy: f[1] + 1, rx: 3.2, ry: 3, ...flat(pal.skin, 1) });
    };
    const maulArm = () => arm(ms, A.e, A.f, true);
    const offArm = () => arm(near, A.oe, A.of, false);

    const hairBack = () => k.add({ type: 'path', name: 'hair', underlay: true, ...flat(pal.hair, 1), d: smooth([
      [hx, hy - 8], [hx + 6.4, hy - 5], [hx + 7.4, hy + 4], [hx + 7.2, hy + 13], [hx + 4, hy + 11], [hx, hy + 9],
      [hx - 4, hy + 11], [hx - 7.2, hy + 13], [hx - 7.4, hy + 4], [hx - 6.4, hy - 5]]) });
    const neck = () => k.add({ type: 'capsule', name: 'neck', underlay: true, ...flat(pal.skin, 1), a: [hx + 1, hy + 3], b: [cx - 1, 22 + up], r: 4.6 });
    const face = () => {
      // a heavy square jaw, a low flat crown
      k.add({ type: 'path', name: 'head', underlay: true, ...flat(pal.skin, 1), d: smooth([
        [hx, hy - 8], [hx + 4.8, hy - 6.6], [hx + 5.6, hy - 1], [hx + 5.8, hy + 3.6], [hx + 4.4, hy + 6.6], [hx, hy + 7.2],
        [hx - 4.4, hy + 6.6], [hx - 5.8, hy + 3.6], [hx - 5.6, hy - 1], [hx - 4.8, hy - 6.6]]) });
      // lank hair framing the face, a low fringe over the brow
      k.add({ type: 'path', name: 'fringe', underlay: true, ...flat(pal.hair, 1), d: smooth([[hx - 5.4, hy - 6.6], [hx, hy - 8.6], [hx + 5.4, hy - 6.6], [hx + 5.2, hy - 3.6], [hx + 1.5, hy - 4.6], [hx - 2, hy - 3.6], [hx - 5.2, hy - 3]]) });
      k.add({ type: 'rect', name: 'brow', x: Math.round(hx - 4), y: Math.round(hy - 2), w: 8, h: 1, ...flat(pal.skin, 2) });
      for (const e of [-2, 2]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + e - 0.5), y: Math.round(hy - 1), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - 0.5), y: Math.round(hy), w: 2, h: 2, ...flat(pal.skin, 2) });
      // a short thick beard on the jaw, the neck showing below it
      k.add({ type: 'path', name: 'beard', underlay: true, ...flat(pal.hair, 1), d: smooth([[hx - 5.2, hy + 2.6], [hx - 2, hy + 3.6], [hx + 2, hy + 3.6], [hx + 5.2, hy + 2.6], [hx + 4.4, hy + 7.4], [hx + 1.4, hy + 9.6], [hx - 1.4, hy + 9.6], [hx - 4.4, hy + 7.4]]) });
      k.add({ type: 'rect', name: 'mouth', x: Math.round(hx - 1.5), y: Math.round(hy + 4), w: 3, h: 1, color: 'outline' });
    };

    // ---- legs: hide leggings with a bent knee, fur-wrapped boots on the pivot row
    const legs = () => P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, lift = dy < 0 ? -2 : 0, fwd = dy > 0 ? 1 : 0, sc = s === ms ? 0.92 : 1;
      const hip = [k.baseCx + s * 5 * sc, 46], knee = [k.baseCx + s * 7 * sc, 61 + lift / 2], ankle = [k.baseCx + s * (5.5 + fwd) * sc, 74 + lift];
      k.add({ type: 'tube', name: 'thigh', underlay: true, ...flat(pal.leather, 1), pts: [hip, knee], w: 9, w1: 7 });
      k.add({ type: 'tube', name: 'shin', underlay: true, ...flat(pal.leather, 1), pts: [knee, ankle], w: 6.4, w1: 5.6 });
      k.add({ type: 'ellipse', name: 'knee', underlay: true, cx: knee[0], cy: knee[1], rx: 3.6, ry: 3, ...flat(pal.leather, 1) });
      k.add({ type: 'path', name: 'boot', underlay: true, ...flat(pal.hair, 1), d: smooth([
        [ankle[0] - 3.6, ankle[1] - 3], [ankle[0] + 3.6, ankle[1] - 3], [ankle[0] + 4, FOOT - 2 + lift], [ankle[0] + s * 1.5 + 4.4, FOOT + lift], [ankle[0] + s * 1.5 - 4.4, FOOT + lift], [ankle[0] - 4, FOOT - 2 + lift]]) });
    });

    // ---- hide jerkin: broad at the chest, in at the belt, a ragged kilt to mid-thigh
    const jerkin = () => {
      const L = cx - sx(-1) + 1, R = cx + sx(1) - 1; // shoulder edges, narrowed by the turn
      const wl = cx - 9 * (ms === -1 ? 0.92 : 1), wr = cx + 9 * (ms === 1 ? 0.92 : 1);
      k.add({ type: 'path', name: 'jerkin', underlay: true, ...flat(pal.leather, 1), d: smooth([
        [cx, 21 + up], [R - 2, 22 + up], [R + 0.5, 27 + up], [R, 33 + up], [wr + 0.5, 39 + up], [wr, 43 + up],
        [wl, 43 + up], [wl - 0.5, 39 + up], [L, 33 + up], [L - 0.5, 27 + up], [L + 2, 22 + up]]) });
      const kl = [wl - 2.5, 55], kr = [wr + 2.5, 55];
      k.add({ type: 'path', name: 'kilt', underlay: true, ...flat(pal.leather, 2), d: poly([[wl - 0.5, 42 + up], [wr + 0.5, 42 + up], [wr + 2, 50], kr, ...ragged(kr, kl, 7, -3.2), kl, [wl - 2, 50]]) });
      k.add({ type: 'rect', name: 'belt', x: Math.round(wl - 0.5), y: Math.round(41 + up), w: Math.round(wr - wl + 1), h: 3, ...flat(pal.hair, 2) });
    };
    // ---- the fur-hide mantle: a ruff over the shoulders from the front, a cloak to the hips from behind
    const mantle = () => {
      const L = cx - sx(-1) - 4, R = cx + sx(1) + 4;
      if (!back) {
        const bl = [L + 1, 31 + up], br = [R - 1, 31 + up];
        k.add({ type: 'path', name: 'mantle', underlay: true, ...flat(pal.leather, 1), d: poly([
          [L + 3, 22 + up], [cx - 8, 19 + up], [cx - 3, 21 + up], [cx - 1, 26 + up], [cx + 2, 21 + up], [cx + 8, 19 + up], [R - 3, 22 + up], [R, 26 + up],
          br, ...ragged(br, [cx + 4, 28 + up], 3, 2.6), [cx + 4, 28 + up], [cx, 31 + up], [cx - 4, 28 + up], ...ragged([cx - 4, 28 + up], bl, 3, 2.6), bl, [L, 26 + up]]) });
      } else {
        const bl = [L + 1, 49], br = [R - 1, 49];
        k.add({ type: 'path', name: 'mantle', underlay: true, ...flat(pal.leather, 1), d: poly([
          [L + 3, 22 + up], [cx - 6, 19 + up], [cx + 6, 19 + up], [R - 3, 22 + up], [R, 27 + up], [R - 1, 38],
          br, ...ragged(br, bl, 9, -3.4), bl, [L + 1, 38], [L, 27 + up]]) });
      }
    };
    // ---- the iron pauldron on the near shoulder: two overlapping plates
    const pauldron = () => {
      const x0 = cx + near * sx(near), y0 = 25 + up;
      k.add({ type: 'path', name: 'pauldron', underlay: true, ...flat(pal.metal, 1), d: smooth([[x0 - near * 5, y0 - 3], [x0 - near * 0.5, y0 - 5.4], [x0 + near * 5, y0 - 2], [x0 + near * 6.4, y0 + 3.4], [x0 + near * 4.6, y0 + 5.4], [x0, y0 + 3.2], [x0 - near * 4.4, y0 + 1.6]]) });
      k.add({ type: 'path', name: 'pauldron-lame', underlay: true, ...flat(pal.metal, 2), d: smooth([[x0 + near * 1, y0 + 3.4], [x0 + near * 5.4, y0 + 4.4], [x0 + near * 6.4, y0 + 8], [x0 + near * 3.6, y0 + 8.6], [x0 + near * 0.6, y0 + 6.4]]) });
    };

    if (!back) {
      // front (s): far maul arm and long hair behind, then legs, the body, the turned head, the near arm last
      maulArm(); hairBack(); legs(); jerkin(); neck(); mantle(); face(); offArm(); pauldron();
    } else {
      // back (w): far maul arm behind, legs, the body, the head, the hide cloak over it all, the near arm last
      maulArm(); legs(); jerkin(); neck(); hairBack(); mantle(); offArm(); pauldron();
    }
  }, { height: H, shadow: false });
}

export const anchors = ctx => {
  const base = bipedAnchors(ctx, { height: H, headDy: 1, eyes: 1.5, hand: L => [L.cx - L.X(5), L.shoulder - L.Y(1.5)] });
  const Lo = bipedLayout(ctx, H), A = armsOf(ctx), up = Math.max(-1, Lo.shoulder - (Lo.foot - Lo.Y(21))), back = Lo.back;
  const flip = ctx.facing === 'e' || ctx.facing === 'n', fx = x => { const p = Math.round(x); return flip ? Lo.w - 1 - p : p; };
  const ms = back ? 1 : -1, hx = Lo.cx - 3, hy = 12 + up;
  const out = { ...base, head: [fx(hx), Math.round(hy - 4)], hand: [fx(Lo.cx + ms * Math.abs(A.f[0]) * 0.92), Math.round(A.f[1] + up)], ground: [Lo.w / 2, FOOT] };
  delete out.eye; delete out.eye2; delete out.mouth;
  if (!back) { out.eye = [fx(hx - 2.5), Math.round(hy - 1)]; out.eye2 = [fx(hx + 1.5), Math.round(hy - 1)]; out.mouth = [fx(hx), Math.round(hy + 4)]; }
  return out;
};
