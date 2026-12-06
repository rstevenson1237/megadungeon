// family-e base.v5 (u1, SHAPE DRAFT, from base.v4) — Robert's note (2026-11-27): "eels: Redraw on the serpent rig with a
// fin and gape; check contrast on dark floors in the scene view. Shape gate first." Silhouette and form only: flat
// materials, no proc layers, no finish, no decals.
// Changed: the eel is redrawn on the shared serpent rig (`ctx.lib.rigs.body('serpent')`, eight segments of fixed
// length, the wave travelling headward on the walk, the head end rearing), replacing v4's beast.v1 neck rising from a
// dark pool. The rig turns to near-profile three-quarter yaws of the project's facings (s heads left and a little
// down, w left and a little up, e and n their mirror images, each drawn by the rig rather than flipped) on the 2:1
// ground (tilt 0.5). The body is one tube lying long on the floor, the front reared into a short neck, tapering to the tail. FIN:
// one dorsal crest of rays runs along the back from behind the neck past the tail into a pointed tail fin, with a
// small ventral lobe under the tail. GAPE: the head is a long wedge, the lower jaw hinged back under the eye and swung
// open (38-44 deg idle, 36 walking, out to a held 66 deg bite in the attack), and the mouth a dark wedge between the jaws.
// Contrast: the dark water pool of v4 is gone (it sank the eel into dark floors). The body sits on the floor in the
// grass ramp's mid tone (the recoloured ramp, the main area) under the dark outline, with a pale belly line on the neck.
// Ground anchor unchanged at (16, h - 7); the body lies a few px in front of it so its lowest row meets the frame's pivot.
// family-e base.v4 (x1, from base.v3) — a pool of dark water with a splash ring, the body lying long along the surface
// behind the neck to a finned tail tip, and a dorsal fin ridge along the neck and the floating body.
// family-e base.v3 (r3) — a tapered eel skull with a gaping lower jaw; base.v2 (r2) — the spine bent into an S;
// base.v1 (r1) — a great eel on the creature rig rising out of a dark ripple, S body, back fin, gaping jaw (recolour: grass).
export const meta = { brief: 'family-e', pass: 'u1', notes: 'shape draft: eel on the serpent rig, dorsal fin crest into a pointed tail fin, wide gape', mirror: false, recolour: 'grass' };

// the project's facings are the iso diagonals: the rig's yaw for each
const FACE = { s: 'wsw', w: 'wnw', n: 'ene', e: 'ese' };
// the jaw's opening (degrees) per state frame: idle breathes, the walk holds it ajar, the attack gapes to a held bite
const GAPE = { idle: [38, 44], walk: [36, 36, 36, 36], attack: [20, 52, 66, 40] };

function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
}

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 32, G = h - 7;
  // the body lies on the floor a little in front of the ground anchor (the tail end rises away from the viewer from the
  // front, toward the viewer from behind, so the lying line sits lower in the front facings)
  const back = ctx.facing === 'n' || ctx.facing === 'w';
  const rig = ctx.lib.rigs.body('serpent', ctx, { facing: FACE[ctx.facing] ?? ctx.facing, height: X(8), ground: G + X(back ? 0 : 4.5), proportions: { seg: 0.32, rear: 0.9 }, tilt: 0.5 });
  const P = rig.pose(ctx.state, ctx.t), { front } = rig;
  const r = X(2.3), seg = j => `seg${Math.min(j, 7)}`;
  // a point on the chain: joint j (0 = head end, 8 = tail tip), `up` px above the body's centre line
  // the whole eel sits a few px tailward of the rig's centre so the long head stays inside the frame
  const F0 = -X(3), J = (j, fwd = 0, side = 0, up = 0) => (j < 8 ? P.at(seg(Math.floor(j)), j - Math.floor(j), fwd + F0, side, up) : P.at('seg7', 1, fwd + F0, side, up));
  const list = GAPE[ctx.state] ?? GAPE.idle, open = list[(ctx.logical ?? ctx.frame) % list.length];
  const H = (fwd, up, side = 0) => P.at('seg0', 0, fwd + F0, side, up); // the head frame: forward, up, side from the head joint
  const a = (open * Math.PI) / 180, hinge = [-1.2, 0.2], jawL = X(7);
  const jawTip = [hinge[0] + jawL * Math.cos(a), hinge[1] - jawL * Math.sin(a)];
  return { w, h, X, G, rig, P, front, r, J, H, open, hinge, jawTip };
}

