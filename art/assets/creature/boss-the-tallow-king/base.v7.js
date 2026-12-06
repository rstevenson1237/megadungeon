// base.v7: the same source as base.v6, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-the-tallow-king base.v6 (x1) — the decorated pass, from base.v5 (shape approved by Robert, 2026-12-01). Outline
// notes fixed first (own 6.5 / blind 6.5): the candle crown is narrowed to head width (three candles on a gold band, not a
// five-candle fan) on an egg-shaped wax head (round cranium, narrower jaw) over a neck that shows; in W and E the club hand
// is held 3 px clear of the torso so the candelabra stands beside the body, and its head is a clear three-armed candelabra
// (a curved cross-bar, two side candles and a taller centre one); the torso has a shoulder line (shoulder caps over a
// chest that tapers to a belted waist) above a shorter wax-dripping skirt; the legs are slimmer and set apart, so two legs
// read. Then decoration: shaded robe masses (normal on the masses, cyl on the limbs), wax melting from the crown over the
// head and shoulders (decals), a leather belt with a gold buckle, a gold chain of office, ember eyes in dark sockets, light
// material noise on the robe and a ground shadow. Rig, frame (64 x 80), pivot row 79 and the animation contract unchanged.
export const meta = { brief: 'boss-the-tallow-king', pass: 'x1', notes: 'decorated: narrow three-candle crown on an egg wax head with a neck, club held clear in W/E, shoulder line and belted waist, two legs, wax-drip decals, ground shadow', mirror: false, recolour: 'cloth' };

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
  // the head is lifted 1.6 px off the rig's head point so a neck shows between the jaw and the shoulder line
  const { sx, front, side } = rig, h0 = P.at('head', 0.5), hc = [h0[0], h0[1] - 1.6 * U], headR = 4.1 * U, top = hc[1] - headR;
  const showFace = front > -0.3, fwdX = sx * 1.4 * U;
  const ey = Math.round(hc[1] - 0.6 * U), eyes = showFace ? [hc[0] + fwdX - 1.6 * U, hc[0] + fwdX + 1.2 * U].map(Math.round) : [];
  const mouth = showFace ? [Math.round(hc[0] + fwdX * 0.8), Math.round(hc[1] + 2.2 * U)] : null;
  // in the turned facings (E and W) the club hand is pushed out beside the torso, 3 px clear of its widest line,
  // the elbow following part way, so the candelabra stands beside the body instead of crossing it
  const neck = P.start('neck'), hip = P.start('spine'), bodyCx = (neck[0] + hip[0]) / 2;
  let hand = P.end('armR_lo'), elbow = P.end('armR_up');
  if (ctx.facing === 'e' || ctx.facing === 'w') {
    const dir = Math.sign(hand[0] - bodyCx) || sx, need = 9.5 * U + 3 * U, have = (hand[0] - bodyCx) * dir;
    if (have < need) { const dx = (need - have) * dir; hand = [hand[0] + dx, hand[1]]; elbow = [elbow[0] + dx * 0.55, elbow[1]]; }
  }
  return { w, h, U, rig, P, sx, front, side, ground, hc, headR, top, showFace, fwdX, eyes, ey, mouth, hand, elbow };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), body = pal[prm.cloth];
  const { U, P, sx, front, ground, hc, headR, top, showFace, fwdX, eyes, ey, hand, elbow, mouth } = L;
  const flat = (mat, band = 1) => ({ mat, shade: 'flat', band });
  const solid = (mat, shade = 'normal') => ({ mat, shade });
  const wax = pal.skin;
  const decals = [];
  const bar = (a, b, wd) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * wd / 2, ny = dx / l * wd / 2;
    return { type: 'poly', pts: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]] }; };

  // legs: slimmer and set apart so two legs read, a knee knob between thigh and shin, a flat wax foot; far leg first
  const leg = n => {
    const hp = P.start(`leg${n}_up`), k = P.end(`leg${n}_up`), f = P.end(`leg${n}_lo`), toe = [f[0] + sx * 2.2 * U, ground];
    const out = n === 'L' ? -1 : 1, spread = (P.start('legR_up')[0] - P.start('legL_up')[0]) >= 0 ? out : -out;
    const o = Math.abs(front) > 0.3 ? spread * 0.9 * U : 0;
    const kk = [k[0] + o, k[1]], ff = [f[0] + o, f[1]];
    return { type: 'group', name: `leg${n}`, underlay: true, children: [
      { type: 'capsule', name: 'thigh', a: hp, b: kk, r: 2.2 * U, ...solid(body, 'cyl') },
      { type: 'capsule', name: 'shin', a: kk, b: [ff[0], ff[1] - 1 * U], r: 1.7 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'knee', cx: kk[0] + sx * 0.6 * U, cy: kk[1], r: 2 * U, ...solid(body, 'sphere') },
      { type: 'ellipse', name: 'foot', cx: (ff[0] + toe[0] + o) / 2, cy: ground - 0.4 * U, rx: 2.8 * U, ry: 1.3 * U, ...solid(wax, 'sphere') },
    ] };
  };
  const legs = P.far(['legL_up', 'legR_up']).map(n => n[3]);

  // the club: a three-armed candelabra on an iron stem, continuing the forearm's line out of the fist
  const club = () => {
    if (prm.item !== 'club') return null;
    const e = elbow, dx = hand[0] - e[0], dy = hand[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]];
    const at = (k, m = 0) => [hand[0] + d[0] * k * U + n[0] * m * U, hand[1] + d[1] * k * U + n[1] * m * U];
    const head = 9, kids = [
      { type: 'tube', name: 'club-stem', pts: [at(-2), at(head)], w: 1.6 * U, w1: 1.6 * U, ...solid(pal.metal, 'cyl') },
      { type: 'tube', name: 'club-arms', pts: [at(head + 1.5, -3.6), at(head - 0.6, -3.4), at(head - 1, 0), at(head - 0.6, 3.4), at(head + 1.5, 3.6)], w: 1.4 * U, w1: 1.4 * U, ...flat(pal.metal, 1) },
      { type: 'circle', name: 'club-knop', cx: at(head - 1)[0], cy: at(head - 1)[1], r: 1.3 * U, ...flat(pal.gold, 1) },
    ];
    for (const [m, b0, ht] of [[-3.6, head + 1.5, 2.6], [0, head - 0.5, 4.2], [3.6, head + 1.5, 2.6]]) {
      const b = at(b0, m), t = at(b0 + ht, m);
      kids.push({ type: 'tube', name: 'club-candle', pts: [b, t], w: 1.8 * U, w1: 1.8 * U, ...flat(wax, 0) });
      kids.push({ type: 'circle', name: 'club-flame', cx: t[0] + d[0] * 1.2 * U, cy: t[1] + d[1] * 1.2 * U, r: 1.3 * U, ...flat(pal.glow, 1) });
    }
    return { type: 'group', name: 'club', underlay: true, children: kids };
  };

  // arms on the rig: upper arm, an elbow knob, a heavy wax-spattered sleeve, a wax fist
  const arm = n => {
    const sh = P.start(`arm${n}_up`), el = n === 'R' ? elbow : P.end(`arm${n}_up`), hd = n === 'R' ? hand : P.end(`arm${n}_lo`);
    return { type: 'group', name: `arm${n}`, underlay: true, children: [
      { type: 'capsule', name: 'upper-arm', a: sh, b: el, r: 2 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: 2.1 * U, ...solid(body, 'sphere') },
      { type: 'tube', name: 'forearm', pts: [el, hd], w: 3.8 * U, w1: 4.8 * U, ...solid(body, 'cyl') },
      { type: 'circle', name: 'fist', cx: hd[0], cy: hd[1], r: 2.3 * U, ...solid(wax, 'sphere') },
    ] };
  };
  const arms = P.far(['armL_up', 'armR_up']).map(n => n[3]);
  const addArm = n => { if (n === 'R' && front < 0) { const c = club(); if (c) s.add(c); } s.add(arm(n)); if (n === 'R' && front >= 0) { const c = club(); if (c) s.add(c); } };

  // the body: a hunched back; a shoulder line (round caps) over a chest that tapers to a belted waist; a short skirt of
  // robe below it with wax tongues dripping off the hem
  const neck = P.start('neck'), hip = P.start('spine');
  const waist = P.at('spine', 0.3, 0.8 * U), skirtC = P.at('spine', 0.08, 1.4 * U), hump = P.at('spine', 0.82, -2.2 * U), chest = P.at('spine', 0.7, 0.6 * U);
  const shL = P.start('armL_up'), shR = P.start('armR_up'), halfSh = Math.max(Math.abs(shR[0] - shL[0]) / 2 + 2 * U, 6.5 * U);
  const cxS = (shL[0] + shR[0]) / 2, shY = Math.min(shL[1], shR[1]) + 0.6 * U;
  const ww = Math.max(halfSh * 0.66, 4.6 * U);
  const torsoD = `M${cxS - halfSh} ${shY} Q${neck[0]} ${shY - 1 * U} ${cxS + halfSh} ${shY} ` +
    `Q${cxS + halfSh + 0.6 * U} ${chest[1] + 2 * U} ${waist[0] + ww} ${waist[1]} L${waist[0] - ww} ${waist[1]} Q${cxS - halfSh - 0.6 * U} ${chest[1] + 2 * U} ${cxS - halfSh} ${shY} Z`;
  const hemY = skirtC[1] + 3.6 * U, skirtRx = 9 * U;
  const drips = [-0.8, -0.3, 0.25, 0.75].map((f, i) => {
    const x = skirtC[0] + f * skirtRx, y0 = hemY - 0.6 * U, len = (i % 2 ? 2.8 : 1.8) * U;
    return { type: 'tube', name: 'hem-drip', pts: [[x, y0], [x, y0 + len]], w: 2.2 * U, w1: 1.4 * U, ...flat(body, 1) };
  });
  const bodyParts = { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'hump', cx: hump[0], cy: hump[1], rx: 6 * U, ry: 5 * U, ...solid(body, 'sphere') },
    { type: 'ellipse', name: 'skirt', cx: skirtC[0], cy: skirtC[1], rx: skirtRx, ry: 4.2 * U, ...solid(body, 'sphere') },
    ...drips,
    { type: 'path', name: 'torso', d: torsoD, ...solid(body) },
    { type: 'circle', name: 'shoulder', cx: cxS - halfSh + 1.6 * U, cy: shY + 1.2 * U, r: 2.6 * U, ...solid(body, 'sphere') },
    { type: 'circle', name: 'shoulder', cx: cxS + halfSh - 1.6 * U, cy: shY + 1.2 * U, r: 2.6 * U, ...solid(body, 'sphere') },
  ] };

  // marks on the body: a leather belt with a gold buckle at the waist, a gold chain of office across the chest, wax
  // running down from the neck over the shoulders
  // the smash and follow-through frames in E put the club arm over the whole chest: its chest marks are left off there (nothing to land on)
  const chestHidden = ctx.state === 'attack' && ctx.facing === 'e' && ctx.frame >= 2;
  if (!chestHidden) decals.push({ name: 'belt', part: 'torso', mat: 'leather', band: 1, shape: [bar([waist[0] - ww - 1 * U, waist[1] - 1 * U], [waist[0] + ww + 1 * U, waist[1] - 1 * U], 1.6 * U)] });
  if (front > -0.3 && !chestHidden) {
    decals.push({ name: 'buckle', part: 'torso', mat: 'gold', band: 0, shape: [{ type: 'rect', x: Math.round(waist[0] + sx * 0.6 * U - 1), y: Math.round(waist[1] - 2 * U), w: 2, h: 2 }] });
    const c0 = [cxS - halfSh * 0.7, shY + 1 * U], c1 = [chest[0] + sx * 0.5 * U, chest[1] + 3 * U], c2 = [cxS + halfSh * 0.7, shY + 1 * U];
    decals.push({ name: 'chain', part: 'torso', mat: 'gold', band: 1, shape: [bar(c0, c1, 1 * U), bar(c1, c2, 1 * U)] });
    decals.push({ name: 'chain-jewel', part: 'torso', mat: 'gold', band: 0, shape: [{ type: 'rect', x: Math.round(c1[0]), y: Math.round(c1[1]), w: 1, h: 2 }] });
  }
  const runs = [[-0.55, 3.4], [0.15, 4.6], [0.6, 2.6]].map(([f, ln]) => {
    const x = cxS + f * halfSh, y = shY - 1 * U;
    return bar([x, y], [x, y + ln * U], 1.6 * U);
  });
  if (!chestHidden) decals.push({ name: 'wax-runs', part: ['torso', 'shoulder'], mat: 'skin', band: 0, shape: runs });

  // the head: an egg of tallow (round cranium, narrower jaw) pushed forward on a neck that shows, under a crown of three
  // candles on a gold band no wider than the head
  const nk0 = P.start('neck'), nk1 = P.end('neck');
  const jaw = [hc[0] + fwdX * 0.5, hc[1] + 1.8 * U];
  const crownY = top + 0.4 * U, cw = headR * 0.95;
  const candles = [[-1, 3, -0.9], [0, 4.6, 0], [1, 3, 0.9]];
  const headParts = { type: 'group', name: 'head', underlay: true, children: [
    { type: 'tube', name: 'neck', pts: [[nk0[0], nk0[1] + 1 * U], [(nk1[0] + jaw[0]) / 2, jaw[1]]], w: 3 * U, w1: 2.6 * U, ...solid(wax, 'cyl') },
    { type: 'ellipse', name: 'jaw', cx: jaw[0], cy: jaw[1], rx: headR * 0.66, ry: headR * 0.62, ...flat(wax, 0) },
    { type: 'ellipse', name: 'skull', cx: hc[0], cy: hc[1] - 0.4 * U, rx: headR * 0.95, ry: headR * 0.95, ...flat(wax, 0) },
    { type: 'path', name: 'crown-band', d: `M${hc[0] - cw} ${crownY - 1 * U} Q${hc[0]} ${crownY + 0.6 * U} ${hc[0] + cw} ${crownY - 1 * U} L${hc[0] + cw - 0.4 * U} ${crownY + 1.2 * U} Q${hc[0]} ${crownY + 2.8 * U} ${hc[0] - cw + 0.4 * U} ${crownY + 1.2 * U} Z`, ...solid(pal.gold, 'cyl') },
  ] };
  if (showFace) {
    decals.push({ name: 'sockets', part: 'skull', mat: 'skin', band: 2, shape: eyes.map(x => ({ type: 'rect', x: x - 1, y: ey, w: 3, h: 2 })) });
    if (mouth) decals.push({ name: 'mouth', part: ['skull', 'jaw'], mat: 'skin', band: 2, shape: [{ type: 'rect', x: mouth[0] - 1, y: mouth[1], w: 3, h: 1 }] });
  }
  // the wax head is drawn in its pale step and shaded by hand: a mid step on the side away from the light (lower right)
  decals.push({ name: 'head-shade', part: ['skull', 'jaw'], mat: 'skin', band: 1, shape: [{ type: 'ellipse', cx: hc[0] + 2.6 * U, cy: hc[1] + 2 * U, rx: headR * 0.95, ry: headR * 1.15 }] });
  decals.push({ name: 'head-drips', part: 'skull', mat: 'skin', band: 0, shape: [-0.6, 0.55].map(f => bar([hc[0] + f * headR, crownY + 1.6 * U], [hc[0] + f * headR, crownY + 3.4 * U + Math.abs(f) * 0.8 * U], 1.2 * U)) });
  const crown = { type: 'group', name: 'crown', underlay: true, children: candles.flatMap(([f, ht, lean]) => {
    const bx = hc[0] + f * (cw - 0.6 * U), by = crownY - 0.6 * U - Math.abs(f) * 0.6 * U, tx = bx + lean * U, ty = by - ht * U;
    return [
      { type: 'tube', name: 'candle', pts: [[bx, by], [tx, ty]], w: 2 * U, w1: 1.8 * U, ...flat(wax, 0) },
      { type: 'circle', name: 'flame', cx: tx, cy: ty - 1.3 * U, r: 1.5 * U, ...flat(pal.glow, 1) },
      { type: 'path', name: 'flame-tip', d: `M${tx - 1 * U} ${ty - 1.8 * U} L${tx + lean * 0.5 * U} ${ty - 4.2 * U} L${tx + 1 * U} ${ty - 1.8 * U} Z`, ...flat(pal.glow, 1) },
      { type: 'rect', name: 'flame-core', x: Math.round(tx), y: Math.round(ty - 2 * U), w: 1, h: 1, color: 'glow.0' },
    ];
  }) };

  // draw order: far leg and arm, body, near leg, near arm (the club with its arm), head and crown
  s.add(leg(legs[0]));
  addArm(arms[0]);
  s.add(bodyParts);
  s.add(leg(legs[1]));
  if (front >= 0) { s.add(headParts); s.add(crown); addArm(arms[1]); }
  else { addArm(arms[1]); s.add(headParts); s.add(crown); }
  for (const ex of eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: ey, w: 1, h: 1, color: 'glow.1' });

  let pr = ctx.lib.proc(s)
    .add('materialNoise', { part: ['torso', 'skirt', 'hump'], amount: 0.08, scale: 2, seed: ctx.variant ?? 0 });
  for (const d of decals) pr = pr.add('decal', d);
  return pr.add('groundShadow', {}).render();
}

// Named points per frame: head, hand (the club's fist, followed in game), and the face where it shows
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hc[0]), Math.round(L.hc[1])] };
  delete a.ground; a.hand = [Math.round(L.hand[0]), Math.round(L.hand[1])];
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
