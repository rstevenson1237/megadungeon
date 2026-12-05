// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v6).
// family-g-cap base.v6 (x1, DECORATED, from base.v5) — the shape Robert approved on 2026-11-27, now decorated, with the
// reviewer's outline notes on v5 fixed (blind 6.5, own 6): "torso and legs are stacked blocks; the hood and apron read
// as monk or butcher; the hammer is a thin stick that vanishes at 1x; S/W/N idles near-identical".
// Outline fixes (small): the jerkin now nips in to a real waist (±7 px, was ±9) under the broad chest, and the leggings
// are a touch slimmer; the head is a bare, broad-browed skull with lank hair hanging from the sides and back (no more
// olive cap over the crown, which read as a hood); the kilt is hide strips in the body ramp, not a dark panel (the
// apron); the maul has a thicker, longer haft (it runs past the fist) and a bigger stone head; from behind (w, n) the
// giant carries the maul over its shoulder in idle and walk, so the back facings read apart from the front, and the
// lank hair hangs over the fur collar of the mantle.
// Decoration: materials shaded (sphere masses, cyl limbs and haft, normal on the stone and the mantle), a fur collar
// (hair ramp) on the mantle, a ground shadow, cast shadows and AO on the hide, a lit rim, noise on the stone and the
// fur, and decals: jerkin lacing, kilt strip seams, shin wraps, a stitched seam on the mantle, chips and a crack in the
// maul head, an iron band at the head's eye. Leather stays the body ramp (meta.recolour) and the main body area.
// family-g-cap base.v5 (u1) — SHAPE DRAFT: grim hide-clad giant, fur mantle, iron pauldron, hide jerkin and kilt, stone
// maul. base.v4 (x1) — hill giant, egg head, bare shoulders. base.v3 (r3) — barrel torso. base.v2 (r2) — tapered tunic.
// base.v1 (r1) — giants and titans (glyph G, 4.5 m).
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-g-cap', pass: 'x1', notes: 'decorated: bare broad-browed head, lank hair, waisted hide jerkin, hide-strip kilt, big stone maul (carried on the shoulder from behind), fur-collared mantle; leather is the body ramp', mirror: false, recolour: 'leather' };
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
// from behind, idle and walk: the maul rests on the maul-side shoulder, the fist in front of the chest (hidden)
const CARRY = { carry: true, f: [6, 36], m: [17, 10] };
const armsOf = ctx => {
  const a = ARMS[ctx.state] ?? ARMS.idle, A = a[(ctx.logical ?? ctx.frame) % a.length];
  const back = ctx.facing === 'n' || ctx.facing === 'w';
  return back && ctx.state !== 'attack' ? { ...A, ...CARRY } : A;
};

// a ragged hem: points along a line from a to b, every other one dropped by `drop`
const ragged = (a, b, n, drop) => {
  const out = [];
  for (let i = 1; i < n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (i % 2 ? drop : 0)]); }
  return out;
};
const poly = pts => 'M' + pts.map(p => p.map(v => +v.toFixed(2)).join(' ')).join(' L') + ' Z';
const dots = (pts, w = 1, h = 1) => pts.map(([x, y]) => ({ type: 'rect', x: Math.round(x), y: Math.round(y), w, h }));

