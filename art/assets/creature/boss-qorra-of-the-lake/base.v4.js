// boss-qorra-of-the-lake base.v4 (u2, from base.v3) — SHAPE DRAFT (shape gate) for Robert's art redo, wave 8: he
// rejected the base.v3 outline ("the side views work, but front and back read as a seated frog with a V of knees, or a
// periscope on a wedge; the neck is an even tube and the head is barely wider; the front attack shrinks into a crouch;
// 73 px against 86"). One change, the front (s) and back (n) views, redrawn:
// - the body is one wide, low COIL: a spiral of 2.25 stacked rings round the neck base (57 px wide on the bottom rows,
//   narrowing upward), its far half-turns drawn behind the neck and its near half-turns over it, with the tail tip
//   curling out and up on one side (viewer's right from the front, left from behind) ending in a small paddle;
// - the neck tapers from the thick base on the coil (20 px) to a throat 12 px wide, under a head ~18 px wide (1.5x the
//   throat) with spiked cheek fins on the jaw, the fin crown fanned behind it and the barbels drooping in front;
// - from behind: the back of the skull with the fin crest fanned in front of it, 34 px wide, wider than the neck;
// - a slight 3/4 turn: the head sits 3 px off the coil's axis, opposite the tail;
// - the front attack rears the head up, then lunges it forward and down toward the viewer (head larger and lower,
//   jaw open) with the coil anchored; the front walk sways the coil (bottom ring and top ring opposite ways, tail waving);
// - neck and head about 15% bigger: 83 px tall in idle/s (was 73), the most the shape-box check allows (+30% on the
//   64 px placeholder body; the brief's 86 px would fail it), height gate within 4%; in the side views the head is
//   scaled up the same and the neck raised, with the head brought back so the strike stays inside the frame.
// Side views otherwise as v3. Still flat forms only, plus the ground shadow; feet (the coil) on the pivot row.
//
// --- base.v3 header ---
// boss-qorra-of-the-lake base.v3 (u1, from base.v2, the version the user saw) — SHAPE DRAFT (shape gate) for Robert's
// art redo, wave 8: "A thick neck and a large coil in idle and walk, as strong as the attack pose (not a thin pole neck
// on a small coil)." One change, the mass of neck and coil: the neck is much thicker (base 16 px, top 10 px, was 10.5 / 6.5)
// and bows forward in a swan S in idle and walk, carrying the head a little lower and further forward like the attack's
// wind-up, so it no longer reads as a vertical pole; the body coil is thicker (15 px tapering to 5 at the tail, was 11 to 3) and its two arched humps
// are taller and wider, swinging further to the sides. Head, crown, barbels, sail and tail paddle are as before.
// The attack's strike frames come back a few px (head fwd 0 / 3 / 1, was 8 / 10 / 6) so the lunging head no longer
// touches the frame's edge column in the w/e strike (it did in v2 too); rear-back, strike arc and heights are unchanged.
// As a shape draft the v2 decoration (AO, spots, scutes, fin rays, face marks) is dropped: flat forms only, plus the
// ground shadow. Feet (the coil) stay on the pivot row; the ground anchor is unchanged.
// boss-qorra-of-the-lake base.v1 (r1) — SHAPE DRAFT (shape gate): silhouette and form only, flat materials, no proc
// layers but the ground shadow. Qorra of the Lake (glyph S, azure, an aquatic ambusher of the underdark lake), a unique
// boss of the family-s-cap serpents, drawn about 80 px tall (2.2x the drawn player) in the 96 x 128 frame.
// Family likeness: a serpent body on the floor and a reared neck carrying a wedge head (the hood becomes a fin crown).
// What makes it Qorra, not the plain cobra-like family sprite: the classic lake-monster read — the body rises out of
// the floor in two tall ARCHED HUMPS with open space under them, a swan-like S-neck, a long eel/dragon head with a hinged
// jaw and fangs, a spiked FIN CROWN (a fan of webbed spines round the back of the skull, like a sea-dragon's frill),
// a sawtooth dorsal sail down the back of the neck, drooping catfish BARBELS from the snout and a paddle fin on the tail.
// The attack rears the head back and high, then strikes it forward and down in an arc to a held, jaw-open contact frame.
// On the template's shared serpent rig (`ctx.lib.rigs.body('serpent')`, bone lengths fixed per asset): the body follows
// joints 2..8 of the rig's chain (its wave, its lunge), the neck rises from joint 2; everything is drawn with
// `pose.at(bone, u, fwd, side, up)` so it turns with the facing. Body in one ramp (grass, the recoloured ramp, as the
// family), fins in cloth, eyes glow (R11: ramps and tokens only).
import { smooth } from '../../../lib/beast.v1.js';

