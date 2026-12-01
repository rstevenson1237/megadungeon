// base.v7: the same source as base.v6, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-grask-the-pale base.v6 (x1, DECORATED, from base.v5) — decorates the shape Robert approved on base.v5
// (2026-12-01) and fixes the reviewers' outline notes in the same pass, as he chose. Same rig (biped, 4.6 m), frame
// 64 x 80, ground anchor, states, frame counts and anchor names as v5.
// Outline fixes:
// - The femur club stays in his fist in every frame: idle and walk carry it hanging at his side, angled out past the
//   foot with the femoral head knob showing above the fist; the strike still holds it at impact (fist on the shaft,
//   condyles beside the feet, shaft long and visible). The condyles sit across the shaft so the head fits the frame.
// - A distinct head with a neck notch: the head is a little smaller (1.05 of v5's head unit 1.0/1.2) and raised, the
//   shoulders slope lower off a narrower neck, so jaw, neck and shoulder line read as a step in the outline.
// - Spikes on the crown only: the pauldron is a smooth hide pad with a strap, no spikes; the horns are shorter.
// - Each arm and each leg is ONE curved shape (a swelling outline along a bent centre line), not jointed tubes.
// - The Pale: skin drawn on a pale ramp (skin.0 lit and mid, skin.1 in shadow) so it reads bone-white, not red; the
//   skin ramp stays the dominant ramp (meta.recolour) and its main step is skin.0.
// Decoration: shading by the direction's light, AO, rim light on the far side, a ground shadow (biped default);
// decals: claw scars on the belly, a stitched scar on the off arm, lash scars on the back, a crack in the club, grime on
// the hide; bone torc, girdle, trophy skulls, tusks, pale-glow eyes. One bright accent: the red rag on the club.
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'boss-grask-the-pale', pass: 'x1', notes: 'decorated: pale skin, club in fist every frame, raised head with neck notch, crown-only spikes, one-shape curved limbs, scars and cracks as decals, AO and rim light', mirror: false, recolour: 'skin' };
const H = 4.6;

const v3px = 64, newPx = 74;
const geo = ctx => {
  const [w, h] = ctx.size, FY = h - 2, SY = newPx / v3px, SX = 1.1, HS = 1.05;
  return { FY, SY, SX, HS, Y: y => FY - (FY - y) * SY, X: dx => dx * SX, R: r => r * SX, top: Math.round(h * 0.06) };
};

// Per state and frame, in v3 pixels from the body centre (x) and absolute y: the club arm as elbow, fist and club head;
// the off arm as elbow and fist.
const ARMS = {
  idle: [
    { e: [-21, 50], f: [-17, 60], c: [-20, 77], oe: [21, 50], of: [16, 62] },
    { e: [-21, 51], f: [-17, 61], c: [-20, 77], oe: [21, 51], of: [16, 63] },
  ],
  walk: [
    { e: [-21, 50], f: [-15, 59], c: [-17, 76], oe: [22, 49], of: [18, 60] },
    { e: [-21, 50], f: [-17, 60], c: [-20, 77], oe: [21, 50], of: [16, 62] },
    { e: [-22, 49], f: [-19, 59], c: [-23, 76], oe: [21, 50], of: [14, 61] },
    { e: [-21, 50], f: [-17, 60], c: [-20, 77], oe: [21, 50], of: [16, 62] },
  ],
  attack: [
    { e: [-22, 37], f: [-11, 29], c: [-22, 3], oe: [20, 50], of: [15, 59] },  // anticipation: club raised over the shoulder
    { e: [-21, 40], f: [-21, 32], c: [-26, 9], oe: [21, 49], of: [17, 58] }, // swing: coming over and out
    { e: [-21, 47], f: [-20, 56], c: [-22, 74], oe: [21, 51], of: [19, 61] }, // contact: slammed down, still in the fist
    { e: [-21, 50], f: [-17, 60], c: [-20, 77], oe: [20, 51], of: [16, 62] }, // recovery
  ],
};
const armsOf = ctx => { const a = ARMS[ctx.state] ?? ARMS.idle; return a[(ctx.logical ?? ctx.frame) % a.length]; };
// the head turned toward the heading, raised clear of the shoulders
const headAt = (ctx, back, up) => { const G = geo(ctx); return { t: back ? -1 : -3, hy: G.Y(27.5) + up }; };
const skullTop = dx => -9.4 + 0.11 * (dx - 0.5) * (dx - 0.5);

