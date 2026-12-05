// boss-old-mawkin base.v8 (x2, from base.v7) — the one retry after the blind review of base.v7 (blind 5: "a stone golem
// or mech, not an organic pelted beast"; front and back "a column neck with two fins"; moss as noise). Rig ('large'),
// 64 x 80 frame, ground row 77 and the animation contract (states, frames, facings, anchors) are unchanged.
// 1. One continuous hunched body: the trunk is now ONE union shape (haunch, waist, chest and a raised shoulder hump, the
//    hump the highest point), shaded once as a whole mass from the up-left light (no per-segment pillow), with a ragged
//    shaggy pelt edge (tufts swept back along the back, drooping under the belly) and the bone spines kept on the hump.
//    Each leg is one tapering tube (round top, narrowing to the ankle) merged with its clawed paw and shaded once, and
//    the tail and every neck are one tube each — no inner outline across a leg, the body or a neck; ink only where a
//    near part overlaps a far one. Belly scutes (the row of boxes) are gone; the belly is rounded into the mass.
// 2. Front and back: the great head hangs forward and low between the shoulders (its neck reaches ahead, not up), the
//    stance is wider (fore paws splayed, broader shoulders), the side necks are short and thick; in the front view the
//    side heads face the viewer with an eye pair and an open jaw, in the back view they turn outward in profile with an
//    eye and an open jaw. The front slam rears the great head above the hump, then drives it down and out to the side.
// 3. Moss: three drooping lichen clusters along the back (shoulders/neck bases, mid-back, haunch) in the light moss tone
//    with a darker under-edge, and a matted chest shape in front — no specks or flecks.
// Kept: the stump, the horns (one broken), the trophy skulls, the glowing eyes and maw as the one bright accent.
export const meta = { brief: 'boss-old-mawkin', pass: 'x2', recolour: 'grass', notes: 'Old Mawkin: an ancient moss hydra, a huge shaggy hunched beast with a towering spined shoulder hump, one great scarred head with a broken horn hung low and forward, two short-necked side heads and a blunt stump, lichen draped on its back, clawed paws, a tail on the ground — drawn at 3.9 m' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  wings: { type: 'toggle', default: false },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1 },
};

// rig height in frame units: the brief's 3.9 m (62 px) on a 64 px frame
const RIG_H = 37, SPINE = 0.7, BARREL = 0.46, SHIFT = 1;

