// boss-old-mawkin base.v10 (u, from base.v9) — SHAPE DRAFT, redo list wave 9 (Robert, 2026-12-03): wave 8 missed because
// from the front and back no head read and the legs read as pillars (an upright golem from the front, a horned rhino with a
// rider from the side). Redrawn as ONE quadruped body plan, modelled in the body's own 3D frame (x forward, y up, z right)
// and projected the same way in every facing, so the facings differ only by the turn:
//   - a low, broad, hunched trunk (hindquarters, barrel, chest) under a shoulder hump that is the highest point;
//   - the great head on a thick neck hanging FORWARD and below the shoulder line: in front views it sits low between the
//     forelegs toward the viewer, in back views only the hump shows and the neck drops away behind it;
//   - two shorter side heads on curved necks pushed out past the shoulders, breaking the silhouette in front and back;
//   - bent legs (elbow back on the forelegs, stifle forward and hock back on the hind legs), tapering, on splayed clawed paws;
//   - a short tail, the broken horn and the severed stump (raw cut: the bright accent) kept from earlier versions.
// s and n are 3/4 turns (yaw -25 / 155); w/e are the side views (w mirrored). Attack: the great head rears up, then slams
// down and forward with the jaw open; the side heads snap outward. Flat materials, no proc layers but the ground shadow.
export const meta = { brief: 'boss-old-mawkin', pass: 'u', notes: 'Old Mawkin: an ancient swamp hydra, hunched quadruped, a great low-hung head with a broken horn, two side heads pushed out wide, a severed stump, short tail — 3.9 m' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  wings: { type: 'toggle', default: false },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1.35 },
};

// rig height in frame units (the shared rig only supplies the facing; the body is modelled below)
const RIG_H = 37;
const YAW = { s: -25, w: -90, n: 155, e: 90 };
const XC = 17.5; // the body's middle along its length, in model units
const KX = 0.85, KZ = 0.9; // the model's length and breadth squeezed into the 64 px frame
const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const add = (a, b) => a.map((v, i) => v + b[i]);

