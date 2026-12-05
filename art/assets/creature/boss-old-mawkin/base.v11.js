// boss-old-mawkin base.v11 (u, from base.v10) — SHAPE DRAFT, the one outline retry of redo wave 9 (Robert, 2026-12-03).
// v10 (4 / 4) still read as an upright biped / hunched gorilla in s and n (a tall torso block under a domed head-mass), with
// thin raised side necks that read as arms, a solid bottom block (pillar legs), a blob with no neck line in e and an attack
// that barely changed the outline. One change of plan: the hydra (glyph H) body plan, now laid out by hand per facing (s and n 3/4 turns, e a profile, w its
// mirror) on one shared part list, so every facing shows the same parts and the silhouette is designed, not projected.
//   - a LOW, WIDE trunk (much broader than v10, back line about half the figure height) under one tall shoulder hump, the
//     highest point and the exaggerated signature part;
//   - THREE thick serpentine necks rising off the front of the shoulders, each ending in a wedge head with a snout and jaw:
//     the great centre neck arches forward and droops, its head hanging below the hump line toward the viewer in s; the two
//     side necks curve outward and forward at shoulder height, past the body outline, with floor gaps between the necks;
//   - four short bent legs set wide at the trunk's corners with floor gaps between them, on splayed clawed paws;
//   - attack: wind-up, the great head rears high over the hump, then lunges far out and down past the body outline with the
//     jaw open while the side heads snap outward, then all pull back.
// Kept: the broken horn, the severed stump (raw cut: the one bright accent), the short tail. Flat materials, no proc layers
// but the ground shadow.
export const meta = { brief: 'boss-old-mawkin', pass: 'u', notes: 'Old Mawkin: an ancient swamp hydra, a low broad hunched quadruped under a tall shoulder hump, three serpentine necks (a great drooping centre head with a broken horn, two side heads curving out wide), a severed stump, short tail - 3.9 m' };

export const params = {
  hide: { type: 'swap', options: ['accent', 'leather', 'grass', 'hair'], default: 'grass' },
  belly: { type: 'swap', options: ['grass', 'skin', 'leather', 'dirt'], default: 'grass' },
  wings: { type: 'toggle', default: false },
  neck: { type: 'range', min: 0.6, max: 1.6, default: 1.35 },
};

// rig height in frame units (the shared rig only supplies the facing; the body is laid out below)
const RIG_H = 37;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];