export function render(ctx) {
  const marks = {};
  return biped(ctx, k => {
    const { pal, cx, P, back, smooth } = k, A = armsOf(ctx);
    const up = Math.max(-1, k.shoulder - (k.foot - k.Y(21)));
    // the maul (right) hand: viewer's left from the front, viewer's right from behind; both are the far side in the 3/4 turn
    const ms = back ? 1 : -1, near = -ms;
    const sx = s => (s === ms ? 11 : 14); // far shoulder narrower than the near one
    const hx = cx - 3, hy = 12 + up;
    const at = ([dx, y], side, dy = up) => [cx + side * Math.abs(dx) * (side === ms ? 0.92 : 1), y + dy];
    const wl = cx - 7 * (ms === -1 ? 0.92 : 1), wr = cx + 7 * (ms === 1 ? 0.92 : 1);
    Object.assign(marks, { cx, up, ms, near, hx, hy, back, wl, wr, legs: [] });

    const maul = (f, m) => {
      const dx = m[0] - f[0], dy = m[1] - f[1], len = Math.hypot(dx, dy), n = [dx / len, dy / len], ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      k.add({ type: 'capsule', name: 'haft', underlay: true, mat: pal.hair, shade: 'cyl', a: [f[0] - n[0] * 6, f[1] - n[1] * 6], b: m, r: 1.7 });
      k.add({ type: 'rect', name: 'maul', underlay: true, x: m[0] - 5, y: m[1] - 7.5, w: 10, h: 15, r: 1.6, mat: pal.stone, shade: 'normal', round: 2, rotate: ang, origin: m });
      marks.maul = { m, n, ang };
    };
    const arm = (side, E, F, isMaul) => {
      const sh = [cx + side * sx(side), 26 + up], e = at(E, side), f = at(F, side);
      if (isMaul) maul(f, [cx + ms * Math.abs(A.m[0]) * 0.95, A.m[1] + (A.m[1] > 60 ? 0 : up)]);
      k.add({ type: 'tube', name: 'upper-arm', underlay: true, mat: pal.skin, shade: 'cyl', pts: [sh, e], w: 7.4, w1: 6.2 });
      // the leather bracer starts just below the elbow, so the bend reads as a break
      const b0 = [e[0] + (f[0] - e[0]) * 0.18, e[1] + (f[1] - e[1]) * 0.18];
      k.add({ type: 'tube', name: 'forearm', underlay: true, mat: pal.skin, shade: 'cyl', pts: [e, b0], w: 5.6, w1: 5.4 });
      k.add({ type: 'tube', name: 'bracer', underlay: true, mat: pal.leather, shade: 'cyl', pts: [b0, f], w: 6.6, w1: 5.6 });
      k.add({ type: 'ellipse', name: 'fist', underlay: true, cx: f[0], cy: f[1] + 1, rx: 3.2, ry: 3, mat: pal.skin, shade: 'sphere' });
    };
    const maulArm = () => { if (!A.carry) arm(ms, A.e, A.f, true); };
    const carried = () => { if (A.carry) maul([cx + ms * A.f[0], A.f[1] + up], [cx + ms * A.m[0], A.m[1] + up]); };
    const offArm = () => arm(near, A.oe, A.of, false);

    const skull = () => k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', d: smooth([
      [hx, hy - 8], [hx + 4.8, hy - 6.6], [hx + 5.6, hy - 1], [hx + 5.8, hy + 3.6], [hx + 4.4, hy + 6.6], [hx, hy + 7.2],
      [hx - 4.4, hy + 6.6], [hx - 5.8, hy + 3.6], [hx - 5.6, hy - 1], [hx - 4.8, hy - 6.6]]) });
    // lank hair from the sides of a bare skull: behind the head from the front, over the nape from behind
    const sideHair = () => k.add({ type: 'path', name: 'hair', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: poly([
      [hx - 5.6, hy - 4], [hx + 5.6, hy - 4], [hx + 7.2, hy + 2], [hx + 7.6, hy + 14], [hx + 6, hy + 12], [hx + 4.6, hy + 15], [hx + 2, hy + 10],
      [hx - 2, hy + 10], [hx - 4.6, hy + 15], [hx - 6, hy + 12], [hx - 7.6, hy + 14], [hx - 7.2, hy + 2]]) });
    // from behind: a bare crown, the lank hair hanging from below its widest line over the fur collar in tongues
    const backHair = () => [[-4.2, 1, -5.2, 11], [0, 1.6, 0.4, 12.5], [4.2, 1, 5, 11.5]].forEach(([x0, y0, x1, y1]) =>
      k.add({ type: 'tube', name: 'hair', underlay: true, mat: pal.hair, shade: 'flat', band: 1, pts: [[hx + x0, hy + y0], [hx + x1, hy + y1]], w: 3.6, w1: 2.2 }));
    const neck = () => k.add({ type: 'capsule', name: 'neck', underlay: true, mat: pal.skin, shade: 'cyl', a: [hx + 1, hy + 3], b: [cx - 1, 22 + up], r: 4.6 });
    const face = () => {
      skull();
      // a broad, heavy brow ridge (it overhangs the skull's sides) shading deep-set pale eyes
      k.add({ type: 'path', name: 'brow', mat: pal.skin, shade: 'flat', band: 1, d: smooth([[hx - 6.2, hy - 3], [hx - 3, hy - 4.6], [hx + 3, hy - 4.6], [hx + 6.2, hy - 2.4], [hx + 5, hy - 1], [hx - 5, hy - 1]]) });
      k.add({ type: 'rect', name: 'socket', x: Math.round(hx - 4), y: Math.round(hy - 1), w: 8, h: 1, mat: pal.skin, shade: 'flat', band: 2 });
      for (const e of [-2.5, 1.5]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + e), y: Math.round(hy - 1), w: 1, h: 1, mat: pal.skin, shade: 'flat', band: 0 });
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx - 0.5), y: Math.round(hy), w: 2, h: 2, mat: pal.skin, shade: 'flat', band: 2 });
      // a short thick beard on the jaw, the neck showing below it
      k.add({ type: 'path', name: 'beard', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: smooth([[hx - 5.2, hy + 3.2], [hx - 2, hy + 4.6], [hx + 2, hy + 4.6], [hx + 5.2, hy + 3.2], [hx + 4.4, hy + 7.4], [hx + 1.4, hy + 9.6], [hx - 1.4, hy + 9.6], [hx - 4.4, hy + 7.4]]) });
      k.add({ type: 'rect', name: 'mouth', x: Math.round(hx - 1.5), y: Math.round(hy + 5), w: 3, h: 1, color: 'outline' });
    };

    // ---- legs: hide leggings with a bent knee, fur-wrapped boots on the pivot row
    const legs = () => P.feet.forEach((dy, i) => {
      const s = i ? 1 : -1, lift = dy < 0 ? -2 : 0, fwd = dy > 0 ? 1 : 0, sc = s === ms ? 0.92 : 1;
      const hip = [k.baseCx + s * 5 * sc, 46], knee = [k.baseCx + s * 7 * sc, 61 + lift / 2], ankle = [k.baseCx + s * (5.5 + fwd) * sc, 74 + lift];
      k.add({ type: 'tube', name: 'thigh', underlay: true, mat: pal.leather, shade: 'cyl', pts: [hip, knee], w: 8.4, w1: 6.6 });
      k.add({ type: 'tube', name: 'shin', underlay: true, mat: pal.leather, shade: 'cyl', pts: [knee, ankle], w: 6.2, w1: 5.4 });
      k.add({ type: 'ellipse', name: 'knee', underlay: true, cx: knee[0], cy: knee[1], rx: 3.4, ry: 3, mat: pal.leather, shade: 'sphere' });
      k.add({ type: 'path', name: 'boot', underlay: true, mat: pal.hair, shade: 'sphere', d: smooth([
        [ankle[0] - 3.6, ankle[1] - 3], [ankle[0] + 3.6, ankle[1] - 3], [ankle[0] + 4, FOOT - 2 + lift], [ankle[0] + s * 1.5 + 4.4, FOOT + lift], [ankle[0] + s * 1.5 - 4.4, FOOT + lift], [ankle[0] - 4, FOOT - 2 + lift]]) });
      marks.legs.push({ knee, ankle });
    });

    // ---- hide jerkin: broad at the chest, in to a waist at the belt, a kilt of hide strips to mid-thigh
    const jerkin = () => {
      const L = cx - sx(-1) + 1, R = cx + sx(1) - 1; // shoulder edges, narrowed by the turn
      k.add({ type: 'path', name: 'jerkin', underlay: true, mat: pal.leather, shade: 'sphere', d: smooth([
        [cx, 21 + up], [R - 2, 22 + up], [R + 0.5, 27 + up], [R, 32 + up], [wr + 1.5, 37 + up], [wr, 43 + up],
        [wl, 43 + up], [wl - 1.5, 37 + up], [L, 32 + up], [L - 0.5, 27 + up], [L + 2, 22 + up]]) });
      const kl = [wl - 3, 55], kr = [wr + 3, 55];
      k.add({ type: 'path', name: 'kilt', underlay: true, mat: pal.leather, shade: 'cyl', d: poly([[wl - 0.5, 42 + up], [wr + 0.5, 42 + up], [wr + 2, 49], kr, ...ragged(kr, kl, 7, -3.2), kl, [wl - 2, 49]]) });
      k.add({ type: 'rect', name: 'belt', x: Math.round(wl - 0.5), y: Math.round(41 + up), w: Math.round(wr - wl + 1), h: 3, mat: pal.hair, shade: 'cyl', axis: 'x' });
    };
    // ---- the hide mantle with a fur collar: a ruff over the shoulders from the front, a cloak to the hips from behind
    const mantle = () => {
      const L = cx - sx(-1) - 4, R = cx + sx(1) + 4;
      if (!back) {
        const bl = [L + 1, 31 + up], br = [R - 1, 31 + up];
        k.add({ type: 'path', name: 'mantle', underlay: true, mat: pal.leather, shade: 'normal', round: 2, d: poly([
          [L + 3, 22 + up], [cx - 8, 19 + up], [cx - 3, 21 + up], [cx - 1, 26 + up], [cx + 2, 21 + up], [cx + 8, 19 + up], [R - 3, 22 + up], [R, 26 + up],
          br, ...ragged(br, [cx + 4, 28 + up], 3, 2.6), [cx + 4, 28 + up], [cx, 31 + up], [cx - 4, 28 + up], ...ragged([cx - 4, 28 + up], bl, 3, 2.6), bl, [L, 26 + up]]) });
        k.add({ type: 'path', name: 'fur', underlay: true, mat: pal.hair, shade: 'sphere', d: smooth([
          [L + 2, 23 + up], [cx - 8, 18.5 + up], [cx - 3, 20 + up], [cx - 4, 22.5 + up], [cx - 8, 22 + up], [L + 3, 25.5 + up]]) });
      } else {
        const bl = [L + 1, 49], br = [R - 1, 49];
        k.add({ type: 'path', name: 'mantle', underlay: true, mat: pal.leather, shade: 'normal', round: 2, d: poly([
          [L + 3, 22 + up], [cx - 6, 19 + up], [cx + 6, 19 + up], [R - 3, 22 + up], [R, 27 + up], [R - 1, 38],
          br, ...ragged(br, bl, 9, -3.4), bl, [L + 1, 38], [L, 27 + up]]) });
        k.add({ type: 'path', name: 'fur', underlay: true, mat: pal.hair, shade: 'sphere', d: poly([
          [L + 2, 22 + up], [cx - 6, 18 + up], [cx + 6, 18 + up], [R - 2, 22 + up], [R - 1, 25 + up],
          ...ragged([R - 1, 25 + up], [L + 1, 25 + up], 8, 1.8), [L + 1, 25 + up]]) });
      }
    };
    // ---- the iron pauldron on the near shoulder: two overlapping plates
    const pauldron = () => {
      const x0 = cx + near * sx(near), y0 = 25 + up;
      k.add({ type: 'path', name: 'pauldron', underlay: true, mat: pal.metal, shade: 'sphere', d: smooth([[x0 - near * 5, y0 - 3], [x0 - near * 0.5, y0 - 5.4], [x0 + near * 5, y0 - 2], [x0 + near * 6.4, y0 + 3.4], [x0 + near * 4.6, y0 + 5.4], [x0, y0 + 3.2], [x0 - near * 4.4, y0 + 1.6]]) });
      k.add({ type: 'path', name: 'pauldron-lame', underlay: true, mat: pal.metal, shade: 'cyl', d: smooth([[x0 + near * 1, y0 + 3.4], [x0 + near * 5.4, y0 + 4.4], [x0 + near * 6.4, y0 + 8], [x0 + near * 3.6, y0 + 8.6], [x0 + near * 0.6, y0 + 6.4]]) });
    };

    if (!back) {
      // front (s): far maul arm and lank hair behind, then legs, the body, the turned head, the near arm last
      maulArm(); sideHair(); legs(); jerkin(); neck(); mantle(); face(); offArm(); pauldron();
    } else {
      // back (w): legs, the body, the bare skull, the hide cloak, lank hair over its collar, the maul on the shoulder
      maulArm(); legs(); jerkin(); neck(); skull(); mantle(); backHair(); offArm(); pauldron(); carried();
    }
  }, { height: H, proc: p => {
    const { cx, up, hx, hy, back, wl, wr, ms } = marks;
    p = p.add('castShadow', { part: ['head', 'beard', 'hair', 'fur', 'pauldron', 'upper-arm', 'bracer', 'fist', 'haft', 'maul'], dist: 1 })
      .add('ao', { part: ['jerkin', 'kilt', 'mantle', 'thigh'] })
      .add('materialNoise', { part: ['fur', 'boot'], amount: 0.35, scale: 1, seed: 5 })
      .add('materialNoise', { part: 'maul', amount: 0.4, scale: 2, seed: 3 })
      .add('rimLight', { part: ['upper-arm', 'pauldron', 'maul'], side: 'lit' });
    // jerkin lacing (front) and a stitched seam down the cloak (back), in the darkest hide
    if (!back) {
      p = p.add('decal', { name: 'lacing', part: 'jerkin', mat: 'leather', band: 2, shape: [
        { type: 'rect', x: Math.round(cx - 1), y: Math.round(31 + up), w: 1, h: 10 },
        ...dots([[cx - 2, 33 + up], [cx, 35 + up], [cx - 2, 37 + up], [cx, 39 + up]]) ] });
    } else {
      p = p.add('decal', { name: 'seam', part: 'mantle', mat: 'leather', band: 2, shape:
        dots([[cx - 3, 28 + up], [cx - 2, 31 + up], [cx - 3, 34 + up], [cx - 2, 37 + up], [cx - 3, 40], [cx - 2, 43]], 1, 2) });
    }
    // the kilt's strips (front; the cloak hides them from behind): dark seams between hide tongues
    if (!back) p = p.add('decal', { name: 'strips', part: 'kilt', mat: 'leather', band: 2, shape:
      [wl + 1.5, (wl + wr) / 2, wr - 1.5].map(x => ({ type: 'rect', x: Math.round(x), y: Math.round(45 + up), w: 1, h: 7 })) });
    // crossed wraps on the shins
    const wraps = [];
    for (const { knee, ankle } of marks.legs) for (const t of [0.3, 0.62]) {
      const y = Math.round(knee[1] + (ankle[1] - knee[1]) * t), x = knee[0] + (ankle[0] - knee[0]) * t;
      wraps.push({ type: 'rect', x: Math.round(x - 3), y, w: 6, h: 1 });
    }
    p = p.add('decal', { name: 'wraps', part: 'shin', mat: 'hair', band: 1, shape: wraps });
    // the maul: an iron band where the haft enters the head, a crack across the stone
    if (marks.maul) {
      const { m, n } = marks.maul, b = [m[0] - n[0] * 7, m[1] - n[1] * 7], px = [-n[1], n[0]];
      p = p.add('decal', { name: 'crack', part: 'maul', mat: 'stone', band: 2, shape: [
        ...dots([[m[0] + px[0] * 3 + n[0], m[1] + px[1] * 3 + n[1]], [m[0] + px[0] * 2 + n[0] * 2, m[1] + px[1] * 2 + n[1] * 2], [m[0] + px[0] * 1 + n[0] * 2, m[1] + px[1] * 1 + n[1] * 2]]),
        ...dots([[m[0] - px[0] * 4 - n[0] * 2, m[1] - px[1] * 4 - n[1] * 2], [m[0] - px[0] * 3 - n[0] * 2, m[1] - px[1] * 3 - n[1] * 2]]) ] });
      p = p.add('decal', { name: 'iron-band', part: 'haft', mat: 'metal', band: 1, shape: [{ type: 'circle', cx: b[0], cy: b[1], r: 1.8 }] });
    }
    return p;
  } });
}

