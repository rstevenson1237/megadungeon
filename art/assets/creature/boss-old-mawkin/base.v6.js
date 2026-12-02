// boss-old-mawkin base.v6 (u1, from base.v5, the version the user saw) — SHAPE DRAFT for Robert's art redo, wave 8:
// "Jointed, splayed legs on the quadruped rig instead of straight box legs; keep the skulls and moss idea."
// The one change: the four straight capsule legs become jointed, splayed legs. Each leg leaves the hip as a thick thigh
// (upper arm in front) angled out and down to a knee (elbow) set well outside the trunk, then a tapering shin down to a
// narrow ankle over a broad flat foot pad with bone claws; the feet are splayed out sideways and fore/aft in the body's
// own frame, and still follow the rig's walk stride. Fore elbows point back, hind knees forward, so the side view reads
// jointed too. Necks, skulls, horns, stump, trunk and tail keep base.v5's layout. As a shape draft every part is flat
// (one band, no lit caps), with no proc layers, no decals and no face marks beyond the eye slots.
export const meta = { brief: 'boss-old-mawkin', pass: 'u1', notes: 'Old Mawkin: an ancient moss hydra, one huge scarred central head with a broken horn, two thin side necks and a headless stump, heavy low trunk, heavy tail — drawn at 3.9 m' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  wings: { type: 'toggle', default: false },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1.35 },
};

// rig height in frame units: the brief's 3.9 m (62 px) on a 64 px frame
const RIG_H = 37, SPINE = 0.45, TAIL = 0.12, SHIFT = 0;