// the model for one state and phase: every part in model units (x forward from the hind hips, y up from the ground, z right)
function model(state, t, frame) {
  const TAU = Math.PI * 2;
  let bob = 0, head = [37, 22, 0], neckBend = [34, 31, 0], jawOpen = 0, sideOut = 0, sideLift = 0, lean = 0;
  const feet = { BL: [0, 0, -11], BR: [0, 0, 11], FL: [26, 0, -12], FR: [26, 0, 12] };
  if (state === 'walk') {
    const off = { BL: 0.5, BR: 0, FL: 0, FR: 0.5 };
    for (const k of Object.keys(feet)) { const ph = (t + off[k]) * TAU; feet[k] = [feet[k][0] + 4 * Math.sin(ph), 2.5 * Math.max(0, Math.cos(ph)), feet[k][2]]; }
    bob = -Math.abs(Math.sin(t * TAU));
    head = add(head, [0, 1 + bob * -1.5, 0]);
  } else if (state === 'attack') {
    // 0 wind-up, 1 reared high, 2 slammed down and forward, 3 recovering
    const keys = [
      { head: [34, 30, 0], bend: [32, 36, 0], jaw: 0, out: 1, lean: -1 },
      { head: [31, 44, 0], bend: [30, 41, 0], jaw: 1, out: 2, lean: -2 },
      { head: [38, 12, 0], bend: [36, 27, 0], jaw: 3, out: 3, lean: 1 },
      { head: [38, 17, 0], bend: [35, 29, 0], jaw: 1, out: 2, lean: 0.5 },
    ][frame % 4];
    head = keys.head; neckBend = keys.bend; jawOpen = keys.jaw; sideOut = keys.out; lean = keys.lean; sideLift = frame % 4 === 2 ? -2 : 1;
  } else {
    const b = frame % 2;
    bob = -0.5 * b; head = add(head, [0, -1 * b, 0]); sideLift = b;
  }
  const up = y => y + bob, X = x => x + lean * Math.max(0, x / 26);
  const blobs = [
    { name: 'torso', c: [X(1), up(21), 0], r: [10, 11, 11] },          // hindquarters
    { name: 'torso', c: [X(12), up(22), 0], r: [14, 11, 12] },        // barrel
    { name: 'torso', c: [X(22), up(28), 0], r: [11, 15, 14] },        // chest and shoulders
    { name: 'torso', c: [X(16), up(42), 0], r: [11, 14, 11] },        // the hump, highest point
    { name: 'belly', c: [X(13), up(15), 0], r: [11, 4, 9] },          // sagging belly
  ];
  const legs = [];
  for (const k of ['BL', 'BR', 'FL', 'FR']) {
    const s = k[1] === 'L' ? -1 : 1, F = feet[k], fore = k[0] === 'F';
    const T = fore ? [X(23), up(27), s * 9] : [X(1), up(20), s * 8];
    const j1 = fore ? add(lerp(T, F, 0.5), [-3.5, 0, s]) : add(lerp(T, F, 0.38), [4.5, 0, s]);   // elbow back / stifle forward
    const j2 = fore ? add(lerp(T, F, 0.84), [1.2, 0, 0]) : add(lerp(T, F, 0.74), [-3.5, 0, 0]);  // wrist / hock back
    const paw = add(F, [1.5, 2, 0]);
    legs.push({ name: 'leg' + k, side: s, fore, segs: [[T, j1, fore ? 7 : 7.2, fore ? 5.2 : 5], [j1, j2, fore ? 4.8 : 4.4, 3.4], [j2, paw, 3.4, 3]], paw, F });
  }
  const neck = { root: [X(27), up(33), 0], bend: [X(neckBend[0]), up(neckBend[1]), 0], head: [X(head[0]), up(head[1]), 0] };
  const sides = [-1, 1].map(s => {
    // the right head rides high and forward, the left sits further back and lower: one each side, both past the shoulders
    const k = s > 0 ? { r: [24, 40, 10], b: [29, 47, 18], h: [36, 42, 23] } : { r: [22, 40, -10], b: [25, 45, -18], h: [30, 39, -24] };
    return { s, root: [X(k.r[0]), up(k.r[1]), k.r[2]], bend: [X(k.b[0]), up(k.b[1] + sideLift), k.b[2] + s * sideOut * 0.5], head: [X(k.h[0] + sideOut * 0.4), up(k.h[1] + sideLift), k.h[2] + s * sideOut], jaw: jawOpen > 2 ? 1 : 0 };
  });
  const tail = [[X(-7), up(22), 0], [X(-12), up(15), 0]];
  const stump = [[X(20), up(43), -7], [X(17), up(50), -11]];
  return { blobs, legs, neck, sides, tail, stump, jawOpen };
}

