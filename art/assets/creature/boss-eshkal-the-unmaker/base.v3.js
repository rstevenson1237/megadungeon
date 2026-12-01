// boss-eshkal-the-unmaker base.v3 (u1, from base.v2, the version the owner saw) — SHAPE DRAFT again, for Robert's art
// redo (wave 7, 2026-11-30: "Generic red dragon, pillow shading. Shape gate first."). One thing changed: the figure's
// silhouette, so it stops reading as the family's red dragon made bigger. Flat materials (one flat band per part, the
// far limbs a band darker), no proc layers, no decals, no finish: the pillow shading (round normal/sphere light on
// every part) is gone with them; light comes back in the decoration pass. Same frame (128 x 160), rig, height, states,
// facings and frame counts; feet on the rig's ground row (the pivot row), so the ground anchor does not move.
// What reads apart now — an ancient dragon being unmade:
//  - a STOOP, not a rearing family dragon: the long neck arches up over the shoulders and hangs the head low and
//    forward, below the arch, like a vulture; the strike drops from there in an arc down and forward, jaw open;
//  - the signature part, exaggerated: a vast broken crown of nine horns fanned round the back of the skull, wider than
//    the head is long, three of them snapped short;
//  - eroded wings: bare finger bones reaching far past a torn rag of membrane that is holed through; the far wing is
//    broken and hangs low, so the wings are not a matched V;
//  - a ruined dorsal ridge of uneven, broken spines from the neck's arch down to the tail;
//  - a gaunt body: a deep ribcage with a scalloped underside (the ribs show in the outline), a belly tucked up hard
//    behind it, a smaller haunch; sinewy legs with the elbows and knees thrown out wide;
//  - the tail thins to a chain of bare vertebrae.
// Body stays on the family's accent ramp (recolour: accent, like family-d-cap) so the violet row colour lands on it.
// Earlier: base.v1 (r1) shape draft — hunched shoulder mass, raised ragged wings, horn fan, head high on a raised neck;
// base.v2 (r2) its decoration pass (round shading, void-fire halo, AO, rim light, scale noise).
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'u1', recolour: 'accent', notes: 'shape draft (owner redo): stooped low head under an arched neck, vast broken nine-horn crown, skeletal holed wings with the far one broken, broken dorsal spines, gaunt scalloped ribcage and tucked belly, splayed legs, vertebra tail tip; flat materials' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  horn: { type: 'swap', options: ['hair', 'skin', 'stone'], default: 'hair' },
  neck: { type: 'range', min: 0.85, max: 1.15, default: 1 },
};

// rig height in frame units (U = 2 px on the 128 x 160 frame); G scales the body's own measures to the rig
const RIG_H = 54;
const G = 1.08;
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };

function layout(ctx) {
  const [w, h] = ctx.size, U0 = v => (v * Math.min(w, h)) / 64, U = v => U0(v) * G, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U0(RIG_H), ground,
    proportions: { spine: 0.5, tail: 0.5, leg_up: 0.125, leg_lo: 0.12, barrel: 0.46, head: 0.3, neck: 0.6 * (ctx.params?.neck ?? 1) } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const [sa, sb] = sk.spine, spineY = (sa[1] + sb[1]) / 2, spineL = Math.abs(sb[0] - sa[0]);
  const B = (f, s = 0, hgt = spineY) => P.at('spine', 0.5, f, s, hgt - spineY);
  const D = (f, s = 0) => P.depth('spine') + f * front + s * sx;
  const rest = rig.pose('idle', 0), e0 = rest.end('neck'), e1 = P.end('neck'), dv = [e1[0] - e0[0], e1[1] - e0[1]];
  // the walk's head bob is damped (a heavy head rides steady); the strike keeps its full arc
  const kd = ctx.state === 'walk' ? 0.35 : 1, kx = ctx.state === 'attack' ? 0.6 : 1;
  // (the strike's forward reach is trimmed so the low head and the spread wing fit the frame together)
  const N = (f, s, hgt, k = 1) => { const q = B(f, s, hgt); return [q[0] + dv[0] * k * 0.6 * kd * kx, q[1] + dv[1] * k * 0.75 * kd]; };
  // the head hangs low and forward of the neck's arch
  const nk = ctx.params?.neck ?? 1, hf = spineL / 2 + U(15), hh = spineY + U(9) * nk;
  const skull = N(hf, 0, hh), near = front > 0, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(2.2), eyeSide * U(2.4), hh + U(0.6)).map(Math.round) : null;
  const mouth = N(hf + U(8), 0, hh - U(4.5)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach (snout to tail tip and wing tips) on the frame, the same shift in every frame of a facing
  const mid = Q => (Q.at('spine', 0.5, hf + U(9), 0, 0)[0] + Q.at('spine', 0.5, -spineL / 2 - U(16), 0, 0)[0]) / 2;
  const reach = [N(hf + U(9), 0, hh - U(4)), N(hf - U(16), 0, hh + U(18)),
    ...[-1, 1].flatMap(v => [B(spineL * 0.02, v * U(16), spineY + U(33)), B(spineL * -0.58, v * U(20.5), spineY + U(27)), B(spineL * -0.66, v * U(18), spineY + U(9))]),
    B(-spineL / 2 - U(12), U(10) * tside, U(6))].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 1) dx = Math.ceil(1 - lo); else if (hi + dx > w - 2) dx = Math.floor(w - 2 - hi);
  return { w, h, U, rig, P, sk, sx, front, side, ground, spineY, spineL, B, D, N, hf, hh, skull, eye, mouth, near, dx, tside };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, spineL, spineY } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0, open = atk ? [0.25, 0.55, 1, 0.4][fr % 4] : 0;
  const flare = atk ? [0.2, 0.6, 1, 0.4][fr % 4] : (ctx.state === 'idle' ? fr % 2 * 0.15 : (fr % 2) * 0.25);
  const back = front < 0;
  const F = (mat, band = 1) => ({ mat, shade: 'flat', band });

  // legs: sinewy, set wide, the knees and elbows thrown out to the side; a thigh from the haunch/shoulder, a thin shin,
  // a broad clawed foot. The far legs a band darker.
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const hip = P.start(up), knee = P.at(up, 1, hind ? U(5) : -U(3.5), k * U(5.5), U(2.5)), foot = P.end(lo), z = P.depth(lo) + k * sx * U(5);
    const far = z < D(0), b = far ? 2 : 1;
    const claws = [-1, 0, 1].map(j => { const c = P.at(lo, 1, U(3), k * U(0.6) + j * U(1.4), 0); return { type: 'rect', name: 'claw', x: Math.round(c[0]), y: Math.round(c[1]) - 2, w: 2, h: 3, color: 'hair.1' }; });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'capsule', name: hind ? 'thigh' : 'upper-leg', a: hip, b: knee, r: hind ? U(4.4) : U(3.8), r1: U(1.9), ...F(hide, b) },
      { type: 'capsule', name: 'shin', a: knee, b: foot, r: U(1.9), r1: U(1.3), ...F(hide, b) },
      { type: 'ellipse', name: 'foot', cx: P.at(lo, 1, U(1.4), 0, 0)[0], cy: foot[1] - U(0.8), rx: U(3), ry: U(1.2), ...F(hide, b) },
    ] });
    for (const c of claws) put(z + 0.01, c);
  }

  // the tail: thick at the root, sweeping low and out to the side the viewer sees, thinning to a chain of bare vertebrae
  const hind = -spineL / 2, tl = [
    [3, 0, spineY + U(0), U(5)], [-3, 1, spineY - U(4), U(4)], [-8, 3.5, U(6), U(3.2)], [-11, 6.5, U(3.5), U(2.4)],
    [-13, 10, U(3), U(1.8)],
  ].map(([f, sd, hgt, r]) => [hind + U(f) * 0.8, U(sd) * 0.75 * L.tside, hgt, r]);
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    put(D((f0 + f1) / 2, (s0 + s1) / 2) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [
      { type: 'capsule', name: 'tail', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1, ...F(hide) }] });
  }
  [[-13.6, 12, 4.3, 1.5], [-13.2, 13.8, 6.2, 1.2], [-12.2, 15.2, 8, 0.95], [-10.8, 16.2, 9.6, 0.7]].forEach(([f, sd, hgt, r], i) => {
    const q = B(hind + U(f) * 0.8, U(sd) * 0.75 * L.tside, U(hgt));
    put(D(hind, 0) - 0.19 + i * 0.001, { type: 'circle', name: 'vertebra', cx: q[0], cy: q[1], r: U(r), ...F(horn), underlay: true });
  });

  // the body: a deep gaunt ribcage under the withers (its underside scalloped by the ribs), a belly tucked up hard
  // behind it, a smaller haunch — a wedge from shoulder to hip, never a box
  const haunch = B(-spineL * 0.32, 0, spineY + U(1)), waist = B(-spineL * 0.08, 0, spineY + U(3)), chest = B(spineL * 0.22, 0, spineY + U(1.5)),
    withers = B(spineL * 0.1, 0, spineY + U(7.5));
  const ribs = [0.36, 0.25, 0.14, 0.03].map(k => { const q = B(spineL * k, 0, spineY - U(9.6)); return { type: 'ellipse', cx: q[0], cy: q[1], rx: U(1.9), ry: U(2.8) }; });
  // the ruined dorsal ridge: uneven spines along the top line, some snapped flat
  const ridge = [[0.26, 11, 4.5, 0], [0.17, 13.5, 6.5, 0], [0.08, 13.8, 3, 1], [-0.02, 12.5, 5.5, 0], [-0.12, 10.5, 2.2, 1], [-0.22, 9, 4.5, 0], [-0.32, 8, 3.2, 0], [-0.42, 6.5, 1.6, 1]];
  const spines = ridge.map(([k, top, ht, snap]) => {
    const f = spineL * k, a = B(f + U(1.8), 0, spineY + U(top - 1.2)), c = B(f - U(1.8), 0, spineY + U(top - 1.2));
    const t = B(f - U(1.4), 0, spineY + U(top + ht));
    return snap ? { type: 'poly', name: 'spine', pts: [a, B(f + U(0.4), 0, spineY + U(top + ht)), B(f - U(1.4), 0, spineY + U(top + ht * 0.6)), c], ...F(horn) }
      : { type: 'poly', name: 'spine', pts: [a, t, c], ...F(horn) };
  });
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'group', name: 'ridge', underlay: true, children: spines },
    { type: 'subtract', name: 'torso', ...F(hide), shapes: [
      { type: 'union', shapes: [
        { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(7.4), ry: U(6.6) },
        { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8), ry: U(5) },
        { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10.5), ry: U(10) },
        { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) }] },
      ...ribs] },
  ] });

  // eroded wings: the arm climbs from the shoulder past a thrown-out elbow to a high wrist; three bare finger bones
  // reach on far past a torn, holed rag of membrane. The far wing is broken and hangs low.
  for (const v of [-1, 1]) {
    const nearW = v * sx > 0, broken = !nearW, b = 1;
    const W = (f, sd, hgt) => B(spineL * f, v * U(sd), spineY + U(hgt));
    const fl = broken ? flare * 0.4 : flare;
    const sh = W(0.2, 4.5, 8), elbow = broken ? W(0.24, 11, 16 + fl * 2) : W(0.24, 12, 19 + fl * 2),
      wr = broken ? W(0.02, 16, 21 + fl * 3) : W(0.02, 15.5, 33 + fl * 4);
    const tips = broken
      ? [W(-0.48, 21, 9 + fl * 2), W(-0.58, 16, 1), W(-0.3, 12, -2)]
      : [W(-0.58, 20.5, 27 + fl * 2.5), W(-0.64, 17, 9 + fl * 2), W(-0.4, 11, 1)];
    const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
    const root = W(-0.26, 3, 7);
    // the rag: only the inner part of each web is left, its trailing edge torn into notches
    const m1 = lerp(wr, tips[0], 0.55), m2 = lerp(wr, tips[1], 0.5), m3 = lerp(wr, tips[2], 0.62);
    const n12 = lerp(lerp(m1, m2, 0.5), wr, 0.38), n23 = lerp(lerp(m2, m3, 0.5), wr, 0.3), n3r = lerp(lerp(m3, root, 0.5), wr, 0.2);
    const holes = [lerp(lerp(wr, m1, 0.5), m2, 0.35), lerp(lerp(wr, m3, 0.55), root, 0.3)].map(q => ({ type: 'circle', cx: q[0], cy: q[1], r: U(1.6) }));
    const z = D(0) + (nearW ? 0.5 : -0.5);
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'subtract', name: 'wing', ...F(pal.leather, b), shapes: [
        { type: 'poly', pts: [sh, elbow, wr, m1, n12, m2, n23, m3, n3r, root] }, ...holes] },
      { type: 'capsule', name: 'wing-arm', a: sh, b: elbow, r: U(2), r1: U(1.5), ...F(hide, b) },
      { type: 'capsule', name: 'wing-arm', a: elbow, b: wr, r: U(1.5), r1: U(1.1), ...F(hide, b) },
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 0.8 : 1), r1: U(0.45), ...F(horn, b) })),
      { type: 'rect', name: 'wing-claw', x: Math.round(wr[0]) - 1, y: Math.round(wr[1]) - 4, w: 2, h: 3, color: 'hair.1' },
    ] });
  }

  // the neck: thick from the chest, arching up over the shoulders and then hanging the head low and forward
  const n0 = B(spineL * 0.32, 0, spineY + U(3)), n1 = N(spineL / 2 + U(4), 0, spineY + U(13), 0.3), n2 = N(spineL / 2 + U(9.5), 0, spineY + U(15.5), 0.6),
    n3 = N(hf - U(2), 0, hh + U(1.5), 0.9);
  // the heavy wedge skull, its snout pointing down and forward; the lower jaw hinged under the brow
  const brow = N(hf - U(0.5), 0, hh + U(0.5)), snout = N(hf + U(7.5), 0, hh - U(3.5));
  const jawRoot = N(hf - U(1), 0, hh - U(2.6)), jawTip = N(hf + U(6) - open * U(1.5), 0, hh - U(5.2) - open * U(6));
  // the crown: nine long horns fanned round the back of the skull and up, the middle one tallest, three snapped short
  const fan = [[-96, 11, 0], [-72, 16, 0], [-48, 14, 1], [-24, 20, 0], [0, 24, 0], [24, 20, 1], [48, 16, 0], [72, 15, 0], [96, 10, 1]];
  const horns = fan.flatMap(([deg, len, snap]) => {
    const a = (deg * Math.PI) / 180, lv = snap ? len * 0.45 : len, sw = U(4);
    const R = (t, bend) => N(hf - U(2) - sw * t - U(lv) * 0.22 * t, Math.sin(a) * U(lv) * t * 0.85, hh + U(2) + Math.cos(a) * U(lv) * t * 0.95 + bend);
    const root = R(0, 0), mid = R(0.5, U(0.8)), tip = R(1, 0);
    return [{ type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.4), r1: U(0.95), ...F(horn) },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(0.95), r1: snap ? U(0.8) : U(0.3), ...F(horn) }];
  });
  // neck spines on the arch, continuing the ruined ridge
  const nsp = [[n1, n2, 0.15, 3.5], [n1, n2, 0.75, 5], [n2, n3, 0.35, 2.5]].map(([a, c, t, ht]) => {
    const q = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - U(3.4)];
    return { type: 'poly', name: 'spine', pts: [[q[0] - U(1.6), q[1] + U(1)], [q[0] - U(1.2), q[1] - U(ht)], [q[0] + U(1.6), q[1] + U(1)]], ...F(horn) };
  });
  const hz = D(hf, 0);
  put(hz - 0.012, { type: 'group', name: 'neck-ridge', underlay: true, children: nsp });
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'union', name: 'neck', ...F(hide), shapes: [
      { type: 'capsule', a: n0, b: n1, r: U(5.4), r1: U(4.2) },
      { type: 'capsule', a: n1, b: n2, r: U(4.2), r1: U(3.4) },
      { type: 'capsule', a: n2, b: n3, r: U(3.4), r1: U(3) }] }] });
  put(hz + (back ? 0.05 : 0.005), { type: 'group', name: 'crown', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2.1), r1: U(1), ...F(hide, 2) }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(4.6), ry: U(3.8), ...F(hide) },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(3.6), r1: U(1.9), ...F(hide) },
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: 3, h: 2, color: 'outline' });
  s.add({ type: 'group', name: 'eshkal', translate: [L.dx, 0], children: kids });
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = L.mouth ?? a.head;
  if (L.eye) a.eye = L.eye;
  if (L.mouth) a.mouth = L.mouth;
  for (const k of Object.keys(a)) a[k] = [a[k][0] + L.dx, a[k][1]];
  return a;
};