// One body plan, laid out per facing in 64 x 80 frame pixels with the paws on row 79. Every facing has the same parts:
// trunk (hindquarters, chest, the shoulder hump, belly), four legs (hip, knee, ankle, paw), a short tail, the great neck
// (root, arch, head) with its broken horn, two side necks (root, bend, head) and the severed stump. `far` parts are a band
// darker. `dir` is where a head's snout points. s faces the viewer turned to the left, n faces away turned to the right.
const PLAN = {
  s: {
    fwd: [-1.4, 0.7], face: true,
    trunk: [[43, 52, 13, 8], [31, 54, 14, 9], [40, 37, 9, 13]], belly: [36, 60, 12, 3.5],
    legs: [
      { k: 'HR', far: true, pts: [[52, 53], [56, 60], [54, 68], [56, 75]], ph: 0.5 },
      { k: 'HL', far: true, pts: [[50, 56], [52, 63], [50, 70], [52, 75]], ph: 0 },
      { k: 'FR', pts: [[40, 59], [46, 66], [44, 73], [46, 77]], ph: 0.5 },
      { k: 'FL', pts: [[19, 58], [11, 66], [12, 73], [10, 77]], ph: 0 },
    ],
    tail: [[55, 49], [59, 55]],
    great: { root: [32, 46], arch: [21, 37], head: [27, 65], dir: [-0.25, 1], keys: [[[29, 33], [28, 45]], [[30, 26], [28, 15]], [[21, 49], [12, 68]], [[25, 42], [20, 62]]] },
    sides: [
      { s: -1, root: [21, 50], bend: [11, 45], head: [11, 33], dir: [-1, 0.3], far: false, eyes: 2 },
      { s: 1, root: [49, 47], bend: [56, 44], head: [53, 34], dir: [1, 0.35], far: true, eyes: 2 },
    ],
    stump: [[40, 50], [43, 46]],
    order: ['legHR', 'legHL', 'side1', 'tail', 'trunk', 'stump', 'legFR', 'side0', 'legFL', 'great'],
  },
  e: {
    fwd: [2, 0], face: true,
    trunk: [[18, 53, 10, 9], [28, 56, 13, 8], [38, 54, 9, 9.5], [33, 38, 10, 14]], belly: [28, 61, 11, 3.5],
    legs: [
      { k: 'HF', far: true, pts: [[21, 57], [27, 64], [22, 70], [25, 75]], ph: 0 },
      { k: 'FF', far: true, pts: [[44, 57], [40, 64], [43, 71], [46, 75]], ph: 0.5 },
      { k: 'HN', pts: [[17, 59], [23, 66], [18, 72], [21, 77]], ph: 0.5 },
      { k: 'FN', pts: [[40, 59], [36, 66], [39, 73], [42, 77]], ph: 0 },
    ],
    tail: [[9, 51], [4, 58]],
    great: { root: [42, 48], arch: [49, 50], head: [52, 63], dir: [1, 0.55], keys: [[[46, 40], [46, 47]], [[44, 27], [46, 15]], [[52, 52], [54, 68]], [[50, 49], [53, 64]]] },
    sides: [
      { s: 1, root: [37, 41], bend: [40, 30], head: [46, 27], dir: [1, 0.4], far: true, eyes: 0 },
      { s: -1, root: [41, 46], bend: [46, 38], head: [52, 37], dir: [1, 0.45], far: false, eyes: 1 },
    ],
    stump: [[35, 48], [38, 44]],
    order: ['side0', 'legHF', 'legFF', 'tail', 'trunk', 'stump', 'legHN', 'legFN', 'great', 'side1'],
  },
  n: {
    fwd: [1.4, -0.7], face: false,
    trunk: [[40, 48, 12, 8], [33, 53, 15, 9], [27, 56, 13, 9.5], [32, 38, 9, 13]], belly: null,
    legs: [
      { k: 'FR', far: true, pts: [[51, 56], [55, 62], [53, 69], [55, 74]], ph: 0 },
      { k: 'FL', far: true, pts: [[30, 59], [31, 66], [29, 72], [31, 76]], ph: 0.5 },
      { k: 'HR', pts: [[39, 62], [44, 68], [41, 74], [43, 77]], ph: 0.5 },
      { k: 'HL', pts: [[17, 61], [13, 68], [16, 74], [14, 77]], ph: 0 },
    ],
    tail: [[24, 60], [21, 68]],
    great: { root: [40, 44], arch: [44, 30], head: [48, 35], dir: [0.5, -1], far: true, keys: [[[44, 29], [46, 34]], [[40, 23], [40, 15]], [[50, 31], [56, 28]], [[47, 30], [52, 35]]] },
    sides: [
      { s: -1, root: [24, 42], bend: [15, 33], head: [10, 39], dir: [-0.8, 0.6], far: false, eyes: 0 },
      { s: 1, root: [40, 42], bend: [49, 32], head: [54, 38], dir: [0.8, 0.6], far: false, eyes: 0 },
    ],
    stump: [[27, 43], [24, 39]],
    order: ['great', 'side0', 'side1', 'legFR', 'legFL', 'trunk', 'stump', 'legHR', 'legHL', 'tail'],
  },
};

// the plan posed for one state and frame (frame pixels); w is e mirrored
function pose(ctx) {
  const facing = ctx.facing === 'w' ? 'e' : (PLAN[ctx.facing] ? ctx.facing : 's');
  const P = PLAN[facing], state = ctx.state, f = ctx.frame ?? 0, t = ctx.t ?? 0, TAU = Math.PI * 2;
  let bob = 0, lean = 0, jaw = 0, out = 0, lift = 0;
  let arch = P.great.arch, head = P.great.head;
  const legs = P.legs.map(l => ({ ...l, pts: l.pts.map(q => q.slice()) }));
  if (state === 'walk') {
    bob = Math.round(Math.abs(Math.sin(t * TAU)));
    for (const l of legs) {
      const ph = (t + l.ph) * TAU, step = Math.sin(ph), up = Math.max(0, Math.cos(ph)) * 2;
      l.pts[3] = add(add(l.pts[3], mul(P.fwd, step)), [0, -Math.round(up)]);
      l.pts[2] = add(add(l.pts[2], mul(P.fwd, step * 0.8)), [0, -Math.round(up)]);
      l.pts[1] = add(l.pts[1], mul(P.fwd, step * 0.4));
    }
    lift = Math.round(Math.sin(t * TAU));
  } else if (state === 'attack') {
    const k = P.great.keys[f % 4];
    arch = k[0]; head = k[1];
    jaw = [0, 2, 3, 1][f % 4]; out = [1, 2, 3, 1][f % 4]; lift = [1, 2, -1, 0][f % 4]; lean = [-1, -1, 1, 0][f % 4];
  } else {
    bob = f % 2; lift = -(f % 2);
  }
  const shift = q => [q[0] + lean * P.fwd[0] * 0.5, q[1] + bob];
  const sides = P.sides.map(n => {
    const o = [n.s * out * (facing === 'e' ? 0 : 0.5), facing === 'e' ? -out * (n.far ? 1 : -0.5) : 0];
    return { ...n, root: shift(n.root), bend: add(shift(n.bend), add(mul(o, 0.5), [0, -lift])), head: add(shift(n.head), add(o, [0, -lift])), jaw: jaw > 1 ? 1 : 0 };
  });
  for (const l of legs) { l.pts[0] = shift(l.pts[0]); l.pts[1] = add(l.pts[1], [0, bob * 0.5]); }
  return {
    facing, mirror: ctx.facing === 'w', P,
    trunk: P.trunk.map(([x, y, rx, ry]) => ({ c: shift([x, y]), rx, ry })),
    belly: P.belly && { c: shift([P.belly[0], P.belly[1]]), rx: P.belly[2], ry: P.belly[3] },
    legs, tail: P.tail.map(shift), stump: P.stump.map(shift), sides,
    great: { root: shift(P.great.root), arch: state === 'attack' ? arch : shift(arch), head: state === 'attack' ? head : shift(head), dir: P.great.dir, far: !!P.great.far },
    jaw,
  };
}

