// base.v5: the same source as base.v4, recorded under Robert's choice (Robert chose Approve 4, detail Gloam and Qorra on the wave 8 card (2026-12-02)).
// boss-the-hungering-dark base.v4 (x1, from base.v3, the shape Robert approved on 2026-12-02) — DECORATION PASS, with
// the reviewers' outline notes on v3 fixed (own 6.5, blind 6.5). Same frame (128 x 160), rig and bone lengths, height,
// states, facings, frame counts and ground anchor (the rig's ground row); anchors still follow the head, hand and maw.
// The outline notes, one by one:
//  - dark body: the hide is drawn on the two darkest steps of the cloth ramp only (the recolour ramp, still above
//    black: deep slate base, its mid step only where the upper-left light lands), never its pale top step; the stalk
//    tips drop from light stone to the stone ramp's mid and dark steps, so the maw and the great eye are the only
//    bright accents;
//  - the lobed skirt comes back: the body's foot flares into heavy rounded lobes wider than the shoulders at the ground
//    (the near lobes overlap the body's hem), each planted on three hooked horn claws;
//  - the back crown: from behind the crown is uneven, curling stalks of different lengths and thickness rising from
//    the top of a visible dome (drawn behind the orb, so the dome shows whole), not five even fingers over a palm;
//  - the head is 17% smaller against the body (orb radius 0.19 -> 0.158 of the height, neck and jaw with it); the maw
//    is a jagged, lopsided gash with uneven, broken fangs (no even grin); the eye is smaller and sunk under a heavy
//    brow ridge that hoods its top;
//  - the long arm seen from behind bends at the elbow: in w/n idle and walk the hands are drawn up and in toward the
//    belly (IK targets only, bone lengths unchanged), so the arm folds instead of hanging as a straight pipe.
// Decoration: the body and hump a `normal`-shaded round mass, the orb and stalk eyes `sphere`, limbs, stalks and
// claws `cyl` along their length, tapering from a thick upper arm to a narrow wrist; claws are horn on the hair ramp;
// the gullet glows (glow ramp, a hot core) with the iris as its echo. Proc layers: a ground shadow, AO, a faint rim on
// the lit (left) side; decals on named parts: pale old claw scars across the belly (front), a mottled, scarred dome on
// the orb's back and a dark weal along the hump (back), so the facings differ inside the line.
// boss-the-hungering-dark base.v3 (u1, from base.v2, the version the owner saw) — SHAPE DRAFT again, for Robert's art
// redo (wave 8: "A dark body (deep cloth or stone ramp, not salmon pink) with a glowing maw; firmer side and back
// views."). Flat materials, no proc layers; hide on the cloth ramp (recolour: cloth), a glowing maw, a ridge of hooked
// dorsal spines along the hump, the hanging jaw shown from behind.
// boss-the-hungering-dark base.v2 (r2, from base.v1) — DECORATION PASS on the approved shape (silhouette unchanged).
// boss-the-hungering-dark base.v1 (r1) — SHAPE DRAFT, flat materials, no proc layers. The Hungering Dark (glyph A,
// slate, an aberration ambusher of the void halls), a unique boss of family-a-cap (the eye tyrants) drawn at 7.5 m
// (about 120 px, 3.2x the drawn player) on the shared biped rig (`ctx.lib.rigs.body`): a great orb with one eye over a
// wide fanged maw and a crown of eye-tipped stalks, hung low and forward on a short neck from a vast hunched body that
// flares into a skirt of tentacles (no legs), two long knuckle-dragging arms with three hooked claws each. The attack
// raises the right claw high behind the orb and rakes it down. Drawn facings are three-quarter views, s toward the
// lower left (front) and w toward the upper left (back); e and n are those mirrored.
export const meta = { brief: 'boss-the-hungering-dark', pass: 'x1', notes: 'decorated: deep-slate hulk on the cloth ramp\'s dark steps, lobed clawed skirt, smaller orb with a jagged glowing gash and a hooded eye, uneven curling back crown, back arm bent', mirror: false, recolour: 'cloth' };

const YAW = { s: 'sw', w: 'nw', e: 'sw', n: 'nw' }; // e and n are the s and w drawings flipped
const FLIP = { e: true, n: true };
const HEIGHT_M = 7.5;
const SKIRT = 0.21, SPLAY = 1.0, STALK = 0.09, DXB = 2.2, DXF = 1.4, ORB = 0.158;

