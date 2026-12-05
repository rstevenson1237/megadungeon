// boss-the-tallow-king base.v5 (u1) — SHAPE DRAFT, new base from base.v4 (the version the user saw). Robert, 2026-11-30
// ('Proceed', art redo wave 7): "Squat boxy slab body (the candle crown idea works)." One change: the body. v4's robe slab
// (a trapezoid from the shoulders to the ground) becomes a stooped figure of melted tallow on the rig: a hunched back and
// a forward-leaning spine, sloping wax shoulders, a short neck that reads under a head pushed forward, a sagging pear belly
// with wax tongues dripping off its hem, and short bent legs with knees that show below it. The arms are the rig's arms
// (upper arm, elbow knob, thick wax forearm, fist) so the elbows read and the candelabra-club follows the forearm: held up
// like a sceptre at rest, raised back over the shoulder and smashed forward-down in the attack (a clear arc). The candle
// crown is kept and pushed as the one exaggerated part (five candles fanning wider than the head, lit flames as the bright
// accent). Flat materials only: no proc layers, no decals, no finish. Height 2.6 m (about 42 px with the crown), frame 64 x 80
// as before; feet on the pivot row (79), so the ground anchor does not move.
export const meta = { brief: 'boss-the-tallow-king', pass: 'u1', notes: 'shape draft: stooped melted-wax king, rig arms, club arc, fanned candle crown, 3/4 facings', mirror: false, recolour: 'cloth' };

export const params = {
  cloth: { type: 'swap', options: ['cloth', 'accent', 'leather'], default: 'cloth' },
  item: { type: 'choice', options: ['club', 'none'], default: 'club' },
};

const RIG_H = 31;
// the rig's side-plane angles turn toward the back as they grow: a forward lean is negative
const STOOP = { spine: -16, neck: -14, head: 18 };
// the game's four map directions are the screen diagonals: each facing is drawn as its iso 3/4 turn (no mirrored cells)
const TURN = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };

// attack keys for the club arm (upper arm, forearm), relative angles: rest, wind up back over the shoulder, smash, follow
const lerpKeys = (keys, t) => {
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, a0] = keys[i - 1], [t1, a1] = keys[i], u = (t - t0) / (t1 - t0 || 1);
    return a0.map((v, k) => v + (a1[k] - v) * u);
  }
  return keys[keys.length - 1][1];
};
const REST = [210, 125];
const ATTACK = [[0, REST], [0.25, [20, 40]], [0.5, [-58, -34]], [0.75, [-64, -40]], [1, REST]];

