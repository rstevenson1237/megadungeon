// boss-eshkal-the-unmaker base.v12 (2a decorated pass on Robert's approved shape base.v14; volume draft base.v15). Same
// outline as base.v14, every cell one 4-connected silhouette. Carried over from the volume draft: torso 'sphere' (gain 0.8),
// neck, legs and tail 'cyl' (gain 0.5), and the rim light on torso, head and horn. Added inside the silhouette only: the
// void crack now burns (dark edge, glow core), a glow eye, ventral plates and dark back scales on the torso (clipped to it),
// a dark crease at the near knees and elbows, cyl-shaded wing arms, a mouth line and a brow shadow. Left out: anything that moves the outline (bigger wings or head, a longer tail).
// boss-eshkal-the-unmaker base.v14 (shape revision, from base.v7). Robert's note, quoted: "the outline has disconnected
// limbs in some of the positions which is causing issues with the final rendered image". Changed (one thing): every limb
// is joined to the body in every pose, so each cell of every facing, idle, walk and attack frame is ONE connected
// silhouette: each leg gets a hip root running into the torso mass (same part, same band), and any wing, tail or horn
// that left the body in some frame is joined by its root. Checked with a connected-components pass on the render.
// boss-eshkal-the-unmaker base.v7 (u, from base.v6, the shipped sprite) — SHAPE DRAFT for Robert's redo (wave 9,
// 2026-12-03: "front and back read as a horned frog, wings as bare struts or straw; needs membrane wings, a wedge head
// on a neck, one joined body mass, and something that unmakes"). One thing changed: the figure's form, redrawn whole.
// Flat materials (one band per part, the far limbs a band darker), no proc layers but the ground shadow, no decals, no
// finish. Same frame (128 x 160), rig height, states, facings and frame counts; feet on the rig's ground row; the rig's
// spine is shorter (0.42 of its height, was 0.5) so snout, body and tail fit the side views.
//  - facings: s is a 3/4 front (sw yaw), n a 3/4 back (ne), e and w true side views, so all four differ on one body;
//  - membrane wings: a leading-edge arm (shoulder, elbow, high wrist with a thumb claw) and four finger spars with a
//    scalloped membrane between them; half-spread and raised in the s/n views so they frame the body (the wing on the
//    head's side tilted out and down so the head stands clear), folded and swept back over the haunch in the side views; the membrane's trailing edge frays into loose tatters (unravelling);
//  - a thick S-curved neck rising well above the shoulders to a long wedge head with a long hinged jaw and two
//    swept-back horns (no horn crown: the frog/crab read is gone);
//  - one joined body mass, chest to belly to haunch, running on into a long tapering tail that curls out to the side
//    the viewer sees in every facing; four tapering legs with knees, elbows and clawed feet under the body;
//  - the unmaker signature: a ragged void crack down the chest and up the throat (drawn dark now, the decoration pass
//    fills it with the violet glow, the one bright accent);
//  - attack: the head rears back on the wind-up, then lunges down and forward with the jaw open; the wings flare.
// Body stays on the family's accent ramp (recolour: accent) as the largest area so the violet row colour lands on it.
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'g1', recolour: 'accent', notes: 'shape draft (wave 9 redo): membrane wings with arm bone, four spars and frayed scalloped membrane, raised in s/n and folded in side views; thick S neck to a long wedge head and jaw above the shoulders; one joined body mass into a long curled tail; four tapering legs with clawed feet; void crack down chest and throat; flat materials' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  horn: { type: 'swap', options: ['hair', 'skin', 'stone'], default: 'hair' },
  neck: { type: 'range', min: 0.85, max: 1.15, default: 1 },
};

const RIG_H = 54;
const G = 1.08;
const TURN = { s: 'sw', e: 'e', n: 'ne', w: 'w' };

