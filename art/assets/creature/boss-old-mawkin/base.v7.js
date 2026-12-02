// boss-old-mawkin base.v7 (x1, from base.v6, the shape Robert approved on 2026-12-02) — the ONE DECORATED PASS, with the
// outline fixes the reviewers asked for (own 6.5, blind 6). Rig ('large'), 64 x 80 frame, ground row 77 and the animation
// contract (states, frames, facings, anchors) are unchanged.
// Outline (reviewer notes):
// - side views: the trunk lies level and long (a longer spine on a lower barrel), a heavy shoulder hump over a smaller
//   haunch; the belly rides well off the floor; fore and hind legs stand apart with a floor gap (fore elbow back, hind knee
//   forward, each leg tapering to its own pad); the tail runs down off the haunch and lies on the ground, curling aside.
// - the great neck is a thick S rising from the chest; the two side necks are S-curved and unequal (the left one low and
//   reaching out, the right one high and arched), each ending in a real wedge head (skull, snout, lower jaw, eye) — no
//   claw tips; the severed neck is a short blunt stump on the shoulder line with a raw cut and a bone core.
// - front (S): a face — broad brow, muzzle with nostrils, a dark maw line, glowing eyes; four feet on the ground (fore feet
//   wide, hind feet showing under the lifted belly). Back (N): a spined, moss-covered hump, the back of the great skull.
// - attack: one big slam — the great head rears up on the wind-up, then drives down and out to the side (S/N) or ahead (E/W)
//   with its maw open on the strike frame, breaking the idle outline; the right side head lunges with it.
// Decoration: the grass ramp (recolour) is the whole hide and the largest area; necks, legs and tail shaded 'cyl', torso and
// skulls round, from the direction's up-left light; bone horns, claws and skull trophies on the skin ramp; moss (hair ramp)
// as decals on the hump, the shoulders and the neck bends; trophy skulls with dark sockets half sunk in the moss; belly
// scutes; scars across the great head; the one bright accent is the glow of the eyes and the open maw; a ground shadow.
export const meta = { brief: 'boss-old-mawkin', pass: 'x1', recolour: 'grass', notes: 'Old Mawkin: an ancient moss hydra, one huge scarred central head with a broken horn, two unequal S-necked side heads and a blunt stump, a level heavy trunk with a mossy spined hump and skull trophies, four jointed legs, a tail on the ground — drawn at 3.9 m' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  wings: { type: 'toggle', default: false },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1 },
};

// rig height in frame units: the brief's 3.9 m (62 px) on a 64 px frame
const RIG_H = 37, SPINE = 0.7, BARREL = 0.46, SHIFT = 3;

