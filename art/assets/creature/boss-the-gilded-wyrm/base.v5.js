// boss-the-gilded-wyrm base.v5 (u2, from base.v4) — SHAPE DRAFT redraw for Robert's art redo, wave 8: he rejected the
// v4 outline ("a stocky, dog-like quadruped with tube legs; the head small and tucked into the near wing base; S and E
// near-identical side views; N has a free-standing tail-tip club; the attack moves the head 2-3 px; the gold is thin").
// Flat materials, no proc layers but the ground shadow, no decals. What changes, all in the silhouette:
// (1) neck and head — the neck is longer and rises 8-12 px higher, so the head clears the wings in every facing, with a
//     longer muzzle and the gold horn crown kept;
// (2) tail — one long tapering tail joined to the haunch, sweeping back then curling round past the hindquarters on the
//     viewer's side (no free-standing tip);
// (3) legs — shorter and angled: fore legs bend at a splayed elbow, hind legs at a forward knee and a back-set hock, so
//     the body hangs low; the chest-to-hip line is a sagging curve, with thick haunches;
// (4) facings — the figure is drawn from the rig's skeleton through this file's own view: S is a front view turned
//     10 degrees (head and chest toward the viewer, a wing each side), N a back view turned 10 degrees (wing roots, the
//     crust ridge on the spine, the tail toward the viewer), E a three-quarter view at 50 degrees (W its mirror); the
//     rig's own strike carries the body forward, and nearly all of that is taken back so the frame holds the lunge;
// (5) attack — a real lunge: rear back with the wings lifted, then the head 6-10 px forward and down with the jaw open;
// (6) gold — hoard crust as lumps along the back and the flanks in the gold ramp, standing out of the outline, plus
//     the belly scales; the hide (recolour: accent) stays the largest area. Feet stay on the pivot row.
export const meta = { brief: 'boss-the-gilded-wyrm', pass: 'u2', recolour: 'accent', notes: 'shape draft (u2): long raised neck and muzzle, curling tail, short angled legs, low serpentine body; true front S and back N; real lunge; gold hoard-crust lumps' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  plate: { type: 'swap', options: ['gold', 'metal', 'stone'], default: 'gold' },
  neck: { type: 'range', min: 0.8, max: 1.2, default: 1 },
};

// rig height in frame units (U = 1.5 px on the 96 x 128 frame)
const RIG_H = 46;
// the rig's facing (kept for its clips) and this file's view yaw in degrees for each map direction
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };
const YAW = { s: -10, e: 50, n: 170, w: -115 };
const TILT = 0.3;

// the attack's lunge per logical frame: neck reach forward, head lift, wing lift, jaw open (anticipation, strike,
// held contact, recovery)
const LUNGE = [
  { f: -4, u: 3, wing: 1, open: 0.2 },
  { f: 3.5, u: -3, wing: 0.6, open: 0.7 },
  { f: 5.5, u: -5.5, wing: 0.3, open: 1 },
  { f: 2.5, u: -1.5, wing: 0.1, open: 0.35 },
];