export const meta = { brief: 'boss-qorra-of-the-lake', pass: 'u2', recolour: 'grass', notes: 'shape draft: front and back redrawn as a wide stacked coil, tapered neck, wide head' };

export const params = {
  girth: { type: 'range', min: 0.85, max: 1.15, default: 1 },
};

// state frames: head forward / up from the neck base (px at 96 wide), side sway, jaw opening
const HEAD = {
  idle: [[11, 60, 0, 0.1], [11, 59, 0.6, 0.15]],
  walk: [[12, 58, 2, 0.1], [13, 57, 0, 0.1], [12, 58, -2, 0.1], [13, 57, 0, 0.1]],
  attack: [[-5, 69, 0, 0.35], [0, 56, 0, 0.75], [3, 42, 0, 1], [1, 55, 0, 0.3]],
};

// front / back views: head offset from the coil axis (px, toward the side away from the tail), head centre row, head
// scale (px per head unit), jaw opening — the attack rears up, then lunges forward and down toward the viewer
const FRONT = {
  idle: [[-3, 62, 1.55, 0.1], [-3, 61, 1.55, 0.15]],
  walk: [[-5, 62, 1.55, 0.1], [-3, 61, 1.55, 0.1], [-1, 62, 1.55, 0.1], [-3, 61, 1.55, 0.1]],
  attack: [[-1, 52, 1.4, 0.35], [-3, 66, 1.7, 0.75], [-4, 78, 1.95, 1], [-3, 68, 1.65, 0.3]],
};