// one curved limb: a quadratic centre line through the joint, half-widths along it, closed into one smooth outline
const limbPath = (a, j, b, prof, smooth) => {
  const c = [2 * j[0] - (a[0] + b[0]) / 2, 2 * j[1] - (a[1] + b[1]) / 2];
  const at = t => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
  const tan = t => { const dx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const L = [], Rr = [];
  prof.forEach(([t, wl, wr]) => { const p = at(t), [tx, ty] = tan(t), n = [-ty, tx]; L.push([p[0] + n[0] * wl, p[1] + n[1] * wl]); Rr.push([p[0] - n[0] * (wr ?? wl), p[1] - n[1] * (wr ?? wl)]); });
  const t0 = tan(0), t1 = tan(1), w0 = prof[0][1], w1 = prof[prof.length - 1][1];
  return smooth([[a[0] - t0[0] * w0 * 0.8, a[1] - t0[1] * w0 * 0.8], ...L, [b[0] + t1[0] * w1 * 0.7, b[1] + t1[1] * w1 * 0.7], ...Rr.reverse()]);
};

export function render(ctx) {
  const G = geo(ctx), { X, Y, R, SY, HS } = G;
  const decals = [], parts = { rim: [], ao: [] };
  return biped(ctx, k => {
    const { pal, cx, P, back, smooth } = k, A = armsOf(ctx);
    const PALE = [pal.skin[0], pal.skin[0], pal.skin[1]];
    const up = k.shoulder - (k.foot - k.Y(21));
    const { t, hy } = headAt(ctx, back, up);
    const at = ([dx, y], dy = up) => [cx + X(dx), Y(y) + dy];
    const pts = (list, dy = up) => list.map(([dx, y]) => [cx + X(dx), Y(y) + dy]);
    const flat = (mat, band) => ({ mat, shade: 'flat', band });
    const scar = (part, list, band = 2, mat = 'skin') => decals.push({ name: 'scar', part, mat, band, shape: { type: 'poly', pts: list } });

    // one arm as one curved shape: a deltoid swell, the upper arm narrowing to the elbow, the forearm swelling below it
    const arm = (name, sh, e, f, side) => {
      k.add({ type: 'path', name, underlay: true, mat: PALE, shade: 'cyl', axis: 'y', d: limbPath(sh, e, f, [[0, R(3.9)], [0.2, R(3.6), R(3.8)], [0.45, R(2.4)], [0.64, R(3)], [0.82, R(2.7)], [1, R(2.1)]].map(([tt, a, b]) => side < 0 ? [tt, a, b] : [tt, b ?? a, a]), smooth) });
      k.add({ type: 'ellipse', name: `${name}-fist`, underlay: true, cx: f[0] + side * R(0.4), cy: f[1] + SY, rx: R(4), ry: 3.4 * SY, mat: PALE, shade: 'sphere' });
      // knuckle line from the front
      if (!back) k.add({ type: 'rect', name: 'knuckles', x: Math.round(f[0] - R(2)), y: Math.round(f[1] + SY * 2.2), w: Math.round(R(3.6)), h: 1, ...flat(pal.skin, 1) });
      parts.rim.push(name); parts.ao.push(name);
    };

    // ---- the club arm (screen left) with the femur club held in the fist
    const clubArm = () => {
      const T = G.top + R(4), y40 = Y(40), Ya = y => y >= 40 ? Y(y) : y40 - (40 - y) * (y40 - T) / 35;
      const atA = ([dx, y]) => [cx + X(dx), Ya(y) + up];
      const sh = at([-13, 40]), e = atA(A.e), f = atA(A.f);
      const c = [Math.max(cx + X(A.c[0]), 8), A.c[1] > 70 ? Y(A.c[1]) : Ya(A.c[1]) + up];
      const dir = [c[0] - f[0], c[1] - f[1]], len = Math.hypot(...dir), n = [dir[0] / len, dir[1] / len], pp = [-n[1], n[0]];
      const butt = [f[0] - n[0] * R(4.6), f[1] - n[1] * R(4.6)], mid = [f[0] + n[0] * len * 0.55 + pp[0], f[1] + n[1] * len * 0.55 + pp[1]];
      k.add({ type: 'tube', name: 'club', underlay: true, mat: pal.hair, shade: 'cyl', pts: [butt, mid, c], w: R(3), w1: R(4.4) });
      // the condyles across the shaft, and the femoral head knob above the fist
      for (const m of [-1, 1]) k.add({ type: 'circle', name: 'club-head', underlay: true, cx: c[0] + pp[0] * m * R(2.3) + n[0] * R(0.8), cy: c[1] + pp[1] * m * R(2.3) + n[1] * R(0.8), r: R(3), mat: pal.hair, shade: 'sphere' });
      // cracks in the old bone
      const q = [f[0] + n[0] * len * 0.72, f[1] + n[1] * len * 0.72];
      decals.push({ name: 'crack', part: 'club', mat: 'hair', band: 2, shape: { type: 'poly', pts: [[q[0] - pp[0] * 0.6, q[1] - pp[1] * 0.6], [q[0] + n[0] * 3.4 + pp[0] * 0.8, q[1] + n[1] * 3.4 + pp[1] * 0.8], [q[0] + n[0] * 3.4 + pp[0] * 1.8, q[1] + n[1] * 3.4 + pp[1] * 1.8], [q[0] + pp[0] * 0.6, q[1] + pp[1] * 0.6]] } });
      // the bright accent: a red rag knotted round the shaft just below the fist, its tails flicking out
      const r0 = [f[0] + n[0] * Math.min(len * 0.42, R(8)), f[1] + n[1] * Math.min(len * 0.42, R(8))];
      k.add({ type: 'path', name: 'rag', underlay: true, ...flat(pal.accent, 1), d: smooth([[r0[0] - pp[0] * R(2.4), r0[1] - pp[1] * R(2.4)], [r0[0] + pp[0] * R(2.4), r0[1] + pp[1] * R(2.4)], [r0[0] + pp[0] * R(4.2) + n[0] * R(3.4), r0[1] + pp[1] * R(4.2) + n[1] * R(3.4)], [r0[0] + pp[0] * R(1) + n[0] * R(2.4), r0[1] + pp[1] * R(1) + n[1] * R(2.4)]]) });
      k.add({ type: 'rect', name: 'rag-knot', x: Math.round(r0[0] - 1), y: Math.round(r0[1] - 1), w: 2, h: 1, ...flat(pal.accent, 2) });
      arm('arm-club', sh, e, f, -1);
      k.add({ type: 'circle', name: 'club-knob', underlay: true, cx: f[0] - n[0] * R(3.4), cy: f[1] - n[1] * R(3.4), r: R(2.2), mat: pal.hair, shade: 'sphere' });
    };
    const offArm = () => {
      const sh = at([13, 40]), e = at(A.oe);
      arm('arm-off', sh, e, at(A.of), 1);
      if (back) return;
      // a stitched scar across the off upper arm
      const m = [(sh[0] * 0.45 + e[0] * 0.55), (sh[1] * 0.45 + e[1] * 0.55)];
      scar('arm-off', [[m[0] - 3, m[1] - 1.4], [m[0] + 2.6, m[1] + 0.4], [m[0] + 2.6, m[1] + 1.6], [m[0] - 3, m[1] - 0.2]], 1);
      for (const j of [-1.8, 0.4]) decals.push({ name: 'stitch', part: 'arm-off', mat: 'skin', band: 2, shape: { type: 'rect', x: Math.round(m[0] + j), y: Math.round(m[1] - 1.4 + (j + 3) * 0.3), w: 1, h: 2 } });
    };

    // ---- the head: a lumpy egg, narrow dome over a wide underslung jaw thrust toward the heading
    const head = () => {
      const hx = cx + t, s = R(HS), v = SY * HS;
      const hp = list => list.map(([dx, dy]) => [hx + dx * s, hy + dy * v]);
      // a narrower neck column, so the outline steps in under the jaw before the shoulders
      k.add({ type: 'tube', name: 'neck', underlay: true, mat: PALE, shade: 'cyl', pts: [[hx + 1.5 * s, hy + 4 * v], [cx + X(0.5), Y(35) + up], [cx + X(0.8), Y(38) + up]], w: R(8.4), w1: R(11) });
      k.add({ type: 'path', name: 'head', underlay: true, mat: PALE, shade: 'linear', gain: 1.1, d: smooth(hp(back
        ? [[0, -9.6], [3.6, -8.6], [6, -5.6], [6.8, -1.4], [6.8, 2.8], [5.4, 6.4], [1, 7.8], [-3, 7.8], [-6.2, 5.8], [-7.2, 2], [-7, -2], [-6.2, -5.6], [-3.8, -8.6]]
        : [[0, -9.6], [3.4, -8.6], [5.6, -5.6], [6.4, -1.4], [7.4, 2.8], [6.2, 6.4], [1.4, 8.2], [-3.8, 8], [-7.6, 5.6], [-8.6, 2], [-7.2, -1.2], [-7, -3.6], [-4.6, -7.6]])) });
      parts.rim.push('head');
      if (back) {
        // from behind: a short lashed hair knot at the nape, bound with a bone ring, and the ears
        k.add({ type: 'path', name: 'hair-knot', underlay: true, mat: pal.hair, shade: 'sphere', d: smooth(hp([[0, 1.6], [2.2, 3.2], [1.6, 6.6], [0, 7.6], [-1.6, 6.6], [-2.2, 3.2]])) });
        k.add({ type: 'rect', name: 'hair-ring', x: Math.round(hx - 1), y: Math.round(hy + 4.4 * v), w: 3, h: 1, ...flat(pal.hair, 0) });
        for (const e of [-1, 1]) k.add({ type: 'ellipse', name: 'ear', underlay: true, cx: hx + e * 7 * s, cy: hy + 0.4 * v, rx: 1.4 * s, ry: 2 * v, ...flat(pal.skin, 1) });
        k.add({ type: 'path', name: 'nape', ...flat(pal.skin, 1), d: smooth(hp([[-5, 5.2], [0, 7.4], [5, 5.2], [0, 6.4]])) });
      }
      // the horn crown (the only spikes): five shorter bone horns on the skull's curve, fanning out, and a bone circlet
      for (const [dx, hgt, w, lean] of [[-5.2, 3.8, 2.6, -2.2], [-2.6, 5.4, 2.8, -1], [0.4, 4.6, 3, 0.3], [3, 5.2, 2.8, 1.2], [5.4, 3.4, 2.4, 2.2]]) {
        const by = hy + (skullTop(dx) + 1.6) * v, bx = hx + dx * s, tip = [bx + lean * s, by - hgt * SY];
        k.add({ type: 'path', name: 'horn', ...flat(pal.hair, dx <= 0 ? 0 : 1), d: `M${bx - (w / 2) * s} ${by} Q${bx - (w / 4) * s + lean * s * 0.2} ${by - hgt * SY * 0.6} ${tip[0]} ${tip[1]} Q${bx + (w / 4) * s + lean * s * 0.5} ${by - hgt * SY * 0.4} ${bx + (w / 2) * s} ${by} Z` });
      }
      k.add({ type: 'tube', name: 'circlet', underlay: true, ...flat(pal.hair, 1), pts: [-6, -3, 0.5, 4, 6.2].map(dx => [hx + dx * s, hy + (skullTop(dx) + 2.2) * v]), w: 2.2 });
      if (back) return;
      // the brow ledge, deep sockets with pale eyes, a bulb nose, the underbite with tusks
      k.add({ type: 'path', name: 'brow', ...flat(pal.skin, 1), d: smooth(hp([[-7.4, -2.4], [-5.6, -3.5], [-1, -3.2], [3.2, -3.1], [4.6, -2.2], [-1, -2.6]])) });
      for (const e of [-4.2, 0.6]) {
        const ex = Math.round(hx + e * s - 0.5), ey = Math.round(hy - 1.8 * v);
        k.add({ type: 'rect', name: 'socket', x: ex, y: ey, w: 2, h: 2, color: 'outline' });
        k.add({ type: 'rect', name: 'eye', x: ex + (e < 0 ? 1 : 0), y: ey + 1, w: 1, h: 1, color: 'glow.0' });
      }
      k.add({ type: 'ellipse', name: 'nose', cx: hx - 2.2 * s, cy: hy + 0.9 * v, rx: 1.6 * s, ry: 1.2 * v, ...flat(pal.skin, 1) });
      k.add({ type: 'rect', name: 'nostril', x: Math.round(hx - 2.8 * s), y: Math.round(hy + 1.6 * v), w: 2, h: 1, ...flat(pal.skin, 2) });
      k.add({ type: 'path', name: 'mouth', color: 'outline', d: smooth(hp([[-7, 3.6], [-2, 4.2], [3.4, 3.6], [3.6, 4.2], [-2, 4.9], [-7, 4.3]])) });
      k.add({ type: 'path', name: 'jaw-line', ...flat(pal.skin, 1), d: smooth(hp([[-6.6, 6.6], [-2, 7.5], [3.6, 6.5], [3.6, 6.9], [-2, 7.9], [-6.6, 7]])) });
      for (const sd of [-5.4, 1.6]) k.add({ type: 'path', name: 'tusk', ...flat(pal.hair, 0), d: `M${hx + sd * s - 1} ${hy + 4.2 * v} L${hx + sd * s + (sd < 0 ? -0.6 : 0.6)} ${hy + 0.6 * v} L${hx + sd * s + 1} ${hy + 4.2 * v} Z` });
    };

    // a smooth hide pad on the club shoulder (no spikes), lashed with a strap
    const pauldron = () => {
      const [px, py] = at([-15, 41.5]);
      k.add({ type: 'path', name: 'pauldron', underlay: true, mat: pal.leather, shade: 'sphere', d: smooth([[px - R(6.4), py + 2.6 * SY], [px - R(5), py - 2.6 * SY], [px, py - 3.8 * SY], [px + R(5.4), py - 2.4 * SY], [px + R(5.8), py + 1.6 * SY], [px + R(2), py + 3.6 * SY], [px - R(2.6), py + 3.2 * SY]]) });
      k.add({ type: 'rect', name: 'pauldron-lace', x: Math.round(px - R(3)), y: Math.round(py + SY), w: Math.round(R(5.4)), h: 1, ...flat(pal.leather, 2) });
      decals.push({ name: 'grime', part: 'pauldron', mat: 'leather', band: 2, shape: { type: 'ellipse', cx: px - R(2), cy: py + 1.6 * SY, rx: R(2.6), ry: 1.2 } });
    };
    const strap = () => k.add({ type: 'tube', name: 'strap', underlay: true, ...flat(pal.leather, 1), pts: pts([[-10, 40], [1, 43], [12, 46]]), w: R(2.2) });
    const trophy = (dx, y) => {
      const [tx, ty] = at([dx, y]);
      k.add({ type: 'tube', name: 'thong', ...flat(pal.leather, 2), pts: [[tx, ty - R(4)], [tx, ty - R(1.5)]], w: 1 });
      k.add({ type: 'path', name: 'trophy', underlay: true, mat: pal.hair, shade: 'sphere', d: smooth([[tx, ty - R(2.2)], [tx + R(2.2), ty - R(0.8)], [tx + R(1.6), ty + R(1.4)], [tx + R(0.8), ty + R(2.4)], [tx - R(0.8), ty + R(2.4)], [tx - R(1.6), ty + R(1.4)], [tx - R(2.2), ty - R(0.8)]]) });
      if (!back) for (const e of [-1, 1]) k.add({ type: 'rect', name: 'trophy-eye', x: Math.round(tx + e * R(0.9) - 0.5), y: Math.round(ty), w: 1, h: 1, color: 'outline' });
    };

    // ---- bowed legs, each one curved shape from hip through the knee to the ankle, broad feet
    P.feet.forEach((dy, i) => {
      const sd = i ? 1 : -1, lift = dy < 0 ? -2 : 0, fwd = dy > 0 ? 1 : 0;
      const hip = [k.baseCx + X(sd * 6), Y(57)], knee = [k.baseCx + X(sd * 10), Y(67) + lift / 2], ankle = [k.baseCx + X(sd * (7.5 + fwd)), Y(74.5) + lift];
      const name = i ? 'leg-r' : 'leg-l';
      k.add({ type: 'ellipse', name: `foot-${i}`, underlay: true, cx: ankle[0] + R(sd * 1.4) - R(1), cy: Y(76) + lift, rx: R(5.2), ry: 2.2, mat: PALE, shade: 'sphere' });
      k.add({ type: 'path', name, underlay: true, mat: PALE, shade: 'cyl', axis: 'y', d: limbPath(hip, knee, ankle, [[0, R(5.8)], [0.3, R(5.4)], [0.5, R(3.9)], [0.68, R(4.2)], [0.86, R(3.2)], [1, R(2.6)]], smooth) });
      if (!back) k.add({ type: 'path', name: 'kneecap', ...flat(pal.skin, 1), d: smooth([[knee[0] - sd * R(0.6) - R(1.6), knee[1] + 1.2], [knee[0] - sd * R(0.6), knee[1] - 1.4], [knee[0] - sd * R(0.6) + R(1.6), knee[1] + 1.2]]) });
      parts.rim.push(name); parts.ao.push(name);
    });
    // ---- hide loincloth, ragged at the hem
    k.add({ type: 'path', name: 'loincloth', underlay: true, mat: pal.leather, shade: 'cyl', axis: 'y', d: smooth([...pts([[-9, 55], [9, 55]]), ...pts([[8, 64], [4, 66], [1, 70], [-2, 66], [-6, 67], [-8.5, 63]], 0)]) });
    if (back) head();
    // ---- the pear torso, turned: shoulders sloping low off the neck, the near flank (screen left) fuller
    k.add({ type: 'path', name: 'body', underlay: true, mat: PALE, shade: 'linear', gain: 1.1, d: smooth(pts([
      [0, 34.5], [5.5, 35], [10.5, 37.5], [14, 41.5], [13, 47], [12, 53], [9.5, 59],
      [0, 60.5], [-10.5, 59], [-14, 53], [-15, 47], [-15.5, 41.5], [-11.5, 37.5], [-5.5, 35]])) });
    parts.rim.push('body'); parts.ao.push('body');
    if (!back) {
      // the pot belly hanging over the girdle, set toward the heading
      const [bx, by] = at([-2, 54]);
      k.add({ type: 'ellipse', name: 'belly', underlay: true, cx: bx, cy: by, rx: R(10.5), ry: 8.5 * SY, mat: PALE, shade: 'sphere', gain: 0.9 });
      parts.ao.push('belly');
      const [nx, ny] = at([-2.5, 56]);
      k.add({ type: 'rect', name: 'navel', x: Math.round(nx), y: Math.round(ny), w: 2, h: 1, ...flat(pal.skin, 1) });
      // three claw scars raked across the belly, and a stitched scar over the chest
      for (const o of [0, 2.4, 4.8]) { const [sx, sy] = at([3 + o * 0.4, 48 + o]); scar('belly', [[sx, sy], [sx + R(4.6), sy + 2.4], [sx + R(4.6), sy + 3.8], [sx, sy + 1.4]], 1); }
      strap();
      const g = pts([[-11.5, 59], [10.5, 59], [8.5, 64], [5, 62], [-1, 66], [-6, 62], [-9.5, 64]]);
      k.add({ type: 'path', name: 'girdle', underlay: true, mat: pal.hair, shade: 'cyl', axis: 'y', d: `M${g.map(p => p.join(' ')).join(' L')} Z` });
      trophy(7.5, 66.5);
      trophy(-6.5, 66);
      head();
      k.add({ type: 'tube', name: 'torc', underlay: true, mat: pal.hair, shade: 'cyl', pts: pts([[-8.5, 39.5], [-1, 42], [7.5, 39.5]]), w: R(2.4) });
      offArm(); clubArm(); pauldron();
    } else {
      const [spx, spy] = at([0.5, 40]);
      k.add({ type: 'rect', name: 'spine', x: Math.round(spx), y: Math.round(spy), w: 1, h: Math.round(15 * SY), ...flat(pal.skin, 1) });
      // old lash scars across the back
      for (const [x0, y0, x1, y1] of [[-9, 44, 4, 49], [-5, 50, 9, 46], [-10, 52, 1, 55]]) { const [ax, ay] = at([x0, y0]), [bx2, by2] = at([x1, y1]); scar('body', [[ax, ay], [bx2, by2], [bx2, by2 + 1], [ax, ay + 1]], 1); }
      const [blx, bly] = at([-10, 57]);
      k.add({ type: 'rect', name: 'belt', x: Math.round(blx), y: Math.round(bly), w: Math.round(R(19.5)), h: 2, ...flat(pal.leather, 1) });
      trophy(6.5, 64);
      strap();
      k.add({ type: 'path', name: 'mantle-hide', underlay: true, mat: pal.leather, shade: 'sphere', d: smooth(pts([[-11, 38], [-6, 35.5], [0, 35], [6, 35.5], [11, 38], [9, 41.5], [0, 40], [-9, 41.5]])) });
      for (const [dx, lean] of [[-8, -1.5], [-4, -0.5], [0, 0], [4, 0.5], [8, 1.5]]) {
        k.add({ type: 'tube', name: 'mantle', ...flat(pal.hair, dx <= 0 ? 0 : 1), pts: pts([[dx * 0.8, 36 + Math.abs(dx) * 0.3], [dx + lean, 40.5 + Math.abs(dx) * 0.15]]), w: R(2), w1: R(1.6) });
      }
      // long bones lashed upright to the mantle over the off shoulder (the back's own silhouette)
      for (const [x0, x1, y1] of [[8.5, 13.5, 27], [11, 17, 31]]) {
        k.add({ type: 'tube', name: 'mantle-bone', underlay: true, mat: pal.hair, shade: 'cyl', pts: pts([[x0, 40], [x1, y1]]), w: R(2.4), w1: R(2) });
        const [mx, my] = at([x1, y1]);
        k.add({ type: 'circle', name: 'mantle-knob', underlay: true, cx: mx, cy: my, r: R(1.8), mat: pal.hair, shade: 'sphere' });
      }
      clubArm(); offArm(); pauldron();
    }
  }, {
    height: H,
    proc: p => {
      let q = p.add('ao', { part: parts.ao }).add('rimLight', { part: parts.rim, side: 'away' });
      for (const d of decals) q = q.add('decal', d);
      return q;
    },
  });
}

// head and the club fist follow the drawing; eyes and mouth from the front; ground from the rig (unchanged)
export const anchors = ctx => {
  const G = geo(ctx), s = G.R(G.HS), v = G.SY * G.HS;
  const base = bipedAnchors(ctx, { height: H, headDy: 4, eyes: 1.4, hand: L => [L.L + L.X(1), L.waist + L.Y(1)] });
  const Lo = bipedLayout(ctx, H), A = armsOf(ctx), up = Lo.shoulder - (Lo.foot - Lo.Y(21)), back = Lo.back;
  const flip = ctx.facing === 'e' || ctx.facing === 'n', fx = x => { const p = Math.round(x); return flip ? Lo.w - 1 - p : p; };
  const { t, hy } = headAt(ctx, back, up), hx = Lo.cx + t;
  const T = G.top + G.R(4), y40 = G.Y(40), fy = A.f[1] >= 40 ? G.Y(A.f[1]) : y40 - (40 - A.f[1]) * (y40 - T) / 35;
  const out = { ...base, head: [fx(hx), Math.round(hy - 7 * v)], hand: [fx(Lo.cx + G.X(A.f[0])), Math.round(fy + up)] };
  delete out.eye; delete out.eye2; delete out.mouth;
  if (!back) { out.eye = [fx(hx - 4.2 * s), Math.round(hy - 1 * v)]; out.eye2 = [fx(hx + 0.6 * s), Math.round(hy - 1 * v)]; out.mouth = [fx(hx - 2 * s), Math.round(hy + 4.2 * v)]; }
  return out;
};