// projection and screen offsets for one facing, shared by render() and anchors()
function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64;
  // the shared rig keeps bone lengths fixed per asset; it supplies nothing drawn here
  const rig = ctx.lib.rigs.body('large', ctx, { height: U(RIG_H), ground: Math.round(h * 0.96) });
  const yaw = (YAW[ctx.facing] ?? 0) * Math.PI / 180, sx = Math.sin(yaw), front = Math.cos(yaw), side = Math.abs(sx);
  const raw = p => [(p[0] - XC) * KX * sx - p[2] * KZ * front, -p[1] + 0.3 * ((p[0] - XC) * KX * front + p[2] * KZ * sx)];
  const depth = p => (p[0] - XC) * front + p[2] * sx;
  // centre each facing on its idle silhouette and stand the near paws on the pivot row
  const m0 = model('idle', 0, 0), xs = [], ys = [];
  const pts = [...m0.blobs.flatMap(b => [add(b.c, [b.r[0], 0, 0]), add(b.c, [-b.r[0], 0, 0]), add(b.c, [0, 0, b.r[2]]), add(b.c, [0, 0, -b.r[2]])]),
    ...m0.sides.map(s => add(s.head, [0, 0, s.s * 6])), ...m0.sides.map(s => add(s.head, [7, 0, 0])), add(m0.neck.head, [10, 0, 0]), m0.tail[1]];
  for (const p of pts) { const q = raw(p); xs.push(q[0]); }
  for (const l of m0.legs) ys.push(raw(l.F)[1]);
  const ox = Math.round(w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2), oy = h - 2 - Math.max(...ys);
  const proj = p => { const q = raw(p); return [q[0] + ox, q[1] + oy]; };
  const M = model(ctx.state, ctx.t, ctx.frame ?? 0);
  const showFace = front > -0.3;
  // the great head's points: skull centre, eyes, mouth
  const H = M.neck.head, f = Math.sign(sx) || 0;
  const skull = proj(H).map(Math.round);
  const eyePts = !showFace ? [] : (side > 0.9 ? [[H[0] + 4, H[1] + 2, -f * 0]] : [[H[0] + 5, H[1] + 2, -3], [H[0] + 5, H[1] + 2, 3]]).map(proj);
  const eyes = eyePts.map(p => Math.round(p[0])).sort((a, b) => a - b), eyeY = Math.round(eyePts.length ? eyePts[0][1] : skull[1]);
  const mouth = showFace ? proj([H[0] + 8, H[1] - 4 - M.jawOpen * 0.5, 0]).map(Math.round) : null;
  return { w, h, U, rig, sx, front, side, proj, depth, M, skull, showFace, eyes, eyeY, mouth, ground: [Math.round(w / 2), h - 1] };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[P.hide], belly = pal[P.belly];
  const { proj, depth, M, sx, front, side } = L, R = Math.round;
  const ell = (name, c, r, mat, band = 1) => {
    const q = proj(c);
    return { type: 'ellipse', name, cx: q[0], cy: q[1], rx: Math.hypot(r[0] * KX * sx, r[2] * KZ * front), ry: Math.hypot(r[1], 0.3 * Math.hypot(r[0] * KX * front, r[2] * KZ * sx)), mat, shade: 'flat', band };
  };
  const cap = (name, a, b, r, r1, mat, band = 1) => ({ type: 'capsule', name, a: proj(a), b: proj(b), r, r1, mat, shade: 'flat', band });
  const tri = (name, a, b, c, mat, band) => { const [p, q, r] = [a, b, c].map(proj); return { type: 'path', name, d: `M${p[0]} ${p[1]} L${q[0]} ${q[1]} L${r[0]} ${r[1]} Z`, mat, shade: 'flat', band }; };
  const pieces = [];
  // trunk: one merged mass (one outline), its depth at the barrel
  pieces.push({ z: depth(M.blobs[1].c), g: { type: 'group', name: 'body', underlay: true, children: M.blobs.map(b => ell(b.name, b.c, b.r, b.name === 'belly' ? belly : hide, b.name === 'belly' ? 2 : 1)) } });
  // legs: bent, tapering, each its own outline; paws splayed with three bone claws
  for (const l of M.legs) {
    const far = depth(l.paw) < depth(M.blobs[1].c), band = far ? 2 : 1;
    const kids = l.segs.map(([a, b, r, r1]) => cap('leg', a, b, r, r1, hide, band));
    kids.push(ell('paw', l.paw, [4.4, 2.2, 3.8], hide, band));
    for (const k of [-2.4, 0, 2.4]) kids.push(tri('claw', add(l.F, [4.6, 2.2, k - 0.9]), add(l.F, [4.6, 2.2, k + 0.9]), add(l.F, [7, 0.4, k * 1.3]), pal.skin, 0));
    pieces.push({ z: depth(lerp(l.segs[0][0], l.paw, 0.5)), g: { type: 'group', name: 'legs', underlay: true, children: kids } });
  }
  // short tail
  pieces.push({ z: depth(M.tail[0]) - 0.5, g: { type: 'group', name: 'tail', underlay: true, children: [cap('tail', M.tail[0], M.tail[1], 4.2, 1.6, hide)] } });
  // the severed stump on the left shoulder, its raw cut the bright accent
  const st = M.stump;
  pieces.push({ z: depth(st[1]), g: { type: 'group', name: 'stump', underlay: true, children: [
    cap('stump', st[0], st[1], 3.6, 3.2, hide),
    ell('cut', add(st[1], [0, 0.6, 0]), [3, 1.2, 3], pal.accent, 1),
  ] } });
  // side heads: curved necks pushed out past the shoulders, a drooping wedge head with a snout pointing forward and out
  for (const n of M.sides) {
    const snout = add(n.head, [4, -1.4 - n.jaw, n.s * 1.8]), far = depth(n.head) < depth(M.blobs[2].c) - 4;
    const band = far ? 2 : 1;
    const kids = [
      cap('sideneck', n.root, n.bend, 4.2, 3.4, hide, band),
      cap('sideneck', n.bend, n.head, 3.4, 3, hide, band),
      ell('sidehead', n.head, [5, 3.8, 4.2], hide, band),
      ell('sidesnout', snout, [3.8, 2.2, 2.8], hide, band),
    ];
    pieces.push({ z: depth(n.head), g: { type: 'group', name: n.s < 0 ? 'neckL' : 'neckR', underlay: true, children: kids } });
  }
  // side heads' eyes where their faces turn to the viewer
  const sideEyes = [];
  for (const n of M.sides) { const e = add(n.head, [3, 1, n.s * 2]); if (front > -0.3 && depth(e) > depth(M.blobs[2].c) - 4) sideEyes.push(proj(e).map(R)); }
  // the great head: a thick neck hanging forward and down, a broad skull, a heavy hanging jaw, one long horn and one broken stub
  const N = M.neck, H = N.head, jaw = add(H, [5, -4 - M.jawOpen, 0]);
  const headKids = [
    cap('neck', N.root, N.bend, 7.4, 6.4, hide),
    cap('neck', N.bend, H, 6.4, 5.6, hide),
    ell('skull', H, [7.5, 6.5, 7.5], hide, 1),
    ell('jaw', jaw, [6.2, 3.4, 5.4], hide, 2),
    ell('snout', add(H, [6, -0.5, 0]), [4.6, 3.6, 4.8], hide, 1),
    tri('horn', add(H, [-1, 5, -4]), add(H, [-3.5, 4, -6]), add(H, [-8, 10, -9]), pal.skin, 1),
    tri('horn', add(H, [0.5, 5.5, 3]), add(H, [-2, 5, 5]), add(H, [-1.5, 8, 5]), pal.skin, 1),
  ];
  pieces.push({ z: depth(H), g: { type: 'group', name: 'head', underlay: true, children: headKids } });
  for (const p of pieces.sort((a, b) => a.z - b.z)) s.add(p.g);
  // face (shape level): glowing eyes and a mouth line on the great head in front and side views
  if (L.showFace && depth(H) > depth(M.blobs[2].c) - 2) {
    for (const ex of L.eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: L.eyeY, w: side > 0.9 ? 2 : 1, h: 1, color: 'glow.0' });
    if (L.mouth) { const mw = side > 0.9 ? 5 : 6; s.add({ type: 'rect', name: 'mouth', x: L.mouth[0] - (side > 0.9 ? (sx > 0 ? mw - 1 : 0) : mw / 2), y: L.mouth[1], w: mw, h: M.jawOpen > 2 ? 2 : 1, color: 'outline' }); }
  }
  for (const e of sideEyes) s.add({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 1, h: 1, color: 'glow.0' });
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ground: L.ground, head: L.skull };
  a.hand = a.head;
  if (L.front > -0.2) L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.eyeY]; });
  if (L.mouth && L.front > -0.2) a.mouth = L.mouth;
  return a;
};