function layout(ctx) {
  const [w, h] = ctx.size, U = w / 64, ground = h - 2;
  const props = { head: 0.22, neck: 0.08, leg_up: 0.15, leg_lo: 0.15, arm_up: 0.2, arm_lo: 0.2, armSep: 0.26, legSep: 0.09, shoulder: 0.86 };
  const rig = ctx.lib.rigs.body('biped', ctx, { facing: TURN[ctx.facing] ?? ctx.facing, ground, height: Math.round(RIG_H * U), proportions: props });
  const base = rig.pose(ctx.state, ctx.t), a = base.angles;
  const arm = ctx.state === 'attack' ? lerpKeys(ATTACK, ctx.t) : [REST[0] + (a.armR_up - 180) * 0.5, REST[1]];
  const angles = { spine: (a.spine ?? 0) + STOOP.spine, neck: (a.neck ?? 0) + STOOP.neck, head: (a.head ?? 0) + STOOP.head, armR_up: arm[0], armR_lo: arm[1], armL_lo: (a.armL_lo ?? 0) - 18 };
  const P = rig.pose(ctx.state, ctx.t, { angles });
  const { sx, front, side } = rig, hc = P.at('head', 0.5), headR = 4.4 * U, top = hc[1] - headR;
  const showFace = front > -0.3, fwdX = sx * 1.6 * U;
  const ey = Math.round(hc[1] - 0.2 * U), eyes = showFace ? [hc[0] + fwdX - 1.8 * U, hc[0] + fwdX + 1.4 * U].map(Math.round) : [];
  const mouth = showFace ? [Math.round(hc[0] + fwdX), Math.round(hc[1] + 2.2 * U)] : null;
  const hand = P.end("armR_lo");
  return { w, h, U, rig, P, sx, front, side, ground, hc, headR, top, showFace, eyes, ey, mouth, hand };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), body = pal[prm.cloth];
  const { U, P, sx, front, ground, hc, headR, top, showFace, eyes, ey, hand } = L;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const solid = (mat, shade = 'normal') => ({ mat, shade });
  const wax = pal.skin;

  // legs: short and bent, a knee knob between thigh and shin, a flat wax foot; far leg first
  const leg = n => {
    const k = P.end(`leg${n}_up`), kn = P.at(`leg${n}_up`, 1, 1.2 * U), f = P.end(`leg${n}_lo`), toe = [f[0] + sx * 2.4 * U, ground];
    return { type: 'group', name: `leg${n}`, underlay: true, children: [
      { type: 'capsule', name: 'thigh', a: P.start(`leg${n}_up`), b: k, r: 2.8 * U, ...solid(body, 'cyl') },
      { type: 'capsule', name: 'shin', a: k, b: [f[0], f[1] - 1 * U], r: 2.1 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'knee', cx: kn[0], cy: kn[1], r: 2.5 * U, ...solid(body, 'sphere') },
      { type: 'ellipse', name: 'foot', cx: (f[0] + toe[0]) / 2, cy: ground - 0.4 * U, rx: 3 * U, ry: 1.4 * U, ...flat(wax) },
    ] };
  };
  const legs = P.far(['legL_up', 'legR_up']).map(n => n[3]);

  // the club: a candelabra on a long iron stem, continuing the forearm's line out of the fist
  const club = () => {
    if (prm.item !== 'club') return null;
    const e = P.start('armR_lo'), dx = hand[0] - e[0], dy = hand[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]];
    const at = (k, m = 0) => [hand[0] + d[0] * k * U + n[0] * m * U, hand[1] + d[1] * k * U + n[1] * m * U];
    const head = 10, kids = [
      { type: 'tube', name: 'club-stem', pts: [at(-2), at(head)], w: 1.6 * U, w1: 1.6 * U, ...flat(pal.metal, 2) },
      { type: 'tube', name: 'club-arms', pts: [at(head - 3, -5), at(head, -4), at(head + 1, 0), at(head, 4), at(head - 3, 5)], w: 1.4 * U, w1: 1.4 * U, ...flat(pal.metal, 2) },
    ];
    for (const m of [-5, 0, 5]) {
      const b = at(m ? head - 3 : head + 1, m), t = at((m ? head - 3 : head + 1) + 3.5, m);
      kids.push({ type: 'tube', name: 'club-candle', pts: [b, t], w: 2 * U, w1: 2 * U, ...flat(wax, 0) });
      kids.push({ type: 'circle', name: 'club-flame', cx: t[0] + d[0] * 1.2 * U, cy: t[1] + d[1] * 1.2 * U, r: 1.7 * U, ...flat(pal.glow, 1) });
    }
    return { type: 'group', name: 'club', underlay: true, children: kids };
  };

  // arms on the rig: upper arm, an elbow knob, a heavy wax forearm, a fist
  const arm = n => {
    const sh = P.start(`arm${n}_up`), el = P.end(`arm${n}_up`), hd = P.end(`arm${n}_lo`);
    return { type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'capsule', name: 'upper-arm', a: sh, b: el, r: 2.2 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: 2.3 * U, ...solid(body, 'sphere') },
      { type: 'tube', name: 'forearm', pts: [el, hd], w: 4.2 * U, w1: 5.4 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'fist', cx: hd[0], cy: hd[1], r: 2.5 * U, ...flat(wax, 0) },
    ] };
  };
  const arms = P.far(['armL_up', 'armR_up']).map(n => n[3]);
  const addArm = n => { if (n === 'R' && front < 0) { const c = club(); if (c) s.add(c); } s.add(arm(n)); if (n === 'R' && front >= 0) { const c = club(); if (c) s.add(c); } };

  // the body: a hunched back, sloping wax shoulders over a sagging pear belly, wax tongues dripping off the hem
  const neck = P.start('neck'), hip = P.start('spine');
  const belly = P.at('spine', 0.42, 2.2 * U), hump = P.at('spine', 0.85, -2.4 * U), chest = P.at('spine', 0.75, 0.6 * U);
  const shL = P.start('armL_up'), shR = P.start('armR_up');
  const drips = [-0.75, -0.35, 0.05, 0.45, 0.8].map((f, i) => {
    const x = belly[0] + f * 10 * U, y0 = belly[1] + 3.4 * U, len = (i % 2 ? 3.6 : 2.2) * U;
    return { type: 'tube', name: 'hem-drip', pts: [[x, y0], [x, y0 + len]], w: 2.6 * U, w1: 1.8 * U, ...flat(body) };
  });
  const bodyParts = { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'hump', cx: hump[0], cy: hump[1], rx: 7 * U, ry: 5.6 * U, ...solid(body, 'sphere') },
    { type: 'path', name: 'shoulders', d: `M${shL[0]} ${shL[1] + 1.4 * U} Q${neck[0]} ${neck[1] - 2.6 * U} ${shR[0]} ${shR[1] + 1.4 * U} L${chest[0] + (shR[0] - neck[0]) * 0.9} ${chest[1] + 4 * U} L${chest[0] + (shL[0] - neck[0]) * 0.9} ${chest[1] + 4 * U} Z`, ...solid(body) },
    { type: 'ellipse', name: 'belly', cx: belly[0], cy: belly[1], rx: 11 * U, ry: 6.8 * U, ...solid(body, 'sphere') },
    ...drips,
  ] };

  // the head: lumpy tallow pushed forward on a short neck, a sagging wax jowl, under the fanned candle crown
  const nk0 = P.start('neck'), nk1 = P.end('neck');
  const jowl = P.at('head', 0.15, 1.8 * U);
  const crownY = top + 1.2 * U, cw = headR + 2.4 * U;
  const candles = [[-1, 3.4, -2.2], [-0.55, 4.6, -1.1], [0, 5.8, 0], [0.55, 4.6, 1.1], [1, 3.4, 2.2]];
  const headParts = { type: 'group', name: 'head', underlay: true, children: [
    { type: 'tube', name: 'neck', pts: [nk0, [nk1[0], nk1[1] + 1 * U]], w: 3.6 * U, w1: 3 * U, ...flat(wax) },
    { type: 'ellipse', name: 'skull', cx: hc[0], cy: hc[1], rx: headR, ry: headR * 0.95, ...solid(wax, 'sphere') },
    ...(showFace ? [{ type: 'ellipse', name: 'jowl', cx: jowl[0], cy: jowl[1] + 1 * U, rx: 3 * U, ry: 2.4 * U, ...flat(wax) }] : []),
    { type: 'path', name: 'crown-band', d: `M${hc[0] - cw} ${crownY - 1.2 * U} Q${hc[0]} ${crownY + 0.8 * U} ${hc[0] + cw} ${crownY - 1.2 * U} L${hc[0] + cw - 0.8 * U} ${crownY + 1.4 * U} Q${hc[0]} ${crownY + 3.2 * U} ${hc[0] - cw + 0.8 * U} ${crownY + 1.4 * U} Z`, ...flat(pal.metal, 1) },
  ] };
  const crown = { type: 'group', name: 'crown', underlay: true, children: candles.flatMap(([f, ht, lean], i) => {
    const bx = hc[0] + f * (cw - 1 * U), by = crownY + 0.2 * U - Math.abs(f) * 1.2 * U, tx = bx + lean * U, ty = by - ht * U;
    return [
      { type: 'tube', name: 'candle', pts: [[bx, by], [tx, ty]], w: 2.4 * U, w1: 2 * U, ...flat(wax, 0) },
      { type: 'circle', name: 'flame', cx: tx, cy: ty - 1.4 * U, r: 1.7 * U, ...flat(pal.glow, 1) },
      { type: 'path', name: 'flame-tip', d: `M${tx - 1.2 * U} ${ty - 2 * U} L${tx + lean * 0.5 * U} ${ty - 4.6 * U} L${tx + 1.2 * U} ${ty - 2 * U} Z`, ...flat(pal.glow, 1) },
    ];
  }) };

  // draw order: far leg and arm, body, near leg, near arm (the club with its arm), head and crown
  s.add(leg(legs[0]));
  addArm(arms[0]);
  s.add(bodyParts);
  s.add(leg(legs[1]));
  if (front >= 0) { s.add(headParts); s.add(crown); addArm(arms[1]); }
  else { addArm(arms[1]); s.add(headParts); s.add(crown); }
  for (const ex of eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: ey, w: 1, h: 2, color: 'glow.1' });
  return ctx.lib.proc(s).render();
}

// Named points per frame: head, hand (the club's fist, followed in game), and the face where it shows
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hc[0]), Math.round(L.hc[1])] };
  delete a.ground; a.hand = [Math.round(L.hand[0]), Math.round(L.hand[1])];
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