export function render(ctx) {
  const { pal } = ctx.dir, c = pal.grass, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { J, H, r, X, front, hinge, jawTip } = L, rest = (j, up = 0, taper = 1) => J(j, 0, 0, r * taper + up);
  const rad = j => r * (j <= 3 ? 1 : 1 - (j - 3) * 0.13);
  const parts = [];
  // the dorsal fin: one low membrane from behind the neck down the back, a ray at every other step, running past the
  // tapering tail into a pointed fin tip where it meets the small ventral lobe under the tail (the eel's tail fin)
  const finH = j => X(j > 7.6 ? 1 : Math.round(j * 2) % 2 ? 3 : 0.9);
  const finBase = [], finTop = [];
  for (let j = 2; j <= 8.001; j += 0.5) { finBase.push(rest(j, 0, rad(j) / r)); finTop.push(rest(j, rad(j) + finH(j), rad(j) / r)); }
  const tipEnd = J(8, -X(3.2), 0, rad(8) * 0.8);
  // from behind the crest runs along the top of the body seen from above, so it draws over it
  parts.push({ z: front > 0 ? -1 : 0.5, g: { type: 'poly', name: 'fin', underlay: true, mat: c, shade: 'flat', band: 1, pts: [...finBase, tipEnd, ...finTop.reverse()] } });
  parts.push({ z: -0.9, g: { type: 'poly', name: 'fin', underlay: true, mat: c, shade: 'flat', band: 1, pts: [rest(6.5, 0, rad(6.5) / r), rest(6.8, -rad(6.8) - X(1.4), rad(6.8) / r), rest(7.6, -rad(7.6) - X(1.2), rad(7.6) / r), tipEnd] } });
  // the body: one tube from under the head down the reared neck and along the floor, tapering to the tail
  const bodyPts = [];
  for (let j = 0.3; j <= 8.001; j += 0.4) bodyPts.push(rest(j, 0, j <= 3 ? 1 : rad(j) / r));
  parts.push({ z: 0, g: { type: 'tube', name: 'body', underlay: true, mat: c, shade: 'flat', band: 1, pts: bodyPts, w: r * 2, w1: r * 0.5 } });
  // a pale belly down the front of the reared neck (seen from the front facings)
  if (front > 0) parts.push({ z: 1.1, g: { type: 'tube', name: 'belly', mat: c, shade: 'flat', band: 0, pts: [rest(0.4, -r * 0.5), rest(1.2, -r * 0.6), rest(2.2, -r * 0.6)], w: X(1.2), w1: X(1) } });
  // the head: a long wedge of an upper jaw, the lower jaw hinged under the eye and swung open, a dark mouth between
  const up0 = r * 0.4, U = (f, u, sd = 0) => H(f, u + up0, sd), snout = X(8);
  // upper jaw: a wedge from the back of the skull to the snout tip, its underside the straight upper lip
  const upper = hull([U(-2.6, 2.6, -1.8), U(-2.6, 2.6, 1.8), U(-3, 0), U(0.5, 3), U(3, 2.4), U(snout, 0.6), U(snout - 0.5, 0), U(hinge[0], 0, -1.6), U(hinge[0], 0, 1.6)]);
  // lower jaw: hinged under the eye and swung open, its top edge the lower lip
  const jt = U(jawTip[0], jawTip[1]), jb = U(jawTip[0] - 1.2, jawTip[1] - 1.6);
  const lower = hull([U(hinge[0] - 0.8, hinge[1] - 2, -1.4), U(hinge[0] - 0.8, hinge[1] - 2, 1.4), U(hinge[0], hinge[1]), jt, jb]);
  // the gape: the dark wedge between the lips, drawn over both jaws
  const mouth = [U(hinge[0] + 0.6, 0), U(snout - 0.8, 0), U(jawTip[0] - 0.6, jawTip[1] + 0.2)];
  const hz = front > 0 ? 2 : -1.5;
  parts.push({ z: hz, g: { type: 'poly', name: 'jaw', underlay: true, mat: c, shade: 'flat', band: 1, pts: lower } });
  parts.push({ z: hz + 0.01, g: { type: 'poly', name: 'head', underlay: true, mat: c, shade: 'flat', band: 1, pts: upper } });
  parts.push({ z: hz + 0.02, g: { type: 'poly', name: 'mouth', color: 'outline', pts: mouth } });
  for (const p of parts.sort((a, b) => a.z - b.z)) s.add(p.g);
  {
    const e = U(1, 1.6, L.rig.sx > 0 ? -1 : 1).map(Math.round);
    s.add({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 1, h: 1, color: 'outline' });
  }
  return ctx.lib.proc(s).noDefaults().render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = L.rig.anchors(L.P);
  const jaw = L.H(L.X(4.5), L.r * 0.6 - 0.5).map(Math.round);
  return { ground: [a.ground[0], L.G], head: jaw, hand: jaw }; // the ground anchor stays where v4 had it (16, h - 7)
};