function view(sk, yawDeg, cx, ground, df = 0) {
  const y = (yawDeg * Math.PI) / 180, sx = Math.sin(y), front = Math.cos(y);
  // body frame: [forward, up, side]
  const proj = p => [cx + (p[0] - df) * sx - p[2] * front, ground - p[1] + TILT * ((p[0] - df) * front + p[2] * sx)];
  const dep = p => p[0] * front + p[2] * sx;
  return {
    sx, front, proj, dep,
    at(n, u = 0.5, fwd = 0, s = 0, up = 0) {
      const [a, b] = sk[n];
      return proj([a[0] + (b[0] - a[0]) * u + fwd, a[1] + (b[1] - a[1]) * u + up, a[2] + (b[2] - a[2]) * u + s]);
    },
    start: n => proj(sk[n][0]),
    end: n => proj(sk[n][1]),
    depth: n => (dep(sk[n][0]) + dep(sk[n][1])) / 2,
  };
}

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96), nk = ctx.params?.neck ?? 1;
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U(RIG_H), ground,
    proportions: { spine: 0.52, tail: 0.5, leg_up: 0.115, leg_lo: 0.115, barrel: 0.3, legSep: 0.34, head: 0.3, neck: 0.62 * nk } });
  rig.pose(ctx.state, ctx.t);
  const yaw = YAW[ctx.facing] ?? 0;
  const mid0 = (() => { const [a, b] = rig.skeleton('idle', 0).spine; return (a[0] + b[0]) / 2; })();
  const build = (state, t, frame) => {
    const sk = rig.skeleton(state, t), m = (sk.spine[0][0] + sk.spine[1][0]) / 2;
    // the rig's strike carries the whole body forward; nearly all of it is taken back, the head's own lunge does the work
    const V = view(sk, yaw, w / 2, ground, state === 'attack' ? (m - mid0) * 0.9 : 0);
    const [sa, sb] = sk.spine, fm = (sa[0] + sb[0]) / 2, spineUp = (sa[1] + sb[1]) / 2, L = Math.abs(sb[0] - sa[0]);
    // a point in the body frame: f ahead of the spine's middle, s to the side, up above the spine's middle
    const B = (f, s = 0, up = 0) => V.proj([fm + f, spineUp + up, s]);
    const D = (f, s = 0) => V.dep([fm + f, 0, s]);
    const atk = state === 'attack', fr = frame ?? 0;
    const lg = atk ? LUNGE[fr % 4] : { f: state === 'walk' ? Math.sin(t * Math.PI * 2) * 0.8 : 0, u: state === 'idle' ? (fr % 2) * -0.7 : 0, wing: 0, open: 0 };
    // the neck and head: k is how much of the lunge a point takes (none at the chest, all at the head)
    const N = (f, s, up, k = 1) => B(f + U(lg.f) * k, s, up + U(lg.u) * k);
    const hf = L / 2 + U(9), hh = U(27) * nk;
    return { sk, V, B, D, N, L, hf, hh, lg, open: lg.open, fm, spineUp };
  };
  const cur = build(ctx.state, ctx.t, ctx.frame), rest = build('idle', 0, 0);
  const tside = cur.V.sx >= 0 ? 1 : -1;
  // the points that reach furthest: snout, horn tips, wing tips, the tail's curl
  const reach = Q => {
    const { N, B, L, hf, hh } = Q;
    return [N(hf + U(11.5), 0, hh - U(2)), N(hf - U(13), -U(6), hh + U(7)), N(hf - U(13), U(6), hh + U(7)),
      ...[-1, 1].flatMap(v => [B(L * 0.06, v * U(7) * 2.8, U(26)), B(-L * 0.62, v * U(7) * 4, U(17))]),
      ...TAIL.map(([f, s, up]) => B(-L / 2 + U(f), U(s) * tside, U(up) - Q.spineUp))].map(q => q[0]);
  };
  // one shift per facing (so the lunge moves the head, not the frame): centre the reach of the rest pose and every
  // strike frame together
  const all = [rest, cur, ...[0, 1, 2, 3].map(i => build('attack', i / 4, i))].flatMap(reach);
  const lo = Math.min(...all), hi = Math.max(...all);
  const dx = Math.round(w / 2 - (lo + hi) / 2);
  const { N, hf, hh, V } = cur;
  const skull = N(hf, 0, hh), mouth = N(hf + U(10), 0, hh - U(3)).map(Math.round);
  const eyes = V.front > 0.5 ? [-1, 1] : [V.sx > 0 ? -1 : 1];
  const eyePts = eyes.map(e => N(hf + U(2.4), e * U(2.4), hh + U(1.2)).map(Math.round));
  return { w, h, U, rig, ground, tside, dx, skull, mouth, eyePts, ...cur };
}

