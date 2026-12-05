// boss-eshkal-the-unmaker base.v5 (x2, from base.v4) — the one retry after the blind review of base.v4 (5.5). Same frame
// (128 x 160), rig, bone lengths, states, facings, frame counts and ground anchor. What changed, by the blind notes:
//  1. wings in all four facings: one membrane panel per wing spanning wrist, every finger and the flank, filled with the
//     darkest step of the body ramp, with lighter edges (body mid step) along each spar and a scalloped trailing edge
//     between the finger tips; the holes are gone. In the front and back views both wings now spread wide to the sides
//     (the far wing droops, broken) so the panels read face-on. Spars stay at least 2 px.
//  2. front and back views: the head sits high on a projecting neck — a wedge-shaped dragon head (broad brow, tapering
//     snout, darker jaw under it) in the front view; the back of the neck and the skull rising above the shoulders in the
//     back view. The crown is cut to five long back-swept horns (one snapped) so a dark gap separates head and wings.
//  3. back view: the rib cut-outs no longer split the hind thigh from the body (no rib subtraction outside the side
//     view), so the lower-right blob is joined to the body; the tail lies low and curls along the ground.
//  4. limbs: each lower leg is one shape (a knee knob, a shin tapering to the ankle, a broad foot) with light bone claws,
//     lit from the upper left across the limb (cyl), and the torso is one broad lit mass (larger round) — no pillow shading.
// Colour: the body stays on the accent ramp (recolour: accent); the void fire stays the one bright accent.
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'x2', recolour: 'accent', notes: 'x2 retry: membrane panels between spars, projecting neck and wedge head in front/back, five back-swept horns, joined hind thigh and low tail in back view, articulated directionally lit limbs; was: decoration of the approved v3 shape with the outline notes fixed: front S and back N views, fused body mass, bent forelegs, long curling tail, larger horned head, 2 px wing struts; directional hide shading, ashen torn membranes, bone crown, void-fire eyes, chest fissure and maw, rib/scute/brow decals, AO, rim light, ground shadow' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'accent' },
  horn: { type: 'swap', options: ['hair', 'skin', 'stone'], default: 'hair' },
  neck: { type: 'range', min: 0.85, max: 1.15, default: 1 },
};

// rig height in frame units (U = 2 px on the 128 x 160 frame); G scales the body's own measures to the rig
const RIG_H = 54;
const G = 1.08;
const TURN = { s: 's', e: 'se', n: 'n', w: 'nw' };