function layout(ctx) {
  const [w, h] = ctx.size, U0 = v => (v * Math.min(w, h)) / 64, U = v => U0(v) * G, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U0(RIG_H), ground,
    proportions: { spine: 0.42, tail: 0.5, leg_up: 0.125, leg_lo: 0.12, barrel: 0.46, head: 0.3, neck: 0.6 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const [sa, sb] = sk.spine, spineY = (sa[1] + sb[1]) / 2, spineL = Math.abs(sb[0] - sa[0]);
  const B = (f, s = 0, hgt = spineY) => P.at('spine', 0.5, f, s, hgt - spineY);
  const D = (f, s = 0) => P.depth('spine') + f * front + s * sx;
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0, walk = ctx.state === 'walk';
  // the strike: reared back and up on the wind-up, lunging down and forward on the hit, then recovering
  const hdf = atk ? [-3, -5, 6, 2][fr % 4] : 0, hdh = atk ? [2, 3.5, -9, -3][fr % 4] : (walk ? [0, -0.6, 0, -0.6][fr % 4] : (fr % 2) * -0.5);
  const side3 = Math.abs(front) < 0.3;   // the e/w side views
  const nk = ctx.params?.neck ?? 1;
  // the head: high above the shoulders on the neck's S; in the 3/4 views it sits further back so it never drops on the chest
  const hf = spineL / 2 + U(side3 ? 3 : 2), hh = spineY + U(side3 ? 21 : 25) * nk;
  const N = (f, s, hgt, k = 1) => B(f + U(hdf) * k, s, hgt + U(hdh) * k);
  const skull = N(hf, 0, hh), near = front > -0.3, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(3), side3 ? 0 : eyeSide * U(1.8), hh + U(0.8)).map(Math.round) : null;
  const mouth = N(hf + U(9), 0, hh - U(2.5)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'w' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach (snout, tail, wing tips) on the frame, the same shift in every frame of a facing
  const rest = rig.pose('idle', 0);
  const mid = Q => (Q.at('spine', 0.5, hf + U(10), 0, 0)[0] + Q.at('spine', 0.5, -spineL / 2 - U(18), 0, 0)[0]) / 2;
  const reach = [N(hf + U(11), 0, hh - U(3)), B(-spineL / 2 - U(side3 ? 14 : 9), U(side3 ? 8 : 24) * tside, U(8)),
    ...(side3 ? [-1, 1].flatMap(v => [B(spineL * -0.4, v * U(9), spineY + U(35)), B(-spineL * 0.9, v * U(8), spineY + U(14))])
      : [-1, 1].map(v => { const q = B(spineL * 0.14, 0, spineY + U(8)), hsd = Math.sign(skull[0] - q[0]) || 1; return [q[0] + v * U(v === hsd ? 29.5 : 26.5), q[1]]; }))].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 1) dx = Math.ceil(1 - lo); else if (hi + dx > w - 2) dx = Math.floor(w - 2 - hi);
  return { w, h, U, rig, P, sk, sx, front, side, side3, ground, spineY, spineL, B, D, N, hf, hh, skull, eye, mouth, near, dx, tside, atk, fr };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, spineL, spineY, side3, atk, fr } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const open = atk ? [0.2, 0.35, 1, 0.45][fr % 4] : 0;
  const flare = atk ? [0.3, 0.7, 1, 0.5][fr % 4] : (ctx.state === 'idle' ? (fr % 2) * 0.12 : (fr % 2) * 0.2);
  const back = front < -0.3;
  const F = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const CY = (mat, gain = 0.5, far = false) => ({ mat, shade: 'cyl', gain: far ? gain * 0.7 : gain, band: far ? 2 : 1 });
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];

  // legs: a heavy thigh/upper arm from the body, a knee or elbow that reads, a tapering shin, a clawed foot
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hindLeg = e[0] === 'B';
    const hip = P.start(up), knee = P.at(up, 1, hindLeg ? U(4.5) : -U(3), k * U(1.5), U(2)), foot = P.end(lo), z = P.depth(lo) + k * sx * U(5);
    const far = z < D(0), b = far ? 2 : 1;
    const toe = P.at(lo, 1, U(3.4), 0, 0);
    const root = B(hindLeg ? -spineL * 0.22 : spineL * 0.2, 0, spineY - U(1));
    const claws = [-1, 0, 1].map(j => { const c = P.at(lo, 1, U(3.6), j * U(1.3), 0); return { type: 'poly', name: 'claw', pts: [[c[0] - 1, foot[1] - 2], [c[0] + sx * 0 + 2, foot[1]], [c[0] - 1, foot[1]]], ...F(horn, 1) }; });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'union', name: hindLeg ? 'hind-leg' : 'fore-leg', ...CY(hide, 0.5, far), shapes: [
        { type: 'capsule', a: root, b: hip, r: U(2.6), r1: hindLeg ? U(3.6) : U(3.2) },
        { type: 'capsule', a: hip, b: knee, r: hindLeg ? U(4.8) : U(4), r1: U(2.7) },
        { type: 'capsule', a: knee, b: foot, r: U(2.6), r1: U(1.6) },
        { type: 'ellipse', cx: (foot[0] + toe[0]) / 2, cy: foot[1] - U(0.9), rx: U(3.1), ry: U(1.2) }] },
    ] });
    for (const c of claws) put(z + 0.01, c);
    // a dark crease across the knee or elbow (near limbs only), kept inside the limb
    if (!far) { const kc = lerp(knee, hip, 0.1); put(z + 0.005, { type: 'ellipse', name: 'joint', cx: kc[0], cy: kc[1], rx: U(1.8), ry: U(0.55), ...F(hide, 2) }); }
  }

  // the tail: thick at the root and running on from the haunch, sweeping out to the viewer's side and tapering to a
  // curled point
  const hind = -spineL / 2, tl = [
    [4, 0, spineY + U(1), U(5.6)], [-2, 0.5, spineY - U(3), U(4.6)], [-8, 2.5, U(8), U(3.6)], [-13, 5.5, U(4.5), U(2.8)],
    [-17, 9.5, U(3.5), U(2.1)], [-18.5, 14, U(5), U(1.5)], [-17, 17, U(8.5), U(1)], [-14, 17.5, U(10.5), U(0.5)],
  ].map(([f, sd, hgt, r]) => [hind + U(f) * (side3 ? 0.72 : 0.45), U(sd) * (side3 ? 0.9 : 1.1) * L.tside, hgt + (side3 && hgt < spineY ? U(Math.max(0, -f - 15) * 1.5) : 0), r]);
  const tsegs = [];
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    tsegs.push({ type: 'capsule', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1 });
  }
  put(D(hind, 0) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [{ type: 'union', name: 'tail', ...CY(hide), shapes: tsegs }] });

  // the body: one joined mass, a deep chest under the shoulders tapering through the belly to a rounded haunch
  const haunch = B(-spineL * 0.3, 0, spineY + U(0.5)), waist = B(-spineL * 0.05, 0, spineY + U(0.5)), chest = B(spineL * 0.22, 0, spineY + U(1)),
    withers = B(spineL * 0.12, 0, spineY + U(6)), brisket = B(spineL * 0.3, 0, spineY - U(4));
  const ridge = [0.2, 0.08, -0.04, -0.16, -0.28].map((k, i) => {
    const f = spineL * k, top = [11, 10.5, 8.5, 7.5, 7][i], ht = [3, 3.6, 3, 2.4, 2][i];
    return { type: 'poly', name: 'spine', pts: [B(f + U(1.6), 0, spineY + U(top - 1.5)), B(f - U(1.4), 0, spineY + U(top + ht)), B(f - U(1.8), 0, spineY + U(top - 1.5))], ...F(horn) };
  });
  const tshapes = [
    { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(8), ry: U(7) },
    { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8.5), ry: U(6.4) },
    { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10), ry: U(9.4) },
    { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) },
    { type: 'ellipse', cx: brisket[0], cy: brisket[1], rx: U(7), ry: U(6) }];
  // ventral plates (pale) and dark back scales, clipped to the torso so they never reach the outline
  const plates = back ? [] : [0, 1, 2, 3, 4].map(i => { const c = B(spineL * (0.3 - i * 0.1), 0, spineY - U(5.2 - i * 0.2)); return { type: 'ellipse', name: 'plate', cx: c[0], cy: c[1], rx: U(side3 ? 1.1 : 2.3), ry: U(side3 ? 2.2 : 1), ...F(hide, 0) }; });
  const scales = [0, 1, 2, 3].map(i => { const c = B(spineL * (0.16 - i * 0.12), 0, spineY + U(back ? 1.5 : 4 - i * 0.4)); return { type: 'ellipse', name: 'scale', cx: c[0], cy: c[1], rx: U(back ? 2 : 1.7), ry: U(back ? 1.1 : 1.1), ...F(hide, 2) }; });
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    { type: 'group', name: 'ridge', underlay: true, children: ridge },
    { type: 'union', name: 'torso', mat: hide, shade: 'sphere', gain: 0.8, shapes: tshapes },
    { type: 'group', name: 'torso-detail', clip: { type: 'union', shapes: tshapes }, children: [...plates, ...scales] },
  ] });

  // membrane wings: the leading-edge arm (shoulder, elbow, high wrist, a thumb claw) and four finger spars; the
  // membrane between the spars is scalloped and its trailing edge frays into tatters. Raised and half-spread in the
  // 3/4 views, folded and swept back over the back in the side views.
  const S0 = B(spineL * 0.14, 0, spineY + U(8)), headSide = Math.sign(L.skull[0] - S0[0]) || 1;
  for (const v of [-1, 1]) {
    const nearW = side3 ? v > 0 : v * sx > 0, b = nearW ? 1 : 2, fl = flare;
    // in the 3/4 views the wing on the head's side is
    // tilted out and down about the shoulder (and a little smaller), so the head and neck stand clear of it
    const hs = !side3 && v === headSide ? 0.8 : 1, tilt = !side3 && v === headSide ? 0.45 : 0;
    // side views: the rig's body frame, the wing folded back over the back; 3/4 views: spread across the picture
    // (screen space from the shoulder), raised so both wings frame the body
    const W = side3
      ? (f, sd, hgt) => B(spineL * f, v * U(sd), spineY + U(hgt))
      : (o, up) => { const c = Math.cos(tilt), n = Math.sin(tilt), o2 = (o * c + up * n) * hs, u2 = (up * c - o * n) * hs; return [S0[0] + v * U(o2), S0[1] - U(u2)]; };
    const sh = side3 ? W(0.08, 4, 8) : W(2.5, 0);
    const elbow = side3 ? W(-0.24, 6, 15 + fl * 2) : W(10 + fl, 10 + fl * 2);
    const wr = side3 ? W(-0.04, 8, 26 + fl * 5) : W(15 + fl * 0.6, 22 + fl * 4);
    const tips = side3 ? [
      W(-0.5, 9, 31 + fl * 4), W(-0.85, 9, 25 + fl * 3), W(-1.0, 8, 16 + fl * 2), W(-0.82, 6, 8 + fl),
    ] : [
      W(20 + fl * 0.3, 29 + fl * 4), W(23 + fl * 0.3, 20 + fl * 3), W(21 + fl * 0.3, 7 + fl * 2), W(14, -3),
    ];
    const root = side3 ? W(-0.45, 3, 7) : W(3, -4);
    // scallops: each web's trailing edge bows in toward the wrist, frayed into loose threads
    const edge = [];
    const ends = [...tips, root];
    for (let i = 0; i < ends.length - 1; i++) {
      const a = ends[i], c = ends[i + 1], m = lerp(lerp(a, c, 0.5), wr, i === ends.length - 2 ? 0.15 : 0.28);
      const q1 = lerp(a, m, 0.55), q2 = lerp(m, c, 0.45);
      const dn = [(m[0] - wr[0]), (m[1] - wr[1])], dl = Math.hypot(...dn) || 1, ux = dn[0] / dl, uy = dn[1] / dl;
      const t1 = [q1[0] + ux * U(2.6 + (i % 2)), q1[1] + uy * U(2.6 + (i % 2))], t2 = [q2[0] + ux * U(2), q2[1] + uy * U(2)];
      const nb = (q, k) => [q[0] - uy * U(k), q[1] + ux * U(k)];
      edge.push(a, q1, nb(q1, -0.7), t1, nb(q1, 0.7), m, nb(q2, -0.7), t2, nb(q2, 0.7), q2);
    }
    const z = D(0) + (nearW ? 0.6 : -0.6);
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'membrane', pts: [sh, elbow, wr, ...edge, root], ...F(pal.leather, 1) },
      { type: 'capsule', name: 'wing-arm', a: sh, b: elbow, r: U(2.4), r1: U(1.7), ...CY(hide, 0.5, !nearW) },
      { type: 'capsule', name: 'wing-arm', a: elbow, b: wr, r: U(1.7), r1: U(1.2), ...CY(hide, 0.5, !nearW) },
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 0.75 : 1), r1: U(0.4), ...F(hide, 2) })),
      { type: 'poly', name: 'wing-claw', pts: [[wr[0] - U(1), wr[1]], [wr[0] + U(0.5) * v, wr[1] - U(3)], [wr[0] + U(1), wr[1]]], ...F(horn) },
    ] });
  }

  // the neck: thick from the chest, an S that bows forward low, back in the middle and forward again under the head
  const n0 = B(spineL * 0.3, 0, spineY + U(3)), n1 = N(spineL / 2 + U(side3 ? 4 : 1.5), 0, spineY + U(10), 0.25),
    n2 = N(spineL / 2 + U(side3 ? 2 : 0), 0, spineY + U(side3 ? 16 : 18), 0.6), n3 = N(hf - U(2), 0, hh - U(0.5), 0.95);
  // the long wedge skull: a deep brow tapering to a narrow snout, the lower jaw hinged under it
  const brow = N(hf, 0, hh + U(0.5)), snout = N(hf + U(10), 0, hh - U(2.2));
  const jawRoot = N(hf + U(0.5), 0, hh - U(2.2)), jawTip = N(hf + U(9) - open * U(2), 0, hh - U(4) - open * U(6));
  // two horns swept back from the brow
  const horns = [-1, 1].map(k => {
    const a = N(hf - U(1), k * U(2.2), hh + U(2.4)), m = N(hf - U(5), k * U(3.2), hh + U(5.5)), t = N(hf - U(10), k * U(3.8), hh + U(6.5));
    return { type: 'group', name: 'horn', underlay: true, children: [
      { type: 'capsule', name: 'horn', a, b: m, r: U(1.5), r1: U(1), ...F(horn) },
      { type: 'capsule', name: 'horn', a: m, b: t, r: U(1), r1: U(0.35), ...F(horn) }] };
  });
  // the neck rises between the wings: in the back views it is drawn over the near wing's root
  const hz = back ? Math.max(D(hf, 0), D(0) + 0.7) : D(hf, 0);
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'union', name: 'neck', ...CY(hide), shapes: [
      { type: 'capsule', a: n0, b: n1, r: U(6), r1: U(4.6) },
      { type: 'capsule', a: n1, b: n2, r: U(4.6), r1: U(3.8) },
      { type: 'capsule', a: n2, b: n3, r: U(3.8), r1: U(3.2) }] }] });
  // the void crack: a ragged dark gap down the chest and up the throat (front and side views)
  if (!back) {
    const c0 = B(spineL * 0.3 + U(side3 ? 7 : 3), 0, spineY - U(4)), c1 = lerp(n0, n1, 0.5), c2 = lerp(n1, n2, 0.6);
    const off = side3 ? U(2.5) : 0, pt = (q, dxp, dyp) => [q[0] + dxp + (side3 ? sx * off : 0), q[1] + dyp];
    put(hz - 0.009, { type: 'poly', name: 'void-crack', color: 'outline', pts: [
      pt(c2, 0, 0), pt(c1, U(1.4), U(1)), pt(c1, U(0.4), U(2.5)), pt(lerp(c1, c0, 0.5), U(1.8), 0), pt(c0, U(0.8), -U(1.5)),
      pt(c0, 0, U(1.5)), pt(c0, -U(1.2), -U(0.5)), pt(lerp(c1, c0, 0.5), -U(1.6), -U(1)), pt(c1, -U(1.4), -U(0.5)), pt(c2, -U(0.8), U(1.5))] });
    // the glow burns in the crack's core, brightest at its heart
    const g0 = pt(c2, 0, U(0.6)), g1 = pt(c1, U(0.5), U(0.8)), g2 = pt(lerp(c1, c0, 0.5), U(0.2), 0), g3 = pt(c0, U(0.2), -U(0.3));
    put(hz - 0.008, { type: 'group', name: 'void-glow', children: [
      { type: 'capsule', name: 'void-glow', a: g0, b: g1, r: U(0.45), r1: U(0.55), color: 'glow.1' },
      { type: 'capsule', name: 'void-glow', a: g1, b: g2, r: U(0.55), r1: U(0.5), color: 'glow.1' },
      { type: 'capsule', name: 'void-glow', a: g2, b: g3, r: U(0.5), r1: U(0.35), color: 'glow.1' },
      { type: 'capsule', name: 'void-heart', a: g1, b: g2, r: U(0.25), r1: U(0.25), color: 'glow.0' }] });
  }
  put(hz + (back ? 0.05 : -0.005), { type: 'group', name: 'horns', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2), r1: U(0.9), ...F(hide, 2) }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(4), ry: U(3.4), ...F(hide) },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(3.2), r1: U(1.5), ...F(hide) },
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) {
    kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: 3, h: 2, color: 'glow.1' });
    kids.push({ type: 'rect', name: 'eye-core', x: L.eye[0] + 1, y: L.eye[1], w: 1, h: 1, color: 'glow.0' });
    // brow shadow over the eye (inside the skull)
    kids.push({ type: 'rect', name: 'brow', x: L.eye[0] - 1, y: L.eye[1] - 1, w: 4, h: 1, ...F(hide, 2) });
  }
  // mouth line along the hinge of the jaw, kept inside the head
  if (!back) {
    const m0 = lerp(jawRoot, snout, 0.15), m1 = lerp(jawRoot, snout, 0.75);
    kids.push({ type: 'line', name: 'mouth-line', x0: m0[0], y0: m0[1] + 1, x1: m1[0], y1: m1[1] + 1, w: 1, color: 'outline' });
  }
  s.add({ type: 'group', name: 'eshkal', translate: [L.dx, 0], children: kids });
  return ctx.lib.proc(s).add('rimLight', { part: ['torso', 'head', 'horn', 'wing-arm'], side: 'lit' }).add('groundShadow', {}).render();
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