// the right claw's hand target per frame (rig side plane: x forward, y down, from the hip), and the left's
const GRIP = {
  idle: [[0.2, 0.08], [0.2, 0.09]],
  walk: [[0.25, 0.06], [0.2, 0.09], [0.13, 0.06], [0.2, 0.09]],
  attack: [[0.08, -0.74], [0.22, -0.66], [0.32, -0.08], [0.26, -0.02]],
};
const OFF = {
  idle: [[0.16, 0.1], [0.16, 0.11]],
  walk: [[0.12, 0.06], [0.18, 0.09], [0.24, 0.06], [0.18, 0.09]],
  attack: [[0.24, -0.04], [0.22, 0.0], [0.08, 0.06], [0.16, 0.08]],
};
// seen from behind (w/n) at idle and walk the hands fold up and in toward the belly, so the near arm bends at the elbow
const TUCK = [0.04, -0.13];
const JAW = { idle: [0.7, 0.75], walk: [0.7, 0.7, 0.7, 0.7], attack: [0.7, 0.85, 1.25, 0.7] }; // how far the jaw hangs open

function layout(ctx) {
  const [w, h] = ctx.size, metre = ctx.dir.scale.metre ?? 16, ground = h - 2, H = Math.round(HEIGHT_M * metre);
  const U = v => v * H, flip = !!FLIP[ctx.facing];
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: YAW[ctx.facing] ?? 'sw', ground, height: H,
    proportions: { head: 0.24, neck: 0.06, arm_up: 0.23, arm_lo: 0.25, leg_up: 0.12, leg_lo: 0.12, armSep: 0.2, legSep: 0.1 } });
  const state = GRIP[ctx.state] ? ctx.state : 'idle', fr = (ctx.logical ?? ctx.frame) % GRIP[state].length;
  let [gx, gy] = GRIP[state][fr], [ox, oy] = OFF[state][fr % OFF[state].length];
  const jaw = JAW[state][fr % JAW[state].length];
  const tuck = rig.front < 0 && state !== 'attack';
  if (tuck) { gx += TUCK[0]; gy += TUCK[1]; ox += TUCK[0]; oy += TUCK[1]; }
  const base = rig.pose(ctx.state, ctx.t);
  // the hunch: the spine leans well forward, the neck carries the orb out ahead, the head drops back nearly level
  const lean = state === 'attack' ? [-24, -30, -38, -36][fr] : -36;
  const P = rig.pose(ctx.state, ctx.t, {
    angles: { spine: (base.angles.spine ?? 0) + lean, neck: (base.angles.neck ?? 0) - 30, head: (base.angles.head ?? 0) + 50 },
    ik: { armR_lo: { target: [U(gx), U(gy)], bend: -1 }, armL_lo: { target: [U(ox), U(oy)], bend: tuck ? 1 : -1 } },
  });
  const head = P.at('head', 0.5, U(0.02), 0, 0), orbR = U(ORB);
  // the hunch carries the orb far ahead of the hips: the whole figure sits back by the hump's depth so it stays in frame
  const fwdX = Math.sign(P.at('hip', 0, U(0.1), 0, 0)[0] - P.at('hip', 0, 0, 0, 0)[0]) || -1, dx = -fwdX * U(0.085) * (rig.front < 0 ? DXB : DXF);
  return { w, h, H, U, rig, P, flip, state, fr, jaw, front: rig.front, ground, head, orbR, fwdX, dx };
}