// Geometry shared by render() and anchors(): every point is laid out in the body's own frame — f ahead of the spine's
// middle, s to the side, hgt above the ground — and projected through the rig, so every facing shows the same beast.
function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64, ground = Math.round(h * 0.96);
  const rig = ctx.lib.rigs.body('large', ctx, { size: [w, h], height: U(RIG_H), ground,
    proportions: { spine: SPINE, tail: 0.3, leg_up: 0.17, leg_lo: 0.16, neck: 0.5, barrel: BARREL } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), sk = rig.skeleton(ctx.state, ctx.t);
  const sp = rig.lengths.spine, spineH = (sk.spine[0][1] + sk.spine[1][1]) / 2;
  // side views: the long neck reaches further ahead than the curled tail behind, so the figure sits a little back
  // and half of the strike's forward lunge is taken back, so the slamming head stays inside the frame
  const lunge = P.at('spine', 0.5)[0] - rig.pose('idle', 0).at('spine', 0.5)[0];
  const shift = Math.round(SHIFT * sx - lunge * 0.8);
  const B = (f, s = 0, hgt = spineH) => { const q = P.at('spine', 0.5, f, s, hgt - spineH); return [q[0] + shift, q[1]]; };
  const D = (f, s = 0) => f * front + s * sx;
  const atk = ctx.state === 'attack', fr = ctx.frame ?? 0;
  // the slam: 0 rest, <0 rearing back, 1 the strike
  const k = atk ? [0, -0.7, 1, 0.4][fr % 4] : 0;
  // idle sway and walk bob of the necks, from the rig's own neck end
  const rest = rig.pose('idle', 0), e0 = rest.end('neck'), e1 = P.end('neck');
  const dv = atk ? [0, 0] : [e1[0] - e0[0], e1[1] - e0[1]];
  const nk = ctx.params?.neck ?? 1, hf = sp / 2;
  // the great neck: an S from the chest, the head highest of all; on the strike it drives down and out (side +1)
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const restN = [[hf - U(1), 0, spineH + U(3)], [hf + U(7), U(2.5), spineH + U(10)], [hf + U(2), -U(2), spineH + U(19) * nk], [hf + U(6), 0, spineH + U(26) * nk]];
  const hitN = [[hf - U(1), 0, spineH + U(3)], [hf + U(6), U(3), spineH + U(9)], [hf + U(8), U(7), spineH + U(4)], [hf + U(9), U(11), U(17)]];
  const backN = [[hf - U(1), 0, spineH + U(3)], [hf + U(3), 0, spineH + U(12)], [hf - U(1), 0, spineH + U(22)], [hf + U(1), 0, spineH + U(31)]];
  const gN = restN.map((p, i) => k >= 0 ? lerp(p, hitN[i], k * (i / 3)) : lerp(p, backN[i], -k * (i / 3)));
  const gPts = gN.map(([f, s, hg], i) => { const q = B(f, s, hg); return [q[0] + dv[0] * i / 3, q[1] + dv[1] * i / 3]; });
  const skull = gPts[3], hr = U(7.2);
  const near = front > 0.3, backView = front < -0.3, sideView = side > 0.5;
  // eyes: two on the face in the front view, the near one in profile
  const ey = skull[1] - hr * 0.15 + (k > 0.5 ? U(1) : 0);
  const eyes = near ? [-1, 1].map(j => Math.round(skull[0] + j * hr * 0.45)) : sideView ? [Math.round(skull[0] + sx * hr * 0.35)] : [];
  const mouth = (sideView ? [skull[0] + sx * hr * 1.3, skull[1] + hr * 0.45] : [skull[0], skull[1] + hr * 0.75]).map(Math.round);
  return { w, h, U, rig, P, sk, sx, front, side, ground, sp, spineH, B, D, k, atk, fr, dv, gN, gPts, skull, hr, near, backView, sideView, eyes, eyeY: Math.round(ey), mouth, shift };
}