// face points of the great head for anchors and the face marks (before mirroring)
function facePts(G, jaw) {
  const d = G.dir, n = Math.hypot(d[0], d[1]), u = [d[0] / n, d[1] / n], perp = [-u[1], u[0]];
  const c = add(G.head, mul(u, 2.5));
  const eyes = [add(add(c, mul(perp, 2.6)), [0, -1.5]), add(add(c, mul(perp, -2.6)), [0, -1.5])];
  return { u, perp, eyes, mouth: add(G.head, add(mul(u, 6), [0, 1 + jaw * 0.5])) };
}

function layout(ctx) {
  const [w, h] = ctx.size, U = v => (v * Math.min(w, h)) / 64;
  // the shared rig keeps bone lengths fixed per asset; it supplies nothing drawn here
  const rig = ctx.lib.rigs.body('large', ctx, { height: U(RIG_H), ground: Math.round(h * 0.96) });
  const Q = pose(ctx), k = w / 64, M = q => [Math.round((Q.mirror ? 64 - q[0] : q[0]) * k), Math.round(q[1] * k)];
  const F = facePts(Q.great, Q.jaw), showFace = Q.P.face && !Q.great.far;
  const eyes = (Q.facing === 'e' ? [F.eyes[1]] : F.eyes).map(M);
  return { w, h, rig, Q, k, M, F, showFace, eyes, skull: M(Q.great.head), mouth: showFace ? M(F.mouth) : null, ground: [Math.round(w / 2), h - 1] };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), hide = pal[P.hide], belly = pal[P.belly];
  const { Q, k } = L, mx = q => [(Q.mirror ? 64 - q[0] : q[0]) * k, q[1] * k];
  const ell = (name, c, rx, ry, mat, band = 1) => { const q = mx(c); return { type: 'ellipse', name, cx: q[0], cy: q[1], rx: rx * k, ry: ry * k, mat, shade: 'flat', band }; };
  const cap = (name, a, b, r, r1, mat, band = 1) => ({ type: 'capsule', name, a: mx(a), b: mx(b), r: r * k, r1: r1 * k, ...(mat === 'outline' ? { color: 'outline' } : { mat, shade: 'flat', band }) });
  const tri = (name, a, b, c, mat, band = 1) => { const [p, q, r] = [a, b, c].map(mx); return { type: 'path', name, d: `M${p[0]} ${p[1]} L${q[0]} ${q[1]} L${r[0]} ${r[1]} Z`, mat, shade: 'flat', band }; };
  const unit = d => { const n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; };
  const groups = {};
  // trunk: one merged mass under one outline
  const trunkKids = Q.trunk.map(b => ell('torso', b.c, b.rx, b.ry, hide, 1));
  if (Q.belly) trunkKids.push(ell('belly', Q.belly.c, Q.belly.rx, Q.belly.ry, belly, 2));
  groups.trunk = { type: 'group', name: 'body', underlay: true, children: trunkKids };
  // legs: bent (elbow back, hock back), tapering, each its own outline, on splayed paws with three bone claws
  for (const l of Q.legs) {
    const band = l.far ? 2 : 1, [hip, knee, ankle, paw] = l.pts;
    const kids = [cap('leg', hip, knee, 5, 3.9, hide, band), cap('leg', knee, ankle, 3.8, 2.9, hide, band), cap('leg', ankle, paw, 2.9, 2.6, hide, band), ell('paw', add(paw, [0, 0.4]), 4.4, 2.2, hide, band)];
    for (const dx of [-3, 0, 3]) kids.push(tri('claw', add(paw, [dx - 1, 1.6]), add(paw, [dx + 1, 1.6]), add(paw, [dx * 1.5, 2.9]), pal.skin, 0));
    groups['leg' + l.k] = { type: 'group', name: 'legs', underlay: true, children: kids };
  }
  groups.tail = { type: 'group', name: 'tail', underlay: true, children: [cap('tail', Q.tail[0], Q.tail[1], 3.8, 1.5, hide, 1)] };
  // the severed stump on the hump, its raw cut the one bright accent
  const st = Q.stump, sd = unit([st[1][0] - st[0][0], st[1][1] - st[0][1]]);
  groups.stump = { type: 'group', name: 'stump', underlay: true, children: [cap('stump', st[0], st[1], 2.8, 2.5, hide, 1), ell('cut', add(st[1], mul(sd, 0.5)), 2.2, 1.2, pal.accent, 1)] };
  // side heads: thick curved necks swung out past the shoulders, each a wedge head (skull, snout, hanging jaw)
  Q.sides.forEach((n, i) => {
    const band = n.far ? 2 : 1, u = unit(n.dir);
    groups['side' + i] = { type: 'group', name: n.s < 0 ? 'neckL' : 'neckR', underlay: true, children: [
      cap('sideneck', n.root, n.bend, 4.2, 3.4, hide, band),
      cap('sideneck', n.bend, n.head, 3.4, 3, hide, band),
      ell('sidehead', n.head, 4.2, 3.7, hide, band),
      cap('sidejaw', add(n.head, [0, 2]), add(n.head, add(mul(u, 5), [0, 2.4 + n.jaw * 1.5])), 2.4, 1.4, hide, 2),
      cap('sidesnout', add(n.head, [0, -0.5]), add(n.head, add(mul(u, 5.4), [0, -0.5])), 3, 2, hide, band),
      cap('sidemouth', add(n.head, add(mul(u, 1.5), [0, 1.4])), add(n.head, add(mul(u, 6), [0, 1.6 + n.jaw])), 0.5, 0.5, 'outline'),
    ] };
  });
  // the great head: the thickest neck arching forward and hanging the head low, a broad skull, a heavy jaw, one long
  // horn swept back and one broken stub
  const G = Q.great, gb = G.far ? 2 : 1, gu = unit(G.dir), back = mul(gu, -1), perp = [-gu[1], gu[0]];
  const hornBase = add(G.head, add(mul(back, 1.5), [0, -3])), hp = perp[1] > 0 ? mul(perp, -1) : perp;
  groups.great = { type: 'group', name: 'head', underlay: true, children: [
    cap('neck', G.root, G.arch, 5.8, 5, hide, gb),
    cap('neck', G.arch, G.head, 5, 4.2, hide, gb),
    ell('skull', G.head, 5.6, 4.8, hide, gb),
    cap('jaw', add(G.head, [0, 2.4]), add(G.head, add(mul(gu, 5.5), [0, 2.4 + Q.jaw])), 3.4, 2.2, hide, 2),
    cap('snout', G.head, add(G.head, mul(gu, 6.5)), 4.2, 2.8, hide, gb),
    tri('horn', add(hornBase, mul(hp, 1.5)), add(hornBase, add(mul(hp, 4), [0, 1.5])), add(add(hornBase, mul(hp, 8)), add(mul(back, 2), [0, -3])), pal.skin, 1),
    tri('horn', add(hornBase, mul(hp, -1.5)), add(hornBase, add(mul(hp, -4), [0, 1])), add(hornBase, add(mul(hp, -3.5), [0, -2.5])), pal.skin, 1),
  ] };
  for (const name of Q.P.order) s.add(groups[name]);
  // face marks (shape level): glowing eyes and a mouth line where a face turns to the viewer
  if (L.showFace) {
    for (const e of L.eyes) s.add({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 1, h: 1, color: 'glow.0' });
    if (L.mouth) s.add({ type: 'rect', name: 'mouth', x: L.mouth[0] - 2, y: L.mouth[1], w: 4, h: Q.jaw > 2 ? 2 : 1, color: 'outline' });
  }
  for (const n of Q.sides) {
    if (!n.eyes || n.far && Q.facing !== 's') continue;
    const u = unit(n.dir), c = add(n.head, mul(u, 1.6)), pts = n.eyes === 2 ? [add(c, [-1.8, -1]), add(c, [1.8, -1])] : [add(c, [1.5, -1.5])];
    for (const e of pts) { const q = L.M(e); s.add({ type: 'rect', name: 'eye', x: q[0], y: q[1], w: 1, h: 1, color: 'glow.0' }); }
  }
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ground: L.ground, head: L.skull };
  a.hand = a.head;
  if (L.showFace) L.eyes.forEach((e, i) => { a[i ? 'eye2' : 'eye'] = e; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
