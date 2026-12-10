// boss-old-mawkin base.v13: a NEW BODY (from nothing of v12's silhouette). A long, low, crocodile-like trunk seen mostly from the side
// (the rig turns s -> sw, n -> ne so no facing is straight on), four short thick legs, a thick tapering tail, and three slim necks that
// rise clearly apart (one leaning far forward and low, the great one tall with the broken horn, one upright and leaning back), each with its
// own wedge head. Same hide, moss and scar conventions as v12 (grass ramp recoloured in game), same rig, frame and anchors.
export const meta = { brief: 'boss-old-mawkin', pass: 'x1', recolour: 'accent', notes: 'new body: long low horizontal trunk, four short thick legs, thick tail, three separated slim necks each with its own head' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1 },
};

const RIG_H = 37;
const TURN = { s: 'sw', e: 'e', n: 'ne', w: 'w' };

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U(RIG_H), ground,
    proportions: { spine: 0.95, tail: 0.5, leg_up: 0.13, leg_lo: 0.12, barrel: 0.4, neck: 0.5 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const [sa, sb] = sk.spine, spineY = (sa[1] + sb[1]) / 2, spineL = Math.abs(sb[0] - sa[0]);
  const B = (f, s = 0, hgt = spineY) => P.at('spine', 0.5, f, s, hgt - spineY);
  const D = (f, s = 0) => P.depth('spine') + f * front + s * sx;
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0;
  const bob = ctx.state === 'idle' ? (fr % 2) * -0.6 : ctx.state === 'walk' ? [0, -0.8, 0, -0.8][fr % 4] : 0;
  const lunge = atk ? [-2, -3, 7, 2][fr % 4] : 0, lunH = atk ? [3, 4, -5, -1][fr % 4] : 0;
  const fv0 = B(U(1), 0, spineY), fv1 = B(0, 0, spineY);
  const fl = Math.hypot(fv0[0] - fv1[0], fv0[1] - fv1[1]) || 1, fdir = [(fv0[0] - fv1[0]), (fv0[1] - fv1[1])];
  const nk = ctx.params?.neck ?? 1;
  // the three necks, in the body's frame [forward from the shoulders, side, height above the spine line]: the low forward one,
  // the great tall one, the upright back-leaning one; each its own bow so they read apart in every facing
  const sh = spineL * 0.34;
  const necks = [
    { id: 'low', pts: [[sh, -7, 4], [sh + 12, -12, 9], [sh + 25, -15, 14]], rr: 3.6, hs: 4.8, lead: 1 },
    { id: 'great', pts: [[sh - 2, 0, 8], [sh + 1, 0, 22], [sh + 7, 0, 35 * nk]], rr: 4.8, hs: 7.2, lead: 1 },
    { id: 'tall', pts: [[sh - 8, 7, 6], [sh - 16, 12, 16], [sh - 21, 15, 26 * nk]], rr: 3.6, hs: 4.8, lead: 0.6 },
  ];
  const N = (p, k = 1) => B(p[0] + U(lunge) * k, p[1] * (Math.abs(front) < 0.4 ? 1 : 1.8), spineY + U(p[2] - 2) - U(lunH) * -k - U(bob));
  const heads = necks.map(n => N(n.pts[2].map((v, i) => U(v)), 1).map(Math.round));
  const skull = heads[1];
  return { w, h, U, rig, P, sk, sx, front, side, ground, spineY, spineL, B, D, N, necks, heads, skull, fdir, fl, atk, fr, sh, bob };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], belly = pal[prm.belly];
  const { U, P, sx, front, B, D, N, spineL, spineY, necks, fdir, fl, atk, fr, side } = L;
  const back = front < -0.3, pieces = [], put = (z, g) => pieces.push({ z, g });
  const F = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const C = mat => ({ mat, shade: 'cyl', gain: 1 });
  const upB = (q, d) => [q[0], q[1] - d];
  const unit = [fdir[0] / fl, fdir[1] / fl];
  const open = atk ? [0.25, 0.4, 1, 0.45][fr % 4] : 0;

  // legs: short and thick, thigh tapering into the hip, then a stout shin and a wide flat foot; far legs a band darker
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(L.sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const z = P.depth(lo) + k * sx * U(5), far = z < D(0);
    const hip = P.at(up, 0, 0, 0, U(1)), knee = P.at(up, 1, hind ? U(3) : -U(2), k * U(1), 0), foot = P.end(lo);
    const gy = foot[1], sg = Math.sign(unit[0]) || 1, wide = Math.abs(unit[0]) < 0.35;
    const toe = foot[0] + sg * (wide ? U(2.5) : U(4.5)), heel = foot[0] - sg * (wide ? U(2.5) : U(2));
    const parts = [
      { type: 'capsule', name: 'leg', a: hip, b: knee, r: hind ? U(5.6) : U(4.8), r1: U(3.6), ...(far ? F(hide, 2) : C(hide)) },
      { type: 'capsule', name: 'leg', a: knee, b: [foot[0], gy - U(2)], r: U(3.6), r1: U(3), ...(far ? F(hide, 2) : C(hide)) },
      { type: 'poly', name: 'foot', pts: [[Math.min(heel, toe), gy], [Math.max(heel, toe), gy], [Math.max(heel, toe), gy - U(1.6)], [foot[0], gy - U(3.2)], [Math.min(heel, toe), gy - U(1.6)]], ...F(hide, far ? 2 : 1) },
    ];
    put(far ? Math.min(z, D(-spineL / 2) - 0.3) : D(0) - 0.01 + z * 1e-4, { type: 'group', name: 'leg', underlay: true, children: parts });
  }

  // the tail: a thick continuation of the trunk, tapering to a blunt tip that sweeps out to the viewer's side
  const hind = -spineL / 2, ts = L.sx > 0 ? 1 : -1;
  const tl = [[3, 0, spineY, 6.4], [-5, 0.5, spineY + U(1), 5.4], [-12, 2, spineY + U(3), 4.2], [-19, 4.5, spineY + U(5), 3], [-25, 7, spineY + U(5), 1.8], [-29, 9, spineY + U(3), 1]]
    .map(([f, sd, hg, r]) => [hind + U(f) * 0.95, U(sd) * (Math.abs(front) < 0.4 ? 0.6 : 1.2) * -ts, hg, U(r)]);
  const tsegs = [];
  for (let i = 0; i < tl.length - 1; i++) tsegs.push({ type: 'capsule', a: B(tl[i][0], tl[i][1], tl[i][2]), b: B(tl[i + 1][0], tl[i + 1][1], tl[i + 1][2]), r: tl[i][3], r1: tl[i + 1][3] });
  put(D(hind) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [{ type: 'union', name: 'tail', mat: hide, shade: 'normal', round: U(3), gain: 1, shapes: tsegs }] });

  // the trunk: one long low barrel (deep at the chest, tapering through the loin to the hips), crocodile-like
  const e = (f, hg, rx, ry) => { const q = B(spineL * f, 0, spineY + U(hg)); return { type: 'ellipse', cx: q[0], cy: q[1], rx: U(rx) * (Math.abs(front) < 0.4 ? 1 : 0.85) + spineL * 0.0, ry: U(ry) }; };
  const wideX = Math.abs(front) < 0.4 ? 1 : 0.55;   // in 3/4 views the barrel foreshortens
  const ell = (f, hg, rx, ry) => { const q = B(spineL * f, 0, spineY + U(hg)); return { type: 'ellipse', cx: q[0], cy: q[1], rx: U(rx) * wideX + U(4) * (1 - wideX), ry: U(ry) }; };
  const trunk = [ell(0.36, 0.5, 10, 8.5), ell(0.2, 0.5, 10, 8.2), ell(0.0, 0, 10, 7.6), ell(-0.2, 0, 10, 7.8), ell(-0.38, 1, 9, 7.4)];
  put(D(0), { type: 'union', name: 'torso', mat: hide, shade: 'normal', round: U(4), gain: 1, underlay: true, shapes: trunk });
  // the belly in shadow, closing the gaps where legs meet it
  const ub = B(0, 0, spineY - U(5.5));
  put(-1e6, { type: 'group', name: 'underbelly', underlay: true, children: [{ type: 'ellipse', name: 'underbelly', cx: ub[0], cy: ub[1], rx: spineL * 0.42 + U(2), ry: U(3.2), ...F(belly, 2) }] });
  // low bone ridge along the back
  const ridge = [0.3, 0.15, 0, -0.15, -0.3].map(k => { const b = B(spineL * k, 0, spineY + U(8 - Math.abs(k) * 4)); return { type: 'poly', name: 'ridge', pts: [[b[0] - U(1.6), b[1] + U(1.5)], [b[0], b[1] - U(3.2)], [b[0] + U(1.6), b[1] + U(1.5)]], ...F(pal.skin, 1) }; });
  put(D(0) - 0.004, { type: 'group', name: 'ridge', underlay: true, children: ridge });

  // the three necks and heads
  const decals = [], marks = [];
  const dots = (pts, part, mat, band = 'keep', name = 'mark') => decals.push({ name, part, mat, band, shape: pts.map(([x, y]) => ({ type: 'rect', x: Math.round(x), y: Math.round(y), w: 1, h: 1 })) });
  const nz = D(0) + 0.5;
  necks.forEach((n, i) => {
    const pts = n.pts.map((p, j) => N(p.map(v => U(v)), j / 2 * n.lead));
    const [r0, r1, r2] = [U(n.rr), U(n.rr * 0.82), U(n.rr * 0.7)];
    const tip = pts[2], big = n.id === 'great', hs = U(n.hs) * (big ? 1 : 1);
    // the head: a wedge skull and a long snout along the forward direction (short seen head-on), jaw hinged beneath
    const fwd = [unit[0] * (Math.abs(front) < 0.4 ? 1 : 0.8), unit[1] * 0.5 + 0.12];
    const brow = tip, snout = [tip[0] + fwd[0] * hs * 1.7, tip[1] + fwd[1] * hs * 0.9 + hs * 0.2];
    const jawTip = [snout[0] - fwd[0] * hs * 0.2, snout[1] + hs * 0.5 + open * hs * (big ? 0.8 : 0.4)];
    const zz = nz + 0.02 * (i + 1) + (big ? 0.2 : 0) + (i === 0 ? 0.3 : 0) + (n.pts[0][1] * sx) * 0.001;
    const kids = [
      { type: 'capsule', name: 'neck', a: pts[0], b: pts[1], r: r0, r1: r1, ...C(hide) },
      { type: 'capsule', name: 'neck', a: pts[1], b: pts[2], r: r1, r1: r2, ...C(hide) },
      { type: 'capsule', name: 'jaw', a: [tip[0], tip[1] + hs * 0.4], b: jawTip, r: hs * 0.55, r1: hs * 0.3, ...F(hide, 2) },
      { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: hs * 0.95, ry: hs * 0.8, mat: hide, shade: 'sphere', gain: 1 },
      { type: 'capsule', name: 'snout', a: brow, b: snout, r: hs * 0.72, r1: hs * 0.45, ...C(hide) },
    ];
    // the great head wears one long swept horn and one broken stub
    if (big) {
      const hd = -Math.sign(fwd[0] || 1);
      kids.push({ type: 'poly', name: 'horn', pts: [[tip[0] + hd * hs * 0.2, tip[1] - hs * 0.6], [tip[0] + hd * hs * 1.5, tip[1] - hs * 1.9], [tip[0] + hd * hs * 0.9, tip[1] - hs * 0.4]], ...F(pal.skin, 0) },
        { type: 'poly', name: 'horn', pts: [[tip[0] - hd * hs * 0.1, tip[1] - hs * 0.7], [tip[0] - hd * hs * 0.3, tip[1] - hs * 1.25], [tip[0] - hd * hs * 0.6, tip[1] - hs * 0.55]], ...F(pal.skin, 1) });
    }
    put(zz, { type: 'group', name: 'head' + i, underlay: true, children: kids });
    if (!back) marks.push({ type: 'rect', name: 'eye', x: Math.round(tip[0] + fwd[0] * hs * 0.55), y: Math.round(tip[1] - hs * 0.2), w: 1, h: 1, color: 'glow.1' });
    if (back) decals.push({ name: 'mane' + i, part: 'neck', mat: 'hair', band: 1, shape: [0.2, 0.5, 0.8].map(u => { const p = u < 0.5 ? [pts[0][0] + (pts[1][0] - pts[0][0]) * u * 2, pts[0][1] + (pts[1][1] - pts[0][1]) * u * 2] : [pts[1][0] + (pts[2][0] - pts[1][0]) * (u - 0.5) * 2, pts[1][1] + (pts[2][1] - pts[1][1]) * (u - 0.5) * 2]; return { type: 'ellipse', cx: p[0], cy: p[1], rx: n.rr * 0.45, ry: U(1.5) }; }) });
  });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  for (const m of marks) s.add(m);
  // moss mantle along the back, plus pale scars on the great skull
  const sh = [], hi = [];
  for (let j = 0; j <= 7; j++) { const c = B(spineL * (0.34 - j * 0.09), (j % 2 ? 1 : -1) * U(1), spineY + U(7.4)); sh.push({ type: 'ellipse', cx: c[0], cy: c[1], rx: U(3), ry: U(1.5) }); if (j % 2 === 0) hi.push([c[0] - U(1), c[1] - U(1)]); }
  decals.push({ name: 'moss-back', part: 'torso', mat: 'hair', band: 1, shape: sh });
  dots(hi, 'torso', 'hair', 0, 'moss-back-lit');
  let p = ctx.lib.proc(s).add('ao', { part: ['torso', 'leg', 'tail'] }).add('rimLight', { part: ['neck', 'skull', 'torso', 'leg'], side: 'lit' });
  for (const d of decals) p = p.add('decal', d);
  return p.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  return a;
};