// Geometry shared by render() and anchors(): the rig's pose for this state and phase, the necks laid out in the body's
// own frame [forward, side, up] from the shoulders (so every facing projects the same hydra), the great head, the eyes.
function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const yaw = { s: 0, w: -1, n: 0, e: 1 }[ctx.facing] ?? 0, shift = yaw * U(SHIFT);
  const rig = ctx.lib.rigs.body('large', ctx, { size: [w + 2 * shift, h], height: U(RIG_H), ground, proportions: { spine: SPINE, tail: TAIL, leg_up: 0.15, leg_lo: 0.15, neck: 0.5 * (ctx.params?.neck ?? 1) } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), headR = U(7.5), showFace = front > -0.3, bodyH = U(22), top = bodyH * 0.35;
  // the necks follow the rig's neck: how far its head has moved from the idle rest pose (sway, the walk's bob, the strike)
  const rest = rig.pose('idle', 0), h0 = rest.end('neck'), h1 = P.end('neck'), dv = [(h1[0] - h0[0]) * (ctx.state === 'attack' ? 0.3 : 1), h1[1] - h0[1]];
  const at = (o, k = 1) => { const q = P.at('spine', 0.82, o[0], o[1], o[2]); return [q[0] + dv[0] * k, q[1] + dv[1] * k]; };
  // great neck: from the shoulders' centre, bending forward, the head highest of all; side necks spread wide, each its own head
  const G = { root: [U(2), 0, top - U(2)], bend: [U(3), 0, top + U(11)], tip: [U(9), 0, top + U(19)] };
  const necks = [
    { name: 'neckL', root: [-U(1), -U(7), top - U(1)], bend: [-U(7), -U(17), top + U(5)], tip: [-U(13), -U(19), top + U(17)], rr: U(3.4), hs: U(4.6), follow: 0.6 },
    { name: 'neckR', root: [U(2), U(7), top - U(1)], bend: [U(8), U(17), top + U(2)], tip: [U(14), U(20), top + U(10)], rr: U(3.2), hs: U(4.2), follow: 0.8 },
  ];
  const skull = at(G.tip), hr = headR * 1.2;
  const eyePts = !showFace ? [] : (side > 0.9 ? [Math.sign(sx)] : [-1, 1]).map(k => at([G.tip[0] + hr * 0.5, k * hr * 0.45, G.tip[2] + hr * 0.1]));
  const eyes = eyePts.map(p => Math.round(p[0])).sort((a, b) => a - b), eyeY = Math.round(eyePts.length ? eyePts[0][1] : skull[1]);
  const mouth = showFace ? at([G.tip[0] + hr * 0.7, 0, G.tip[2] - hr * 0.6]).map(Math.round) : null;
  return { w, h, U, rig, P, sx, front, side, ground, headR, hr, bodyH, top, at, G, necks, skull, showFace, eyes, eyeY, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[P.hide], belly = pal[P.belly];
  const { U, rig, P: pose, sx, side, skull, hr, bodyH, top, at } = L;
  const flat = { shade: 'flat', band: 1 };
  // a body-frame offset [forward, side, up] at spine position u, as a screen vector
  const vec = (u, d) => { const a = pose.at('spine', u, 0, 0, 0), b = pose.at('spine', u, d[0], d[1], d[2]); return [b[0] - a[0], b[1] - a[1]]; };
  const pieces = [];
  // jointed, splayed legs: thick thigh out to a knee outside the trunk, tapering shin to a narrow ankle, a flat clawed foot
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const fore = e[0] === 'F', k = e[1] === 'L' ? -1 : 1, u = fore ? 0.9 : 0.1, fw = fore ? 1 : -1;
    const hip = pose.start(`leg${e}_up`), f0 = pose.end(`leg${e}_lo`);
    const fo = vec(u, [(fore ? U(3) : U(1)), k * U(5), 0]), foot = [f0[0] + fo[0], f0[1] + fo[1] - U(1) * side];
    const ko = vec(u, [-fw * U(5), k * U(10), 0]);
    const knee = [hip[0] + (foot[0] - hip[0]) * 0.25 + ko[0], hip[1] + (foot[1] - hip[1]) * (0.22 + 0.25 * side) + ko[1]];
    const ankle = [foot[0] + (knee[0] - foot[0]) * 0.12, foot[1] - U(2.5)];
    const toe = vec(u, [fw * U(2.5) * side, k * U(1.5), 0]), pad = [foot[0] + toe[0], foot[1] + U(0.6)];
    const claws = [-1, 0, 1].map(j => {
      const c = side > 0.5 ? [pad[0] + sx * U(3.6), pad[1] + j * 0.0] : [pad[0] + j * U(2.2), pad[1] + U(1.2)];
      const d = side > 0.5 ? `M${c[0] - sx * U(1)} ${c[1] - U(1.2) + j * U(0.6)} L${c[0] + sx * U(1.6)} ${c[1] + U(0.6)} L${c[0] - sx * U(1)} ${c[1] + U(0.6)} Z`
        : `M${c[0] - U(0.8)} ${c[1] - U(0.6)} L${c[0] + U(0.8)} ${c[1] - U(0.6)} L${c[0]} ${c[1] + U(1.4)} Z`;
      return { type: 'path', name: 'claw', d, mat: pal.skin, shade: 'flat', band: 0 };
    });
    pieces.push({ z: pose.depth(`leg${e}_up`), g: { type: 'group', name: 'legs', underlay: true, children: [
      { type: 'ellipse', name: 'foot', cx: pad[0], cy: pad[1], rx: U(3.6) + side * U(0.8), ry: U(1.7), mat: hide, ...flat },
      ...(side > 0.5 ? [] : claws),
      { type: 'capsule', name: 'shin', a: knee, b: ankle, r: U(3.4), r1: U(1.9), mat: hide, ...flat },
      { type: 'capsule', name: 'thigh', a: hip, b: knee, r: U(5.4), r1: U(3.4), mat: hide, ...flat },
      { type: 'circle', name: 'knee', cx: knee[0], cy: knee[1], r: U(3.3), mat: hide, ...flat },
      ...(side > 0.5 ? claws : []),
    ] } });
  }
  pieces.push({ z: pose.depth('tail') - 0.01, g: { type: 'group', name: 'tail', underlay: true, children: [{ type: 'capsule', name: 'tail', a: pose.start('tail'), b: pose.end('tail'), r: U(5), r1: U(2), mat: hide, ...flat }] } });
  // the trunk: a wide heavy barrel, low between the legs, a plated belly below
  const mid = pose.at('spine', 0.5), rx = U(19) * (1 - side) + (rig.lengths.spine / 2 + U(6)) * side, ry = bodyH / 2;
  const wings = P.wings ? [-1, 1].map(k => { const b = pose.at('spine', 0.5, 0, k * U(5), bodyH * 0.4), t = pose.at('spine', 0.5, -U(1), k * U(12), bodyH * 0.4 + U(18)); return { type: 'path', name: 'wing', d: `M${b[0] - U(4)} ${b[1]} L${t[0]} ${t[1]} L${b[0] + U(7)} ${b[1] + U(3)} Z`, mat: pal.leather, ...flat }; }) : [];
  pieces.push({ z: 0, g: { type: 'group', name: 'body', underlay: true, children: [
    { type: 'ellipse', name: 'torso', cx: mid[0], cy: mid[1], rx, ry, mat: hide, ...flat },
    { type: 'ellipse', name: 'belly', cx: mid[0] + sx * U(3), cy: mid[1] + ry * 0.45, rx: rx * 0.6, ry: ry * 0.4, mat: belly, shade: 'flat', band: 2 },
    ...wings,
  ] } });
  const heads = [];
  L.necks.forEach(n => {
    const root = at(n.root, 0), bend = at(n.bend, n.follow * 0.4), tip = at(n.tip, n.follow);
    const zz = pose.depth('head') - 0.02 + (-(n.tip[1]) * sx) * 0.001, dir = side > 0.5 ? sx : Math.sign(tip[0] - root[0]) || 1;
    const sn = side > 0.5 ? [tip[0] + sx * n.hs * 1.1, tip[1] + U(1)] : [tip[0] + dir * n.hs * 0.9, tip[1] + n.hs * 0.35];
    heads.push({ z: zz, g: { type: 'group', name: n.name, underlay: true, children: [
      { type: 'capsule', name: 'sideneck', a: root, b: bend, r: n.rr, r1: n.rr * 0.85, mat: hide, ...flat },
      { type: 'capsule', name: 'sideneck', a: bend, b: tip, r: n.rr * 0.85, r1: n.rr * 0.7, mat: hide, ...flat },
      { type: 'ellipse', name: 'sidehead', cx: tip[0], cy: tip[1], rx: n.hs * (1 + 0.2 * side), ry: n.hs * 0.75, mat: hide, ...flat },
      { type: 'ellipse', name: 'sidesnout', cx: sn[0], cy: sn[1], rx: n.hs * 0.8, ry: n.hs * 0.45, mat: hide, ...flat },
    ] } });
  });
  // the severed stump: a short thick neck leaning back from the far shoulder, its cut end raw (the accent)
  const st0 = pose.at('spine', 0.72, -U(1), -U(5), top - U(1)), st1 = pose.at('spine', 0.72, -U(5), -U(10), top + U(7));
  heads.push({ z: pose.depth('head') - 0.03, g: { type: 'group', name: 'stump', underlay: true, children: [
    { type: 'capsule', name: 'stump', a: st0, b: st1, r: U(3.2), r1: U(2.8), mat: hide, ...flat },
    { type: 'ellipse', name: 'cut', cx: st1[0], cy: st1[1] - U(0.5), rx: U(3.2), ry: U(1.6), mat: pal.accent, ...flat },
  ] } });
  // spine ridge: low bone spikes along the top of the trunk, behind the necks
  const ridge = [];
  for (let j = 0; j < 4; j++) { const t = 0.12 + j * 0.15, b = pose.at('spine', t, 0, 0, bodyH * 0.5 - U(1)); ridge.push({ type: 'path', name: 'ridge', d: `M${b[0] - U(2)} ${b[1] + U(1.5)} L${b[0]} ${b[1] - U(4)} L${b[0] + U(2)} ${b[1] + U(1.5)} Z`, mat: pal.skin, shade: 'flat', band: 0 }); }
  pieces.push({ z: pose.depth('head') - 0.04, g: { type: 'group', name: 'ridge', underlay: true, children: ridge } });
  for (const h of heads) pieces.push(h);
  const G = L.G, nr = at(G.root, 0), nb = at(G.bend, 0.5), sn = at([G.tip[0] + hr * 0.9, 0, G.tip[2] - hr * 0.25]);
  const srx = hr * (1 + 0.45 * side), sry = hr * 0.85;
  // the great head: a broad blunt skull, heavy jaw, one long bone horn and one broken stub
  const hornA = [skull[0] - hr * 0.7, skull[1] - hr * 0.5], hornT = [skull[0] - hr * 1.1 - sx * U(3), skull[1] - hr * 1.6], hornB = [skull[0] - hr * 0.2, skull[1] - hr * 0.75];
  const stubT = [skull[0] + hr * 0.45, skull[1] - hr * 1.15];
  pieces.push({ z: pose.depth('head') + 0.01, g: { type: 'group', name: 'head', underlay: true, children: [
    { type: 'capsule', name: 'neck', a: nr, b: nb, r: U(6), r1: U(5.2), mat: hide, ...flat },
    { type: 'capsule', name: 'neck', a: nb, b: skull, r: U(5.2), r1: U(4.6), mat: hide, ...flat },
    { type: 'ellipse', name: 'skull', cx: skull[0], cy: skull[1], rx: srx, ry: sry, mat: hide, ...flat },
    ...(side > 0.5 ? [{ type: 'ellipse', name: 'snout', cx: sn[0], cy: sn[1] + U(1), rx: hr * 0.85, ry: hr * 0.5, mat: hide, ...flat }]
      : [{ type: 'ellipse', name: 'jaw', cx: skull[0], cy: skull[1] + hr * 0.6, rx: hr * 0.8, ry: hr * 0.45, mat: hide, shade: 'flat', band: 2 }]),
    { type: 'path', name: 'horn', d: `M${hornA[0]} ${hornA[1]} L${hornT[0]} ${hornT[1]} L${hornB[0]} ${hornB[1]} Z`, mat: pal.skin, shade: 'flat', band: 0 },
    { type: 'path', name: 'horn', d: `M${skull[0] + hr * 0.2} ${skull[1] - hr * 0.75} L${stubT[0]} ${stubT[1]} L${skull[0] + hr * 0.7} ${skull[1] - hr * 0.5} Z`, mat: pal.skin, shade: 'flat', band: 0 },
  ] } });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  for (const ex of L.eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: L.eyeY, w: 1, h: Math.max(1, Math.round(U(2))), color: 'outline' });
  return ctx.lib.proc(s).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  if (L.front > -0.2) L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.eyeY]; });
  if (L.mouth && L.front > -0.2) a.mouth = L.mouth;
  return a;
};