// Geometry shared by render() and anchors(): every point is laid out in the body's own frame — f ahead of the spine's
// middle, s to the side, hgt above the ground — and projected through the rig, so every facing shows the same beast.
function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { size: [w, h], height: U(RIG_H), ground,
    proportions: { spine: SPINE, tail: 0.3, leg_up: 0.21, leg_lo: 0.2, neck: 0.5, barrel: BARREL } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const sp = rig.lengths.spine, spineH = (sk.spine[0][1] + sk.spine[1][1]) / 2;
  const lunge = P.at('spine', 0.5)[0] - rig.pose('idle', 0).at('spine', 0.5)[0];
  const rearing = ctx.state === 'attack' && (ctx.frame ?? 0) % 4 === 1;
  const shift = Math.round(SHIFT * sx - lunge * (rearing ? 1.3 : 0.8));
  const B = (f, s = 0, hgt = spineH) => { const q = P.at('spine', 0.5, f, s, hgt - spineH); return [q[0] + shift, q[1]]; };
  const D = (f, s = 0) => f * front + s * sx;
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0;
  // the slam: 0 rest, <0 rearing back, 1 the strike
  const k = atk ? [0, -0.7, 1, 0.4][fr % 4] : 0;
  const rest = rig.pose('idle', 0), e0 = rest.end('neck'), e1 = P.end('neck');
  const dv = atk ? [0, 0] : [e1[0] - e0[0], e1[1] - e0[1]];
  const nk = ctx.params?.neck ?? 1, hf = sp / 2;
  // the great neck: thick, from the chest forward and only a little up — the head hangs low and ahead, below the hump
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const restN = [[hf - U(2), 0, spineH + U(3)], [hf + U(4), 0, spineH + U(6)], [hf + U(7), 0, spineH + U(6) * nk], [hf + U(10), 0, spineH + U(3) * nk]];
  const hitN = [[hf - U(2), 0, spineH + U(3)], [hf + U(4), U(3), spineH + U(3)], [hf + U(8), U(7), spineH - U(1)], [hf + U(11), U(11), U(15)]];
  const backN = [[hf - U(2), 0, spineH + U(3)], [hf + U(3), 0, spineH + U(10)], [hf + U(4), 0, spineH + U(17)], [hf + U(6), 0, spineH + U(23)]];
  const gN = restN.map((p, i) => k >= 0 ? lerp(p, hitN[i], k * (i / 3)) : lerp(p, backN[i], -k * (i / 3)));
  const gPts = gN.map(([f, s, hg], i) => { const q = B(f, s, hg); return [q[0] + dv[0] * i / 3, q[1] + dv[1] * i / 3]; });
  const skull = gPts[3], hr = U(7);
  const near = front > 0.3, backView = front < -0.3, sideView = side > 0.5;
  const ey = skull[1] - hr * 0.15 + (k > 0.5 ? U(1) : 0);
  const eyes = near ? [-1, 1].map(j => Math.round(skull[0] + j * hr * 0.45)) : sideView ? [Math.round(skull[0] + sx * hr * 0.35)] : [];
  const mouth = (sideView ? [skull[0] + sx * hr * 1.3, skull[1] + hr * 0.45] : [skull[0], skull[1] + hr * 0.75]).map(Math.round);
  return { w, h, U, rig, P, sk, sx, front, side, ground, sp, spineH, B, D, k, atk, fr, dv, gN, gPts, skull, hr, near, backView, sideView, eyes, eyeY: Math.round(ey), mouth, shift };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide];
  const { U, P, sx, front, side, sp, spineH, B, D, k, skull, hr, near, backView, sideView, dv } = L;
  const hf = sp / 2, pieces = [], put = (z, g) => pieces.push({ z, g });
  const decals = { moss: [], mossDark: [], skulls: [], sockets: [], scars: [], teeth: [], nostrils: [], cut: [], core: [], underbelly: [] };
  const ell = (c, rx, ry) => ({ type: 'ellipse', cx: c[0], cy: c[1], rx, ry });
  const quad = (a, b, r0, r1 = r0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return { type: 'poly', pts: [[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]] }; };
  const tube = (pts, w0, w1) => ({ type: 'tube', pts, w: w0, w1 });
  // shaggy pelt: small tufts round an ellipse's arc (screen angles, y down), swept back (side views) or hanging (belly)
  const back = sideView ? -sx : 0;
  const tufts = (c, rx, ry, a0, a1, len, hang) => {
    const out = [], step = U(3.2) / ((rx + ry) / 2);
    for (let a = a0; a <= a1 + 1e-6; a += step) {
      const ca = Math.cos(a), sa = Math.sin(a), p = [c[0] + rx * ca, c[1] + ry * sa];
      let n = [ca / rx, sa / ry]; const nl = Math.hypot(...n) || 1; n = [n[0] / nl, n[1] / nl];
      const t = [-n[1], n[0]], l = len * (0.75 + 0.5 * ((Math.round(a * 37) % 3) / 2));
      const tip = hang ? [p[0] + n[0] * l * 0.4 + back * U(0.6), p[1] + l] : [p[0] + n[0] * l + back * l * 0.7, p[1] + n[1] * l * 0.8];
      out.push({ type: 'poly', pts: [[p[0] + t[0] * U(1.7) - n[0] * U(1.2), p[1] + t[1] * U(1.7) - n[1] * U(1.2)], tip, [p[0] - t[0] * U(1.7) - n[0] * U(1.2), p[1] - t[1] * U(1.7) - n[1] * U(1.2)]] });
    }
    return out;
  };
  const deg = Math.PI / 180;

  // ---- legs: one tapering tube each (round thigh top, knee, narrow ankle) merged with a broad clawed paw
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const fore = e[0] === 'F', kk = e[1] === 'L' ? -1 : 1;
    const hip0 = P.start(`leg${e}_up`), f0 = P.end(`leg${e}_lo`);
    // a wide stance: fore paws splay well out, hind paws a little; in side views the paws stay under the hips
    const fs = (fore ? U(5) : U(3)) * kk;
    const hip = [hip0[0] + L.shift - (fore ? U(2) : 0) * kk * front, hip0[1]];
    const foot = [f0[0] + L.shift - fs * front, f0[1] + 0.3 * fs * sx];
    const fw = fore ? -1 : 1;  // fore elbow points back, hind knee forward
    const kn = [(hip[0] + foot[0]) / 2 + fw * U(3) * sx - kk * U(1.5) * front, hip[1] + (foot[1] - hip[1]) * 0.45];
    const ankle = [foot[0] - fw * U(0.6) * sx, foot[1] - U(2.4)];
    const pad = [foot[0] + U(1.2) * sx, foot[1] - U(0.6)];
    const z = D(fore ? hf * 0.8 : -hf * 0.8, kk * U(9)) - U(4);
    const claws = (sideView ? [0, 1] : [-1, 0, 1]).map(j => {
      const c = sideView ? [pad[0] + sx * U(3.4), pad[1] + U(0.6) - j * U(1.2)] : [pad[0] + j * U(1.8), pad[1] + U(1.4)];
      return { type: 'rect', name: 'claw', x: Math.round(c[0]), y: Math.round(c[1]) - 1, w: 1, h: 2, color: 'skin.0' };
    });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'union', name: 'leg', mat: hide, shade: 'cyl', shapes: [
        tube([hip, kn, ankle], fore ? U(10) : U(10.5), U(3.4)),
        { type: 'ellipse', cx: pad[0], cy: pad[1], rx: U(3.4) + side * U(0.6), ry: U(1.7) },
      ] },
      ...claws,
    ] });
  }

  // ---- tail: one tube, down off the haunch, lying along the ground and curling to the beast's left
  const sw = Math.sin((ctx.t ?? 0) * Math.PI * 2) * U(1);
  const tl = [[-hf + U(1), 0, spineH + U(1)], [-hf - U(5), -U(1), spineH - U(7)], [-hf - U(8), -U(2), U(4)],
    [-hf - U(10), -U(6), U(2.5)], [-hf - U(9), -U(11), U(2)], [-hf - U(6), -U(15), U(2)]].map(([f, sd, hg], i) => B(f, sd + (i ? sw * i / 4 : 0), hg));
  put(D(-hf - U(6), -U(6)) - 0.5, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'union', name: 'tail', mat: hide, shade: 'sphere', shapes: [tube(tl, U(9), U(1.4)), ...tufts(tl[1], U(3), U(3), -150 * deg, -60 * deg, U(2), false)] }] });

  // ---- trunk: ONE mass — haunch, waist, chest and the high shoulder hump — with a ragged pelt edge, shaded as a whole
  const chest = B(hf * 0.42, 0, spineH + U(1)), haunch = B(-hf * 0.5, 0, spineH), waist = B(-hf * 0.05, 0, spineH);
  const hump = B(hf * 0.22, 0, spineH + U(14));
  const crx = U(17) - side * U(5), cry = U(9.5), hrx = U(15) - side * U(5.5), hry = U(8.5), hux = U(15) - side * U(5), huy = U(11);
  const wings = prm.wings ? [-1, 1].map(j => { const b = B(hf * 0.2, j * U(5), spineH + U(6)), t = B(0, j * U(12), spineH + U(22)); return { type: 'path', name: 'wing', d: `M${b[0] - U(4)} ${b[1]} L${t[0]} ${t[1]} L${b[0] + U(6)} ${b[1] + U(3)} Z`, mat: pal.leather, shade: 'flat', band: 1 }; }) : [];
  const pelt = [
    ...tufts(hump, hux, huy, -170 * deg, -10 * deg, U(3.4), false),
    ...tufts(haunch, hrx, hry, -160 * deg, -40 * deg, U(2.2), false),
    ...tufts(chest, crx, cry, 30 * deg, 150 * deg, U(3.4), true),
    ...tufts(haunch, hrx, hry, 30 * deg, 150 * deg, U(3), true),
    ...tufts(waist, U(9), U(8), 50 * deg, 130 * deg, U(2.4), true),
    ...(sideView ? [] : [...tufts(chest, crx, cry, -10 * deg, 30 * deg, U(2.2), true), ...tufts(chest, crx, cry, 150 * deg, 190 * deg, U(2.2), true)]),
  ];
  put(0, { type: 'group', name: 'body', underlay: true, children: [
    ...wings,
    { type: 'union', name: 'torso', mat: hide, shade: 'sphere', shapes: [
      ell(haunch, hrx, hry), ell(waist, U(9), U(8)), ell(chest, crx, cry), ell(hump, hux, huy), ...pelt,
    ] },
  ] });
  // under the belly the hair hangs darker (the belly swap colours it)
  if (!backView) decals.underbelly.push(...[haunch, waist, chest].map((c, i) => ell([c[0], c[1] + [hry, U(8), cry][i] * 0.85], [hrx, U(9), crx][i] * 0.8, U(1.6))));

  // spine ridge: a double row of bone spikes along the hump and back, leaning back, tallest over the shoulders
  const ridge = [];
  for (let j = 0; j < 5; j++) for (const r of [-1, 1]) {
    if (backView && j >= 3 || near && j >= 2) continue;
    const f = hf * (0.5 - j * 0.24) + (r > 0 ? U(1.2) : 0), ht = [4, 5.5, 5, 4, 3][j] - (r > 0 ? 1 : 0), lean = backView || near ? 1.1 : 0.6;
    const hb = spineH + U([22, 23, 18, 11, 8][j]);
    const b = B(f, r * U(1.6), hb), t = B(f - U(2), r * U(1.6) + r * U(ht * lean), hb + U(ht));
    const lit = sideView ? r * sx < 0 : (t[0] < b[0]);
    ridge.push({ type: 'path', name: 'ridge', d: `M${b[0] - U(1.5)} ${b[1] + U(1.5)} L${t[0]} ${t[1]} L${b[0] + U(1.5)} ${b[1] + U(1.5)} Z`, mat: lit ? pal.skin : pal.hair, shade: 'flat', band: lit ? 0 : 1 });
  }
  put(0.5, { type: 'group', name: 'ridge', underlay: true, children: ridge });

  // moss: three drooping lichen clusters along the back — a light body, scalloped hanging lobes, a darker under-edge
  const cluster = (c, rw, rh) => {
    const sh = [[-1, 0.1], [-0.75, -0.6], [-0.3, -0.95], [0.2, -1], [0.7, -0.7], [1, 0], [0.85, 0.75], [0.6, 0.25], [0.35, 1.25], [0.1, 0.35], [-0.2, 1], [-0.45, 0.3], [-0.75, 0.8]];
    const pts = sh.map(([x, y]) => [c[0] + x * rw, c[1] + y * rh]);
    decals.mossDark.push({ type: 'poly', pts: pts.map(([x, y]) => [x, y + U(1.2)]) });
    decals.moss.push({ type: 'poly', pts });
  };
  const clusters = backView ? [[0.25, -6, 15, 5, 3], [0.25, 7, 13, 4.5, 2.8], [-0.45, 0, 6, 5, 2.6]]
    : near ? [[0.3, -9, 12, 4.5, 2.6], [0.3, 9, 13, 4.5, 2.6], [0.45, -3, 17, 5.5, 3]]
    : [[0.34, 0, 14, 5.5, 3], [-0.18, 0, 7.5, 4.5, 2.6], [-0.64, 0, 5.5, 4, 2.4]];
  for (const [f, sd, hg, rw, rh] of clusters) cluster(B(hf * f, U(sd), spineH + U(hg)), U(rw), U(rh));
  // the matted chest: a ragged mat of moss and filth hanging from the chest between the fore legs (front view)
  if (near) {
    const c = B(hf * 0.75, 0, spineH - U(4));
    const mat = { type: 'poly', pts: [[c[0] - U(7), c[1] - U(3)], [c[0] + U(7), c[1] - U(3)], [c[0] + U(6), c[1] + U(1)], [c[0] + U(4), c[1] + U(4)], [c[0] + U(2), c[1] + U(2)], [c[0], c[1] + U(5.5)], [c[0] - U(2), c[1] + U(2)], [c[0] - U(4), c[1] + U(4)], [c[0] - U(6), c[1] + U(1)]] };
    decals.mossDark.push({ ...mat, pts: mat.pts.map(([x, y]) => [x, y + U(1)]) });
    decals.moss.push(mat);
  }
  // trophy skulls caught in the moss: bone domes with dark sockets
  const trophies = backView ? [[-0.4, -7, 6]] : near ? (k !== 0 ? [] : [[0.3, 12, 4]]) : [[-0.12, 0, 4.5]];
  for (const [f, sd, hg] of trophies) {
    const c = B(hf * f, U(sd), spineH + U(hg));
    decals.skulls.push(ell(c, U(1.8), U(1.5)), { type: 'rect', x: Math.round(c[0]) - 1, y: Math.round(c[1] + U(1)), w: 3, h: 1 });
    decals.sockets.push({ type: 'rect', x: Math.round(c[0]) - 1, y: Math.round(c[1]), w: 1, h: 1 }, { type: 'rect', x: Math.round(c[0]) + 1, y: Math.round(c[1]), w: 1, h: 1 });
  }

  // ---- heads
  // a wedge head (profile) at c facing screen direction d (unit), size hs; open 0..1 drops the jaw
  const wedge = (pre, c, d, hs, open = 0, mawCol = 'glow.1') => {
    const n = [-d[1], d[0]], up = n[1] < 0 ? n : [-n[0], -n[1]], dn = [-up[0], -up[1]];
    const P2 = (a, b) => [c[0] + d[0] * a + up[0] * b, c[1] + d[1] * a + up[1] * b];
    const snout = { type: 'poly', name: `${pre}snout`, pts: [P2(-hs * 0.2, hs * 0.75), P2(hs * 1.9, hs * 0.25), P2(hs * 2, -hs * 0.15), P2(hs * 0.2, -hs * 0.35)], mat: hide, shade: 'flat', band: 1 };
    const ja = open * 0.8, jdir = [d[0] * Math.cos(ja) + dn[0] * Math.sin(ja), d[1] * Math.cos(ja) + dn[1] * Math.sin(ja)];
    const J = (a, b) => [c[0] + jdir[0] * a + dn[0] * b, c[1] + jdir[1] * a + dn[1] * b];
    const jaw = { type: 'poly', name: `${pre}jaw`, pts: [J(-hs * 0.1, hs * 0.15), J(hs * 1.65, hs * 0.2), J(hs * 1.5, hs * 0.55), J(hs * 0.1, hs * 0.75)], mat: hide, shade: 'flat', band: 2 };
    const maw = open > 0.2 ? [{ type: 'poly', name: `${pre}maw`, pts: [P2(hs * 0.2, -hs * 0.2), P2(hs * 1.9, -hs * 0.1), J(hs * 1.6, hs * 0.25), J(0, hs * 0.3)], color: mawCol }] : [];
    return { parts: [...maw, jaw, { type: 'union', name: `${pre}skull`, mat: hide, shade: 'sphere', shapes: [{ type: 'ellipse', cx: c[0], cy: c[1], rx: hs, ry: hs * 0.85 }] }, snout], P2, J };
  };
  // a head seen face-on: brow, a muzzle below it, an open jaw with a dark mouth
  const faceHead = (pre, c, hs, open, mawCol) => {
    const parts = [];
    if (open > 0.2) parts.push({ type: 'ellipse', name: `${pre}maw`, cx: c[0], cy: c[1] + hs * 0.8, rx: hs * 0.6, ry: hs * 0.45, color: mawCol });
    parts.push({ type: 'ellipse', name: `${pre}jaw`, cx: c[0], cy: c[1] + hs * (open > 0.2 ? 1.2 : 0.85), rx: hs * 0.62, ry: hs * 0.32, mat: hide, shade: 'flat', band: 2 });
    parts.push({ type: 'ellipse', name: `${pre}skull`, cx: c[0], cy: c[1] - hs * 0.1, rx: hs * 1.05, ry: hs * 0.8, mat: hide, shade: 'sphere' });
    parts.push({ type: 'ellipse', name: `${pre}snout`, cx: c[0], cy: c[1] + hs * 0.4, rx: hs * 0.62, ry: hs * 0.38, mat: hide, shade: 'flat', band: 1 });
    return parts;
  };
  const sideEyes = [];
  // the side necks: short and thick, out of the shoulders, unequal (left lower and reaching, right higher)
  const sideNecks = [
    { name: 'neckL', s: -1, pts: [[hf - U(1), -U(7), spineH + U(5)], [hf + U(3), -U(13), spineH + U(9)], [hf + U(6), -U(17), spineH + U(9)]], w: [U(8), U(6)], hs: U(4.8), follow: 0.6 },
    { name: 'neckR', s: 1, pts: [[hf - U(3), U(6), spineH + U(7)], [hf - U(1), U(12), spineH + U(14)], [hf + U(3), U(16), spineH + U(16)]], w: [U(7.5), U(5.6)], hs: U(4.6), follow: 0.8 },
  ];
  for (const n of sideNecks) {
    const lunge = n.s > 0 && k > 0 ? k : 0, rear = n.s > 0 && k < 0 ? -k : 0;
    const pts = n.pts.map(([f, sd, hg], i) => { const t = i / 2, q = B(f + U(6) * lunge * t - U(2) * rear * t, sd + U(2) * lunge * t, hg - U(8) * lunge * t + U(3) * rear * t); return [q[0] + dv[0] * n.follow * t, q[1] + dv[1] * n.follow * t]; });
    const zz = D(hf + U(4), n.s * U(12));
    const hc = pts[2], open = Math.max(lunge, sideView ? 0 : 0.6);
    let parts;
    if (sideView) {
      // profile: the head points ahead and a little down
      const d = [sx * 0.85, 0.5 * (n.s > 0 ? 0.6 : 1)], dl = Math.hypot(...d);
      const hd = wedge('side', hc, [d[0] / dl, d[1] / dl], n.hs, lunge, 'glow.1');
      parts = hd.parts;
      if (n.s * sx * -1 < 0 || true) sideEyes.push(hd.P2(n.hs * 0.3, n.hs * 0.35));
    } else if (near) {
      // front: the head faces the viewer, an eye pair over an open jaw
      parts = faceHead('side', hc, n.hs, open, 'hair.2');
      sideEyes.push([hc[0] - n.hs * 0.45, hc[1] - n.hs * 0.15], [hc[0] + n.hs * 0.45, hc[1] - n.hs * 0.15]);
    } else {
      // back: the heads turn outward in profile, an eye and an open jaw
      const d = [n.s * (pts[2][0] > pts[0][0] ? 1 : -1) * 0.9, 0.35], dl = Math.hypot(...d), dd = [d[0] / dl, d[1] / dl];
      const hd = wedge('side', hc, dd, n.hs, 0.6, 'hair.2');
      parts = hd.parts;
      sideEyes.push(hd.P2(n.hs * 0.3, n.hs * 0.35));
    }
    put(zz, { type: 'group', name: n.name, underlay: true, children: [
      { type: 'union', name: 'sideneck', mat: hide, shade: 'cyl', shapes: [tube(pts.slice(0, 2).concat([[(pts[1][0] + hc[0]) / 2, (pts[1][1] + hc[1]) / 2]]), n.w[0], n.w[1])] },
      ...parts] });
  }
  // the stump: a short, blunt severed neck on the shoulder line between the great neck and the left neck
  const st0 = B(hf - U(2), -U(8), spineH + U(9)), st1 = B(hf - U(1), -U(10), spineH + U(14));
  // in the side views the stump stands out of the shoulder in front of the hump, so it reads in every facing but the back
  const stD = sideView ? 0.6 : D(hf - U(2), -U(9));
  put(stD, { type: 'group', name: 'stump', underlay: true, children: [
    { type: 'capsule', name: 'stump', a: st0, b: st1, r: U(3.8), r1: U(3.4), mat: hide, shade: 'cyl' },
    { type: 'ellipse', name: 'stumpcap', cx: st1[0], cy: st1[1] - U(0.4), rx: U(3.4), ry: U(1.8), mat: hide, shade: 'flat', band: 0 },
  ] });
  const stumpSeen = !backView && !(sideView && k < 0);
  if (stumpSeen) decals.cut.push(ell([st1[0], st1[1] - U(0.4)], U(2.6), U(1.2)));
  if (stumpSeen) decals.core.push({ type: 'rect', x: Math.round(st1[0]) - 1, y: Math.round(st1[1] - U(0.6)), w: 2, h: 1 });

  // ---- the great neck and head
  const g = L.gPts, gd = D(hf + U(8), 0) + (backView ? -U(30) : 0) + (k > 0.5 && sideView ? U(20) : 0) + 0.2;
  const open = k > 0.5 ? 1 : 0;
  const head = [];
  if (sideView) {
    const ga = k > 0 ? 0.35 + 0.8 * k : 0.35 - 0.4 * k;
    const d = [sx * Math.cos(ga), Math.sin(ga)];
    const hd = wedge('', skull, d, hr * 0.95, open);
    head.push(...hd.parts);
    decals.scars.push(quad(hd.P2(-hr * 0.4, hr * 0.7), hd.P2(hr * 0.5, hr * 0.1), U(0.5)));
    decals.nostrils.push({ type: 'rect', x: Math.round(hd.P2(hr * 1.4, hr * 0.2)[0]), y: Math.round(hd.P2(hr * 1.4, hr * 0.2)[1]), w: 1, h: 1 });
    if (open) for (const a of [0.7, 1.1, 1.5]) { const q = hd.J(hr * a, hr * 0.2); decals.teeth.push({ type: 'rect', x: Math.round(q[0]), y: Math.round(q[1]) - 1, w: 1, h: 1 }); }
  } else if (!backView) {
    const dy = k > 0.5 ? U(1) : 0;
    head.push({ type: 'ellipse', name: 'skull', cx: skull[0], cy: skull[1] - U(1), rx: hr * 1.1, ry: hr * 0.85, mat: hide, shade: 'sphere' });
    if (open) head.push({ type: 'ellipse', name: 'maw', cx: skull[0], cy: skull[1] + hr * 0.75 + dy, rx: hr * 0.7, ry: hr * 0.45, color: 'glow.1' });
    head.push({ type: 'ellipse', name: 'jaw', cx: skull[0], cy: skull[1] + hr * (open ? 1.1 : 0.8) + dy, rx: hr * 0.75, ry: hr * 0.38, mat: hide, shade: 'flat', band: 2 });
    head.push({ type: 'ellipse', name: 'snout', cx: skull[0], cy: skull[1] + hr * 0.4, rx: hr * 0.68, ry: hr * 0.42, mat: hide, shade: 'flat', band: 1 });
    decals.nostrils.push({ type: 'rect', x: Math.round(skull[0]) - 2, y: Math.round(skull[1] + hr * 0.45), w: 1, h: 1 }, { type: 'rect', x: Math.round(skull[0]) + 1, y: Math.round(skull[1] + hr * 0.45), w: 1, h: 1 });
    decals.scars.push(quad([skull[0] - hr * 0.9, skull[1] - hr * 0.7], [skull[0] - hr * 0.1, skull[1] + hr * 0.1], U(0.5)));
    if (open) for (const j of [-0.4, 0, 0.4]) decals.teeth.push({ type: 'rect', x: Math.round(skull[0] + j * hr), y: Math.round(skull[1] + hr * 0.6), w: 1, h: 1 });
  } else {
    head.push({ type: 'ellipse', name: 'skull', cx: skull[0], cy: skull[1] - U(1), rx: hr * 1.1, ry: hr * 0.85, mat: hide, shade: 'sphere' });
  }
  // the horns: one long swept bone horn and one broken stub
  const mir = sideView ? -sx : 1;
  const hA = [skull[0] - mir * hr * 0.75, skull[1] - hr * 0.55], hT = [skull[0] - mir * hr * 1.25, skull[1] - hr * 1.55], hB = [skull[0] - mir * hr * 0.2, skull[1] - hr * 0.8];
  const sA = [skull[0] + mir * hr * 0.25, skull[1] - hr * 0.8], sT = [skull[0] + mir * hr * 0.5, skull[1] - hr * 1.2], sB = [skull[0] + mir * hr * 0.75, skull[1] - hr * 0.55];
  head.push({ type: 'path', name: 'horn', d: `M${hA[0]} ${hA[1]} Q${hT[0] - mir * U(1)} ${hT[1] + U(3)} ${hT[0]} ${hT[1]} L${hB[0]} ${hB[1]} Z`, mat: pal.skin, shade: 'flat', band: 0 });
  head.push({ type: 'path', name: 'horn', d: `M${sA[0]} ${sA[1]} L${sT[0]} ${sT[1]} L${sT[0] + mir * U(1.2)} ${sT[1] + U(0.5)} L${sB[0]} ${sB[1]} Z`, mat: pal.skin, shade: 'flat', band: 1 });
  put(gd, { type: 'group', name: 'great', underlay: true, children: [
    { type: 'union', name: 'neck', mat: hide, shade: 'cyl', shapes: [tube(g.slice(0, 3).concat([[(g[2][0] + g[3][0]) / 2, (g[2][1] + g[3][1]) / 2]]), U(12), U(9))] },
    ...head] });

  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  // eyes: the bright accent, on the great head and the side heads
  const eyeCol = 'glow.1';
  for (const ex of L.eyes) s.add({ type: 'rect', name: 'eye', x: ex - (near ? (ex < skull[0] ? 1 : 0) : 0), y: L.eyeY, w: 2, h: 1, color: eyeCol });
  for (const q of sideEyes) s.add({ type: 'rect', name: 'eye', x: Math.round(q[0]), y: Math.round(q[1]), w: 1, h: 1, color: eyeCol });
  let pr = ctx.lib.proc(s)
    .add('decal', { name: 'moss-shade', part: ['torso', 'sideneck', 'neck'], mat: 'hair', band: 1, shape: decals.mossDark })
    .add('decal', { name: 'moss', part: ['torso', 'sideneck', 'neck'], mat: 'hair', band: 0, shape: decals.moss });
  if (decals.cut.length) pr = pr.add('decal', { name: 'cut', part: 'stumpcap', mat: 'skin', band: 1, shape: decals.cut })
    .add('decal', { name: 'core', part: 'stumpcap', mat: 'skin', band: 0, shape: decals.core });
  if (decals.underbelly.length) pr = pr.add('decal', { name: 'underbelly', part: 'torso', mat: prm.belly, band: 2, shape: decals.underbelly });
  if (decals.skulls.length) pr = pr.add('decal', { name: 'skulls', part: 'torso', mat: 'skin', band: 0, shape: decals.skulls });
  if (decals.sockets.length) pr = pr.add('decal', { name: 'sockets', part: 'torso', mat: 'hair', band: 2, shape: decals.sockets });
  if (decals.scars.length) pr = pr.add('decal', { name: 'scars', part: ['skull', 'snout'], mat: 'grass', band: 2, shape: decals.scars });
  if (decals.nostrils.length) pr = pr.add('decal', { name: 'nostrils', part: ['snout', 'skull'], mat: 'hair', band: 2, shape: decals.nostrils });
  if (decals.teeth.length) pr = pr.add('decal', { name: 'teeth', part: ['jaw', 'snout', 'skull'], mat: 'skin', band: 0, shape: decals.teeth });
  // the ground shadow under the trunk, kept inside the frame
  const gcx = Math.round((chest[0] + haunch[0]) / 2), grx = Math.max(U(8), Math.min(sideView ? U(25) : U(19), gcx - 2, L.w - 3 - gcx));
  return pr.add('groundShadow', { cx: gcx, cy: L.ground, rx: grx }).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  if (L.front > -0.2) L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.eyeY]; });
  if (L.mouth && L.front > -0.2) a.mouth = L.mouth;
  return a;
};