// the front / back coil: a spiral of 2.25 turns from the tail end (outer, on the floor) up and in to the neck base
function frontLayout(ctx, base) {
  const { w, h, X, P, view } = base, m = view === 'back' ? -1 : 1, cx = w / 2;
  const list = FRONT[ctx.state] ?? FRONT.idle, fi = (ctx.logical ?? ctx.frame) % list.length, [ho, hy0, k0, open] = list[fi];
  // from behind the strike goes away from the viewer: the head drops less and gets a little smaller, not bigger
  const hy = view === 'back' ? 62 + (hy0 - 62) * 0.6 : hy0, k = view === 'back' ? 1.55 - (k0 - 1.55) * 0.4 : k0;
  const walking = ctx.state === 'walk', ph = walking ? Math.sin(ctx.t * Math.PI * 2) : 0, g = ctx.params?.girth ?? 1;
  const A = 4.5 * Math.PI, G0 = h - 13.5 * X(1) + 2.5, rise = X(25);
  const cw = t => X(13 - 2 * t) * g;
  const at = a => {
    const t = a / A, rx = X(22 - 11 * t), ry = rx * 0.32, dx = X(3) * ph * (1 - 2 * t);
    return [cx + m * (rx * Math.cos(a)) + dx, G0 - rise * t + ry * Math.sin(a)];
  };
  const seg = (a0, a1) => { const pts = [], n = Math.max(3, Math.ceil((a1 - a0) / 0.2)); for (let i = 0; i <= n; i++) pts.push(at(a0 + (a1 - a0) * i / n)); return { pts, w: cw(a0 / A), w1: cw(a1 / A) }; };
  const backs = [], fronts = [];
  for (let kk = 0; kk < 3; kk++) {
    const f0 = Math.max(0, 2 * Math.PI * kk - (kk ? 0.25 : 0)), f1 = Math.min(A, 2 * Math.PI * kk + Math.PI + 0.25);
    if (f1 > f0) fronts.push(seg(f0, f1));
    const b0 = 2 * Math.PI * kk + Math.PI, b1 = Math.min(A, b0 + Math.PI);
    if (b1 > b0) backs.push(seg(b0, b1));
  }
  // the tail tip: out from the coil's outer end and curling up, waving in the walk
  const t0 = at(0), tw = X(2) * ph;
  const tail = [[0, 0], [6, 2], [11, 1.5], [15 + tw, -3], [15 + tw, -8], [12 + tw, -11]].map(([x, y]) => [t0[0] + m * X(x), t0[1] + X(y)]);
  const tipFin = [[10.5 + tw, -9], [9 + tw, -15], [12 + tw, -19], [15 + tw, -18], [17 + tw, -13], [15.5 + tw, -8]].map(([x, y]) => [t0[0] + m * X(x), t0[1] + X(y)]);
  const top = at(A), sway = ph * X(1.5);
  const head = [cx + m * X(ho) + sway, hy];
  const throat = [head[0], hy + 4.5 * k];
  const neck = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    neck.push([top[0] + (throat[0] - top[0]) * t + m * X(2.5) * Math.sin(Math.PI * t), top[1] - 3 + (throat[1] - top[1] + 3) * t]);
  }
  const H = (x, y) => [head[0] + x * k, head[1] + y * k];
  const mouth = view === 'back' ? null : H(0, 5 + 2 * open).map(Math.round);
  const eyes = view === 'back' ? [] : [H(-2.8, 0.3), H(2.8, 0.3)];
  return { m, cx, k, open, backs, fronts, tail, tipFin, head, throat, neck, H, mouth, eyes, NWb: X(20) * g, NWt: X(12) * g };
}

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 96, G = h - 2;
  const rig = ctx.lib.rigs.body('serpent', ctx, { height: Math.round(X(24)), ground: G, proportions: { seg: 0.3 } });
  const P = rig.pose(ctx.state, ctx.t), { sx, front } = rig;
  const view = front > 0.5 ? 'front' : front < -0.5 ? 'back' : 'side', dsg = Math.sign(sx) || 1;
  const list = HEAD[ctx.state] ?? HEAD.idle, fi = (ctx.logical ?? ctx.frame) % list.length, [Fh0, Uh0, sway, open] = list[fi];
  const Fh = Fh0 - 4, Uh = Uh0 * 1.12;
  const g = ctx.params?.girth ?? 1, W0 = X(15) * g, W1 = X(5), NW0 = X(16) * g, NW1 = X(10) * g;
  // a point in the head's frame: fwd / side / up px from the head centre
  const HS = 1.55, H3 = (f, s = 0, u = 0) => P.at('seg2', 0, X(Fh + f * HS), X(sway + s * HS), X(Uh + u * HS));
  const head = H3(0, 0, 0);
  // the neck: an S from the neck base on the floor (bowing back mid-way) up into the back of the skull
  const neck = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, fw = Fh * t * t - 7 * Math.sin(Math.PI * t) * (1 - 0.3 * t) - 4 * t * (1 - t), sd = sway * Math.sin(Math.PI * t) + 4 * Math.sin(Math.PI * 2 * t) * (1 - 0.5 * t);
    neck.push(P.at('seg2', 0, X(fw), X(sd), W0 / 2 + (X(Uh) - W0 / 2) * t));
  }
  // the body on the floor from joint 2 to the tail tip, snaking side to side and rising in two arched humps
  const walking = ctx.state === 'walk', ph = walking ? Math.sin(ctx.t * Math.PI * 2) : 0;
  const humps = [[0.3 + 0.05 * ph, 0.34, 21 * (1 + 0.12 * ph)], [0.65 - 0.05 * ph, 0.3, 17 * (1 - 0.12 * ph)]];
  const bump = s => humps.reduce((a, [c, wd, A]) => { const x = (s - c) / wd; return a + (Math.abs(x) < 0.5 ? X(A) * Math.cos(Math.PI * x) : 0); }, 0);
  const body = [], N = 30;
  for (let i = 0; i <= N; i++) {
    const s = i / N, js = 2 + 6 * s, j = Math.min(7, Math.floor(js)), u = js - j;
    const half = (W0 + (W1 - W0) * s) / 2, tail = s > 0.86 ? X(7) * ((s - 0.86) / 0.14) ** 2 : 0;
    const side = X(19) * Math.cos(Math.PI * (s - 0.3 - 0.04 * ph) / 0.34) * Math.min(1, s * 5);
    body.push(P.at(`seg${j}`, u, 0, side, half + bump(s) + tail));
  }
  const tipSide = X(19) * Math.cos(Math.PI * (0.7 - 0.04 * ph) / 0.34), flat = view !== 'side';
  const tip = (f, u) => P.at('seg7', 1, flat ? 0 : X(f), tipSide - (flat ? X(f) * 0.8 : 0), X(1.5 + 7 + u));
  const mouth = view === 'back' ? null : (view === 'front' ? H3(4, 0, -5 - 2 * open) : H3(12, 0, -1 - 2 * open)).map(Math.round);
  const eyes = view === 'back' ? [] : view === 'front' ? [H3(1, -3.5, 0.5), H3(1, 3.5, 0.5)] : [H3(4.5, 0, 2)];
  const L = { HS, w, h, X, G, rig, P, sx, front, view, dsg, Fh, Uh, sway, open, W0, W1, NW0, NW1, H3, head, neck, body, tip, mouth, eyes };
  if (view !== 'side') { const F = frontLayout(ctx, L); Object.assign(L, { F, head: F.head, mouth: F.mouth, eyes: F.eyes, open: F.open }); }
  return L;
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { HS, X, view, dsg, open, H3, head, neck, body, tip, W0, W1, NW0, NW1 } = L, skin = pal.grass, fin = pal.cloth;
  const add = n => s.add(n);
  const body3d = () => add({ type: 'tube', name: 'body', underlay: true, mat: skin, shade: 'cyl', pts: body, w: W0, w1: W1 });
  const fluke = () => add({ type: 'poly', name: 'tail-fin', underlay: true, mat: fin, shade: 'flat', band: 1,
    pts: [tip(1, -2), tip(-3, 7), tip(-6, 10), tip(-7, 4), tip(-9, 1), tip(-5, -3)] });
  const neck3d = () => add({ type: 'tube', name: 'neck', underlay: true, mat: skin, shade: 'cyl', pts: neck, w: NW0, w1: NW1 });
  // dorsal sail: a sawtooth web down the back of the neck, drawn under the neck so only its teeth show (profile)
  const sail = () => {
    const base = [], teeth = [];
    for (let i = 2; i <= 8; i++) {
      const t = i / 10, n = neck[i], r = (NW0 + (NW1 - NW0) * t) / 2;
      const back = dsg * (r + X(i % 2 ? 2 : 5));
      base.push([n[0], n[1]]);
      teeth.push([n[0] - (view === 'side' ? back : 0), n[1] - X(i % 2 ? 0 : 2)]);
    }
    add({ type: 'poly', name: 'sail', underlay: true, mat: fin, shade: 'flat', band: 1, pts: [...base, ...teeth.reverse()] });
  };
  // the fin crown: a fan of seven webbed spines round the back of the skull (tips and valleys), swept back
  const crown = () => {
    const pts = [], R = (th, k) => X(14) * (0.65 + 0.35 * Math.cos(th)) * k;
    // in profile the fan is swept back along the neck (its side spread would fold into depth)
    const P3 = (th, k) => { const r = R(th, k) / X(1) / HS; return view === 'side' ? H3(-3 - r * (1 + 0.6 * Math.sin(th)), 0, 1.5 + Math.cos(th) * r) : H3(-3 - 0.4 * r, Math.sin(th) * r, 1.5 + Math.cos(th) * r); };
    pts.push(H3(-2, -4, -3));
    for (let i = 0; i <= 6; i++) {
      const th = (-90 + 30 * i) * Math.PI / 180;
      pts.push(P3(th, 1));
      if (i < 6) pts.push(P3(th + 15 * Math.PI / 180, 0.55));
    }
    pts.push(H3(-2, 4, -3));
    add({ type: 'poly', name: 'crown', underlay: true, mat: fin, shade: 'flat', band: 1, pts });
  };
  // catfish barbels drooping from the snout's sides
  const barbel = k => add({ type: 'tube', name: 'barbel', underlay: true, mat: skin, shade: 'flat', band: 1, w: X(2.2), w1: X(1.2),
    pts: view === 'front' ? [H3(4, 3 * k, -4), H3(4, 6 * k, -7), H3(3, 7.5 * k, -11), H3(2, 6.5 * k, -14)]
      : [H3(10, 3 * k, -1), H3(9, 4 * k, -5), H3(6, 4.5 * k, -9), H3(3.5, 4 * k, -12)] });
  const P2 = pts => pts.map(([f, u]) => [head[0] + dsg * X(f * HS), head[1] - X(u * HS)]);
  const skull = () => {
    if (view === 'side') {
      // hinged lower jaw, opened downward by `open`
      const a = open * 30 * Math.PI / 180, hg = [-3, -1.5];
      const jaw = [[-5, -1], [0, -1], [10, -1.2], [11, -2.4], [8, -4], [0, -4.4], [-4, -3.4]].map(([f, u]) => {
        const df = f - hg[0], du = u - hg[1];
        return [hg[0] + df * Math.cos(a) + du * Math.sin(a), hg[1] - df * Math.sin(a) + du * Math.cos(a)];
      });
      add({ type: 'path', name: 'jaw', underlay: true, mat: skin, shade: 'sphere', d: smooth(P2(jaw)) });
      if (open > 0.5) for (const f of [9.5, 6]) add({ type: 'poly', name: 'fang', mat: pal.skin, shade: 'flat', band: 0, pts: P2([[f - 0.9, -0.6], [f + 0.9, -0.6], [f, -3.6]]) });
      add({ type: 'path', name: 'head', underlay: true, mat: skin, shade: 'sphere', d: smooth(P2([[-6, 2], [-4, 5], [0, 5.6], [4, 4.6], [8, 2.8], [11.5, 1.6], [13, 0], [11, -1.2], [4, -1.6], [-3, -2.6], [-6.5, -1]])) });
    } else if (view === 'front') {
      const dj = open * 4;
      add({ type: 'path', name: 'jaw', underlay: true, mat: skin, shade: 'sphere', d: smooth([[0, 2 + dj], [3.6, 3 + dj], [3, 6.5 + dj], [0, 8 + dj], [-3, 6.5 + dj], [-3.6, 3 + dj]].map(([x, y]) => [head[0] + X(x * HS), head[1] + X(y * HS)])) });
      add({ type: 'path', name: 'head', underlay: true, mat: skin, shade: 'sphere', d: smooth([[0, -5.5], [5.5, -4.6], [7, -1], [5, 3], [3, 6], [0, 6.8], [-3, 6], [-5, 3], [-7, -1], [-5.5, -4.6]].map(([x, y]) => [head[0] + X(x * HS), head[1] + X(y * HS)])) });
      if (open > 0.5) {
        add({ type: 'ellipse', name: 'maw', color: 'outline', cx: head[0], cy: head[1] + X((5.5 + dj * 0.4) * HS), rx: X(2.6 * HS), ry: X((1 + dj * 0.35) * HS) });
        for (const k of [-1, 1]) add({ type: 'poly', name: 'fang', mat: pal.skin, shade: 'flat', band: 0, pts: [[head[0] + X((1.8 * k - 0.8) * HS), head[1] + X(5 * HS)], [head[0] + X((1.8 * k + 0.8) * HS), head[1] + X(5 * HS)], [head[0] + X(1.8 * k * HS), head[1] + X(8 * HS)]] });
      }
    } else {
      add({ type: 'path', name: 'head', underlay: true, mat: skin, shade: 'sphere', d: smooth([[0, -5.5], [5.5, -4.4], [6.5, -0.5], [4.5, 3.5], [0, 5], [-4.5, 3.5], [-6.5, -0.5], [-5.5, -4.4]].map(([x, y]) => [head[0] + X(x * HS), head[1] + X(y * HS)])) });
    }
  };
  const eyes = () => {
    if (view === 'back') return;
    for (const e of L.eyes) add({ type: 'rect', name: 'eye', x: Math.round(e[0]) - (view === 'side' ? (dsg > 0 ? 0 : 1) : 1), y: Math.round(e[1]), w: 2, h: 1, color: 'glow.1' });
  };
  // the rig's near side in profile: positive side is nearer when sx > 0
  const nearK = dsg;
  if (view !== 'side') frontBack(s, L, pal);
  else { fluke(); body3d(); sail(); neck3d(); barbel(-nearK); crown(); skull(); barbel(nearK); eyes(); }
  return ctx.lib.proc(s).add('groundShadow', {}).render();
}