export const anchors = ctx => {
  const base = bipedAnchors(ctx, { height: H, headDy: 1, eyes: 1.5, hand: L => [L.cx - L.X(5), L.shoulder - L.Y(1.5)] });
  const Lo = bipedLayout(ctx, H), A = armsOf(ctx), up = Math.max(-1, Lo.shoulder - (Lo.foot - Lo.Y(21))), back = Lo.back;
  const flip = ctx.facing === 'e' || ctx.facing === 'n', fx = x => { const p = Math.round(x); return flip ? Lo.w - 1 - p : p; };
  const ms = back ? 1 : -1, hx = Lo.cx - 3, hy = 12 + up;
  const hand = A.carry ? [fx(Lo.cx + ms * A.f[0]), Math.round(A.f[1] + up)] : [fx(Lo.cx + ms * Math.abs(A.f[0]) * 0.92), Math.round(A.f[1] + up)];
  const out = { ...base, head: [fx(hx), Math.round(hy - 4)], hand, ground: [Lo.w / 2, FOOT] };
  delete out.eye; delete out.eye2; delete out.mouth;
  if (!back) { out.eye = [fx(hx - 2.5), Math.round(hy - 1)]; out.eye2 = [fx(hx + 1.5), Math.round(hy - 1)]; out.mouth = [fx(hx), Math.round(hy + 4)]; }
  return out;
};