// the tail in the body frame: [forward of the haunch end of the spine, side (toward the viewer), height above the
// ground, radius] — back off the haunch, sweeping low, then curling round past the hindquarters
const TAIL = [
  [2, 0, 17, 5.6], [-5, 1, 13, 4.7], [-11, 3, 7, 3.9], [-14, 7.5, 3.2, 3.2], [-13, 12.5, 2.4, 2.6],
  [-8, 15.5, 2.4, 2.1], [-1, 16, 2.8, 1.6], [5, 14, 3.6, 1.1], [8.5, 11.5, 5.2, 0.5],
];

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), Lo = layout(ctx), hide = pal[prm.hide], plate = pal[prm.plate];
  const { U, V, B, D, N, L, hf, hh, lg, open, spineUp, tside } = Lo, { sx, front } = V;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const back = front < -0.5;
  // a body-frame ellipsoid seen from this view: its length runs along the spine, its width across
  const blob = (name, f, sd, up, len, wid, ht, mat, shade = 'sphere') => {
    const c = B(f, sd, up);
    return { type: 'ellipse', name, cx: c[0], cy: c[1], rx: Math.hypot(U(len) * sx, U(wid) * front), ry: U(ht) + TILT * U(Math.hypot(len * front, wid * sx)) * 0.3, mat, shade };
  };

  // legs: short and angled — the fore leg out to a splayed elbow and forward to the wrist, the hind leg forward to the
  // knee and back to a set-back hock; tapering to broad clawed feet
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(Lo.sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const hip = V.start(up), foot = V.end(lo), z = V.depth(lo);
    const j1 = hind ? V.at(up, 1, U(3.5), k * U(2), U(2)) : V.at(up, 1, -U(2.6), k * U(3.2), U(1.5));
    const j2 = hind ? V.at(lo, 0.6, -U(2.6), k * U(1), U(0.5)) : V.at(lo, 0.6, U(1.2), k * U(1.4), 0);
    const toe = V.at(lo, 1, U(1.8), k * U(0.3), 0);
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: hind ? 'thigh' : 'upper-leg', a: hip, b: j1, r: hind ? U(5) : U(4.2), r1: U(2.6), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'shin', a: j1, b: j2, r: U(2.4), r1: U(1.8), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'shin', a: j2, b: [foot[0], foot[1] - U(1)], r: U(1.8), r1: U(1.5), mat: hide, shade: 'cyl' },
      { type: 'ellipse', name: 'foot', cx: (foot[0] + toe[0]) / 2, cy: foot[1] - U(0.9), rx: Math.max(U(2.4), Math.abs(toe[0] - foot[0]) / 2 + U(2)), ry: U(1.3), mat: hide, shade: 'flat', band: 1 },
    ] });
  }

  // the tail, one tapering chain from the haunch
  // seen from behind the tail comes toward the viewer: shortened and arched up, so it stays above the pivot row
  const tb = Math.max(0, -front - 0.5) * 2;
  const tl = TAIL.map(([f, sd, ht, r], i) => [-L / 2 + U(f) * (1 - 0.45 * tb), U(sd) * tside, U(ht + tb * Math.min(i, 3) * 1.6) - spineUp, U(r)]);
  const tailKids = [];
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    tailKids.push({ z: D((f0 + f1) / 2, (s0 + s1) / 2), g: { type: 'capsule', name: 'tail', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1, mat: hide, shade: 'cyl' } });
  }
  // the root off the haunch sits behind the body; the curl is one group at the depth of its nearest part, in front of
  // the body when it comes round on the viewer's side
  put(D(-L / 2) - 1, { type: 'group', name: 'tail', underlay: true, children: tailKids.slice(0, 3).map(t => t.g) });
  const curl = tailKids.slice(3), tz = Math.max(...curl.map(t => t.z));
  put(tz > D(-L * 0.3) + U(3) ? tz : D(-L / 2) - 0.9, { type: 'group', name: 'tail', underlay: true, children: curl.sort((a, b) => a.z - b.z).map(t => t.g) });

  // the body: a deep chest, a waist that sags into a curve, thick haunches — low and serpentine, never a box
  const body = [
    blob('torso', -L * 0.3, 0, U(0.5), 9, 9, 8.5, hide),
    blob('torso', 0, 0, -U(1), 9, 7.5, 7, hide, 'normal'),
    blob('torso', L * 0.28, 0, U(1), 9, 9, 9, hide),
    blob('torso', L * 0.02, 0, -U(3.5), 12, 6, 4.5, hide, 'normal'),
    blob('belly', L * 0.08, 0, -U(6), 9, 4.5, 2.6, plate, 'flat'),
  ];
  body[4].band = 1;
  put(D(0), { type: 'group', name: 'body', underlay: true, children: body });
  // haunches and shoulders: thick masses over each leg, widest on the hind legs
  for (const v of [-1, 1]) {
    put(D(-L * 0.3, v * U(7)), { type: 'group', name: 'haunch', underlay: true, children: [blob('haunch', -L * 0.3, v * U(6.5), -U(1), 6.5, 4.5, 7.5, hide)] });
    put(D(L * 0.3, v * U(6)), { type: 'group', name: 'shoulder', underlay: true, children: [blob('shoulder', L * 0.3, v * U(6), U(0.5), 5, 3.5, 5.5, hide)] });
  }

  // the hoard crust: gold lumps along the spine (the back's outline) and the flanks
  const crust = [];
  for (let i = 0; i < 7; i++) {
    const u = -0.42 + i * 0.13, r = 2.7 + 0.9 * Math.cos((u - 0.05) * Math.PI), top = U(6.2) + U(3.6) * Math.min(1, Math.abs(u) / 0.29);
    crust.push(blob('crust', u * L, 0, top + U(r) * 0.25, r, r, r * 0.85, plate, 'flat'));
  }
  for (const v of [-1, 1]) for (const [u, up, r] of [[-0.34, 4, 2.6], [-0.12, 2.5, 2.1], [0.12, 3.5, 2.3], [0.34, 5, 2.7]])
    crust.push(blob('crust', u * L, v * U(7.6), U(up), r, r * 0.8, r * 0.85, plate, 'flat'));
  for (const c of crust) c.band = 1;

  // raised, half-spread wings: arm to a wrist peak over the back, three fingers fanning back, a scalloped membrane;
  // lifted in the strike's anticipation
  const wl = lg.wing;
  for (const v of [-1, 1]) {
    const sd = v * U(7), W = (f, ht, m = 1) => B(L * f, sd * m, U(ht) + (m > 1 ? U(4) * wl * (m - 1) / 2 : 0));
    const sh = W(0.24, 6), elb = W(0.14, 16, 1.9), wr = W(0.06, 26, 2.8);
    const f1 = W(-0.62, 17, 4), f2 = W(-0.47, 9, 3.3), f3 = W(-0.3, 4.5, 2.1);
    const n1 = W(-0.47, 14, 3.4), n2 = W(-0.34, 8, 2.6), n3 = W(-0.15, 6.5, 1.5), root = W(-0.05, 5);
    const z = back ? D(0) + 0.5 : v * sx > 0.5 ? D(0) + 0.5 : D(0) - 0.5;
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'wing', pts: [sh, elb, wr, f1, n1, f2, n2, f3, n3, root], mat: pal.leather, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'wing-arm', a: sh, b: elb, r: U(2.3), r1: U(1.6), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: 'wing-arm', a: elb, b: wr, r: U(1.6), r1: U(1.1), mat: hide, shade: 'cyl' },
      ...[f1, f2, f3].map(f => ({ type: 'capsule', name: 'wing-finger', a: wr, b: f, r: U(0.8), r1: U(0.4), mat: hide, shade: 'cyl' })),
      { type: 'capsule', name: 'wing-claw', a: wr, b: W(0.1, 29, 2.7), r: U(0.9), r1: U(0.3), mat: plate, shade: 'flat', band: 0 },
    ] });
  }
  put(back ? D(0) + 0.6 : D(0) + 0.05, { type: 'group', name: 'crust', underlay: true, children: crust });

  // the neck: long and thick, rising from the chest in an S to the raised head
  const n0 = N(L * 0.36, 0, U(3), 0.1), n1 = N(L / 2 + U(3.5), U(2.2), U(10), 0.35), n2 = N(L / 2 + U(5), -U(1.6), U(18) * (hh / U(27)), 0.7), n3 = N(hf - U(2), 0, hh - U(1), 0.95);
  // the head: a round brow and a long tapering muzzle; the lower jaw hinged under the brow
  const brow = N(hf - U(0.5), 0, hh + U(0.8)), snout = N(hf + U(10.5), 0, hh - U(2));
  const jawRoot = N(hf - U(1), 0, hh - U(2.4)), jawTip = N(hf + U(9) - open * U(2), 0, hh - U(3.6) - open * U(6));
  // the gold crown: four horns from the back of the skull, swept back, up and out
  const horns = [[-1, 1], [1, 1], [-0.45, 0.7], [0.45, 0.7]].flatMap(([j, tall]) => {
    const root = N(hf - U(1.2), j * U(2.6), hh + U(1.8)), mid = N(hf - U(6) * tall, j * U(5), hh + U(5.5) * tall + U(1.5)),
      tip = N(hf - U(13) * tall, j * U(6), hh + U(7) * tall + U(1));
    return [{ type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.8) * (0.6 + 0.4 * tall), r1: U(1.3) * (0.6 + 0.4 * tall), mat: plate, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(1.3) * (0.6 + 0.4 * tall), r1: U(0.35), mat: plate, shade: 'flat', band: 0 }];
  });
  const hz = D(hf, 0);
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: n0, b: n1, r: U(5.6), r1: U(4.3), mat: hide, shade: 'cyl' },
    { type: 'capsule', name: 'neck', a: n1, b: n2, r: U(4.3), r1: U(3.4), mat: hide, shade: 'cyl' },
    { type: 'capsule', name: 'neck', a: n2, b: n3, r: U(3.4), r1: U(3), mat: hide, shade: 'cyl' }] });
  put(hz + (back ? 0.05 : 0.01), { type: 'group', name: 'crown', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2.2), r1: U(1), mat: hide, shade: 'flat', band: 2 }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: Math.hypot(U(5) * sx, U(4.6) * front), ry: U(4), mat: hide, shade: 'sphere' },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(3.8), r1: U(1.7), mat: hide, shade: 'cyl' },
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (front > 0) for (const e of Lo.eyePts) kids.push({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 2, h: 1, color: 'outline' });
  s.add({ type: 'group', name: 'wyrm', translate: [Lo.dx, 0], children: kids });
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx);
  const a = { ground: [Math.round(L.w / 2), L.ground], head: L.skull.map(Math.round), mouth: L.mouth, hand: L.mouth, eye: L.eyePts[0] };
  // every anchor moves with the figure's centring shift, as in v4
  for (const k of Object.keys(a)) a[k] = [a[k][0] + L.dx, a[k][1]];
  return a;
};
