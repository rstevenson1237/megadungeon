// base.v11 (new body, from base.v10): legs are tapering haunch-to-hock masses merged into the hips (thin shins, big thighs), the rump is a smaller haunch that tapers straight into a thicker tail root, the head is 1.4x (side views 1.3x), the 3/4-view wings are 1.15x.
// base.v10: the same source as base.v9, recorded under Robert's choice (Robert chose Approve both, clear Mawkin's gate (2026-12-05) and Override the limit, ship all three (2026-12-05)).
// boss-eshkal-the-unmaker base.v9 (x1 retry, from base.v8; base.v7 is the wave 9 outline shown to Robert on 2026-12-03).
// Keeps v8's outline (S-neck, spread side wing, joined legs, wedge feet, rear-then-lunge; same rig, frame, anchor and
// contract) and fixes both reviewers' notes on v8's decoration:
//  1. three bands from the body ramp lit from the upper left: the torso, neck and near thighs and upper arms are ONE
//     union shaded as one mass (gain 1.25, no longer 0.55), so a single lit band runs along the top of the neck, the
//     chest, the thighs, the wing arms and the tail top; the haunch's lit rim is held back to mid;
//  2. no inner joint rings: the near thighs and shoulders are part of the body mass, the lower legs one tapered union
//     each tucked under it, so inner lines fall only where a near form overlaps a far one (knee over shin, head on neck);
//  3. the void crack is a jagged, branching split down the throat and chest on the glow ramp, brightest at its core
//     with a 1 px falloff and no dark ring; echoed by small dim void cracks on a wing membrane and the flank, and the
//     wings' trailing edges fray into uneven double points;
//  4. the back facing shows the back of the neck with its spine ridge, the dorsal spines on the back, the wings' backs
//     spread wide and no face (short snout hidden behind the skull); the head is 15 % larger in s and n.
export const meta = { brief: 'boss-eshkal-the-unmaker', pass: 'x1', recolour: 'accent', notes: 'v8 outline decorated again: one shaded body mass (torso, neck, near thighs) in three bands lit from the upper left, no joint rings, branching glow void crack with 1 px falloff, echo cracks on wing and flank, frayed wing edges, back view with spine ridge and no face, larger head in s and n' };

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
  // the head 15 % larger in the 3/4 views (s, n)
  const hk = side3 ? 1.3 : 1.4;
  const skull = N(hf, 0, hh), near = front > -0.3, eyeSide = sx > 0 ? -1 : 1;
  const eye = near ? N(hf + U(2.6 * hk), side3 ? 0 : eyeSide * U(0.9 * hk), hh + U(0.9 * hk)).map(Math.round) : null;
  const mouth = N(hf + U(9 * hk), 0, hh - U(2.5 * hk)).map(Math.round);
  const tside = ctx.facing === 's' || ctx.facing === 'w' || ctx.facing === 'n' ? -1 : 1;
  // centre the figure's reach (snout, tail, wing tips) on the frame, the same shift in every frame of a facing
  const rest = rig.pose('idle', 0);
  const mid = Q => (Q.at('spine', 0.5, hf + U(10), 0, 0)[0] + Q.at('spine', 0.5, -spineL / 2 - U(18), 0, 0)[0]) / 2;
  const reach = [N(hf + U(11), 0, hh - U(3)), B(-spineL / 2 - U(side3 ? 14 : 9), U(side3 ? 8 : 24) * tside, U(8)),
    ...(side3 ? [-1, 1].flatMap(v => [B(spineL * -0.6, v * U(9), spineY + U(36)), B(-spineL * 1.12, v * U(8), spineY + U(18))])
      : [-1, 1].map(v => { const q = B(spineL * 0.14, 0, spineY + U(8)), hsd = Math.sign(skull[0] - q[0]) || 1; return [q[0] + v * U((v === hsd ? 27 : 26.5) * 1.15), q[1]]; }))].map(q => q[0]);
  const lo = Math.min(...reach) - U(2), hi = Math.max(...reach) + U(2);
  let dx = Math.round(w / 2 - (mid(rest) + mid(P)) / 2);
  if (hi - lo > w - 3) dx = Math.round(w / 2 - (lo + hi) / 2);
  else if (lo + dx < 2) dx = Math.ceil(2 - lo); else if (hi + dx > w - 3) dx = Math.floor(w - 3 - hi);
  return { w, h, U, rig, P, sk, sx, front, side, side3, ground, spineY, spineL, B, D, N, hf, hh, skull, eye, mouth, near, hk, dx, tside, atk, fr, rear };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], horn = pal[prm.horn];
  const { U, P, sk, sx, front, B, D, N, hf, hh, hk, spineL, spineY, side3, atk, fr, rear } = L;
  const pieces = [], put = (z, g) => pieces.push({ z, g });
  const open = atk ? [0.25, 0.4, 1, 0.45][fr % 4] : 0;
  const flare = atk ? [0.6, 1, 0.7, 0.3][fr % 4] : (ctx.state === 'idle' ? (fr % 2) * 0.1 : (fr % 2) * 0.15);
  const back = front < -0.3;
  const GAIN = 1;
  const F = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const C = mat => ({ mat, shade: 'cyl', gain: GAIN });
  // shins and forearms: mid with a shaded far side, the lit band stays on the thighs above them
  const CL = mat => ({ mat, shade: 'cyl', gain: 0.7 });
  // a capsule shaded as a cylinder along its own length (bands run down the limb, not across the frame)
  const cap = (name, a, b, r, r1, mat) => ({ type: 'capsule', name, a, b, r, r1, ...mat, ...(mat.shade === 'cyl' ? { axis: Math.abs(b[1] - a[1]) >= Math.abs(b[0] - a[0]) ? 'y' : 'x' } : {}) });
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];
  const upB = (q, d) => [q[0], q[1] - d];
  const torsoZ = D(0);
  const bodyShapes = [];   // the one shaded mass: torso, neck, near thighs and upper arms

  // legs: one connected limb each, haunch (or shoulder) to knee (or elbow) to shin to a clawed wedge foot; hind legs
  // bend forward at the knee and back at the hock. A near leg's thigh (upper arm) is part of the body mass; the rest of
  // the leg is one tapered union tucked just under it, so the only inner line is where the thigh overlaps the shin.
  // Far legs sit behind, a band darker.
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
    const wedge = { type: 'poly', pts: side
      ? [[foot[0] - U(1.4), gy - U(3.2)], [foot[0] + U(1.4), gy - U(3.2)], [toe, gy - U(0.8)], [toe, gy], [heel, gy], [heel, gy - U(1.8)]]
      : [[foot[0] - U(1.4), gy - U(3.2)], [foot[0] + U(1.4), gy - U(3.2)], [xr, gy - U(1)], [xr, gy], [xl, gy], [xl, gy - U(1)]] };
    const thigh = { type: 'capsule', a: hip, b: knee, r: hindLeg ? U(4.8) : U(3.8), r1: U(1.6) };
    const lower = [
      { type: 'capsule', a: knee, b: ankle, r: U(1.9), r1: U(1.2) },
      { type: 'capsule', a: ankle, b: [foot[0], gy - U(2.6)], r: U(1.4), r1: U(1.2) },
      wedge,
    ];
    // claws: bone points on the toes (forward in the side views, down on a foot facing the viewer)
    const claws = !side
      ? [-1.6, 0, 1.6].map(j => { const x = foot[0] + U(j); return { type: 'poly', name: 'claw', pts: [[x - U(0.8), gy - U(0.8)], [x + U(0.8), gy - U(0.8)], [x, gy + U(1)]], ...F(horn, 0) }; })
      : [0, 1].map(j => { const x = toe - sg * U(0.6) * j, y = gy - j * U(1.1); return { type: 'poly', name: 'claw', pts: [[x - sg * U(1), y - U(1)], [x + sg * U(1.8), y + U(0.4)], [x - sg * U(1), y + U(0.4)]], ...F(horn, 0) }; });
    if (far) {
      // far legs always sit behind the tail
      put(Math.min(z, D(-spineL / 2, 0) - 0.3), { type: 'group', name: 'leg', underlay: true, children: [
        { type: 'union', name: 'leg', ...F(hide, 2), shapes: [thigh, ...lower] }, ...claws] });
    } else {
      // a near upper arm is part of the body mass; a near hind thigh lies over the haunch as its own lit form with no
      // ink between them (the body's distance shading bands on the thin thigh)
      bodyShapes.push(thigh);
      put(torsoZ - 0.01 + z * 1e-4, { type: 'group', name: 'leg', underlay: true, children: [
        cap('leg', lower[0].a, lower[0].b, lower[0].r, lower[0].r1, CL(hide)),
        cap('leg', lower[1].a, lower[1].b, lower[1].r, lower[1].r1, CL(hide)),
        { ...wedge, name: 'foot', ...F(hide, 1) }, ...claws] });
    }
  }

  // the tail: thick at the root and running on from the haunch, sweeping out to the viewer's side and tapering to a
  // curled point; shaded as one form so its top catches the light
  const hind = -spineL / 2, tl = [
    [4, 0, spineY + U(1), U(6)], [-2, 0.5, spineY - U(2), U(5.2)], [-8, 2.5, U(8), U(3.6)], [-13, 5.5, U(4.5), U(2.8)],
    [-17, 9.5, U(3.5), U(2.1)], [-18.5, 14, U(5), U(1.5)], [-17, 17, U(8.5), U(0.9)],
  ].map(([f, sd, hgt, r]) => [hind + U(f) * (side3 ? 0.72 : 0.45), U(sd) * (side3 ? 0.9 : 1.1) * L.tside, hgt + (side3 && hgt < spineY ? U(Math.max(0, -f - 15) * 1.5) : 0), r]);
  const tsegs = [];
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    tsegs.push({ type: 'capsule', a: B(f0, s0, h0), b: B(f1, s1, h1), r: r0, r1 });
  }
  put(D(hind, 0) - 0.2, { type: 'group', name: 'tail', underlay: true, children: [{ type: 'union', name: 'tail', mat: hide, shade: 'normal', round: U(3), gain: GAIN, shapes: tsegs }] });

  // the body: a deep chest under the shoulders tapering through the belly to a rounded haunch; the chest lifts with the
  // rear
  const haunch = B(-spineL * 0.3, 0, spineY + U(0.5)), waist = B(-spineL * 0.05, 0, spineY + U(0.5) + rear * 0.15),
    chest = upB(B(spineL * 0.22, 0, spineY + U(1)), rear * 0.7), withers = upB(B(spineL * 0.12, 0, spineY + U(6)), rear * 0.6),
    brisket = upB(B(spineL * 0.3, 0, spineY - U(4)), rear * 0.8);
  // dorsal spines behind the back's top line in the front and side views (seen from behind, the ridge runs up the neck)
  const ridge = (back ? [] : [0.2, 0.08, -0.04, -0.16, -0.28]).map((k, i) => {
    const f = spineL * k, top = [11, 10.5, 8.5, 7.5, 7][i] - (back ? 3 : 0), ht = [3, 3.6, 3, 2.4, 2][i], rr = rear * Math.max(0, k + 0.1) * 2.5;
    return { type: 'poly', name: 'spine', pts: [upB(B(f + U(1.6), 0, spineY + U(top - 1.5)), rr), upB(B(f - U(1.4), 0, spineY + U(top + ht)), rr), upB(B(f - U(1.8), 0, spineY + U(top - 1.5)), rr)], ...F(horn, 1) };
  });
  // the underbelly in shadow behind all four legs: closes the slivers where leg tops meet the belly
  const ub = B(-spineL * 0.02, 0, spineY - U(5.5));
  put(-1e6, { type: 'group', name: 'underbelly', underlay: true, children: [
    { type: 'ellipse', name: 'underbelly', cx: ub[0], cy: ub[1], rx: spineL * 0.42 + U(2), ry: U(3.6), ...F(hide, 2) }] });

  // the neck: thick from the chest, an S that bows forward low, back in the middle and forward again under the head;
  // part of the body mass, so the light runs on unbroken from the chest up the throat
  const n0 = upB(B(spineL * 0.3, 0, spineY + U(3)), rear * 0.8), n1 = upB(N(spineL / 2 + U(side3 ? 4.5 : 2), side3 ? 0 : U(2.2), spineY + U(11), 0.25), rear * 0.6),
    n2 = N(spineL / 2 + U(side3 ? 1 : -0.5), side3 ? 0 : -U(1.8), spineY + U(side3 ? 19 : 22), 0.6), n3 = N(hf - U(2), 0, hh - U(0.5), 0.95);
  const neckR = [[n0, n1, U(6), U(4.6)], [n1, n2, U(4.6), U(3.8)], [n2, n3, U(3.8), U(3.2)]];
  bodyShapes.push(
    { type: 'ellipse', cx: haunch[0], cy: haunch[1], rx: U(6.2), ry: U(5.6) },
    { type: 'ellipse', cx: waist[0], cy: waist[1], rx: U(8.5), ry: U(6.4) },
    { type: 'ellipse', cx: chest[0], cy: chest[1], rx: U(10), ry: U(9.4) },
    { type: 'ellipse', cx: withers[0], cy: withers[1], rx: U(8), ry: U(6) },
    { type: 'ellipse', cx: brisket[0], cy: brisket[1], rx: U(7), ry: U(6) },
    ...neckR.map(([a, b, r, r1]) => ({ type: 'capsule', a, b, r, r1 })));
  put(torsoZ, { type: 'union', name: 'torso', mat: hide, shade: 'normal', round: U(5), gain: GAIN, underlay: true, shapes: bodyShapes });
  put(back ? torsoZ + 0.01 : torsoZ - 0.005, { type: 'group', name: 'ridge', underlay: true, children: ridge });
  // spines down the back of the neck (on the visible side seen from behind, behind the neck's line otherwise)
  const bkv = (() => { const a = B(0, 0, spineY), b = B(-U(4), 0, spineY); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
  let neckSpines;
  if (back) {
    // seen from behind: one serrated ridge of overlapping spines up the middle of the neck, each pointing up the neck
    const poly = [n0, n1, n2, n3], segL = poly.slice(1).map((b, i) => Math.hypot(b[0] - poly[i][0], b[1] - poly[i][1])), tot = segL.reduce((a, b) => a + b, 0);
    const at = d => { let i = 0; while (i < segL.length - 1 && d > segL[i]) { d -= segL[i]; i++; } const a = poly[i], b = poly[i + 1], t = Math.min(1, d / (segL[i] || 1)); return { q: lerp(a, b, t), tg: [(b[0] - a[0]) / (segL[i] || 1), (b[1] - a[1]) / (segL[i] || 1)] }; };
    neckSpines = [];
    // from the neck's rise above the shoulders (its root is hidden behind the back)
    for (let d = segL[0] * 0.7; d < tot - U(4); d += U(3)) {
      const { q, tg } = at(d), nx = -tg[1], ny = tg[0], hw = U(1.3), ln = U(3.2);
      neckSpines.push({ type: 'poly', name: 'spine', pts: [[q[0] - nx * hw, q[1] - ny * hw], [q[0] + tg[0] * ln, q[1] + tg[1] * ln], [q[0] + nx * hw, q[1] + ny * hw]], ...F(horn, 1) });
    }
  } else {
    neckSpines = [[0.35, 0], [0.75, 0], [0.2, 1], [0.6, 1], [0.15, 2], [0.55, 2]].map(([t, j]) => {
      const [a, b, r, r1] = neckR[j], q = lerp(a, b, t), rr = (r + (r1 - r) * t) * 0.75, ln = U(2.2);
      const tg = [b[0] - a[0], b[1] - a[1]], tl2 = Math.hypot(...tg) || 1, tx = tg[0] / tl2 * U(1), ty = tg[1] / tl2 * U(1);
      const base = [q[0] + bkv[0] * rr, q[1] + bkv[1] * rr];
      return { type: 'poly', name: 'spine', pts: [[base[0] - tx, base[1] - ty], [base[0] + bkv[0] * ln + tx * 0.6, base[1] + bkv[1] * ln - U(0.4) + ty * 0.6], [base[0] + tx, base[1] + ty]], ...F(horn, 2) };
    });
  }
  put(back ? torsoZ + 0.012 : torsoZ - 0.006, { type: 'group', name: 'neck-spines', underlay: true, children: neckSpines });

  // membrane wings: the leading-edge arm (shoulder, elbow, high wrist, a thumb claw) and four finger spars; the
  // membrane between the spars frays at the trailing edge into two uneven points per web. Raised and half-spread in the
  // 3/4 views (opened wider and tilted up on the rear, spread wide from behind), spread up and back over the back in the
  // side views.
  const S0 = upB(B(spineL * 0.14, 0, spineY + U(8)), rear * 0.6), headSide = Math.sign(L.skull[0] - S0[0]) || 1;
  let nearWing = null;
  for (const v of [-1, 1]) {
    const nearW = side3 ? v > 0 : v * sx > 0, fl = flare;
    // 3/4 views: the wing on the head's side is tilted out and down about the shoulder (and smaller) so the head and
    // neck stand clear; seen from behind both wings spread wide; the flare opens both wings without growing past the frame
    const hs = 1.15 * (back ? 0.95 * (0.92 + 0.08 * fl) : (!side3 && v === headSide ? 0.78 : 0.9) * (0.9 + 0.1 * fl));
    const tilt = back ? 0.2 - 0.25 * fl : (!side3 && v === headSide ? 0.45 : 0.05) - 0.3 * fl;
    // side views: the far wing sits just behind the near one, a little lower and further back, so only its upper
    // edge shows above the back and its trailing points stay hidden (no second fringe beside the near wing)
    const fw = side3 && !nearW, fs = (fw ? 0.88 : 1);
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
    const root = side3 ? W(-0.45, 3, 6) : back ? W(2, 0) : W(0.5, -6);
    const edge = [];
    const ends = [...tips, root];
    for (let i = 0; i < ends.length - 1; i++) {
      const a = ends[i], c = ends[i + 1], m = lerp(lerp(a, c, 0.5), wr, i === ends.length - 2 ? 0.12 : 0.26);
      edge.push(a);
      if (i < ends.length - 2 && !fw) {
        // the frayed trailing edge: two uneven points per web, the longer one alternating
        const dn = [m[0] - wr[0], m[1] - wr[1]], dl = Math.hypot(...dn) || 1, ux = dn[0] / dl, uy = dn[1] / dl;
        const L1 = U(i % 2 ? 1.7 : 2.9), L2 = U(i % 2 ? 2.9 : 1.6);
        const p1 = lerp(a, m, 0.27), p2 = lerp(a, m, 0.68);
        edge.push(lerp(a, m, 0.12), [p1[0] + ux * L1, p1[1] + uy * L1], lerp(a, m, 0.44), lerp(a, m, 0.53), [p2[0] + ux * L2, p2[1] + uy * L2], lerp(a, m, 0.84));
      }
      edge.push(m);
    }
    // the echo crack goes on the wing that shows most: the near one in the side views, the open one (away from the head) in 3/4
    if (side3 ? nearW : v !== headSide) nearWing = { wr, tips };
    // in the front 3/4 view both wings rise from behind the shoulders, under the body mass
    const z = D(0) + (!side3 && !back ? (nearW ? -0.55 : -0.6) : (nearW ? 0.6 : -0.6));
    put(z, { type: 'group', name: 'wing', underlay: true, children: [
      { type: 'poly', name: 'membrane', pts: [sh, elbow, wr, ...edge, root], ...F(hide, 2) },
      cap('wing-arm', sh, elbow, U(2.4), U(1.7), nearW ? C(hide) : F(hide, 1)),
      cap('wing-arm', elbow, wr, U(1.7), U(1.2), nearW ? C(hide) : F(hide, 1)),
      ...tips.map((t, i) => ({ type: 'capsule', name: 'wing-finger', a: wr, b: t, r: U(i ? 0.8 : 1), r1: U(0.45), ...F(hide, nearW ? 1 : 1) })),
      { type: 'poly', name: 'wing-claw', pts: [[wr[0] - U(1), wr[1]], [wr[0] + U(0.5) * v, wr[1] - U(3)], [wr[0] + U(1), wr[1]]], ...F(horn, 0) },
    ] });
  }

  // the long wedge skull (15 % larger in s and n): a deep brow tapering to a narrow snout, the lower jaw hinged under
  // it; seen from behind the short snout hides behind the skull, so no face shows
  const sn = back ? 0.55 : 1;
  const brow = N(hf, 0, hh + U(0.5 * hk)), snout = N(hf + U(10 * hk * sn), 0, hh - U(2.2 * hk * sn));
  const jawRoot = N(hf + U(0.5), 0, hh - U(2.2 * hk)), jawTip = N(hf + U(9 * hk * sn) - open * U(2), 0, hh - U(4 * hk) - open * U(6.5));
  // two horns swept back from the brow
  const horns = [-1, 1].map(k => {
    const a = N(hf - U(1), k * U(2.2 * hk), hh + U(2.4 * hk)), m = N(hf - U(5 * hk), k * U(3.2 * hk), hh + U(5.5 * hk)), t = N(hf - U(10 * hk), k * U(3.8 * hk), hh + U(6.5 * hk));
    return { type: 'group', name: 'horn', underlay: true, children: [
      cap('horn', a, m, U(1.5), U(1), F(horn, k * sx < 0 ? 0 : 1)),
      cap('horn', m, t, U(1), U(0.35), F(horn, k * sx < 0 ? 0 : 1))] };
  });
  const hz = back ? Math.max(D(hf, 0), D(0) + 0.7) : Math.max(D(hf, 0), torsoZ + 0.05);
  // the horn roots bridged across the crown, so no gap shows between the two horns
  horns.push({ type: 'capsule', name: 'horn', a: N(hf - U(1.6), -U(2.2 * hk), hh + U(2.8 * hk)), b: N(hf - U(1.6), U(2.2 * hk), hh + U(2.8 * hk)), r: U(1.3), ...F(horn, 1) });
  put(hz + (back ? 0.05 : -0.005), { type: 'group', name: 'horns', underlay: true, children: horns });
  put(hz + 0.02, { type: 'group', name: 'jaw', underlay: true, children: [
    { type: 'capsule', name: 'jaw', a: jawRoot, b: jawTip, r: U(2 * hk), r1: U(0.9), ...F(hide, 2) }] });
  const skullS = { type: 'ellipse', name: 'skull', cx: brow[0], cy: brow[1], rx: U(4 * hk), ry: U(3.4 * hk), mat: hide, shade: 'sphere', gain: GAIN };
  const snoutS = cap('snout', brow, snout, U(3.2 * hk), U(1.5 * hk), C(hide));
  put(hz + 0.03, { type: 'group', name: 'head', underlay: true, children: back ? [snoutS, skullS] : [skullS, snoutS] });

  const kids = pieces.sort((a, b) => a.z - b.z).map(p => p.g);
  if (L.eye) kids.push({ type: 'rect', name: 'eye', x: L.eye[0], y: L.eye[1], w: side3 ? 3 : 2, h: 1, color: 'outline' });
  s.add({ type: 'group', name: 'eshkal', translate: [L.dx, 0], children: kids });

  // decals, in frame pixels (shifted by the figure's centring), drawn pixel by pixel so the cracks stay clean lines
  const px = new Set(), key = (x, y) => `${x},${y}`;
  const line = (a, b, set) => {
    let [x0, y0] = a.map(Math.round), [x1, y1] = b.map(Math.round);
    const ddx = Math.abs(x1 - x0), ddy = -Math.abs(y1 - y0), stx = x0 < x1 ? 1 : -1, sty = y0 < y1 ? 1 : -1;
    let err = ddx + ddy;
    for (;;) { set.add(key(x0 + L.dx, y0)); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= ddy) { err += ddy; x0 += stx; } if (e2 <= ddx) { err += ddx; y0 += sty; } }
  };
  const path = (pts, set) => { for (let i = 0; i < pts.length - 1; i++) line(pts[i], pts[i + 1], set); };
  const rects = set => [...set].map(k => { const [x, y] = k.split(',').map(Number); return { type: 'rect', x, y, w: 1, h: 1 }; });
  const jag = (a, b, n, amp, phase = 1) => {
    // a zigzag from a to b in n steps, offset across the line by +-amp px
    const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, nx = -d[1] / l, ny = d[0] / l, out = [];
    const sway = [0, 1, -0.6, 0.9, -1, 0.5, -0.8, 1, -0.4, 0.7];
    for (let i = 0; i <= n; i++) { const t = i / n, o = (i === 0 || i === n) ? 0 : sway[i % sway.length] * amp * phase; out.push([a[0] + d[0] * t + nx * o, a[1] + d[1] * t + ny * o]); }
    return out;
  };
  let pr = ctx.lib.proc(s).add('rimLight', { part: 'spine' });
  if (!back) {
    // the void crack: a jagged split from the throat down the chest, two branches forking off it; a violet-white core
    // (glow.0, 2 px wide at the chest) with a 1 px glow.1 falloff into the hide and no dark ring
    const off = side3 ? sx * U(2.5) : 0;
    const c3 = lerp(n2, n3, 0.25), c2 = lerp(n1, n2, 0.6), c1 = lerp(n0, n1, 0.45), c0 = upB(B(spineL * 0.3 + U(side3 ? 7 : 3), 0, spineY - U(4)), rear * 0.8);
    const sp = [c3, c2, c1, c0].map(q => [q[0] + off * 0.7, q[1]]);
    sp[2][0] += off * 0.3; sp[3][0] += off * 0.3;
    const main = [...jag(sp[0], sp[1], 3, 1.2), ...jag(sp[1], sp[2], 4, 1.6, -1).slice(1), ...jag(sp[2], sp[3], 4, 1.8).slice(1)];
    const core = new Set(), fall = new Set();
    path(main, core);
    // wider at the chest: the lower half of the split opens to 2 px
    const ys = main.map(q => q[1]), yMid = (Math.min(...ys) + Math.max(...ys)) / 2;
    for (const k of [...core]) { const [x, y] = k.split(',').map(Number); if (y > yMid && y < Math.max(...ys) - 2) core.add(key(x + 1, y)); }
    // two branches forking down and out from the chest part of the split
    const bi = [Math.floor(main.length * 0.55), Math.floor(main.length * 0.8)];
    bi.forEach((i, j) => { const q = main[i], sg = j ? 1 : -1; path([q, [q[0] + sg * U(1.6), q[1] + U(1.3)], [q[0] + sg * U(2.4), q[1] + U(2.8)]], fall); });
    for (const k of core) { const [x, y] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!core.has(key(x + a, y + b))) fall.add(key(x + a, y + b)); }
    for (const k of core) fall.delete(k);
    // a 1 px mid-hide halo past the falloff, so no lit band runs into the glow (not a dark ring)
    const halo = new Set();
    for (const k of fall) { const [x, y] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = key(x + a, y + b); if (!fall.has(kk) && !core.has(kk)) halo.add(kk); } }
    pr = pr.add('decal', { name: 'void-halo', part: 'torso', mat: prm.hide, band: 1, shape: rects(halo) })
      .add('decal', { name: 'void-glow', part: 'torso', mat: 'glow', band: 1, shape: rects(fall) })
      .add('decal', { name: 'void-crack', part: 'torso', mat: 'glow', band: 0, shape: rects(core) });
  }
  // the haunch's lit rim held back to mid, so no highlight there competes with the crack (behind the tail from the back)
  if (!back) {
    const hc = [haunch[0] + L.dx, haunch[1] - U(2.5)];
    pr = pr.add('decal', { name: 'haunch-hold', part: 'torso', mat: prm.hide, band: 1, shape: { type: 'ellipse', cx: hc[0], cy: hc[1], rx: U(7), ry: U(5) } });
  }
  // echo cracks, dim (glow.1, never the core): a short split on the flank with a dark edge (hidden by the tail from
  // behind), one on a wing membrane
  if (!back) {
    const f0 = B(-spineL * 0.22, 0, spineY + U(1.5)), f1 = B(-spineL * 0.32, 0, spineY - U(3));
    const a = [f0[0] + (back ? 0 : sx * U(1)), f0[1]], b = [f1[0] + (back ? 0 : sx * U(1)), f1[1]];
    const ec = new Set(), ed = new Set();
    path(jag(a, b, 3, 1), ec);
    const q = lerp(a, b, 0.5); path([q, [q[0] - U(1.4), q[1] + U(1)]], ec);
    for (const k of ec) { const [x, y] = k.split(',').map(Number); if (!ec.has(key(x + 1, y))) ed.add(key(x + 1, y)); }
    pr = pr.add('decal', { name: 'void-scar', part: 'torso', mat: prm.hide, band: 2, shape: rects(ed) })
      .add('decal', { name: 'void-echo', part: 'torso', mat: 'glow', band: 1, shape: rects(ec) });
  }
  if (nearWing) {
    const { wr, tips } = nearWing, m = lerp(tips[1], tips[2], 0.5), a = lerp(wr, m, 0.3), b = lerp(wr, m, 0.62);
    const wc = new Set();
    path(jag(a, b, 3, 1, -1), wc);
    const q = lerp(a, b, 0.6); path([q, lerp(q, tips[2], 0.25)], wc);
    pr = pr.add('decal', { name: 'void-echo-wing', part: 'membrane', mat: 'glow', band: 1, shape: rects(wc) });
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