// the front (s) and back (n) views: stacked coil, tapered neck, wide head (screen space, see frontLayout)
function frontBack(s, L, pal) {
  const F = L.F, { k, m, H, head, open } = F, skin = pal.grass, fin = pal.cloth, back = L.view === 'back';
  const add = n => s.add(n);
  const ring = (r, name) => add({ type: 'tube', name, underlay: true, mat: skin, shade: 'cyl', axis: 'x', pts: r.pts, w: r.w, w1: r.w1 });
  const sym = (half, name, mat, shade = 'sphere', extra = {}) => add({ type: 'path', name, underlay: true, mat, shade, ...extra,
    d: smooth([...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => H(x, y))) });
  // cheek fins: spiked flares on the sides of the jaw
  const cheeks = () => { for (const sd of [-1, 1]) add({ type: 'poly', name: 'cheek-fin', underlay: true, mat: fin, shade: 'flat', band: 1,
    pts: [[5.6, 0.2], [9.8, -1.2], [8.6, 1.4], [10.4, 3.2], [7.8, 3.6], [8.4, 5.6], [4.8, 4.4]].map(([x, y]) => H(sd * x, y)) }); };
  // the fin crown: a fan of webbed spines, behind the head from the front, in front of the skull from behind
  const crown = () => {
    const pts = [], R = back ? 11.5 : 9.5, spread = back ? 95 : 55, cy = back ? -2 : -2;
    pts.push(H(-4.5, cy + (back ? 1 : 3)));
    for (let i = 0; i <= 6; i++) {
      const th = (-spread + (2 * spread / 6) * i) * Math.PI / 180, th2 = th + (spread / 6) * Math.PI / 180;
      pts.push(H(Math.sin(th) * R, cy - Math.cos(th) * R));
      if (i < 6) pts.push(H(Math.sin(th2) * R * 0.6, cy - Math.cos(th2) * R * 0.6));
    }
    pts.push(H(4.5, cy + (back ? 1 : 3)));
    add({ type: 'poly', name: 'crown', underlay: true, mat: fin, shade: 'flat', band: 1, pts });
  };
  const neck = () => add({ type: 'tube', name: 'neck', underlay: true, mat: skin, shade: 'cyl', pts: F.neck, w: F.NWb, w1: F.NWt });
  for (const r of F.backs) ring(r, 'coil');
  add({ type: 'tube', name: 'tail', underlay: true, mat: skin, shade: 'cyl', pts: F.tail, w: L.X(12), w1: L.X(2.5) });
  add({ type: 'poly', name: 'tail-fin', underlay: true, mat: fin, shade: 'flat', band: 1, pts: F.tipFin });
  for (const r of F.fronts) ring(r, 'coil');
  neck();
  if (back) {
    cheeks();
    sym([[0, -4.6], [4.2, -4.4], [6.6, -1.6], [6.6, 1.8], [4.6, 4.4], [2.2, 5.8], [0, 6]], 'head', skin);
    crown();
  } else {
    crown();
    cheeks();
    const dj = open * 3.5;
    sym([[0, 2.5 + dj], [3.8, 3 + dj], [3.2, 6.2 + dj], [0, 7.8 + dj]], 'jaw', skin);
    sym([[0, -4.2], [3.6, -4.6], [6, -2.6], [7, 0.2], [6.2, 2.6], [4.2, 4.4], [2.6, 6], [0, 6.4]], 'head', skin);
    if (open > 0.5) {
      add({ type: 'ellipse', name: 'maw', color: 'outline', cx: head[0], cy: head[1] + (5.4 + dj * 0.4) * k, rx: 2.8 * k, ry: (0.8 + dj * 0.35) * k });
      for (const sd of [-1, 1]) add({ type: 'poly', name: 'fang', mat: pal.skin, shade: 'flat', band: 0, pts: [H(1.9 * sd - 0.7, 5), H(1.9 * sd + 0.7, 5), H(1.9 * sd, 7.4)] });
    }
    for (const sd of [-1, 1]) add({ type: 'tube', name: 'barbel', underlay: true, mat: skin, shade: 'flat', band: 1, w: L.X(2.2), w1: L.X(1.2),
      pts: [H(2.6 * sd, 4.4), H(5 * sd, 8), H(5.6 * sd, 12), H(4.6 * sd, 15)] });
    for (const e of F.eyes) add({ type: 'rect', name: 'eye', x: Math.round(e[0]) - 1, y: Math.round(e[1]), w: 2, h: 1, color: 'glow.1' });
  }
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: L.head.map(Math.round) };
  delete a.tail;
  if (L.mouth) a.mouth = L.mouth;
  a.hand = a.mouth ?? a.head;
  L.eyes.forEach((e, i) => { a[i ? 'eye2' : 'eye'] = e.map(Math.round); });
  return a;
};
