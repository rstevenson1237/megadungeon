// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-e base.v6 (x1, from base.v5) — the ONE decoration pass on Robert's approved serpent-rig shape, with the outline
// fixed where the blind review (5.5) asked: the diagonal facings (w, n) read as a tilted stick floating off the floor,
// with no head or fin to show the way it faces.
// Form changes (outline): the body lies in a ground-plane S-curve (a lateral wave along the chain, so the diagonal
// facings show an S on the floor, not a straight stick); the head rears less (rig rear 0.9 -> 0.6 of the height) so
// the eel stays grounded in every facing, and the body sits on the floor line in the back facings too; in the back
// facings (w, n) the head turns 45 deg toward the screen's side, so it shows in near-profile with its gape at the far
// end; the head always draws over the neck; the dorsal fin is one continuous 2 px ridge (rays a px higher) from the
// neck to the tail fin, so it shows at 1x in every facing.
// Decoration: the body stays on the grass ramp (meta.recolour, the main area), shaded as a cylinder with the
// direction's upper-left light (rim light, AO where neck and head overlap, light material noise); a pale belly band
// under the neck and fore-body in the front facings; a darker fin membrane; dark mottling spots and three gill slits
// as decals on the body; a glowing eye (glow ramp) and a dark-red throat (accent) in the gape; a
// ground shadow under the whole length.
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
export const meta = { brief: 'family-e', pass: 'x1', notes: 'decorated eel: S-curve on the floor in every facing, head turned to show its gape in the back facings, 2 px fin ridge, glowing eye, belly, mottling, ground shadow', mirror: false, recolour: 'grass' };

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
  const back = ctx.facing === 'n' || ctx.facing === 'w';
  const rig = ctx.lib.rigs.body('serpent', ctx, { facing: FACE[ctx.facing] ?? ctx.facing, height: X(8), ground: G + X(back ? 2.5 : 4.5), proportions: { seg: 0.32, rear: 0.6 }, tilt: 0.5 });
  const P = rig.pose(ctx.state, ctx.t), { front } = rig;
  const r = X(2.3), seg = j => `seg${Math.min(j, 7)}`;
  // the S on the floor: a sideways wave along the chain (none at the head, so the head stays on the rig), sliding
  // tailward over the walk
  const ph = ctx.state === 'walk' ? ctx.t * Math.PI * 2 : 0, amp = X(back ? 2.4 : 1.6);
  const wave = j => amp * Math.min(1, j / 1.5) * Math.sin((j / 8) * Math.PI * 2 + 0.6 - ph);
  const F0 = -X(3);
  const J = (j, fwd = 0, side = 0, up = 0) => {
    const sd = side + wave(j);
    return j < 8 ? P.at(seg(Math.floor(j)), j - Math.floor(j), fwd + F0, sd, up) : P.at('seg7', 1, fwd + F0, sd, up);
  };
  const list = GAPE[ctx.state] ?? GAPE.idle, open = list[(ctx.logical ?? ctx.frame) % list.length];
  // the head frame: in the back facings the head turns toward the screen's side so its profile and gape show
  const turn = back ? (45 * Math.sign(rig.sx || 1) * Math.PI) / 180 : 0, cb = Math.cos(turn), sb = Math.sin(turn);
  const H = (fwd, up, side = 0) => P.at('seg0', 0, fwd * cb - side * sb + F0, side * cb + fwd * sb, up);
  const a = (open * Math.PI) / 180, hinge = [-1.2, 0.2], jawL = X(7);
  const jawTip = [hinge[0] + jawL * Math.cos(a), hinge[1] - jawL * Math.sin(a)];
  return { w, h, X, G, back, rig, P, front, r, J, H, open, hinge, jawTip };
}