// a closed smooth path through points (quadratic curves between the midpoints)
const smooth = pts => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q${pts[i].join(' ')} ${m(pts[i], pts[(i + 1) % n]).join(' ')}`;
  return d + ' Z';
};

// the screen outline of a stack of rings (top first): each ring's leftmost and rightmost projected point, so the mass
// turns with the facing; the last ring's lower half closes the bottom
function ringOutline(rings, H0 = 0) {
  const left = [], right = [], A = 20;
  let low = [];
  rings.forEach((ring, ri) => {
    const pts = [];
    for (let i = 0; i < A; i++) {
      const a = (i / A) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      pts.push(ring.at(c * (c > 0 ? ring.rf : ring.rb), sn * ring.rs));
    }
    const l = pts.reduce((p, q) => (q[0] < p[0] ? q : p)), r = pts.reduce((p, q) => (q[0] > p[0] ? q : p));
    left.push(l); right.push(r);
    if (ri === rings.length - 1) low = pts.filter(p => p[1] >= (l[1] + r[1]) / 2 - 0.5).sort((p, q) => p[0] - q[0]);
  });
  const jag = [0.05, -0.01, 0.07, 0.0, 0.045, -0.015, 0.065, 0.01, 0.04];
  return [...left, ...low.slice(1, -1).map((p, i) => [p[0], p[1] + jag[i % jag.length] * H0]), ...right.reverse()];
}

function draw(ctx) {
  const { pal } = ctx.dir, scene = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), kids = [], s = { add: n => kids.push(n) }, { U, P, front, ground, head, orbR, jaw } = L;
  // the hide: the cloth ramp's two darkest steps only (deep slate, its mid step where the light lands)
  const hide = [pal.cloth[1], pal.cloth[2], pal.cloth[2]], hideD = [pal.cloth[2]];
  const clawF = [pal.hair[0], pal.hair[1], pal.hair[1]], bone = pal.stone, dimEye = [pal.stone[1], pal.stone[2]], horn = pal.hair, back = front < 0;
  const B = (f, up, z) => P.at('hip', 0, f, z, up);
  const sp = (u, f, z) => P.at('spine', u, f, z, 0), nk = (u, f, z) => P.at('neck', u, f, z, 0);
  const cap = (name, a, b, r, r1, mat = hide, extra = {}) => ({ type: 'capsule', name, underlay: !/^(stalk|tentacle)$/.test(name), a, b, r, r1, mat, shade: 'cyl', ...extra });
  const dirOf = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const fwdX = Math.sign(B(U(0.1), 0, 0)[0] - B(0, 0, 0)[0]) || -1;

  // the body: a pear on the spine — a great hump over the shoulders, a heavy belly, flaring into the lobed skirt
  const ring = (fn, cf, rf, rb, rs) => ({ at: (f, z) => fn(cf + f, z), rf: U(rf), rb: U(rb), rs: U(rs) });
  const body = ringOutline([
    ring((f, z) => nk(0.2, f, z), U(0.0), 0.09, 0.12, 0.13),
    ring((f, z) => sp(0.97, f, z), U(-0.05), 0.15, 0.26, 0.27),
    ring((f, z) => sp(0.78, f, z), U(-0.04), 0.19, 0.29, 0.3),
    ring((f, z) => sp(0.5, f, z), U(0.0), 0.21, 0.23, 0.26),
    ring((f, z) => sp(0.15, f, z), U(0.01), 0.22, 0.22, 0.28),
    ring((f, z) => B(f, U(-0.02), z), 0, 0.23, 0.23, SKIRT),
  ], L.H);

  // the skirt: heavy rounded lobes from under the belly, splayed wide along the floor, each planted on hooked claws;
  // their feet step with the rig's legs
  const lim = U(0.14);
  const lobes = [
    ['legL_lo', -0.14, -0.24, -0.2, -0.46, 0.085], ['legL_lo', 0.14, -0.16, 0.22, -0.4, 0.09], ['legL_lo', 0.02, -0.08, 0.08, -0.2, 0.085],
    ['legR_lo', 0.12, 0.14, 0.24, 0.36, 0.09], ['legR_lo', -0.12, 0.24, -0.18, 0.46, 0.085], ['legR_lo', 0.02, 0.06, 0.1, 0.18, 0.085],
    ['legL_lo', -0.22, 0.02, -0.38, 0.06, 0.075],
  ].map(([leg, f0, z0, ft, zt, r]) => {
    const zl = leg === 'legL_lo' ? -U(0.1) : U(0.1), a = B(U(f0), U(-0.02), U(z0) * SPLAY), e = P.at(leg, 1, U(ft) * SPLAY, (U(zt) - zl) * SPLAY, 0);
    const tip = [Math.max(lim - L.dx, Math.min(L.w - 1 - lim - L.dx, e[0])), Math.min(ground - U(0.035), e[1])]; // lobe and claws stay off the frame's edge columns
    const mid = [(a[0] + tip[0]) / 2 + (tip[0] - a[0]) * 0.2, (a[1] + tip[1]) / 2 + U(0.03)];
    const cx = x => Math.max(U(0.115) - L.dx, Math.min(L.w - 1 - U(0.115) - L.dx, x));
    a[0] = cx(a[0]); mid[0] = cx(mid[0]);
    const out = Math.sign(tip[0] - a[0] || 1), parts = [
      cap('lobe', a, mid, U(r * 1.1), U(r * 1.05), hide, { underlay: false }),
      cap('lobe', mid, tip, U(r * 1.05), U(r * 0.85), hide, { underlay: false }),
    ];
    // three hooked claws splayed at the lobe's foot, planted on the floor
    for (const k of [-1, 0, 1]) {
      const c0 = [tip[0] + out * U(0.02) + k * U(0.03), tip[1] + U(0.01)];
      const c1 = [c0[0] + out * U(0.035) + k * U(0.02), Math.min(ground, c0[1] + U(0.025))];
      const c2 = [c1[0] + out * U(0.02), Math.min(ground, c1[1] + U(0.006))];
      parts.push(cap('claw', c0, c1, U(0.016), U(0.011), clawF), cap('claw', c1, c2, U(0.011), U(0.004), clawF));
    }
    return { depth: e[1], parts };
  }).sort((p, q) => p.depth - q.depth);
  const farLobes = lobes.slice(0, 3), nearLobes = lobes.slice(3);
  farLobes.forEach(t => { t.parts = t.parts.filter(p => p.name === 'lobe'); t.parts.forEach(p => { p.mat = hideD; p.shade = 'flat'; }); });

  // arms: long, thick, bent at the elbow, tapering from a heavy upper arm to a narrow wrist; three hooked claws a hand
  const arm = (side, far = false) => {
    const up = `arm${side}_up`, lo = `arm${side}_lo`, hand = P.end(lo), elbow = P.end(up), sh = P.start(up);
    const d = dirOf(elbow, hand), n = [-d[1], d[0]];
    const parts = [cap('upper-arm', sh, elbow, U(0.085), U(0.058)), cap('forearm', elbow, hand, U(0.06), U(0.036)),
      { type: 'circle', name: 'hand', cx: hand[0], cy: hand[1], r: U(0.048), mat: hide, shade: 'sphere' }];
    for (const k of [-1, 0, 1]) {
      const base = [hand[0] + d[0] * U(0.025) + n[0] * k * U(0.03), hand[1] + d[1] * U(0.025) + n[1] * k * U(0.03)];
      const mid = [base[0] + d[0] * U(0.1) + n[0] * k * U(0.03), base[1] + d[1] * U(0.1) + n[1] * k * U(0.03)];
      const tip = [mid[0] + d[0] * U(0.05) - n[0] * U(0.05) * fwdX, mid[1] + d[1] * U(0.05) - n[1] * U(0.05) * fwdX];
      parts.push(cap('claw', base, mid, U(0.024), U(0.016), horn), cap('claw', mid, tip, U(0.016), U(0.005), horn));
    }
    if (far) parts.forEach(p => { if (p.mat === hide) { p.mat = hideD; p.shade = 'flat'; } });
    return { type: 'group', name: `arm-${side}`, underlay: true, children: parts };
  };
  const [farArm, nearArm] = P.far(['armL_up', 'armR_up']).map(n => n[3]);

  // the orb and its crown of stalks: uneven lengths and thicknesses, each curling its own way; from behind they rise
  // from the dome's top (drawn behind the orb, so the dome shows whole)
  const [hx, hy] = head, fx = fwdX * (back ? -1 : 1);
  const STALKS = back
    ? [[-58, -40, 0.35, 0.8], [-30, 34, 1.0, 1.0], [-8, -46, 0.6, 0.85], [16, 40, 1.25, 1.1], [40, -30, 0.5, 0.8], [62, 44, 0.8, 0.9]]
    : [[-52, -30, 0.4, 0.9], [-26, -20, 1.0, 1.0], [0, 12, 0.7, 0.95], [26, 22, 1.2, 1.05], [50, 30, 0.55, 0.85]];
  const stalks = STALKS.map(([a, curl, lf, th], i) => {
    const len = U(STALK + 0.06 * lf), wig = Math.sin(ctx.t * Math.PI * 2 + i * 1.3) * 6, root = orbR * (back ? 0.55 : 0.75);
    const pt = (u, r) => { const t = ((a + curl * u * u + wig * u) * fx * -1 - 90) * Math.PI / 180; return [hx + Math.cos(t) * r - fx * U(0.05) * u, hy + Math.sin(t) * r]; };
    const a0 = pt(0, root), a1 = pt(0.4, orbR + len * 0.35), a2 = pt(0.75, orbR + len * 0.7), a3 = pt(1, orbR + len);
    return [{ type: 'tube', name: 'stalk', pts: [a0, a1, a2, a3], w: U(0.068 * th), w1: U(0.026 * th), mat: hide, shade: 'cyl' },
      { type: 'circle', name: 'stalk-eye', underlay: true, cx: a3[0], cy: a3[1], r: U(0.03 * th), mat: dimEye, shade: 'sphere' }];
  });
  const crown = () => stalks.forEach(st => s.add({ type: 'group', name: 'stalks', underlay: true, children: st }));

  // the maw: a lopsided, jagged gash under the orb; the jaw hangs open below it by `jaw`
  const jf = fwdX * (back ? 0.4 : 1), jawDrop = U(0.105) * jaw, jw = orbR * 0.98;
  const jc = [hx + jf * orbR * 0.35, hy + orbR * 0.55 + jawDrop];
  const X = k => jc[0] + fwdX * k * jw;                     // k from -1 (the back corner) to 1 (the front corner)
  const lipY = hy + orbR * 0.42, gumY = jc[1] - U(0.012);
  // the upper lip's ragged edge (back corner high and tight, front corner torn wide and low)
  const upper = [[-0.92, -0.04], [-0.7, 0.03], [-0.55, -0.03], [-0.3, 0.07], [-0.12, -0.02], [0.1, 0.1], [0.3, 0.0], [0.5, 0.12], [0.7, 0.04], [0.9, 0.16]]
    .map(([k, o]) => [X(k), lipY + o * orbR]);
  const lower = [[-0.85, -0.06], [-0.62, -0.02], [-0.4, -0.1], [-0.18, 0.0], [0.05, -0.12], [0.28, 0.02], [0.5, -0.12], [0.72, 0.04], [0.95, 0.06]]
    .map(([k, o]) => [X(k), gumY + o * orbR]);
  const jawPts = [...lower, [X(0.9), jc[1] + U(0.035)], [X(0.4), jc[1] + U(0.075)], [X(-0.2), jc[1] + U(0.07)], [X(-0.8), jc[1] + U(0.03)]];
  const jawPath = smooth([[jc[0] - jw, jc[1] - U(0.03)], [jc[0], jc[1] + U(0.005)], [jc[0] + jw, jc[1] - U(0.03)], [jc[0] + jw * 0.8, jc[1] + U(0.045)], [jc[0] + jf * jw * 0.2, jc[1] + U(0.09)], [jc[0] - jw * 0.8, jc[1] + U(0.05)]]);

  // the dorsal ridge: hooked spines along the hump's back line
  const ridge = [[0.99, 0.2, 0.06], [0.86, 0.26, 0.09], [0.72, 0.27, 0.09], [0.57, 0.24, 0.07], [0.43, 0.22, 0.05]].map(([u, rb, len]) => {
    const c = sp(u, 0, 0), b = sp(u, -U(rb) * 0.9, 0), d = back ? [0, -1] : dirOf(c, b), n = [-d[1], d[0]], wd = U(back ? 0.04 : 0.032);
    const tip = [b[0] + d[0] * U(len) + n[0] * U(len) * 0.35, b[1] + d[1] * U(len) - U(len) * 0.45];
    return { type: 'poly', name: 'spine', pts: [[b[0] - n[0] * wd - d[0] * U(0.03), b[1] - n[1] * wd - d[1] * U(0.03)], tip, [b[0] + n[0] * wd - d[0] * U(0.03), b[1] + n[1] * wd - d[1] * U(0.03)]], mat: horn.slice(1), shade: 'cyl' };
  });

  // draw, back to front
  s.add(arm(farArm, true));
  if (!back) s.add({ type: 'group', name: 'ridge', underlay: true, children: ridge });
  if (!back) crown();
  for (const t of farLobes) s.add({ type: 'group', name: 'skirt-far', children: t.parts });
  s.add({ type: 'path', name: 'body', underlay: true, mat: hide, shade: 'normal', round: U(0.14), d: smooth(body) });
  for (const t of nearLobes) s.add({ type: 'group', name: 'skirt', children: t.parts });
  s.add(cap('neck', P.start('neck'), [hx - fx * orbR * 0.2, hy], U(0.085), U(0.092), hide));
  if (back) {
    s.add({ type: 'group', name: 'ridge', underlay: true, children: ridge });
    s.add({ type: 'path', name: 'jaw', underlay: true, mat: hideD, shade: 'flat', d: jawPath });
    crown();
  }
  const circ = n => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [hx + Math.cos(a) * orbR, hy + Math.sin(a) * orbR]; });
  if (!back) {
    // the gullet glows: the gash's fill, a hot core deep in it
    s.add({ type: 'poly', name: 'maw', pts: [...upper, ...lower.slice().reverse()], mat: pal.glow, shade: 'flat', band: 1 });
    s.add({ type: 'ellipse', name: 'gullet', cx: X(0.15), cy: (lipY + gumY) / 2 + U(0.008), rx: jw * 0.38, ry: Math.max(1.5, (gumY - lipY) * 0.28), mat: pal.glow, shade: 'flat', band: 0 });
    // uneven, broken fangs: long hooks near the front, stubs and gaps toward the back
    const FU = [[-0.62, 0.025], [-0.38, 0.04], [-0.05, 0.03], [0.22, 0.06], [0.58, 0.07], [0.8, 0.045]];
    const FL = [[-0.5, 0.03], [-0.25, 0.022], [0.12, 0.045], [0.4, 0.035], [0.66, 0.055]];
    const yAt = (pts, x) => { let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p; return best[1]; };
    for (const [k, l] of FU) {
      const x = X(k), y = yAt(upper, x) - 1, ln = U(l * (0.8 + 0.3 * jaw)), wd = U(0.012 + l * 0.12);
      s.add({ type: 'poly', name: 'fang', mat: bone, shade: 'cyl', axis: 'y', pts: [[x - wd, y], [x + fwdX * U(0.006), y + ln], [x + wd, y]] });
    }
    for (const [k, l] of FL) {
      const x = X(k), y = yAt(lower, x) + 1, ln = U(l * (0.8 + 0.3 * jaw)), wd = U(0.011 + l * 0.1);
      s.add({ type: 'poly', name: 'fang', mat: bone, shade: 'cyl', axis: 'y', pts: [[x - wd, y], [x - fwdX * U(0.004), y - ln], [x + wd, y]] });
    }
    s.add({ type: 'poly', name: 'jaw', underlay: true, mat: hide, shade: 'normal', round: U(0.03), pts: jawPts });
  }
  // the orb: from the front its lower edge is the gash's ragged upper lip
  if (back) s.add({ type: 'path', name: 'orb', underlay: true, mat: hide, shade: 'sphere', d: smooth(circ(16)) });
  else {
    const a0 = Math.PI - Math.asin(0.42), a1 = 2 * Math.PI + Math.asin(0.42);
    const arc = Array.from({ length: 21 }, (_, i) => { const t = a0 + (a1 - a0) * i / 20; return [hx + Math.cos(t) * orbR, hy + Math.sin(t) * orbR]; });
    const lip = upper.slice().sort((p, q) => q[0] - p[0]);
    s.add({ type: 'poly', name: 'orb', underlay: true, mat: hide, shade: 'sphere', pts: [...arc, ...lip] });
  }
  if (!back) {
    // the great eye, smaller and sunk under a heavy brow ridge: a dim ball with the glowing iris and a slit pupil
    const ex = hx + fwdX * orbR * 0.26, ey = hy - orbR * 0.08;
    s.add({ type: 'ellipse', name: 'eye', underlay: true, cx: ex, cy: ey, rx: orbR * 0.36, ry: orbR * 0.3, mat: dimEye, shade: 'sphere' });
    s.add({ type: 'circle', name: 'iris', cx: ex + fwdX * U(0.006), cy: ey + U(0.004), r: orbR * 0.24, mat: pal.glow, shade: 'flat', band: 1 });
    s.add({ type: 'ellipse', name: 'pupil', cx: ex + fwdX * U(0.006), cy: ey + U(0.004), rx: U(0.008), ry: orbR * 0.18, color: 'outline' });
    s.add({ type: 'circle', name: 'glint', cx: ex - U(0.014), cy: ey - U(0.002), r: U(0.007), mat: pal.glow, shade: 'flat', band: 0 });
    // the brow: a thick ridge hooding the eye's top third, dipping toward the middle in a glare
    const dip = L.state === 'attack' && L.fr === 2 ? U(0.015) : 0;
    s.add({ type: 'path', name: 'brow', underlay: true, mat: hide, shade: 'cyl', axis: 'x', d: smooth([
      [ex - orbR * 0.56, ey - orbR * 0.5], [ex + orbR * 0.2, ey - orbR * 0.62], [ex + orbR * 0.58, ey - orbR * 0.42],
      [ex + orbR * 0.46, ey - orbR * 0.14], [ex + fwdX * orbR * 0.05, ey - orbR * 0.08 + dip], [ex - orbR * 0.5, ey - orbR * 0.2]]) });
  }
  s.add(arm(nearArm));
  scene.add({ type: 'group', name: 'figure', translate: [L.dx, 0], children: kids });

  // S2: AO, a faint rim on the lit side, a ground shadow, and marks as decals on their parts (frame pixels: + dx)
  const Xs = x => x + L.dx, mid = sp(0.42, 0, 0);
  const pr = ctx.lib.proc(scene)
    .add('ao', {})
    .add('groundShadow', {});
  if (!back) {
    // three old raking claw scars across the belly, healed pale (the hide's mid step)
    const sc = [0, 1, 2].map(i => {
      const c = [Xs(mid[0]) + (i - 1) * U(0.035) + fwdX * U(0.06), mid[1] + U(0.03) + i * U(0.012)];
      return { type: 'poly', pts: [[c[0] - U(0.035), c[1] - U(0.045)], [c[0] - U(0.024), c[1] - U(0.05)], [c[0] + U(0.03), c[1] + U(0.045)], [c[0] + U(0.02), c[1] + U(0.05)]] };
    });
    pr.add('decal', { name: 'scars', part: 'body', mat: 'cloth', band: 1, shape: sc });
  } else {
    // the dome's back: mottled, scarred hide; a dark weal down the hump between the spines
    const spots = [[-0.45, -0.3, 0.16], [0.2, -0.5, 0.12], [0.4, 0.15, 0.14], [-0.15, 0.35, 0.11], [-0.55, 0.25, 0.09]]
      .map(([ax, ay, r]) => ({ type: 'circle', cx: Xs(hx + ax * orbR), cy: hy + ay * orbR, r: r * orbR }));
    pr.add('decal', { name: 'mottle', part: 'orb', mat: 'stone', band: 2, shape: spots });
    const weal = [0.9, 0.75, 0.6].map((u, i) => { const c = sp(u, -U(0.1), 0); const r = U(0.03 - i * 0.004);
      return { type: 'ellipse', cx: Xs(c[0]) + U(0.03), cy: c[1] + U(0.02), rx: r * 1.4, ry: r * 0.6 }; });
    pr.add('decal', { name: 'weal', part: 'body', mat: 'cloth', band: 1, shape: weal });
  }
  return { grid: pr.render(), L };
}

export function render(ctx) {
  const { grid, L } = draw(ctx);
  return L.flip ? grid.flip('x') : grid;
}

// head (the great eye's centre), hand (the right claw) and mouth, mirrored with the drawing for e and n
export const anchors = ctx => {
  const L = layout(ctx), fx = x => (L.flip ? L.w - 1 - Math.round(x + L.dx) : Math.round(x + L.dx));
  const hand = L.P.end('armR_lo');
  return { head: [fx(L.head[0]), Math.round(L.head[1])], hand: [fx(hand[0]), Math.round(hand[1])], mouth: [fx(L.head[0]), Math.round(L.head[1] + L.orbR * 0.6)] };
};
