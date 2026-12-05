// boss-grask-the-pale base.v5 (u1, SHAPE DRAFT, from base.v4) — Robert's redo note (wave 7, 2026-11-30): "Boxy head and
// tube limbs." Silhouette and form only: flat materials, no proc layers, no decals, no finish. Frame 64 x 80, height
// 4.6 m (74 px), feet on the pivot row as before (ground anchor unchanged).
// - Head: the square head and the rect crown band are gone. A lumpy egg skull, a narrow dome over a jaw that is wider
//   than the cranium and thrust toward the heading (the 3/4 turn), the brow a ledge; the horn crown is five bone horns
//   of uneven length standing on the skull's own curve and fanning outward, tied by a curved bone circlet.
// - Neck: the shoulders drop away from a thick neck column, so jaw, neck and trapezius read as three steps.
// - Arms: a deltoid cap, a fat upper arm narrowing to the elbow, a bony elbow knob on the outside and a Popeye forearm
//   swelling again below it, a big fist; the elbows bend outward and the fists hang lower (knuckles toward the knees).
// - Legs: a heavy thigh to a kneecap, the bowed calf swelling and narrowing to the ankle, a broad foot.
// - 3/4 turn in s and w (e, n mirror): head and belly set toward the heading, the far flank narrower.
// - Signature: the giant femur club, its twin knuckle heads larger; accent: a red rag knotted on the shaft; trophies: two
//   small skulls hung from the girdle (front) or the belt (back).
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'boss-grask-the-pale', pass: 'u1', notes: 'shape draft: egg skull with thrust jaw and neck, jointed muscled limbs, 3/4 turn', mirror: false, recolour: 'skin' };
const H = 4.6;

// The v3 drawing's measures (64 px tall at 3.6 m) mapped to the 74 px height: y about the feet row, x from the centre.
const v3px = 64, newPx = 74;
const geo = ctx => {
  const [w, h] = ctx.size, FY = h - 2, SY = newPx / v3px, SX = 1.1, HS = 1.2;
  return { FY, SY, SX, HS, Y: y => FY - (FY - y) * SY, X: dx => dx * SX, R: r => r * SX, top: Math.round(h * 0.06) };
};

// Per state and frame, in v3 pixels from the body centre (x) and absolute y: the club arm (shoulder fixed) as elbow,
// fist and club head; the off arm as elbow and fist. Elbows sit outside the shoulder-fist line so the arms bend.
const ARMS = {
  idle: [
    { e: [-20, 51], f: [-16, 63], c: [-24, 77], oe: [20, 51], of: [16, 63] },
    { e: [-20, 52], f: [-16, 64], c: [-24, 77], oe: [20, 52], of: [16, 64] },
  ],
  walk: [
    { e: [-20, 51], f: [-14, 62], c: [-21, 77], oe: [21, 50], of: [18, 61] },
    { e: [-20, 51], f: [-16, 63], c: [-24, 77], oe: [20, 51], of: [16, 63] },
    { e: [-21, 50], f: [-18, 61], c: [-26, 76], oe: [20, 51], of: [14, 62] },
    { e: [-20, 51], f: [-16, 63], c: [-24, 77], oe: [20, 51], of: [16, 63] },
  ],
  attack: [
    { e: [-22, 37], f: [-11, 29], c: [-22, 3], oe: [20, 50], of: [15, 59] },  // anticipation: club raised over the shoulder
    { e: [-23, 39], f: [-25, 33], c: [-28, 9], oe: [21, 49], of: [17, 58] }, // swing: coming over and out
    { e: [-22, 48], f: [-22, 59], c: [-27, 74], oe: [21, 51], of: [19, 61] }, // contact: slammed down beside the feet
    { e: [-21, 50], f: [-18, 62], c: [-24, 76], oe: [20, 51], of: [16, 63] }, // recovery
  ],
};
const armsOf = ctx => { const a = ARMS[ctx.state] ?? ARMS.idle; return a[(ctx.logical ?? ctx.frame) % a.length]; };
// the head turned toward the heading (screen left in s and w, mirrored for e and n), sunk forward of the shoulders
const headAt = (ctx, back, up) => { const G = geo(ctx); return { t: back ? -2 : -3, hy: G.Y(30) + up }; };
// the skull's top edge at head-unit x (where the horns stand)
const skullTop = dx => -9.4 + 0.11 * (dx - 0.5) * (dx - 0.5);