export function render(ctx) {
  const { pal } = ctx.dir, prm = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[prm.hide], belly = pal[prm.belly];
  const { U, P, sx, front, side, sp, spineH, B, D, k, skull, hr, near, backView, sideView, dv } = L;
  const hf = sp / 2, pieces = [], put = (z, g) => pieces.push({ z, g });
  const decals = { mossLit: [], moss: [], skulls: [], sockets: [], scutes: [], scars: [], teeth: [], nostrils: [], cut: [], core: [] };
  const ell = (c, rx, ry) => ({ type: 'ellipse', cx: c[0], cy: c[1], rx, ry });
  const quad = (a, b, r0, r1 = r0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return { type: 'poly', pts: [[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]] }; };
  const offs = (p, d) => [p[0] + d[0], p[1] + d[1]];

  // ---- legs: a thick thigh (upper arm) to a knee (elbow), a tapering shin to a narrow ankle, a broad pad with bone claws
  for (const e of ['FL', 'FR', 'BL', 'BR']) {
    const fore = e[0] === 'F', kk = e[1] === 'L' ? -1 : 1;
    const hip0 = P.start(`leg${e}_up`), f0 = P.end(`leg${e}_lo`);
    const hip = [hip0[0] + L.shift, hip0[1]];
    // fore feet splay wide, hind feet tuck in (so the S view shows all four); in side views the feet stay under the hips
    const fs = (fore ? U(2.5) : -U(1.5)) * kk;
    const foot = [f0[0] + L.shift - fs * front, f0[1] + 0.3 * fs * sx];
    const fw = fore ? -1 : 1;  // fore elbow points back, hind knee forward
    const kn = [(hip[0] + foot[0]) / 2 + fw * U(3.6) * sx - kk * U(2.2) * front, hip[1] + (foot[1] - hip[1]) * 0.45 + 0.3 * (fw * U(3.6) * front + kk * U(2.2) * sx)];
    const ankle = [foot[0] + (kn[0] - foot[0]) * 0.1 - fw * U(0.6) * sx, foot[1] - U(2.6)];
    const pad = [foot[0] + U(1.2) * sx, foot[1] - U(0.4)];
    const z = D(fore ? hf * 0.8 : -hf * 0.8, kk * U(9)) - U(4);
    const claws = (sideView ? [0, 1] : [-1, 0, 1]).map(j => {
      const c = sideView ? [pad[0] + sx * U(3.2), pad[1] + U(0.4) - j * U(1.1)] : [pad[0] + j * U(1.7), pad[1] + U(1.3)];
      return { type: 'rect', name: 'claw', x: Math.round(c[0]), y: Math.round(c[1]) - 1, w: 1, h: 2, color: 'skin.0' };
    });
    put(z, { type: 'group', name: 'leg', underlay: true, children: [
      { type: 'ellipse', name: 'foot', cx: pad[0], cy: pad[1], rx: U(3.3) + side * U(0.6), ry: U(1.5), mat: hide, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'shin', a: kn, b: ankle, r: U(2.9), r1: U(1.6), mat: hide, shade: 'cyl' },
      { type: 'capsule', name: fore ? 'upper-arm' : 'thigh', a: hip, b: kn, r: fore ? U(4.6) : U(5), r1: U(3), mat: hide, shade: 'cyl' },
    ] });
    for (const c of claws) put(z + 0.01, c);
  }

  // ---- tail: down off the haunch, lying along the ground and curling to the beast's left
  const tl = [[-hf + U(1), 0, spineH + U(1), U(4.6)], [-hf - U(5), -U(1), spineH - U(7), U(3.8)], [-hf - U(8), -U(2), U(4), U(3)],
    [-hf - U(10), -U(6), U(2.5), U(2.2)], [-hf - U(9), -U(11), U(2), U(1.4)], [-hf - U(6), -U(15), U(2), U(0.6)]];
  const sw = Math.sin((ctx.t ?? 0) * Math.PI * 2) * U(1);
  for (let i = 0; i < tl.length - 1; i++) {
    const [f0, s0, h0, r0] = tl[i], [f1, s1, h1, r1] = tl[i + 1];
    put(D((f0 + f1) / 2, (s0 + s1) / 2) - 0.5, { type: 'group', name: 'tail', underlay: true, children: [
      { type: 'capsule', name: 'tail', a: B(f0, s0 + (i ? sw * i / 4 : 0), h0), b: B(f1, s1 + sw * (i + 1) / 4, h1), r: r0, r1, mat: hide, shade: 'cyl' }] });
  }

  // ---- trunk: a heavy round shoulder mass with a hump, a smaller haunch, the waist between; level, off the floor
  const chest = B(hf * 0.42, 0, spineH + U(1)), haunch = B(-hf * 0.5, 0, spineH - U(0.5)), waist = B(-hf * 0.02, 0, spineH);
  const hump = B(hf * 0.2, 0, spineH + U(7));
  const crx = U(14) - side * U(2.5), hrx = U(12.5) - side * U(3);
  const bel = B(0, 0, spineH - U(6));
  const wings = prm.wings ? [-1, 1].map(j => { const b = B(hf * 0.2, j * U(5), spineH + U(6)), t = B(0, j * U(12), spineH + U(22)); return { type: 'path', name: 'wing', d: `M${b[0] - U(4)} ${b[1]} L${t[0]} ${t[1]} L${b[0] + U(6)} ${b[1] + U(3)} Z`, mat: pal.leather, shade: 'flat', band: 1 }; }) : [];
  put(0, { type: 'group', name: 'body', underlay: true, children: [
    ...wings,
    { type: 'ellipse', name: 'torso', cx: haunch[0], cy: haunch[1], rx: hrx, ry: U(8), mat: hide, shade: 'sphere' },
    { type: 'ellipse', name: 'torso', cx: waist[0], cy: waist[1], rx: U(9), ry: U(7.5), mat: hide, shade: 'normal', round: 4 },
    { type: 'ellipse', name: 'torso', cx: chest[0], cy: chest[1], rx: crx, ry: U(9), mat: hide, shade: 'sphere' },
    { type: 'ellipse', name: 'torso', cx: hump[0], cy: hump[1], rx: U(11) - side * U(2), ry: U(5.5), mat: hide, shade: 'sphere' },
    { type: 'ellipse', name: 'belly', cx: bel[0], cy: bel[1], rx: U(6) + side * U(7), ry: U(2.6), mat: belly, shade: 'flat', band: 2 },
  ] });
  // spine ridge: a double row of bone spikes along the hump and back, leaning outward, tallest over the shoulders
  const ridge = [];
  for (let j = 0; j < 5; j++) for (const r of [-1, 1]) {
    if (backView && j >= 3) continue;  // from behind only the shoulder spikes clear the hump
    const f = hf * (0.45 - j * 0.24) + (r > 0 ? U(1.2) : 0), ht = [3, 5, 5.5, 4.5, 3][j] - (r > 0 ? 1 : 0), lean = backView ? 1.1 : 0.6;
    const hb = spineH + U(j < 3 ? 12 : 9) - U(j * 0.4);
    const b = B(f, r * U(1.6), hb), t = B(f - U(1), r * U(1.6) + r * U(ht * lean), hb + U(ht));
    // the row on the light's side is pale bone, the other row bone in shadow
    const lit = sideView ? r * sx < 0 : (t[0] < b[0]);
    ridge.push({ type: 'path', name: 'ridge', d: `M${b[0] - U(1.5)} ${b[1] + U(1.5)} L${t[0]} ${t[1]} L${b[0] + U(1.5)} ${b[1] + U(1.5)} Z`, mat: lit ? pal.skin : pal.hair, shade: 'flat', band: 0 });
  }
  put(0.5, { type: 'group', name: 'ridge', underlay: true, children: ridge });
  // moss: a thick mat over the hump and shoulders, ragged on its lower edge
  const moss = [[0.2, 0, 10, 6.5, 2.6], [0.55, 4, 7.5, 3.6, 2], [-0.15, -3, 8.5, 4.2, 2.2], [0.45, -5, 6, 3.2, 1.8], [-0.55, 2, 5.5, 3.6, 1.8], [0.1, 6, 5, 3, 1.6]];
  for (const [f, sd, hg, rx, ry] of moss) {
    const c = B(hf * f, U(sd), spineH + U(hg));
    decals.moss.push(ell(c, U(rx), U(ry)));
    // the lit tufts: the upper-left rim of each patch, toward the light
    decals.mossLit.push(ell([c[0] - U(rx) * 0.4, c[1] - U(ry) * 0.5], U(rx) * 0.3, U(ry) * 0.3));
    // ragged hanging fringe on the lower edge
    for (const j of [-0.5, 0.1, 0.6]) decals.moss.push({ type: 'rect', x: Math.round(c[0] + j * U(rx)), y: Math.round(c[1] + U(ry) * 0.6), w: 1, h: 2 });
  }
  // trophy skulls caught in the moss: bone domes with dark sockets
  const trophies = backView ? [[-0.3, -8, 3], [0.4, 9, 2]] : near ? (k > 0.5 ? [] : [[0.4, 12, 2], [0.3, -12, 4]]) : [[-0.05, 0, 8], [-0.55, 0, 5]];
  for (const [f, sd, hg] of trophies) {
    const c = B(hf * f, U(sd), spineH + U(hg));
    decals.skulls.push(ell(c, U(1.6), U(1.4)), { type: 'rect', x: Math.round(c[0]) - 1, y: Math.round(c[1] + U(1)), w: 2, h: 1 });
    decals.sockets.push({ type: 'rect', x: Math.round(c[0]) - 1, y: Math.round(c[1]), w: 1, h: 1 }, { type: 'rect', x: Math.round(c[0]) + 1, y: Math.round(c[1]), w: 1, h: 1 });
  }
  // belly scutes: dark seams across the plated belly
  if (!backView) for (const f of [-0.45, -0.15, 0.15, 0.45]) { const q = B(hf * f, 0, spineH - U(6)); decals.scutes.push({ type: 'rect', x: Math.round(q[0]), y: Math.round(q[1]) - 2, w: 1, h: 4 }); }

  // ---- necks and heads
  const neckChain = (name, pts, r0, r1, z, mat) => {
    const ch = [];
    for (let i = 0; i < pts.length - 1; i++) ch.push({ type: 'capsule', name, a: pts[i], b: pts[i + 1], r: r0 + (r1 - r0) * (i / (pts.length - 1)), r1: r0 + (r1 - r0) * ((i + 1) / (pts.length - 1)), mat, shade: 'cyl' });
    return ch;
  };
  // a wedge head at c facing screen direction d (unit), size hs; open 0..1 drops the jaw
  const wedge = (pre, c, d, hs, open = 0) => {
    const n = [-d[1], d[0]], up = n[1] < 0 ? n : [-n[0], -n[1]], dn = [-up[0], -up[1]];
    const P2 = (a, b) => [c[0] + d[0] * a + up[0] * b, c[1] + d[1] * a + up[1] * b];
    const snout = { type: 'poly', name: `${pre}snout`, pts: [P2(-hs * 0.2, hs * 0.75), P2(hs * 1.9, hs * 0.25), P2(hs * 2, -hs * 0.15), P2(hs * 0.2, -hs * 0.35)], mat: hide, shade: 'normal', round: 2 };
    const jd = [d[0] * Math.cos(open * 0.7) - dn[0] * 0 + dn[0] * Math.sin(open * 0.7) * 0, 0];
    const ja = open * 0.8, jdir = [d[0] * Math.cos(ja) + dn[0] * Math.sin(ja), d[1] * Math.cos(ja) + dn[1] * Math.sin(ja)];
    const J = (a, b) => [c[0] + jdir[0] * a + dn[0] * b, c[1] + jdir[1] * a + dn[1] * b];
    void jd;
    const jaw = { type: 'poly', name: `${pre}jaw`, pts: [J(-hs * 0.1, hs * 0.15), J(hs * 1.65, hs * 0.2), J(hs * 1.5, hs * 0.55), J(hs * 0.1, hs * 0.75)], mat: hide, shade: 'flat', band: 2 };
    const maw = open > 0.2 ? [{ type: 'poly', name: 'maw', pts: [P2(hs * 0.2, -hs * 0.2), P2(hs * 1.9, -hs * 0.1), J(hs * 1.6, hs * 0.25), J(0, hs * 0.3)], color: 'glow.1' }] : [];
    return { parts: [...maw, jaw, { type: 'ellipse', name: `${pre}skull`, cx: c[0], cy: c[1], rx: hs, ry: hs * 0.85, mat: hide, shade: 'sphere' }, snout], P2, J };
  };
  const sideDir = (f, s, hg) => { const a = B(0, 0, spineH), b = B(f, s, spineH + hg); const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; };
  // the side necks: the left one low and reaching, the right one high and arched; each S-curved to a wedge head
  const sideNecks = [
    { name: 'neckL', s: -1, pts: [[hf, -U(6), spineH + U(2)], [hf + U(3), -U(11), spineH + U(7)], [hf + U(6), -U(15), spineH + U(4)], [hf + U(9), -U(18), spineH + U(9)]], r: [U(4), U(2.8)], hs: U(4.4), dir: [1, -0.7, -0.15], follow: 0.6 },
    { name: 'neckR', s: 1, pts: [[hf - U(3), U(5), spineH + U(5)], [hf - U(3), U(10), spineH + U(14)], [hf + U(1), U(13), spineH + U(21)], [hf + U(5), U(15), spineH + U(19)]], r: [U(3.8), U(2.6)], hs: U(4.2), dir: [1, 0.8, 0.5], follow: 0.8 },
  ];
  const sideHeads = [];
  for (const n of sideNecks) {
    const lunge = n.s > 0 && k > 0 ? k : 0, rear = n.s > 0 && k < 0 ? -k : 0;
    const pts = n.pts.map(([f, sd, hg], i) => { const t = i / 3, q = B(f + U(6) * lunge * t - U(2) * rear * t, sd + U(2) * lunge * t, hg - U(8) * lunge * t + U(3) * rear * t); return [q[0] + dv[0] * n.follow * t, q[1] + dv[1] * n.follow * t]; });
    let d = sideDir(...n.dir.map((v, i) => i === 2 ? U(v * 10) : U(v * 10)));
    if (Math.abs(d[0]) < 0.35) d = [Math.sign(d[0] || n.s * -1) * 0.7, d[1] > 0 ? 0.7 : -0.7];
    const zz = D(hf + U(4), n.s * U(12));
    const hd = wedge('side', pts[3], d, n.hs, lunge);
    sideHeads.push({ n, pts, d, hd });
    put(zz, { type: 'group', name: n.name, underlay: true, children: [...neckChain('sideneck', pts, n.r[0], n.r[1], zz, hide), ...hd.parts.map(p => ({ ...p, name: p.name.startsWith('side') ? p.name : p.name }))] });
    // moss on the neck's bend, eye on the near side of the head
    decals.moss.push(ell(offs(pts[1], [0, -n.r[0] * 0.5]), U(2.2), U(1.4)));
    decals.mossLit.push(ell(offs(pts[1], [-U(0.8), -n.r[0] * 0.7]), U(1), U(0.6)));
  }
  // the stump: a short, blunt severed neck on the shoulder line between the great neck and the low left neck
  const st0 = B(hf - U(6), -U(7), spineH + U(6)), st1 = B(hf - U(6), -U(9), spineH + U(14));
  const stD = D(hf - U(6), -U(8));
  put(stD, { type: 'group', name: 'stump', underlay: true, children: [
    { type: 'capsule', name: 'stump', a: st0, b: st1, r: U(3.8), r1: U(3.4), mat: hide, shade: 'cyl' },
    { type: 'ellipse', name: 'stumpcap', cx: st1[0], cy: st1[1] - U(0.4), rx: U(3.4), ry: U(1.8), mat: hide, shade: 'flat', band: 0 },
  ] });
  decals.cut.push(ell([st1[0], st1[1] - U(0.4)], U(2.6), U(1.2)));
  decals.core.push({ type: 'rect', x: Math.round(st1[0]) - 1, y: Math.round(st1[1] - U(0.6)), w: 2, h: 1 });

  // ---- the great neck and head
  const g = L.gPts, gd = D(hf + U(6), 0) + (backView ? -U(30) : 0) + (k > 0.5 && sideView ? U(20) : 0) + 0.2;
  const open = k > 0.5 ? 1 : 0;
  const gch = neckChain('neck', g, U(6), U(4.8), gd, hide);
  const head = [];
  if (sideView) {
    const ga = k > 0 ? 0.25 + 0.9 * k : 0.25 - 0.3 * k;
    const d = [sx * Math.cos(ga), Math.sin(ga)];
    const hd = wedge('', skull, d, hr * 0.95, open);
    head.push(...hd.parts);
    decals.scars.push(quad(hd.P2(-hr * 0.4, hr * 0.7), hd.P2(hr * 0.5, hr * 0.1), U(0.5)), quad(hd.P2(hr * 0.1, hr * 0.85), hd.P2(hr * 0.8, hr * 0.35), U(0.45)));
    decals.nostrils.push({ type: 'rect', x: Math.round(hd.P2(hr * 1.4, hr * 0.2)[0]), y: Math.round(hd.P2(hr * 1.4, hr * 0.2)[1]), w: 1, h: 1 });
    if (open) for (const a of [0.7, 1.1, 1.5]) { const q = hd.J(hr * a, hr * 0.2); decals.teeth.push({ type: 'rect', x: Math.round(q[0]), y: Math.round(q[1]) - 1, w: 1, h: 1 }); }
  } else {
    // front: broad skull, a muzzle nearer the viewer below it, a heavy jaw; back: the round back of the skull, no face
    const dy = k > 0.5 ? U(1) : 0;
    head.push({ type: 'ellipse', name: 'skull', cx: skull[0], cy: skull[1] - U(1), rx: hr * 1.1, ry: hr * 0.85, mat: hide, shade: 'sphere' });
    if (!backView) {
      if (open) head.push({ type: 'ellipse', name: 'maw', cx: skull[0], cy: skull[1] + hr * 0.75 + dy, rx: hr * 0.7, ry: hr * 0.45, color: 'glow.1' });
      head.push({ type: 'ellipse', name: 'jaw', cx: skull[0], cy: skull[1] + hr * (open ? 1.1 : 0.8) + dy, rx: hr * 0.75, ry: hr * 0.38, mat: hide, shade: 'flat', band: 2 });
      head.push({ type: 'ellipse', name: 'snout', cx: skull[0], cy: skull[1] + hr * 0.4, rx: hr * 0.68, ry: hr * 0.42, mat: hide, shade: 'normal', round: 2 });
      decals.nostrils.push({ type: 'rect', x: Math.round(skull[0]) - 2, y: Math.round(skull[1] + hr * 0.45), w: 1, h: 1 }, { type: 'rect', x: Math.round(skull[0]) + 1, y: Math.round(skull[1] + hr * 0.45), w: 1, h: 1 });
      decals.scars.push(quad([skull[0] - hr * 0.9, skull[1] - hr * 0.7], [skull[0] - hr * 0.1, skull[1] + hr * 0.1], U(0.5)), quad([skull[0] + hr * 0.3, skull[1] - hr * 0.8], [skull[0] + hr * 0.8, skull[1] - hr * 0.3], U(0.45)));
      if (open) for (const j of [-0.4, 0, 0.4]) decals.teeth.push({ type: 'rect', x: Math.round(skull[0] + j * hr), y: Math.round(skull[1] + hr * 0.6), w: 1, h: 1 });
    } else {
      // the back of the great skull: no face, only the horns and a scar
    }
  }
  // the horns: one long swept bone horn and one broken stub
  const mir = sideView ? -sx : 1;
  const hA = [skull[0] - mir * hr * 0.75, skull[1] - hr * 0.55], hT = [skull[0] - mir * hr * 1.25, skull[1] - hr * 1.55], hB = [skull[0] - mir * hr * 0.2, skull[1] - hr * 0.8];
  const sA = [skull[0] + mir * hr * 0.25, skull[1] - hr * 0.8], sT = [skull[0] + mir * hr * 0.5, skull[1] - hr * 1.2], sB = [skull[0] + mir * hr * 0.75, skull[1] - hr * 0.55];
  head.push({ type: 'path', name: 'horn', d: `M${hA[0]} ${hA[1]} Q${hT[0] - mir * U(1)} ${hT[1] + U(3)} ${hT[0]} ${hT[1]} L${hB[0]} ${hB[1]} Z`, mat: pal.skin, shade: 'flat', band: 0 });
  head.push({ type: 'path', name: 'horn', d: `M${sA[0]} ${sA[1]} L${sT[0]} ${sT[1]} L${sT[0] + mir * U(1.2)} ${sT[1] + U(0.5)} L${sB[0]} ${sB[1]} Z`, mat: pal.skin, shade: 'flat', band: 1 });
  put(gd, { type: 'group', name: 'great', underlay: true, children: [...gch, ...head] });

  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  // eyes: the bright accent, a glowing pupil with a lit fleck, on the great head and the near side heads
  const eyeCol = 'glow.1';
  for (const ex of L.eyes) s.add({ type: 'rect', name: 'eye', x: ex - (near ? (ex < skull[0] ? 1 : 0) : 0), y: L.eyeY, w: near ? 2 : 2, h: 1, color: eyeCol });
  if (!backView) for (const sh of sideHeads) {
    if (sh.n.s * -1 * front < -0.2 && !sideView) continue;
    const q = sh.hd.P2(sh.n.hs * 0.3, sh.n.hs * 0.35);
    s.add({ type: 'rect', name: 'eye', x: Math.round(q[0]), y: Math.round(q[1]), w: 1, h: 1, color: eyeCol });
  }
  let pr = ctx.lib.proc(s)
    .add('materialNoise', { part: 'torso', amount: 0.1 })
    .add('ao', { part: 'torso' })
    .add('decal', { name: 'moss', part: ['torso', 'sideneck', 'skull'], mat: 'hair', band: 1, shape: decals.moss })
    .add('decal', { name: 'moss-lit', part: ['torso', 'sideneck'], mat: 'hair', band: 0, shape: decals.mossLit })
    .add('decal', { name: 'cut', part: 'stumpcap', mat: 'skin', band: 1, shape: decals.cut })
    .add('decal', { name: 'core', part: 'stumpcap', mat: 'skin', band: 0, shape: decals.core });
  if (decals.skulls.length) pr = pr.add('decal', { name: 'skulls', part: 'torso', mat: 'skin', band: 0, shape: decals.skulls });
  if (decals.sockets.length) pr = pr.add('decal', { name: 'sockets', part: 'torso', mat: 'hair', band: 2, shape: decals.sockets });
  if (decals.scutes.length) pr = pr.add('decal', { name: 'scutes', part: 'belly', mat: prm.belly, band: 1, shape: decals.scutes });
  if (decals.scars.length) pr = pr.add('decal', { name: 'scars', part: ['skull', 'snout'], mat: 'grass', band: 2, shape: decals.scars });
  if (decals.nostrils.length) pr = pr.add('decal', { name: 'nostrils', part: ['snout', 'skull'], mat: 'hair', band: 2, shape: decals.nostrils });
  if (decals.teeth.length) pr = pr.add('decal', { name: 'teeth', part: ['jaw', 'snout', 'skull'], mat: 'skin', band: 0, shape: decals.teeth });
  return pr.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.skull.map(Math.round) };
  delete a.tail;
  a.hand = a.head;
  if (L.front > -0.2) L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.eyeY]; });
  if (L.mouth && L.front > -0.2) a.mouth = L.mouth;
  return a;
};
