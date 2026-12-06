// boss-eshkal-the-unmaker base.v4 (x1, from base.v3, the shape Robert approved on 2026-12-01) — the one DECORATION pass,
// with the outline notes of the v3 reviews fixed in the same pass (Robert's choice). Same frame (128 x 160), rig, bone
// lengths, height, states, facings, frame counts and ground anchor (feet on the rig's ground row).
// Outline (what the reviews asked for):
//  - the four facings differ: S is a FRONT view (the rig turned to face the camera, the long neck swinging the larger
//    horned head toward the viewer and a little to its right, wings spread on both sides), N a true BACK view (spined
//    back, both wings spread, the tail sweeping out toward the viewer), E the side three-quarter; W mirrors E;
//  - one organic mass: the torso, the near upper legs, the neck root and the wing shoulders are a single union (no seams
//    of stacked capsules); the forelegs bend at a heavy elbow into a thick forearm (no balloon on a stalk);
//  - a long tapering tail sweeping out low on the ground and curling, ending in bare vertebrae;
//  - a longer neck and a larger horned head in S; wing finger struts at least 2 px.
// Decoration: the hide on the family's accent ramp (recolour: accent) lit from the direction's upper-left light with
// directional shading (cylinders along limbs, neck and tail, one lit mass for the body, never round per part, so no
// pillow shading); the far limbs in shadow; ashen torn membranes (stone ramp) between bone struts (hair ramp), so the
// wings read apart from the family's brown leather; the nine-horn crown in bone with a lit edge. One bright accent: the
// void fire of the unmaking (glow ramp) in the eyes, in a fissure split across the chest and in the open maw. Decals on
// their parts: rib grooves on the flanks, belly scutes, brow ridge, nostrils, membrane scars, dorsal scutes on the back
// view. Proc layers: AO under the masses, rim light on bone, a fine scale noise on the hide, a ground shadow.
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'x1', recolour: 'accent', notes: 'decoration of the approved v3 shape with the outline notes fixed: front S and back N views, fused body mass, bent forelegs, long curling tail, larger horned head, 2 px wing struts; directional hide shading, ashen torn membranes, bone crown, void-fire eyes, chest fissure and maw, rib/scute/brow decals, AO, rim light, ground shadow' };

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
  const nk = ctx.params?.neck ?? 1, hf = spineL / 2 + U(fS ? 19 : 15), hh = spineY + U(fS ? 6 : 9) * nk, hs = fS ? U(3.5) : 0;
  const skull = N(hf, hs, hh), eyeUp = hh + U(0.9);
  const eyes = fS ? [-1, 1].map(k => N(hf + U(2.6), hs + k * U(2.6), eyeUp).map(Math.round))
    : fE ? [N(hf + U(2.4), -Math.sign(sx) * U(2.6), eyeUp).map(Math.round)] : [];
  const mouth = N(hf + U(8), hs, hh - U(4.5)).map(Math.round);
  const tside = fE ? 1 : -1;
  // the tail: [forward from the hip, side, height above ground, half width], sweeping low and out, then curling
  const hind = -spineL / 2;
  const tail = (fE ? [[3, 0, 1, 5.2], [-3, 1, -5, 4.3], [-9, 3, 8, 3.5], [-14, 5.5, 4, 2.8], [-18, 9, 2.2, 2.2], [-20, 13, 1.7, 1.7], [-19.5, 17, 1.6, 1.3]]
    : [[4, 0, 3, 4.4], [3, 5, -2, 3.8], [2, 11, 8, 3.2], [2, 16, 4, 2.8], [3, 20, 2.2, 2.2], [5, 23, 1.7, 1.7], [8, 25, 1.6, 1.3]])
    .map(([f, sd, hgt, r], i) => [hind + U(f) * (fE ? 0.8 : 1), U(sd) * (fE ? 0.8 : 1) * tside, i < 2 ? spineY + U(hgt) : U(hgt), U(r)]);
  const tip = tail[tail.length - 1];
  const verts = (fE ? [[-18.6, 19.6, 1.6, 1.05], [-17, 21.6, 1.8, 0.9], [-15, 22.8, 2, 0.75]] : [[10.6, 26.2, 1.6, 1.05], [13, 26.4, 1.8, 0.9], [15.2, 25.8, 2, 0.75]])
    .map(([f, sd, hgt, r]) => [hind + U(f) * (fE ? 0.8 : 1), U(sd) * (fE ? 0.8 : 1) * tside, U(hgt), U(r)]);
  // centre the figure's reach (snout, tail tip and wing tips) on the frame, the same shift in every frame of a facing
  const mid = Q => (Q.at('spine', 0.5, hf + U(9), 0, 0)[0] + Q.at('spine', 0.5, verts[2][0], verts[2][1], 0)[0]) / 2;
  const reach = [N(hf + U(9), hs, hh - U(4)), N(hf - U(16), 0, hh + U(18)),
    ...[-1, 1].flatMap(v => [B(spineL * 0.02, v * U(16), spineY + U(33)), B(spineL * -0.58, v * U(20.5), spineY + U(27)), B(spineL * -0.66, v * U(18), spineY + U(9))]),
    ...verts.map(([f, sd, hgt]) => B(f, sd, hgt)), B(tip[0], tip[1], tip[2])].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 1) dx = Math.ceil(1 - lo); else if (hi + dx > w - 2) dx = Math.floor(w - 2 - hi);
  return { w, h, U, rig, P, sk, sx, front, side, ground, spineY, spineL, B, D, N, hf, hh, hs, skull, eyes, mouth, dx, tside, tail, verts, fS, fN, fE };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, hs, spineL, spineY, fS, fN } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0, open = atk ? [0.25, 0.55, 1, 0.4][fr % 4] : 0;
  const flare = atk ? [0.2, 0.6, 1, 0.4][fr % 4] : (ctx.state === 'idle' ? fr % 2 * 0.15 : (fr % 2) * 0.25);
  const back = front < 0;
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  const CYL = { mat: hide, shade: 'normal', round: U(2.2), gain: 0.75 }, SHADOW = { mat: hide, shade: 'flat', band: 2 };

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
    const claws = [-1, 0, 1].map(j => { const c = P.at(lo, 1, U(3), k * U(0.6) + j * U(1.5), 0); return { type: 'rect', name: 'claw', x: Math.round(c[0]) - 1, y: Math.round(c[1]) - 2, w: 2, h: 3, color: 'hair.1' }; });
    if (!far) fused.push(upper, { type: 'circle', cx: mid[0], cy: mid[1], r: hind ? U(4.4) : U(3.6) });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      ...(far ? [{ name: hind ? 'thigh' : 'upper-leg', ...upper, ...style }] : []),
      { type: 'capsule', name: 'shin', a: knee, b: foot, r: U(2.6), r1: U(1.7), ...style },
      { type: 'ellipse', name: 'foot', cx: P.at(lo, 1, U(1.4), 0, 0)[0], cy: foot[1] - U(0.8), rx: U(3.3), ry: U(1.3), ...style, shade: 'flat', band: far ? 2 : 1 },
    ] });
    for (const c of claws) put(z + 0.01, c);
  }

  // the tail: one tapering band, thick at the root, sweeping low and out to the side and curling, then bare vertebrae
  const tp = L.tail.map(([f, sd, hgt]) => B(f, sd, hgt));
  put(D(L.tail[1][0], L.tail[1][1]) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [
    { type: 'union', name: 'tail', ...CYL, shapes: tp.slice(1).map((q, i) => ({ type: 'capsule', a: tp[i], b: q, r: L.tail[i][3], r1: L.tail[i + 1][3] })) }] });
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
  const n0 = B(spineL * 0.32, 0, spineY + U(3)), n1 = N(spineL / 2 + U(4), hs * 0.15, spineY + U(13), 0.3), n2 = N(spineL / 2 + U(fS ? 11 : 9.5), hs * 0.5, spineY + U(fS ? 14 : 15.5), 0.6),
    n3 = N(hf - U(2), hs * 0.9, hh + U(1.5), 0.9);
  const shoulders = [-1, 1].map(v => { const q = B(spineL * 0.2, v * U(4), spineY + U(8)); return { type: 'circle', cx: q[0], cy: q[1], r: U(3.4) }; });
  put(D(0), { type: 'group', name: 'body', underlay: true, children: [
    ...(fN ? [] : [{ type: 'group', name: 'ridge', underlay: true, children: spines }]),
    { type: 'subtract', name: 'torso', mat: hide, shade: 'normal', round: U(4), gain: 0.75, shapes: [
      { type: 'union', shapes: [
        { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(7.4), ry: U(6.6) },
        { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8), ry: U(5) },
        { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10.5), ry: U(10) },
        { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) },
        { type: 'capsule', a: n0, b: lerp(n0, n1, 0.5), r: U(5.6), r1: U(4.8) },
        ...shoulders, ...fused] },
      ...ribs] },
    // the back view looks down the ruined ridge: its spines run over the back toward the viewer
    ...(fN ? [{ type: 'group', name: 'ridge', underlay: true, children: spines }] : []),
  ] });

  // eroded wings: the arm climbs from the shoulder past a thrown-out elbow to a high wrist; three bone fingers reach on
  // past a torn, holed rag of ashen membrane. One wing (the far one; the creature's left in the front and back views)
  // is broken and hangs low.
  const scars = [];
  for (const v of [-1, 1]) {
    const nearW = sx !== 0 ? v * sx > 0 : v > 0, broken = !nearW;
    const W = (f, sd, hgt) => B(spineL * f, v * U(sd), spineY + U(hgt));
    const fl = broken ? flare * 0.4 : flare;
    const sh = W(0.2, 4.5, 8), elbow = broken ? W(0.24, 11, 16 + fl * 2) : W(0.24, 12, 19 + fl * 2),
      wr = broken ? W(0.02, 16, 21 + fl * 3) : W(0.02, 15.5, 33 + fl * 4);
    const tips = broken
      ? [W(-0.48, 21, 9 + fl * 2), W(-0.58, 16, 1), W(-0.3, 12, -2)]
      : [W(-0.58, 20.5, 27 + fl * 2.5), W(-0.64, 17, 9 + fl * 2), W(-0.4, 11, 1)];
    const root = W(-0.26, 3, 7);
    const m1 = lerp(wr, tips[0], 0.58), m2 = lerp(wr, tips[1], 0.52), m3 = lerp(wr, tips[2], 0.64);
    const n12 = lerp(lerp(m1, m2, 0.5), wr, 0.36), n23 = lerp(lerp(m2, m3, 0.5), wr, 0.28), n3r = lerp(lerp(m3, root, 0.5), wr, 0.2);
    const holes = [lerp(lerp(wr, m1, 0.5), m2, 0.35), lerp(lerp(wr, m3, 0.55), root, 0.3)].map(q => ({ type: 'circle', cx: q[0], cy: q[1], r: U(1.6) }));
    const z = D(0) + (nearW ? 0.5 : -0.5);
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'subtract', name: 'membrane', mat: pal.stone, shade: 'flat', band: nearW ? 1 : 2, shapes: [
        { type: 'poly', pts: [sh, elbow, wr, m1, n12, m2, n23, m3, n3r, root] }, ...holes] },
      { type: 'capsule', name: 'wing-arm', a: sh, b: elbow, r: U(2.2), r1: U(1.7), ...(nearW ? CYL : SHADOW) },
      { type: 'capsule', name: 'wing-arm', a: elbow, b: wr, r: U(1.7), r1: U(1.3), ...(nearW ? CYL : SHADOW) },
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 1.1 : 1.25), r1: U(0.65), mat: horn, shade: nearW ? 'cyl' : 'flat', band: 1 })),
      { type: 'rect', name: 'wing-claw', x: Math.round(wr[0]) - 1, y: Math.round(wr[1]) - 4, w: 2, h: 3, color: 'hair.0' },
    ] });
    // membrane scars: dark tears running in from the ragged edge
    if (L.fE) scars.push([lerp(n12, wr, 0.12), lerp(n12, wr, 0.45)], [lerp(n23, wr, 0.12), lerp(n23, wr, 0.42)]);
  }

  // the neck: thick from the chest, arching up over the shoulders and then hanging the head low and forward
  const brow = N(hf - U(0.5), hs, hh + U(0.5)), snout = N(hf + U(8), hs * 1.15, hh - U(3.8));
  const jawRoot = N(hf - U(1), hs, hh - U(2.8)), jawTip = N(hf + U(6.5) - open * U(1.5), hs * 1.1, hh - U(5.6) - open * U(6));
  // the crown: nine long horns fanned round the back of the skull and up, the middle one tallest, three snapped short
  const fan = [[-96, 11, 0], [-72, 16, 0], [-48, 14, 1], [-24, 20, 0], [0, 24, 0], [24, 20, 1], [48, 16, 0], [72, 15, 0], [96, 10, 1]];
  const horns = fan.flatMap(([deg, len, snap]) => {
    const a = (deg * Math.PI) / 180, lv = snap ? len * 0.45 : len, sw = U(4);
    const R = (t, bend) => N(hf - U(2) - sw * t - U(lv) * 0.22 * t, hs + Math.sin(a) * U(lv) * t * 0.85, hh + U(2) + Math.cos(a) * U(lv) * t * 0.95 + bend);
    const root = R(0, 0), mid = R(0.5, U(0.8)), tip = R(1, 0);
    return [{ type: 'capsule', name: 'horn', a: root, b: mid, r: U(1.5), r1: U(1.05), mat: horn, shade: 'cyl' },
      { type: 'capsule', name: 'horn', a: mid, b: tip, r: U(1.05), r1: snap ? U(0.85) : U(0.4), mat: horn, shade: 'cyl' }];
  });
  const nsp = [[n1, n2, 0.15, 3.5], [n1, n2, 0.75, 5], [n2, n3, 0.35, 2.5]].map(([a, c, t, ht]) => {
    const q = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - U(3.4)];
    return { type: 'poly', name: 'spine', pts: [[q[0] - U(1.6), q[1] + U(1)], [q[0] - U(1.2), q[1] - U(ht)], [q[0] + U(1.6), q[1] + U(1)]], mat: horn, shade: 'linear' };
  });
  const hz = D(hf, 0);
  put(hz - 0.012, { type: 'group', name: 'neck-ridge', underlay: true, children: nsp });
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    { type: 'union', name: 'neck', ...CYL, shapes: [
      { type: 'capsule', a: n0, b: n1, r: U(5.2), r1: U(4.3) },
      { type: 'capsule', a: n1, b: n2, r: U(4.3), r1: U(3.6) },
      { type: 'capsule', a: n2, b: n3, r: U(3.6), r1: U(3.3) }] }] });
  put(hz + (back ? 0.05 : 0.005), { type: 'group', name: 'crown', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2.3), r1: U(1.15), mat: hide, shade: 'flat', band: 2 }] });
  if (!fN) put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(5.4), ry: U(4.4), mat: hide, shade: 'normal', round: U(2.5), gain: 0.8 },
    { type: 'capsule', name: 'snout', a: brow, b: snout, r: U(4.1), r1: U(2.2), mat: hide, shade: 'normal', round: U(2), gain: 0.8 },
  ] });
  else put(hz - 0.02, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(5.4), ry: U(4.4), mat: hide, shade: 'flat', band: 2 }] });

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
  if (scars.length) pr = pr.add('decal', { name: 'scars', part: 'membrane', mat: 'stone', band: 2, shape: scars.map(([a, b]) => bar(a, b, U(0.9))) });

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
      .add('decal', { name: 'nostril', part: 'snout', mat: prm.hide, band: 2, shape: (fS ? [-1, 1] : [0]).map(k => ({ type: 'rect', x: Math.round(nos[0] + L.dx + k * U(1.2)) - 1, y: Math.round(nos[1]) - 1, w: 2, h: 2 })) });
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