export function render(ctx) {
  const { pal } = ctx.dir, c = pal.grass, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { J, H, r, X, front, hinge, jawTip, back } = L, rest = (j, up = 0, taper = 1) => J(j, 0, 0, r * taper + up);
  const rad = j => r * (j <= 3 ? 1 : 1 - (j - 3) * 0.13);
  const parts = [], decals = [];
  const mark = (name, part, mat, band, shape) => decals.push({ name, part, mat, band, shape: [].concat(shape) });
  // the dorsal fin: one continuous 2 px ridge from behind the neck to the tail, a ray a px higher every other step,
  // meeting the small ventral lobe at a pointed tail fin
  const finH = j => X(j > 7.6 ? 1.2 : Math.round(j * 2) % 2 ? 3 : 2);
  const finBase = [], finTop = [];
  for (let j = 1.5; j <= 8.001; j += 0.5) { finBase.push(rest(j, -X(0.5), rad(j) / r)); finTop.push(rest(j, rad(j) + finH(j) - X(0.5), rad(j) / r)); }
  const tipEnd = J(8, -X(3.2), 0, rad(8) * 0.8);
  parts.push({ z: -1, g: { type: 'poly', name: 'fin', underlay: true, mat: c, shade: 'flat', band: 2, pts: [...finBase, tipEnd, ...finTop.reverse()] } });
  parts.push({ z: -0.9, g: { type: 'poly', name: 'fin', underlay: true, mat: c, shade: 'flat', band: 2, pts: [rest(6.5, 0, rad(6.5) / r), rest(6.8, -rad(6.8) - X(1.4), rad(6.8) / r), rest(7.6, -rad(7.6) - X(1.2), rad(7.6) / r), tipEnd] } });
  // the body: one tube from under the head down the low neck and along the floor in its S, tapering to the tail
  const bodyPts = [];
  for (let j = 0.3; j <= 8.001; j += 0.35) bodyPts.push(rest(j, 0, j <= 3 ? 1 : rad(j) / r));
  parts.push({ z: 0, g: { type: 'tube', name: 'body', underlay: true, mat: c, shade: 'cyl', pts: bodyPts, w: r * 2, w1: r * 0.5 } });
  // a pale belly band under the neck and fore-body (front facings: the underside turned to the viewer)
  if (!back) parts.push({ z: 0.5, g: { type: 'tube', name: 'belly', mat: c, shade: 'flat', band: 0, pts: [0.5, 1.2, 2, 2.8, 3.6, 4.4].map(j => rest(j, -r * 0.62)), w: X(1.3), w1: X(0.8) } });
  // the head: a long wedge of an upper jaw, the lower jaw hinged under the eye and swung open, a dark-red throat between
  const up0 = r * 0.4, U = (f, u, sd = 0) => H(f, u + up0, sd), snout = X(8);
  const upper = hull([U(-2.6, 2.6, -1.8), U(-2.6, 2.6, 1.8), U(-3, 0), U(0.5, 3), U(3, 2.4), U(snout, 0.6), U(snout - 0.5, 0), U(hinge[0], 0, -1.6), U(hinge[0], 0, 1.6)]);
  const jt = U(jawTip[0], jawTip[1]), jb = U(jawTip[0] - 1.2, jawTip[1] - 1.6);
  const lower = hull([U(hinge[0] - 0.8, hinge[1] - 2, -1.4), U(hinge[0] - 0.8, hinge[1] - 2, 1.4), U(hinge[0], hinge[1]), jt, jb]);
  const mouth = [U(hinge[0] + 0.6, 0), U(snout - 0.8, 0), U(jawTip[0] - 0.6, jawTip[1] + 0.2)];
  const hz = 2;
  parts.push({ z: hz, g: { type: 'poly', name: 'jaw', underlay: true, mat: c, shade: 'flat', band: 1, pts: lower } });
  parts.push({ z: hz + 0.01, g: { type: 'poly', name: 'head', underlay: true, mat: c, shade: 'sphere', pts: upper } });
  parts.push({ z: hz + 0.02, g: { type: 'poly', name: 'mouth', color: 'accent.2', pts: mouth } });
  for (const p of parts.sort((a, b) => a.z - b.z)) s.add(p.g);
  // the eye: a glowing point with a dark socket above the hinge, on the side turned to the viewer
  {
    const e = U(1, 1.6, L.rig.sx > 0 ? -1 : 1).map(Math.round);
    s.add({ type: 'rect', name: 'eye', x: e[0] - 1, y: e[1], w: 2, h: 1, color: 'outline' });
    s.add({ type: 'rect', name: 'eye', x: e[0], y: e[1], w: 1, h: 1, color: 'glow.0' });
  }
  // decals on the body: dark mottling spots along the back, three gill slits behind the jaw
  const spots = [];
  for (const [j, k] of [[2.9, 0.55], [3.4, 0.35], [3.9, 0.6], [4.8, 0.4], [5.6, 0.55], [6.4, 0.4]]) {
    const q = rest(j, r * k * (back ? -0.2 : 0.4)); spots.push({ type: 'ellipse', cx: q[0], cy: q[1], rx: X(0.9), ry: X(0.6) });
  }
  mark('mottling', 'body', 'grass', 2, spots);
  const gills = [1.5, 1.9, 2.3].map(j => { const a = rest(j, r * 0.3), b = rest(j, -r * 0.3); return { type: 'poly', pts: [a, [a[0] + 1, a[1]], [b[0] + 1, b[1]], b] }; });
  mark('gills', 'body', 'grass', 2, gills);
  let pr = ctx.lib.proc(s).noDefaults().add('materialNoise', { part: 'body', amount: 0.08 }).add('ao', { part: ['body', 'fin'] }).add('rimLight', { part: ['body', 'head'] });
  for (const d of decals) pr = pr.add('decal', { name: d.name, part: d.part, mat: d.mat, band: d.band, shape: d.shape });
  return pr.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = L.rig.anchors(L.P);
  const jaw = L.H(L.X(4.5), L.r * 0.6 - 0.5).map(Math.round);
  return { ground: [a.ground[0], L.G], head: jaw, hand: jaw }; // the ground anchor stays where v4 had it (16, h - 7)
};