export function render(ctx) {
  const G = geo(ctx), { X, Y, R, SY, HS } = G;
  return biped(ctx, k => {
    const { pal, cx, P, back, smooth } = k, A = armsOf(ctx);
    const up = k.shoulder - (k.foot - k.Y(21)); // the bob
    const { t, hy } = headAt(ctx, back, up);
    const at = ([dx, y], dy = up) => [cx + X(dx), Y(y) + dy];
    const pts = (list, dy = up) => list.map(([dx, y]) => [cx + X(dx), Y(y) + dy]);
    const flat = (mat, band) => ({ mat, shade: 'flat', band });

    // one jointed arm: deltoid, upper arm to the elbow, elbow knob, forearm swelling below it, fist
    const limb = (sh, e, f, side) => {
      const ux = e[0] - sh[0], uy = e[1] - sh[1], ul = Math.hypot(ux, uy);
      k.add({ type: 'circle', name: 'deltoid', underlay: true, cx: sh[0] + side * R(1), cy: sh[1] + R(0.5), r: R(5), mat: pal.skin, shade: 'sphere' });
      k.add({ type: 'tube', name: 'upper-arm', underlay: true, mat: pal.skin, shade: 'sphere', gain: 0.6, pts: [sh, [sh[0] + ux * 0.45 + side * R(1.2), sh[1] + uy * 0.45], e], w: R(8.6), w1: R(5) });
      k.add({ type: 'circle', name: 'elbow', underlay: true, cx: e[0] + side * R(1.6) * Math.abs(uy / ul), cy: e[1] + R(1), r: R(2.6), mat: pal.skin, shade: 'flat', band: 1 });
      const fx = f[0] - e[0], fy = f[1] - e[1];
      k.add({ type: 'tube', name: 'forearm', underlay: true, mat: pal.skin, shade: 'sphere', gain: 0.6, pts: [e, [e[0] + fx * 0.35 + side * R(1), e[1] + fy * 0.35], f], w: R(7.6), w1: R(4.4) });
      k.add({ type: 'ellipse', name: 'fist', underlay: true, cx: f[0] + side * R(0.4), cy: f[1] + SY, rx: R(4.2), ry: 3.6 * SY, mat: pal.skin, shade: 'sphere' });
    };

    // ---- the club arm (screen left) with the femur club; from behind it goes first, behind the body
    const clubArm = () => {
      const T = G.top + R(4), y40 = Y(40), Ya = y => y >= 40 ? Y(y) : y40 - (40 - y) * (y40 - T) / 35;
      const atA = ([dx, y]) => [cx + X(dx), Ya(y) + up];
      const sh = at([-13, 39]), e = atA(A.e), f = atA(A.f);
      const c = [Math.max(cx + X(A.c[0]), R(8.6)), A.c[1] > 70 ? Y(A.c[1]) : Ya(A.c[1]) + up];
      const dir = [c[0] - f[0], c[1] - f[1]], len = Math.hypot(...dir), n = [dir[0] / len, dir[1] / len];
      const butt = [f[0] - n[0] * R(3), f[1] - n[1] * R(3)], mid = [f[0] + n[0] * len * 0.55 - n[1] * 1, f[1] + n[1] * len * 0.55 + n[0] * 1];
      k.add({ type: 'tube', name: 'club', underlay: true, ...flat(pal.hair, 0), shade: 'cyl', pts: [butt, mid, c], w: R(3.4), w1: R(6) });
      for (const m of [-1, 1]) k.add({ type: 'circle', name: 'femur-knob', underlay: true, cx: c[0] + m * R(3.6) + n[0], cy: c[1] + n[1] + 1, r: R(4.2), mat: pal.hair, shade: 'sphere' });
      k.add({ type: 'circle', name: 'femur-end', cx: f[0] - n[0] * R(3), cy: f[1] - n[1] * R(3), r: R(2.4), mat: pal.hair, shade: 'sphere' });
      // the bright accent: a red rag knotted round the shaft, its tails flicking out
      const r0 = [f[0] + n[0] * len * 0.62, f[1] + n[1] * len * 0.62];
      k.add({ type: 'path', name: 'rag', ...flat(pal.accent, 1), d: smooth([[r0[0] - n[1] * R(2.2), r0[1] + n[0] * R(2.2)], [r0[0] + n[1] * R(2.2), r0[1] - n[0] * R(2.2)], [r0[0] + n[1] * R(4) + n[0] * R(3), r0[1] - n[0] * R(4) + n[1] * R(3)], [r0[0] + n[1] * R(1) + n[0] * R(2.2), r0[1] + n[1] * R(2.2)]]) });
      limb(sh, e, f, -1);
    };
    const offArm = () => limb(at([13, 39]), at(A.oe), at(A.of), 1);

    // ---- the head: a lumpy egg, narrow dome over a wide underslung jaw thrust toward the heading
    const head = () => {
      const hx = cx + t, s = R(HS), v = SY * HS;
      const hp = list => list.map(([dx, dy]) => [hx + dx * s, hy + dy * v]);
      // the neck column under the jaw, into the shoulders
      k.add({ type: 'tube', name: 'neck', underlay: true, mat: pal.skin, shade: 'cyl', pts: [[hx + 1.5 * s, hy + 3 * v], [cx + X(0.5), Y(34) + up], [cx + X(1), Y(37) + up]], w: R(10), w1: R(14) });
      k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, shade: 'sphere', d: smooth(hp([
        [0, -9.6], [3.4, -8.6], [5.6, -5.6], [6.4, -1.4], [7.4, 2.8], [6.2, 6.4], [1.4, 8.2], [-3.8, 8], [-7.6, 5.6],
        [-8.6, 2], [-7.2, -1.2], [-7, -3.6], [-4.6, -7.6]])) });
      if (back) {
        // from behind: the lashed hair tail down the nape
        k.add({ type: 'tube', name: 'hair-tail', underlay: true, ...flat(pal.hair, 1), pts: [[hx + 1, hy - 1 * v], [hx + 1.5, hy + 3 * v], [hx + 0.5, hy + 9 * v]], w: 3 * s, w1: 1.8 * s });
      }
      // the horn crown: five bone horns of uneven length on the skull's curve, fanning outward, and a bone circlet
      for (const [dx, hgt, w, lean] of [[-5.2, 5.2, 2.6, -2.6], [-2.6, 7.4, 2.8, -1.2], [0.4, 6.4, 3, 0.3], [3, 7, 2.8, 1.4], [5.4, 4.6, 2.4, 2.6]]) {
        const by = hy + (skullTop(dx) + 1.6) * v, bx = hx + dx * s, tip = [bx + lean * s, by - hgt * SY];
        k.add({ type: 'path', name: 'horn', ...flat(pal.hair, dx <= 0 ? 0 : 1), d: `M${bx - (w / 2) * s} ${by} Q${bx - (w / 4) * s + lean * s * 0.2} ${by - hgt * SY * 0.6} ${tip[0]} ${tip[1]} Q${bx + (w / 4) * s + lean * s * 0.5} ${by - hgt * SY * 0.4} ${bx + (w / 2) * s} ${by} Z` });
      }
      k.add({ type: 'tube', name: 'circlet', ...flat(pal.hair, 1), pts: [-6, -3, 0.5, 4, 6.2].map(dx => [hx + dx * s, hy + (skullTop(dx) + 2.2) * v]), w: 2.4 });
      if (back) return;
      // the brow ledge, deep sockets with pale eyes, a bulb nose, the underbite with tusks
      k.add({ type: 'path', name: 'brow', ...flat(pal.skin, 1), d: smooth(hp([[-7.4, -2.6], [-5.6, -4.6], [-1, -4.2], [3.2, -4], [4.6, -2.4], [-1, -2.6]])) });
      for (const e of [-4.2, 0.6]) {
        const ex = Math.round(hx + e * s - 0.5), ey = Math.round(hy - 2.2 * v);
        k.add({ type: 'rect', name: 'socket', x: ex, y: ey, w: 2, h: 2, color: 'outline' });
        k.add({ type: 'rect', name: 'eye', x: ex + (e < 0 ? 1 : 0), y: ey + 1, w: 1, h: 1, color: 'glow.0' });
      }
      k.add({ type: 'ellipse', name: 'nose', cx: hx - 2.4 * s, cy: hy + 0.8 * v, rx: 1.6 * s, ry: 1.3 * v, ...flat(pal.skin, 1) });
      k.add({ type: 'path', name: 'mouth', color: 'outline', d: smooth(hp([[-7, 3.4], [-2, 4], [3.4, 3.4], [3.6, 3.9], [-2, 4.6], [-7, 4]])) });
      k.add({ type: 'path', name: 'jaw-line', ...flat(pal.skin, 2), d: smooth(hp([[-6.6, 6], [-2, 7.2], [3.6, 6.2], [3.6, 6.8], [-2, 7.8], [-6.6, 6.6]])) });
      for (const sd of [-5.4, 1.6]) k.add({ type: 'path', name: 'tusk', ...flat(pal.hair, 0), d: `M${hx + sd * s - 1} ${hy + 4 * v} L${hx + sd * s + (sd < 0 ? -0.6 : 0.6)} ${hy + 0.6 * v} L${hx + sd * s + 1} ${hy + 4 * v} Z` });
    };

    const pauldron = () => {
      const [px, py] = at([-14, 35]);
      k.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: px, cy: py, rx: R(7), ry: 4.5 * SY, mat: pal.leather, shade: 'sphere' });
      for (const [dx, dy, ln] of [[-5, -4, 4], [-1, -6.5, 6], [4, -5, 4.5]]) {
        const bx = px + R(dx), by = py + dy * SY;
        k.add({ type: 'path', name: 'spike', ...flat(pal.hair, dx < 0 ? 0 : 1), d: `M${bx - R(1.8)} ${by + 3 * SY} L${bx + R(dx * 0.3)} ${by - ln * SY} L${bx + R(1.8)} ${by + 3 * SY} Z` });
      }
    };
    const strap = () => k.add({ type: 'tube', name: 'strap', underlay: true, ...flat(pal.leather, 1), pts: pts([[-10, 39], [1, 42], [12, 45]]), w: R(2.4) });
    // a trophy skull hung on a thong: a round cranium over a narrower jaw
    const trophy = (dx, y) => {
      const [tx, ty] = at([dx, y]);
      k.add({ type: 'tube', name: 'thong', ...flat(pal.leather, 2), pts: [[tx, ty - R(4)], [tx, ty - R(1.5)]], w: 1 });
      k.add({ type: 'path', name: 'trophy', underlay: true, ...flat(pal.hair, 0), d: smooth([[tx, ty - R(2.2)], [tx + R(2.2), ty - R(0.8)], [tx + R(1.6), ty + R(1.4)], [tx + R(0.8), ty + R(2.4)], [tx - R(0.8), ty + R(2.4)], [tx - R(1.6), ty + R(1.4)], [tx - R(2.2), ty - R(0.8)]]) });
      if (!back) for (const e of [-1, 1]) k.add({ type: 'rect', name: 'trophy-eye', x: Math.round(tx + e * R(0.9) - 0.5), y: Math.round(ty), w: 1, h: 1, color: 'outline' });
    };

    // ---- bowed, jointed legs: a heavy thigh to the kneecap, the calf swelling then narrowing to the ankle, broad feet
    P.feet.forEach((dy, i) => {
      const sd = i ? 1 : -1, lift = dy < 0 ? -2 : 0, fwd = dy > 0 ? 1 : 0;
      const hip = [k.baseCx + X(sd * 6), Y(58)], knee = [k.baseCx + X(sd * 10), Y(67) + lift / 2], ankle = [k.baseCx + X(sd * (7.5 + fwd)), Y(74.5) + lift];
      k.add({ type: 'tube', name: 'thigh', underlay: true, mat: pal.skin, shade: 'sphere', gain: 0.6, pts: [hip, [hip[0] + sd * R(2.4), (hip[1] + knee[1]) / 2], knee], w: R(11.4), w1: R(7) });
      k.add({ type: 'tube', name: 'calf', underlay: true, mat: pal.skin, shade: 'sphere', gain: 0.6, pts: [knee, [knee[0] + sd * R(1.2), knee[1] + (ankle[1] - knee[1]) * 0.4], ankle], w: R(8.4), w1: R(5) });
      k.add({ type: 'circle', name: 'kneecap', cx: knee[0] - sd * R(0.6), cy: knee[1], r: R(2.6), ...flat(pal.skin, 1) });
      k.add({ type: 'ellipse', name: 'foot', underlay: true, cx: ankle[0] + R(sd * 1.4) - R(1), cy: Y(76) + lift, rx: R(5.4), ry: 2.2, mat: pal.skin, shade: 'sphere' });
    });
    // ---- hide loincloth, ragged at the hem
    k.add({ type: 'path', name: 'loincloth', underlay: true, ...flat(pal.leather, 1), d: smooth([...pts([[-9, 55], [9, 55]]), ...pts([[8, 64], [4, 66], [1, 70], [-2, 66], [-6, 67], [-8.5, 63]], 0)]) });
    if (back) head();
    // ---- the pear torso, turned: shoulders dropping from the neck, the near flank (screen left) fuller than the far one
    k.add({ type: 'path', name: 'body', underlay: true, mat: pal.skin, shade: 'linear', gain: 1.1, d: smooth(pts([
      [0, 32.5], [6, 32], [11.5, 34.5], [14.5, 40], [13, 47], [12, 53], [9.5, 59],
      [0, 60.5], [-10.5, 59], [-14, 53], [-15, 47], [-16, 40], [-12.5, 34.5], [-6, 32]])) });
    if (!back) {
      // the pot belly hanging over the girdle, set toward the heading
      const [bx, by] = at([-2, 54]);
      k.add({ type: 'ellipse', name: 'belly', underlay: true, cx: bx, cy: by, rx: R(10.5), ry: 8.5 * SY, mat: pal.skin, shade: 'sphere', gain: 0.9 });
      const [nx, ny] = at([-2.5, 55.5]);
      k.add({ type: 'rect', name: 'navel', x: Math.round(nx), y: Math.round(ny), w: 2, h: 1, ...flat(pal.skin, 2) });
      strap();
      const g = pts([[-11.5, 59], [10.5, 59], [8.5, 64], [5, 62], [-1, 66], [-6, 62], [-9.5, 64]]);
      k.add({ type: 'path', name: 'girdle', underlay: true, ...flat(pal.hair, 1), d: `M${g.map(p => p.join(' ')).join(' L')} Z` });
      trophy(7.5, 66.5);
      trophy(-6.5, 66);
      head();
      // the bone torc over the collarbones
      k.add({ type: 'tube', name: 'torc', ...flat(pal.hair, 0), pts: pts([[-9.5, 38.5], [-1, 41], [8.5, 38.5]]), w: R(2.6) });
      offArm(); clubArm(); pauldron();
    } else {
      // from behind: the spine's groove, the belt with a hung skull, the bone mantle over the shoulder humps
      const [spx, spy] = at([0.5, 38]);
      k.add({ type: 'rect', name: 'spine', x: Math.round(spx), y: Math.round(spy), w: 1, h: Math.round(17 * SY), ...flat(pal.skin, 2) });
      const [blx, bly] = at([-10, 57]);
      k.add({ type: 'rect', name: 'belt', x: Math.round(blx), y: Math.round(bly), w: Math.round(R(19.5)), h: 2, ...flat(pal.leather, 1) });
      trophy(6.5, 64);
      strap();
      k.add({ type: 'path', name: 'mantle-hide', underlay: true, ...flat(pal.leather, 2), d: smooth(pts([[-11, 36], [-6, 33], [0, 32.5], [6, 33], [11, 36], [9, 39.5], [0, 38], [-9, 39.5]])) });
      for (const [dx, lean] of [[-8, -1.5], [-4, -0.5], [0, 0], [4, 0.5], [8, 1.5]]) {
        k.add({ type: 'tube', name: 'mantle', ...flat(pal.hair, dx <= 0 ? 0 : 1), pts: pts([[dx * 0.8, 33.5 + Math.abs(dx) * 0.3], [dx + lean, 38.5 + Math.abs(dx) * 0.15]]), w: R(2.2), w1: R(1.7) });
      }
      // long bones lashed upright to the mantle over the off shoulder, standing clear of it (the back's own silhouette)
      for (const [x0, x1, y1] of [[8.5, 13.5, 26], [11, 17, 30]]) {
        k.add({ type: 'tube', name: 'mantle-bone', underlay: true, ...flat(pal.hair, 1), pts: pts([[x0, 38], [x1, y1]]), w: R(2.4), w1: R(2) });
        const [mx, my] = at([x1, y1]);
        k.add({ type: 'circle', name: 'mantle-knob', underlay: true, cx: mx, cy: my, r: R(1.8), ...flat(pal.hair, 0) });
      }
      clubArm(); offArm(); pauldron();
    }
  }, { height: H });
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
  if (!back) { out.eye = [fx(hx - 4.2 * s), Math.round(hy - 1.2 * v)]; out.eye2 = [fx(hx + 0.6 * s), Math.round(hy - 1.2 * v)]; out.mouth = [fx(hx - 2 * s), Math.round(hy + 4 * v)]; }
  return out;
};
