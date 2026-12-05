// boss-eshkal-the-unmaker base.v8 (x1, from base.v7, the wave 9 outline shown to Robert on 2026-12-03) — the ONE
// decorated pass. Fixes the reviewers' outline notes first (same rig bone lengths, frame, ground anchor and contract):
//  - legs: each leg is one connected shape from haunch to claw (the near legs are siblings of the torso inside its
//    underlay, so no floating thigh oval or stump), a bent knee or elbow (hind legs add a hock), a clawed wedge foot;
//  - neck 4.5 U (about 10 px) longer, an S rising so the head stands clearly above the shoulders in s and n;
//  - side views: the wing spreads up and back over the back with a clear leading edge (shoulder, elbow, high wrist),
//    well behind the head, no longer a frill behind the skull; the trailing edge is a few clean ragged points;
//  - attack: frames 1-2 rear the chest and head up (head 11-13 px, fore feet lift) with both wings flared open,
//    frame 3 lunges the head low and forward with the jaw wide;
//  - pinholes: the eye sits inside the skull, the 3/4 wing root runs into the body.
// Decoration: body and limbs on the recolour ramp (accent) shaded from the upper-left light (torso normal, limbs,
// neck and tail cyl, skull sphere); membranes a band darker than the body with lit finger spars; horns and spines in
// horn (hair ramp) with rim light; the void crack down chest and throat as decals (a dark ragged gap, a glow core),
// the one bright accent; ground shadow.
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'x1', recolour: 'accent', notes: 'decorated outline: joined kneed legs with wedge clawed feet, longer S neck, side-view wing spread above the back, bigger rear/lunge attack, pinholes closed; shaded hide, dark membranes with lit spars, horn horns, void crack glow decal, ground shadow' };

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
  // the strike: chest and head reared up on the wind-up (frames 1-2), lunging low and forward on the hit, recovering
  const hdf = atk ? [-2.5, -3.5, 6, 2][fr % 4] : 0, hdh = atk ? [5, 6, -8, -2][fr % 4] : (walk ? [0, -0.6, 0, -0.6][fr % 4] : (fr % 2) * -0.5);
  const rear = atk ? U([2.5, 4, -1, 0.5][fr % 4]) : 0;
  const side3 = Math.abs(front) < 0.3;   // the e/w side views
  const nk = ctx.params?.neck ?? 1;
  // the head: high above the shoulders on the neck's S (4.5 U longer than v7)
  const hf = spineL / 2 + U(side3 ? 3 : 2), hh = spineY + U(side3 ? 25.5 : 29.5) * nk;
  const N = (f, s, hgt, k = 1) => B(f + U(hdf) * k, s, hgt + U(hdh) * k);
  const skull = N(hf, 0, hh), near = front > -0.3, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(2.6), side3 ? 0 : eyeSide * U(0.9), hh + U(0.9)).map(Math.round) : null;
  const mouth = N(hf + U(9), 0, hh - U(2.5)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'w' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach (snout, tail, wing tips) on the frame, the same shift in every frame of a facing
  const rest = rig.pose('idle', 0);
  const mid = Q => (Q.at('spine', 0.5, hf + U(10), 0, 0)[0] + Q.at('spine', 0.5, -spineL / 2 - U(18), 0, 0)[0]) / 2;
  const reach = [N(hf + U(11), 0, hh - U(3)), B(-spineL / 2 - U(side3 ? 14 : 9), U(side3 ? 8 : 24) * tside, U(8)),
    ...(side3 ? [-1, 1].flatMap(v => [B(spineL * -0.6, v * U(9), spineY + U(36)), B(-spineL * 1.12, v * U(8), spineY + U(18))])
      : [-1, 1].map(v => { const q = B(spineL * 0.14, 0, spineY + U(8)), hsd = Math.sign(skull[0] - q[0]) || 1; return [q[0] + v * U(v === hsd ? 27 : 26.5), q[1]]; }))].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 2) dx = Math.ceil(2 - lo); else if (hi + dx > w - 3) dx = Math.floor(w - 3 - hi);
  return { w, h, U, rig, P, sk, sx, front, side, side3, ground, spineY, spineL, B, D, N, hf, hh, skull, eye, mouth, near, dx, tside, atk, fr, rear };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, spineL, spineY, side3, atk, fr, rear } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const open = atk ? [0.25, 0.4, 1, 0.45][fr % 4] : 0;
  const flare = atk ? [0.6, 1, 0.7, 0.3][fr % 4] : (ctx.state === 'idle' ? (fr % 2) * 0.1 : (fr % 2) * 0.15);
  const back = front < -0.3;
  const F = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const C = mat => ({ mat, shade: 'cyl', gain: 0.75 });
  // a capsule shaded as a cylinder along its own length (bands run down the limb, not across the frame)
  const cap = (name, a, b, r, r1, mat) => ({ type: 'capsule', name, a, b, r, r1, ...mat, ...(mat.shade === 'cyl' ? { axis: Math.abs(b[1] - a[1]) >= Math.abs(b[0] - a[0]) ? 'y' : 'x' } : {}) });
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  const upB = (q, d) => [q[0], q[1] - d];
  const nearLegs = [];

  // legs: one connected limb each, haunch (or shoulder) to knee (or elbow) to shin to a clawed wedge foot; hind legs
  // bend forward at the knee and back at the hock. Near legs join the torso's underlay (no seam), far legs sit behind
  // a band darker.
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const up = `leg${e}_up`, lo = `leg${e}_lo`, k = Math.sign(sk[up][0][2]) || (e.endsWith('L') ? -1 : 1), hindLeg = e[0] === 'B';
    const lift = hindLeg ? 0 : rear;
    const z = P.depth(lo) + k * sx * U(5), far = z < D(0);
    const hip = upB(P.at(up, 0, 0, 0, U(1.5)), lift);
    const knee = upB(P.at(up, 1, hindLeg ? U(5) : -U(3), k * U(1), U(1.5)), lift * (hindLeg ? 0 : 0.9));
    const foot0 = P.end(lo), foot = upB(foot0, lift * 0.75);
    const ankle = hindLeg ? P.at(lo, 0.62, -U(3), 0, 0) : upB(P.at(lo, 0.8, U(0.6), 0, 0), lift * 0.78);
    const fwdx = (P.at(lo, 1, U(4), 0, 0)[0] - foot0[0]) / U(4), fx = Math.max(-1, Math.min(1, fwdx * 1.25));
    const gy = foot[1], sg = Math.sign(fx) || 1, side = Math.abs(fx) >= 0.3;
    // the wedge foot: a raised heel under the ankle tapering forward to the toes (spread wide on a foot facing the viewer)
    const heel = foot[0] - sg * U(side ? 1.6 : 2.4), toe = foot[0] + sg * (side ? U(2.2) + Math.abs(fx) * U(3) : U(2.4));
    const xl = Math.min(heel, toe), xr = Math.max(heel, toe);
    const wedge = { type: 'poly', name: 'foot', pts: side
      ? [[foot[0] - U(1.4), gy - U(3.2)], [foot[0] + U(1.4), gy - U(3.2)], [toe, gy - U(0.8)], [toe, gy], [heel, gy], [heel, gy - U(1.8)]]
      : [[foot[0] - U(1.4), gy - U(3.2)], [foot[0] + U(1.4), gy - U(3.2)], [xr, gy - U(1)], [xr, gy], [xl, gy], [xl, gy - U(1)]],
      ...F(hide, far ? 2 : 1) };
    const mat = far ? F(hide, 2) : C(hide);
    const limb = [
      cap(hindLeg ? 'thigh' : 'upper-leg', hip, knee, hindLeg ? U(4.4) : U(3.5), U(2.1), mat),
      cap('shin', knee, ankle, U(2.1), U(1.4), mat),
      cap('shin', ankle, [foot[0], gy - U(2.6)], U(1.4), U(1.3), mat),
      wedge,
    ];
    // claws: bone points on the toes (forward in the side views, down on a foot facing the viewer)
    const claws = !side
      ? [-1.6, 0, 1.6].map(j => { const x = foot[0] + U(j); return { type: 'poly', name: 'claw', pts: [[x - U(0.8), gy - U(0.8)], [x + U(0.8), gy - U(0.8)], [x, gy + U(1)]], ...F(horn, 0) }; })
      : [0, 1].map(j => { const x = toe - sg * U(0.6) * j, y = gy - j * U(1.1); return { type: 'poly', name: 'claw', pts: [[x - sg * U(1), y - U(1)], [x + sg * U(1.8), y + U(0.4)], [x - sg * U(1), y + U(0.4)]], ...F(horn, 0) }; });
    // far legs always sit behind the tail
    if (far) put(Math.min(z, D(-spineL / 2, 0) - 0.3), { type: 'group', name: 'leg', underlay: true, children: [...limb, ...claws] });
    else nearLegs.push({ z, kids: [...limb, ...claws] });
  }

  // the tail: thick at the root and running on from the haunch, sweeping out to the viewer's side and tapering to a
  // curled point
  const hind = -spineL / 2, tl = [
    [4, 0, spineY + U(1), U(5.6)], [-2, 0.5, spineY - U(3), U(4.6)], [-8, 2.5, U(8), U(3.6)], [-13, 5.5, U(4.5), U(2.8)],
    [-17, 9.5, U(3.5), U(2.1)], [-18.5, 14, U(5), U(1.5)], [-17, 17, U(8.5), U(0.9)],
  ].map(([f, sd, hgt, r]) => [hind + U(f) * (side3 ? 0.72 : 0.45), U(sd) * (side3 ? 0.9 : 1.1) * L.tside, hgt + (side3 && hgt < spineY ? U(Math.max(0, -f - 15) * 1.5) : 0), r]);
  const tsegs = [];
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    tsegs.push({ type: 'capsule', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1 });
  }
  put(D(hind, 0) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [{ type: 'union', name: 'tail', ...C(hide), axis: 'x', shapes: tsegs }] });

  // the body: one joined mass, a deep chest under the shoulders tapering through the belly to a rounded haunch; the
  // chest lifts with the rear
  const haunch = B(-spineL * 0.3, 0, spineY + U(0.5)), waist = B(-spineL * 0.05, 0, spineY + U(0.5) + rear * 0.15),
    chest = upB(B(spineL * 0.22, 0, spineY + U(1)), rear * 0.7), withers = upB(B(spineL * 0.12, 0, spineY + U(6)), rear * 0.6),
    brisket = upB(B(spineL * 0.3, 0, spineY - U(4)), rear * 0.8);
  const ridge = [0.2, 0.08, -0.04, -0.16, -0.28].map((k, i) => {
    const f = spineL * k, top = [11, 10.5, 8.5, 7.5, 7][i], ht = [3, 3.6, 3, 2.4, 2][i], rr = rear * Math.max(0, k + 0.1) * 2.5;
    return { type: 'poly', name: 'spine', pts: [upB(B(f + U(1.6), 0, spineY + U(top - 1.5)), rr), upB(B(f - U(1.4), 0, spineY + U(top + ht)), rr), upB(B(f - U(1.8), 0, spineY + U(top - 1.5)), rr)], ...F(horn, 1) };
  });
  const torsoZ = D(0);
  // the underbelly in shadow behind all four legs: closes the slivers where leg tops meet the belly
  const ub = B(-spineL * 0.02, 0, spineY - U(5.5));
  put(-1e6, { type: 'group', name: 'underbelly', underlay: true, children: [
    { type: 'ellipse', name: 'underbelly', cx: ub[0], cy: ub[1], rx: spineL * 0.42 + U(2), ry: U(3.6), ...F(hide, 2) }] });
  const nearKids = nearLegs.flatMap(l => l.kids);
  put(torsoZ, { type: 'group', name: 'body', underlay: true, children: [
    { type: 'group', name: 'ridge', underlay: true, children: ridge },
    { type: 'union', name: 'torso', mat: hide, shade: 'normal', round: U(6), gain: 0.55, shapes: [
      { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(8), ry: U(7) },
      { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8.5), ry: U(6.4) },
      { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10), ry: U(9.4) },
      { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) },
      { type: 'ellipse', cx: brisket[0], cy: brisket[1], rx: U(7), ry: U(6) }] },
    ...nearKids,
  ] });

  // membrane wings: the leading-edge arm (shoulder, elbow, high wrist, a thumb claw) and four finger spars; the
  // membrane between the spars is scalloped with one clean ragged point per web. Raised and half-spread in the 3/4
  // views (opened wider and tilted up on the rear), spread up and back over the back in the side views.
  const S0 = upB(B(spineL * 0.14, 0, spineY + U(8)), rear * 0.6), headSide = Math.sign(L.skull[0] - S0[0]) || 1;
  for (const v of [-1, 1]) {
    const nearW = side3 ? v > 0 : v * sx > 0, fl = flare;
    // 3/4 views: the wing on the head's side is tilted out and down about the shoulder (and smaller) so the head and
    // neck stand clear; the flare opens both wings (scale up, tilt up) without growing past the frame
    const hs = (!side3 && v === headSide ? 0.78 : 0.9) * (0.9 + 0.1 * fl), tilt = (!side3 && v === headSide ? 0.45 : 0.05) - 0.3 * fl;
    // side views: the far wing sits just behind the near one, a little lower and further back, so only its upper
    // edge shows above the back and its trailing points stay hidden (no second fringe beside the near wing)
    const fw = side3 && !nearW, fs = fw ? 0.88 : 1;
    const W = side3
      ? (f, sd, hgt) => upB(B(spineL * (f + (fw ? 0.06 : 0)), U(sd) * (fw ? 0.3 * v : v), spineY + U(hgt) * fs), rear * 0.6)
      : (o, up) => { const c = Math.cos(tilt), n = Math.sin(tilt), o2 = (o * c + up * n) * hs, u2 = (up * c - o * n) * hs; return [S0[0] + v * U(o2), S0[1] - U(u2)]; };
    const sh = side3 ? W(0.1, 4, 8) : W(1, 0);
    const elbow = side3 ? W(-0.02, 6, 19 + fl * 3) : W(10, 10);
    const wr = side3 ? W(-0.3, 8, 30 + fl * 5) : W(15, 22);
    const tips = side3 ? [
      W(-0.6, 9, 35 + fl * 4), W(-0.9, 9, 27 + fl * 3), W(-1.02, 8, 17 + fl * 2), W(-0.82, 6, 8 + fl),
    ] : [
      W(20, 29), W(23.5, 19), W(21, 7), W(13, -4),
    ];
    const root = side3 ? W(-0.45, 3, 6) : W(0.5, -6);
    const edge = [];
    const ends = [...tips, root];
    for (let i = 0; i < ends.length - 1; i++) {
      const a = ends[i], c = ends[i + 1], m = lerp(lerp(a, c, 0.5), wr, i === ends.length - 2 ? 0.12 : 0.26);
      edge.push(a);
      if (i < ends.length - 2 && !fw) {
        const dn = [m[0] - wr[0], m[1] - wr[1]], dl = Math.hypot(...dn) || 1, ux = dn[0] / dl, uy = dn[1] / dl;
        const q = lerp(a, m, 0.5), b0 = lerp(a, m, 0.36), b1 = lerp(a, m, 0.64);
        edge.push(b0, [q[0] + ux * U(2.6), q[1] + uy * U(2.6)], b1);
      }
      edge.push(m);
    }
    const z = D(0) + (nearW ? 0.6 : -0.6);
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'membrane', pts: [sh, elbow, wr, ...edge, root], ...F(hide, 2) },
      cap('wing-arm', sh, elbow, U(2.4), U(1.7), nearW ? C(hide) : F(hide, 1)),
      cap('wing-arm', elbow, wr, U(1.7), U(1.2), nearW ? C(hide) : F(hide, 1)),
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 0.8 : 1), r1: U(0.45), ...F(hide, 1) })),
      { type: 'poly', name: 'wing-claw', pts: [[wr[0] - U(1), wr[1]], [wr[0] + U(0.5) * v, wr[1] - U(3)], [wr[0] + U(1), wr[1]]], ...F(horn, 0) },
    ] });
  }

  // the neck: thick from the chest, an S that bows forward low, back in the middle and forward again under the head
  const n0 = upB(B(spineL * 0.3, 0, spineY + U(3)), rear * 0.8), n1 = upB(N(spineL / 2 + U(side3 ? 4.5 : 2), side3 ? 0 : U(2.2), spineY + U(11), 0.25), rear * 0.6),
    n2 = N(spineL / 2 + U(side3 ? 1 : -0.5), side3 ? 0 : -U(1.8), spineY + U(side3 ? 19 : 22), 0.6), n3 = N(hf - U(2), 0, hh - U(0.5), 0.95);
  // the long wedge skull: a deep brow tapering to a narrow snout, the lower jaw hinged under it
  const brow = N(hf, 0, hh + U(0.5)), snout = N(hf + U(10), 0, hh - U(2.2));
  const jawRoot = N(hf + U(0.5), 0, hh - U(2.2)), jawTip = N(hf + U(9) - open * U(2), 0, hh - U(4) - open * U(6.5));
  // two horns swept back from the brow
  const horns = [-1, 1].map(k => {
    const a = N(hf - U(1), k * U(2.2), hh + U(2.4)), m = N(hf - U(5), k * U(3.2), hh + U(5.5)), t = N(hf - U(10), k * U(3.8), hh + U(6.5));
    return { type: 'group', name: 'horn', underlay: true, children: [
      cap('horn', a, m, U(1.5), U(1), F(horn, k * sx < 0 ? 0 : 1)),
      cap('horn', m, t, U(1), U(0.35), F(horn, k * sx < 0 ? 0 : 1))] };
  });
  const hz = back ? Math.max(D(hf, 0), D(0) + 0.7) : D(hf, 0);
  put(hz - 0.01, { type: 'group', name: 'neck', underlay: true, children: [
    cap('neck', n0, n1, U(6), U(4.6), C(hide)),
    cap('neck', n1, n2, U(4.6), U(3.8), C(hide)),
    cap('neck', n2, n3, U(3.8), U(3.2), C(hide))] });
  // the horn roots bridged across the crown, so no gap shows between the two horns
  horns.push({ type: 'capsule', name: 'horn', a: N(hf - U(1.6), -U(2.2), hh + U(2.8)), b: N(hf - U(1.6), U(2.2), hh + U(2.8)), r: U(1.3), ...F(horn, 1) });
  put(hz + (back ? 0.05 : -0.005), { type: 'group', name: 'horns', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2), r1: U(0.9), ...F(hide, 2) }] });
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(4), ry: U(3.4), mat: hide, shade: 'sphere' },
    cap('snout', brow, snout, U(3.2), U(1.5), C(hide)),
  ] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: side3 ? 3 : 2, h: 1, color: 'outline' });
  s.add({ type: 'group', name: 'eshkal', translate: [L.dx, 0], children: kids });

  // decals, in frame pixels (shifted by the figure's centring): the void crack, a ragged dark gap down the chest and
  // up the throat with a glowing core (front and side views)
  const sh = pts => ({ type: 'poly', pts: pts.map(([x, y]) => [x + L.dx, y]) });
  let pr = ctx.lib.proc(s).add('rimLight', { part: 'spine' });
  if (!back) {
    const c0 = upB(B(spineL * 0.3 + U(side3 ? 7 : 3), 0, spineY - U(4)), rear * 0.8), c1 = lerp(n0, n1, 0.5), c2 = lerp(n1, n2, 0.6);
    const off = side3 ? sx * U(2.5) : 0;
    const spine = [c2, lerp(c2, c1, 0.5), c1, lerp(c1, c0, 0.5), c0].map(q => [q[0] + off, q[1]]);
    const jag = [1, -1.2, 1.3, -1, 0.8], wd = [0.5, 1, 1.2, 1.4, 0.9];
    const gap = (k) => {
      const L1 = [], R1 = [];
      spine.forEach((q, i) => { const j = jag[i] * U(0.5) * k; L1.push([q[0] - U(wd[i]) * k + j, q[1]]); R1.push([q[0] + U(wd[i]) * k + j, q[1]]); });
      return [[spine[0][0], spine[0][1] - U(1.2) * k], ...R1, [spine[4][0], spine[4][1] + U(1.6) * k], ...L1.reverse()];
    };
    pr = pr.add('decal', { name: 'void-crack', part: ['torso', 'neck'], mat: 'hair', band: 2, shape: sh(gap(1)) })
      .add('decal', { name: 'void-glow', part: ['torso', 'neck'], mat: 'glow', band: 0, shape: sh(gap(0.38)) });
  }
  return pr.add('groundShadow', {}).render();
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