function layout(ctx) {
  const [w, h] = ctx.size, U0 = v => (v * Math.min(w, h)) / 64, U = v => U0(v) * G, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, height: U0(RIG_H), ground,
    proportions: { spine: 0.5, tail: 0.5, leg_up: 0.125, leg_lo: 0.12, barrel: 0.46, head: 0.3, neck: 0.6 * (ctx.params?.neck ?? 1) } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const fS = ctx.facing === 's', fN = ctx.facing === 'n', fE = !fS && !fN;
  const [sa, sb] = sk.spine, spineY = (sa[1] + sb[1]) / 2, spineL = Math.abs(sb[0] - sa[0]);
  const B = (f, s = 0, hgt = spineY) => P.at('spine', 0.5, f, s, hgt - spineY);
  const D = (f, s = 0) => P.depth('spine') + f * front + s * sx;
  const rest = rig.pose('idle', 0), e0 = rest.end('neck'), e1 = P.end('neck'), dv = [e1[0] - e0[0], e1[1] - e0[1]];
  // the walk's head bob is damped (a heavy head rides steady); the strike keeps its full arc
  const kd = ctx.state === 'walk' ? 0.35 : 1, kx = ctx.state === 'attack' ? 0.6 : 1;
  const N = (f, s, hgt, k = 1) => { const q = B(f, s, hgt); return [q[0] + dv[0] * k * 0.6 * kd * kx, q[1] + dv[1] * k * 0.75 * kd]; };
  // the head hangs low and forward of the neck's arch; in the front view the longer neck swings it toward the viewer
  // and a little to the side (hs), so the face, not the crown's back, meets the camera
  const nk = ctx.params?.neck ?? 1, hf = spineL / 2 + U(fS ? 7 : fN ? 9 : 15), hh = spineY + U(fS ? 17 : fN ? 12 : 9) * nk, hs = fS ? U(1.5) : 0;
  const skull = N(hf, hs, hh), eyeUp = hh + U(0.9);
  const eyes = fS ? [-1, 1].map(k => N(hf + U(2.6), hs + k * U(2.6), eyeUp).map(Math.round))
    : fE ? [N(hf + U(2.4), -Math.sign(sx) * U(2.6), eyeUp).map(Math.round)] : [];
  const mouth = N(hf + U(8), hs, hh - U(4.5)).map(Math.round);
  const tside = fE ? 1 : -1;
  // the tail: [forward from the hip, side, height above ground, half width], sweeping low and out, then curling
  const hind = -spineL / 2;
  // (v5) the front view hides the tail's root behind the body and curls it out on the ground past a hind foot; the back
  // view drops it from the rump to the ground beside a hind leg and curls it along the ground (no raised arm)
  const tail = (fE ? [[3, 0, 1, 5.2], [-3, 1, -5, 4.3], [-9, 3, 8, 3.5], [-14, 5.5, 4, 2.8], [-18, 9, 2.2, 2.2], [-20, 13, 1.7, 1.7], [-19.5, 17, 1.6, 1.3]]
    : fS ? [[7, 0, 18, 3.8], [6, 8, 16, 3.4], [5, 14, 9, 2.9], [7, 19, 3, 2.5], [11, 22, 1.6, 2.1], [15, 22.5, 1.5, 1.7], [18, 20.5, 1.4, 1.3]]
      : [[2, 0, 0, 4.4], [1, 7, 7, 3.8], [2, 13, 3, 3.2], [5, 18, 2.2, 2.7], [9, 21, 1.7, 2.2], [13, 21.5, 1.5, 1.7], [16, 19.5, 1.4, 1.3]])
    .map(([f, sd, hgt, r], i) => [hind + U(f) * (fE ? 0.8 : 1), U(sd) * (fE ? 0.8 : 1) * tside, i < (fE ? 2 : fN ? 1 : 0) ? spineY + U(hgt) : U(hgt), U(r)]);
  const tip = tail[tail.length - 1];
  const verts = (fE ? [[-18.6, 19.6, 1.6, 1.05], [-17, 21.6, 1.8, 0.9], [-15, 22.8, 2, 0.75]] : fS ? [[20, 18.6, 1.6, 1.05], [21.4, 16.6, 1.8, 0.9], [22.4, 14.6, 2, 0.75]] : [[18, 17.6, 1.6, 1.05], [19.4, 15.6, 1.8, 0.9], [20.4, 13.6, 2, 0.75]])
    .map(([f, sd, hgt, r]) => [hind + U(f) * (fE ? 0.8 : 1), U(sd) * (fE ? 0.8 : 1) * tside, U(hgt), U(r)]);
  // the wings: shoulder, a thrown-out elbow, a high wrist, three finger tips and the membrane's root on the flank. The
  // side view keeps v4's swept-back wings; the front and back views spread both wings wide to the sides, face-on.
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0;
  const flare = atk ? [0.2, 0.6, 1, 0.4][fr % 4] : (ctx.state === 'idle' ? fr % 2 * 0.15 : (fr % 2) * 0.25);
  const wings = [-1, 1].map(v => {
    const nearW = fE ? v * sx > 0 : v > 0, broken = !nearW, fl = broken ? flare * 0.4 : flare;
    const W = (f, sd, hgt) => B(spineL * f, v * U(sd), spineY + U(hgt));
    if (fE) return { v, nearW, broken, sh: W(0.2, 4.5, 8),
      elbow: broken ? W(0.24, 11, 16 + fl * 2) : W(0.24, 12, 19 + fl * 2),
      wr: broken ? W(0.02, 16, 21 + fl * 3) : W(0.02, 15.5, 33 + fl * 4),
      tips: broken ? [W(-0.48, 21, 9 + fl * 2), W(-0.58, 16, 1), W(-0.3, 12, -2)] : [W(-0.58, 20.5, 27 + fl * 2.5), W(-0.64, 17, 9 + fl * 2), W(-0.4, 11, 1)],
      root: W(-0.26, 3, 7) };
    return { v, nearW, broken, sh: W(0.12, 5, 8.5),
      elbow: broken ? W(0.1, 11.5, 16 + fl * 2) : W(0.1, 11.5, 19 + fl * 2),
      wr: broken ? W(0.06, 16, 23 + fl * 3) : W(0.06, 16.5, 30 + fl * 4),
      tips: broken ? [W(0, 25.5, 16 + fl * 2), W(-0.04, 24.5, 7), W(-0.06, 19, 1.5)] : [W(0, 27, 26 + fl * 2.5), W(-0.04, 27, 14 + fl * 2), W(-0.06, 22.5, 4.5)],
      root: W(-0.04, 7, 4.5) };
  });
  // centre the figure's reach (snout, tail tip and wing tips) on the frame, the same shift in every frame of a facing
  const mid = Q => (Q.at('spine', 0.5, hf + U(9), 0, 0)[0] + Q.at('spine', 0.5, verts[2][0], verts[2][1], 0)[0]) / 2;
  const reach = [N(hf + U(9), hs, hh - U(4)), N(hf - U(16), 0, hh + U(18)),
    ...wings.flatMap(g => [g.wr, ...g.tips]),
    ...verts.map(([f, sd, hgt]) => B(f, sd, hgt)), B(tip[0], tip[1], tip[2])].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 1) dx = Math.ceil(1 - lo); else if (hi + dx > w - 2) dx = Math.floor(w - 2 - hi);
  return { wings, flare, w, h, U, rig, P, sk, sx, front, side, ground, spineY, spineL, B, D, N, hf, hh, hs, skull, eyes, mouth, dx, tside, tail, verts, fS, fN, fE };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, hs, spineL, spineY, fS, fN } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0, open = atk ? [0.25, 0.55, 1, 0.4][fr % 4] : 0, fE = L.fE;
  const back = front < 0;
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  const CYL = { mat: hide, shade: 'normal', round: U(2.6), gain: 0.9 }, SHADOW = { mat: hide, shade: 'flat', band: 2 };
  // limbs: lit across the limb from the upper-left light (cyl), one shape per lower leg, so no per-segment pillows
  const LIMB = { mat: hide, shade: 'cyl', gain: 1.6 };

  // legs: set wide, the knees and elbows thrown out; a heavy upper leg (fused into the body mass on the near side), a
  // bent joint, a thick forearm or shin, a broad clawed foot. The far legs stand in the body's shadow.
  const fused = [];
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hind = e[0] === 'B';
    const hip = P.start(up), knee = P.at(up, 1, hind ? U(5) : -U(4), k * U(5.5), U(2.5)), foot = P.end(lo), z = P.depth(lo) + k * sx * U(5);
    const far = z < D(0) - U(1);
    const mid = lerp(hip, knee, 0.55);
    const upper = { type: 'capsule', a: hip, b: knee, r: hind ? U(5) : U(4.2), r1: U(2.7) };
    const style = far ? SHADOW : CYL;
    const ankle = lerp(knee, foot, 0.82), fc = P.at(lo, 1, U(1.4), 0, 0);
    const claws = [-1, 0, 1].map(j => { const c = P.at(lo, 1, U(3), k * U(0.6) + j * U(1.6), 0); return { type: 'rect', name: 'claw', x: Math.round(c[0]) - 1, y: Math.round(c[1]) - 2, w: 2, h: 3, color: 'hair.0' }; });
    if (!far) fused.push(upper, { type: 'circle', cx: mid[0], cy: mid[1], r: hind ? U(4.4) : U(3.6) });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'union', name: 'shin', ...(far ? SHADOW : LIMB), shapes: [
        ...(far ? [upper] : []),
        { type: 'circle', cx: knee[0], cy: knee[1], r: hind ? U(3) : U(2.7) },
        { type: 'capsule', a: knee, b: ankle, r: U(2.5), r1: U(1.5) },
        { type: 'capsule', a: ankle, b: [ankle[0], foot[1] - U(1)], r: U(1.6) },
        { type: 'ellipse', cx: fc[0], cy: foot[1] - U(0.9), rx: U(3.4), ry: U(1.4) }] },
    ] });
    for (const c of claws) put(z + 0.01, c);
  }

  // the tail: one tapering band, thick at the root, sweeping low and out to the side and curling, then bare vertebrae
  const tp = L.tail.map(([f, sd, hgt]) => B(f, sd, hgt));
  put(D(L.tail[1][0], L.tail[1][1]) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'union', name: 'tail', ...(fE ? { ...LIMB, axis: 'x', gain: 1.3 } : CYL), shapes: tp.slice(1).map((q, i) => ({ type: 'capsule', a: tp[i], b: q, r: L.tail[i][3], r1: L.tail[i + 1][3] })) }] });
  L.verts.forEach(([f, sd, hgt, r], i) => {
    const q = B(f, sd, hgt);
    put(D(f, sd) - 0.2 + i * 0.001, { type: 'circle', name: 'vertebra', cx: q[0], cy: q[1], r, mat: horn, shade: 'flat', band: 1, underlay: true });
  });

  // the body: a deep gaunt ribcage under the withers, its underside scalloped by the ribs, a belly tucked up hard behind
  // it, a smaller haunch — one mass with the near upper legs, the neck root and the wing shoulders
  const haunch = B(-spineL * 0.32, 0, spineY + U(1)), waist = B(-spineL * 0.08, 0, spineY + U(3)), chest = B(spineL * 0.22, 0, spineY + U(1.5)),
    withers = B(spineL * 0.1, 0, spineY + U(7.5));
  const ribs = [0.36, 0.25, 0.14, 0.03].map(k => { const q = B(spineL * k, 0, spineY - U(9.6)); return { type: 'ellipse', cx: q[0], cy: q[1], rx: U(1.9), ry: U(2.8) }; });
  const ridge = [[0.26, 11, 4.5, 0], [0.17, 13.5, 6.5, 0], [0.08, 13.8, 3, 1], [-0.02, 12.5, 5.5, 0], [-0.12, 10.5, 2.2, 1], [-0.22, 9, 4.5, 0], [-0.32, 8, 3.2, 0], [-0.42, 6.5, 1.6, 1]];
  const spines = ridge.map(([k, top, ht, snap]) => {
    const f = spineL * k, a = B(f + U(1.9), 0, spineY + U(top - 1.2)), c = B(f - U(1.9), 0, spineY + U(top - 1.2));
    const t = B(f - U(1.4), 0, spineY + U(top + ht));
    return snap ? { type: 'poly', name: 'spine', pts: [a, B(f + U(0.4), 0, spineY + U(top + ht)), B(f - U(1.4), 0, spineY + U(top + ht * 0.6)), c], mat: horn, shade: 'flat', band: 1 }
      : { type: 'poly', name: 'spine', pts: [a, t, c], mat: horn, shade: 'linear' };
  });
  const n0 = B(spineL * 0.32, 0, spineY + U(fS ? 8 : 3)), n1 = N(spineL / 2 + U(4), hs * 0.15, spineY + U(13), 0.3), n2 = N(spineL / 2 + U(fS ? 6 : fN ? 7 : 9.5), hs * 0.5, spineY + U(fS ? 14 : fN ? 11 : 15.5), 0.6),
    n3 = N(hf - U(2), hs * 0.9, hh + U(1.5), 0.9);
  const shoulders = [-1, 1].map(v => { const q = B(spineL * 0.2, v * U(4), spineY + U(8)); return { type: 'circle', cx: q[0], cy: q[1], r: U(3.4) }; });
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    ...(fN ? [] : [{ type: 'group', name: 'ridge', underlay: true, children: spines }]),
    { type: 'subtract', name: 'torso', mat: hide, shade: 'normal', round: U(6.5), gain: 0.9, shapes: [
      { type: 'union', shapes: [
        { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(7.4), ry: U(6.6) },
        { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8), ry: U(5) },
        { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10.5), ry: U(10) },
        { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) },
        { type: 'capsule', a: n0, b: lerp(n0, n1, 0.5), r: U(5.6), r1: U(4.8) },
        ...shoulders, ...fused] },
      ...(fE ? ribs : [])] },
    // the back view looks down the ruined ridge: its spines run over the back toward the viewer
    ...(fN ? [{ type: 'group', name: 'ridge', underlay: true, children: spines }] : []),
  ] });

  // wings: the arm climbs from the shoulder past a thrown-out elbow to a high wrist; three bone fingers reach on and a
  // membrane panel (the body ramp's darkest step) spans wrist, fingers and flank, scalloped between the finger tips,
  // with lighter edges along every spar (a decal below). The far wing (the creature's left in front and back) is broken.
  const scars = [], sparEdges = [];
  for (const g of L.wings) {
    const { nearW, sh, elbow, wr, tips, root } = g;
    const sc = (a, c) => lerp(lerp(a, c, 0.5), wr, 0.22);
    const s01 = sc(tips[0], tips[1]), s12 = sc(tips[1], tips[2]), s2r = sc(tips[2], root);
    const z = fE ? D(0) + (nearW ? 0.5 : -0.5) : D(0) + (fN ? 0.5 : -0.5);
    const arm = (a, c, r, r1) => ({ type: 'capsule', name: 'wing-arm', a, b: c, r, r1, ...(nearW || !fE ? CYL : SHADOW) });
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'membrane', pts: [sh, elbow, wr, tips[0], s01, tips[1], s12, tips[2], s2r, root], mat: hide, shade: 'flat', band: 2 },
      arm(sh, elbow, U(2.2), U(1.7)), arm(elbow, wr, U(1.7), U(1.3)),
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 1.1 : 1.25), r1: U(0.7), mat: horn, shade: 'flat', band: nearW || !fE ? 0 : 1 })),
      { type: 'rect', name: 'wing-claw', x: Math.round(wr[0]) - 1, y: Math.round(wr[1]) - 4, w: 2, h: 3, color: 'hair.0' },
    ] });
    for (const t of tips) sparEdges.push([wr, lerp(wr, t, 0.94), U(3.6)]);
    sparEdges.push([elbow, wr, U(4.4)], [sh, elbow, U(5)]);
    if (fE) scars.push([lerp(s01, wr, 0.1), lerp(s01, wr, 0.36)]);
  }

  // the neck: thick from the chest, arching up over the shoulders and then hanging the head low and forward
  const brow = N(hf - U(0.5), hs, hh + U(0.5)), snout = N(hf + U(8), hs * 1.15, hh - U(3.8));
  const jawRoot = N(hf - U(1), hs, hh - U(2.8)), jawTip = N(hf + U(6.5) - open * U(1.5), hs * 1.1, hh - U(5.6) - open * U(6));
  // the crown: nine long horns fanned round the back of the skull and up, the middle one tallest, three snapped short
  const fan = fE ? [[-34, 15, 0], [-15, 21, 0], [0, 23, 0], [15, 21, 0], [34, 15, 1]] : [[-46, 15, 0], [-22, 19, 0], [0, 17, 1], [22, 19, 0], [46, 15, 0]];
  const horns = fan.flatMap(([deg, len, snap]) => {
    const a = (deg * Math.PI) / 180, lv = snap ? len * 0.45 : len;
    // swept back over the neck (in the side view) and up; the front and back views see them rise from the skull's top
    const R = (t, bend) => N(hf - U(2.5) - U(lv) * (fE ? 0.62 : 0.3) * t, hs + Math.sin(a) * U(lv) * t * (fE ? 0.55 : 1), hh + U(2.5) + Math.cos(a) * U(lv) * t * (fE ? 0.6 : 0.8) + bend);
    const root = R(0, 0), mid = R(0.5, U(0.8)), tip = R(1, 0);
    return [{ type: 'group', name: 'horn', underlay: !fE, children: [
      { type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.5), r1: U(1.05), mat: horn, shade: 'flat', band: 0 },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(1.05), r1: snap ? U(0.85) : U(0.4), mat: horn, shade: 'flat', band: 0 }] }];
  });
  const nsp = [[n1, n2, 0.15, 3.5], [n1, n2, 0.75, 5], [n2, n3, 0.35, 2.5]].map(([a, c, t, ht]) => {
    const q = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - U(3.4)];
    return { type: 'poly', name: 'spine', pts: [[q[0] - U(1.6), q[1] + U(1)], [q[0] - U(1.2), q[1] - U(ht)], [q[0] + U(1.6), q[1] + U(1)]], mat: horn, shade: 'linear' };
  });
  const hz = D(hf, 0);
  put(hz - 0.012, { type: 'group', name: 'neck-ridge', underlay: true, children: nsp });
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'union', name: 'neck', ...CYL, shapes: [
      { type: 'capsule', a: n0, b: n1, r: U(fS ? 4.6 : 5.2), r1: U(4.3) },
      { type: 'capsule', a: n1, b: n2, r: U(4.3), r1: U(3.6) },
      { type: 'capsule', a: n2, b: n3, r: U(3.6), r1: U(3.3) }] }] });
  put(hz + (back ? 0.05 : 0.005), { type: 'group', name: 'crown', underlay: true, children: horns });
  const off = (q, x, y) => [q[0] + U(x), q[1] + U(y)];
  if (fS) {
    // the front view: a wedge-shaped dragon head on the projecting neck — a broad brow under the crown, cheeks, a snout
    // tapering toward the viewer, and a darker jaw below it that drops when the maw opens
    put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
      { type: 'poly', name: 'jaw', pts: [off(brow, -4.4, 1.6), off(brow, 4.4, 1.6), off(jawTip, 2.1, -0.4), off(jawTip, 1, 1), off(jawTip, -1, 1), off(jawTip, -2.1, -0.4)], mat: hide, shade: 'flat', band: 2 }] });
    put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
      { type: 'poly', name: 'skull', pts: [off(brow, -4.6, -2.6), off(brow, 4.6, -2.6), off(brow, 6.4, 0.4), off(brow, 4.8, 3), off(snout, 3, -0.6), off(snout, 2, 1.4), off(snout, -2, 1.4), off(snout, -3, -0.6), off(brow, -4.8, 3), off(brow, -6.4, 0.4)],
        mat: hide, shade: 'normal', round: U(3), gain: 0.9 },
    ] });
  } else if (!fN) {
    put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
      { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2.3), r1: U(1.15), mat: hide, shade: 'flat', band: 2 }] });
    put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
      { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(5.4), ry: U(4.4), mat: hide, shade: 'normal', round: U(2.5), gain: 0.8 },
      { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(4.1), r1: U(2.2), mat: hide, shade: 'normal', round: U(2), gain: 0.8 },
    ] });
  } else {
    // the back view: the back of the skull, wedge-shaped from behind (wide at the jaw hinges), above the rising neck
    put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
      { type: 'poly', name: 'skull', pts: [off(brow, -3.8, -3.6), off(brow, 3.8, -3.6), off(brow, 6.4, 0.4), off(brow, 4.4, 4), off(brow, -4.4, 4), off(brow, -6.4, 0.4)],
        mat: hide, shade: 'normal', round: U(3), gain: 0.9 }] });
  }

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  s.add({ type: 'group', name: 'eshkal', translate: [L.dx, 0], children: kids });

  // decals and the eyes are in frame pixels: shift by the figure's centring offset
  const X = q => [q[0] + L.dx, q[1]];
  const bar = (a, b, wd) => { const ddx = b[0] - a[0], ddy = b[1] - a[1], l = Math.hypot(ddx, ddy) || 1, nx = -ddy / l * wd / 2, ny = ddx / l * wd / 2;
    return { type: 'poly', pts: [X([a[0] + nx, a[1] + ny]), X([b[0] + nx, b[1] + ny]), X([b[0] - nx, b[1] - ny]), X([a[0] - nx, a[1] - ny])] }; };
  const dot = (q, r) => ({ type: 'circle', cx: q[0] + L.dx, cy: q[1], r });

  // the eyes: void-fire slits with a hot core
  const eyeKids = L.eyes.flatMap(e => [{ type: 'rect', name: 'eye', x: e[0] + L.dx, y: e[1], w: 3, h: 2, color: 'glow.1' },
    { type: 'rect', name: 'eye', x: e[0] + L.dx + 1, y: e[1], w: 1, h: 1, color: 'glow.0' }]);
  if (eyeKids.length) s.add({ type: 'group', name: 'eyes', children: eyeKids });

  let pr = ctx.lib.proc(s)
    .add('ao', { part: ['torso', 'neck', 'shin', 'jaw'] })
    .add('materialNoise', { part: ['torso', 'tail'], amount: 0.05, scale: 2, seed: ctx.variant ?? 0 })
    .add('rimLight', { part: ['horn', 'wing-finger', 'spine'], side: 'lit' });
  pr = pr.add('decal', { name: 'spar-edges', part: 'membrane', mat: prm.hide, band: 1, shape: sparEdges.map(([a, b, wd]) => bar(a, b, wd)) });
  if (scars.length) pr = pr.add('decal', { name: 'scars', part: 'membrane', mat: 'hair', band: 2, shape: scars.map(([a, b]) => bar(a, b, U(0.9))) });

  // rib grooves along the gaunt flank (side and front views), dorsal scutes down the back (back view)
  if (L.fE && !back) {
    const grooves = [0.33, 0.22, 0.11].map(k => [B(spineL * k + U(0.6), 0, spineY - U(2)), B(spineL * k - U(0.6), 0, spineY - U(7.5))]);
    pr = pr.add('decal', { name: 'ribs', part: 'torso', mat: prm.hide, band: 2, shape: grooves.map(([a, b]) => bar(a, b, U(0.8))) });
  } else if (fN) {
    const sc = [0.3, 0.18, 0.06, -0.06, -0.18].map(k => B(spineL * k, 0, spineY + U(9)));
    pr = pr.add('decal', { name: 'scutes', part: 'torso', mat: prm.hide, band: 2, shape: sc.map(q => ({ type: 'poly', pts: [X([q[0] - U(2), q[1]]), X([q[0], q[1] - U(1.3)]), X([q[0] + U(2), q[1]]), X([q[0], q[1] + U(0.9)])] })) });
  }
  // the unmaking: a fissure of void fire split across the chest (front and side views)
  if (L.fE && !back) {
    // on the flank behind the shoulder, between the rib grooves and the withers
    const c0 = B(-spineL * 0.02, 0, spineY + U(4.5)), c1 = B(spineL * 0.04, 0, spineY + U(1)), c2 = B(-spineL * 0.01, 0, spineY - U(3));
    const crack = [bar(c0, c1, U(1.5)), bar(c1, c2, U(1.3)), bar(c1, B(spineL * 0.1, 0, spineY + U(2.5)), U(1))];
    pr = pr.add('decal', { name: 'fissure', part: 'torso', mat: 'glow', band: 1, shape: crack })
      .add('decal', { name: 'fissure-core', part: 'torso', mat: 'glow', band: 0, shape: [bar(lerp(c0, c1, 0.3), c1, 2), { type: 'rect', x: Math.round(c1[0] + L.dx) - 1, y: Math.round(c1[1]) - 1, w: 2, h: 3 }] });
  }
  if (L.eyes.length) {
    // the face: a heavy dark brow ridge over the eyes, nostrils near the snout tip
    const nos = lerp(brow, snout, 0.88);
    pr = pr.add('decal', { name: 'brow', part: ['skull', 'snout'], mat: prm.hide, band: 2, shape: L.eyes.map(e => ({ type: 'rect', x: e[0] + L.dx - 1, y: e[1] - 2, w: 5, h: 2 })) })
      .add('decal', { name: 'nostril', part: ['skull', 'snout'], mat: prm.hide, band: 2, shape: (fS ? [-1, 1] : [0]).map(k => ({ type: 'rect', x: Math.round(nos[0] + L.dx + k * U(1.2)) - 1, y: Math.round(nos[1]) - 1, w: 2, h: 2 })) });
  }
  if (open > 0.3 && !fN) {
    const fangs = [0.35, 0.6, 0.85].map(t => lerp(jawRoot, jawTip, t));
    pr = pr.add('decal', { name: 'maw', part: 'jaw', mat: 'glow', band: open > 0.8 ? 0 : 1, shape: bar([jawRoot[0], jawRoot[1] - U(1)], [jawTip[0], jawTip[1] - U(0.6)], U(1.4)) });
    if (open > (fS ? 0.8 : 0.5)) pr = pr.add('decal', { name: 'fangs', part: 'jaw', mat: 'hair', band: 0, shape: fangs.map(q => ({ type: 'poly', pts: [X([q[0] - 1, q[1] - U(0.4)]), X([q[0], q[1] - U(2.2)]), X([q[0] + 1, q[1] - U(0.4)])] })) });
  }
  return pr.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = L.mouth ?? a.head;
  if (L.eyes.length) a.eye = L.eyes[0];
  if (L.mouth) a.mouth = L.mouth;
  for (const k of Object.keys(a)) a[k] = [a[k][0] + L.dx, a[k][1]];
  return a;
};
