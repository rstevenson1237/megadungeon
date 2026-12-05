// family-v-cap base.v5 (u1, from base.v3, the version Robert saw) — SHAPE DRAFT for Robert's note (2026-11-27, wave 6:
// "vampires: a tall cloaked figure; shrink the wings and make the colour token the main body colour"). One change,
// the silhouette and its colour mass: the wide winged cape (v3's ±10 px bell) becomes a tall narrow cloak hanging
// close from the shoulders to the floor (±6 at the shoulders, ±7.5 at the hem, a shallow ragged hem), and in the front
// facings its two front edges wrap over the body, leaving only a narrow dark opening down the middle, so the cloak's
// ramp (leather, the recolour ramp) is the main body area in every facing. The collar's wings shrink to two short
// stiff points beside the cheeks, below the crown. The cloak trails toward the heading's rear (wider on the trailing
// side) so the front and back facings turn. Shape draft rules: flat materials (one band per part), no proc layers, no
// ground shadow, no finish; the hem and boots reach the pivot row (row 38, the ground anchor, unchanged). The attack's
// reaching claw (v2) is kept.
//
// family-v-cap base.v3 (r3) — from base.v2, ONE change: the cape's hem cut into four ragged points and a high stiff
// collar flaring from the shoulders into two sharp points beside the head.
// family-v-cap base.v2 (r2) — from base.v1, ONE change: attack frames 1-3 rebuilt, the claw arm reaching out past the
// cape toward the heading.
// base.v1 (r1) — vampires (glyph V, 1.8 m): a vampire lord on the biped rig (art/lib/beast.v1.js): a stiff collar
// behind a pale narrow face with a widow's peak and red eyes, a long cape, a fitted doublet, one clawed hand raised.
// The cape is the recoloured ramp (recolour: leather).
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-v-cap', pass: 'u1', notes: 'shape draft: tall narrow cloak wrapping the body (leather, the recolour ramp, is the main mass), small collar points, flat materials', mirror: false, recolour: 'leather' };
const H = 1.8;
// flat: every part one band of its ramp (the shape gate's flat materials)
const flat = (n, band) => ({ ...n, shade: 'flat', band });
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, back } = k;
    const f = (ctx.logical ?? ctx.frame) % 4;
    const P2 = (x, y) => `${cx + X(x)} ${y}`, B2 = (x, y) => `${baseCx + X(x)} ${y}`;
    const sweep = ctx.state === 'attack' ? [0, 1, 2, 1][f] : 0;
    const swing = ctx.state === 'walk' ? [1, 0, -1, 0][f] : 0;
    // the cloak trails behind the heading: on the right in the front views (s), on the left in the back views (w)
    const tr = back ? -1 : 1;
    const trail = 1.4 + (ctx.state === 'walk' ? 0.6 : 0);
    const rx = tr > 0 ? 7.5 + trail : 7.5, lx = tr < 0 ? 7.5 + trail : 7.5 + sweep;
    const hem = foot + Y(0.6);
    const cloak = `M${P2(-4.6, shoulder - Y(1))} Q${P2(0, shoulder - Y(2))} ${P2(4.6, shoulder - Y(1))} Q${P2(5.8, shoulder - Y(0.4))} ${P2(5.4, waist - Y(3))} L${B2(rx, hem - Y(1.2))} L${B2(rx - 2.2, hem - Y(2.6))} L${B2(3.2 + swing * 0.5, hem)} L${B2(0.4, hem - Y(2.2))} L${B2(-2.6 + swing * 0.5, hem)} L${B2(-lx + 2.2, hem - Y(2.6))} L${B2(-lx, hem - Y(1.2) - sweep)} L${P2(-5.4, waist - Y(3))} Q${P2(-5.8, shoulder - Y(0.4))} ${P2(-4.6, shoulder - Y(1))} Z`;
    const cloakNode = flat({ type: 'path', name: 'cloak', underlay: true, mat: pal.leather, d: cloak }, 1);
    if (back) k.worn(() => k.add(cloakNode)); else k.add(cloakNode);
    // legs and boots (dark), the boots on the pivot row
    k.P.feet.forEach((dy, i) => {
      const kk = i ? 1 : -1, hip = [cx + kk * X(1.3), waist], kn = [baseCx + kk * X(2), knee - Y(0.5)], ft = [baseCx + kk * X(1.8), foot - Y(1.4) + dy];
      k.add(flat({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.hair, a: hip, b: kn, r: X(1.4), r1: X(1.15) }, 2));
      k.add(flat({ type: 'capsule', name: 'shin', underlay: true, mat: pal.hair, a: kn, b: ft, r: X(1.1), r1: X(0.95) }, 2));
      k.add(flat({ type: 'ellipse', name: 'boot', cx: baseCx + kk * X(2.2) - X(0.4), cy: foot - Y(0.6) + dy, rx: X(1.8), ry: Y(1.2), mat: pal.hair }, 2));
    });
    if (!back) {
      // the doublet in the cloak's opening, then the cloak's two front edges wrapping over the body
      k.add(flat({ type: 'path', name: 'doublet', underlay: true, mat: pal.hair, d: k.sym([[0, shoulder], [3.4, shoulder + Y(0.5)], [2.4, waist - Y(1)], [3, waist + Y(2)], [0, waist + Y(2.5)]]) }, 2));
      const t = k.turn; // the opening sits a pixel toward the face's turn (the 3/4 view)
      k.add(flat({ type: 'path', name: 'cloak-front', underlay: true, mat: pal.leather, d: `M${P2(-5, shoulder - Y(0.5))} L${cx - X(1.6) + t} ${shoulder + Y(1)} Q${cx - X(1.2) + t} ${waist} ${baseCx - X(1.4) + t + swing * 0.5} ${hem - Y(2.2)} L${B2(-2.6 + swing * 0.5, hem)} L${B2(-lx + 2.2, hem - Y(2.6))} L${P2(-5.3, waist - Y(3))} Z` }, 1));
      k.add(flat({ type: 'path', name: 'cloak-front', underlay: true, mat: pal.leather, d: `M${P2(5, shoulder - Y(0.5))} L${cx + X(1.8) + t} ${shoulder + Y(1)} Q${cx + X(1.4) + t} ${waist} ${baseCx + X(1.6) + t + swing * 0.5} ${hem - Y(2.2)} L${B2(3.2 + swing * 0.5, hem)} L${B2(rx - 2.2, hem - Y(2.6))} L${P2(5.3, waist - Y(3))} Z` }, 1));
    }
    // the collar: two short stiff points beside the cheeks, below the crown
    // (each point one band: the one on the light's side (screen left after the e/n flip) light, the other mid)
    const flipped = ctx.facing === 'e' || ctx.facing === 'n';
    const collarD = sd => `M${cx + sd * X(2)} ${shoulder + Y(0.6)} Q${cx + sd * X(3.2)} ${headY + Y(2)} ${cx + sd * X(3.6)} ${headY} L${cx + sd * X(4.8)} ${headY - Y(2.2)} Q${cx + sd * X(5.6)} ${headY + Y(1.5)} ${cx + sd * X(5.2)} ${shoulder - Y(0.8)} Q${cx + sd * X(4)} ${shoulder} ${cx + sd * X(2)} ${shoulder + Y(0.6)} Z`;
    const collar = [-1, 1].map(sd => flat({ type: 'path', name: 'collar', underlay: true, mat: pal.leather, d: collarD(sd) }, (sd < 0) !== flipped ? 0 : 1));
    if (back) k.worn(() => collar.forEach(n => k.add(n))); else collar.forEach(n => k.add(n));
    // the head: a pale narrow face with a widow's peak (front), dark hair (back)
    const y = headY + Y(1), wd = X(2.8), cr = Y(4.6), jw = X(1.2), ch = Y(4.8), pt = 0.7;
    const headD = k.smooth([[cx, y - cr], [cx + wd, y - cr * 0.85], [cx + wd * 0.97, y + Y(1)], [cx + jw, y + ch * 0.85], [cx + jw * (1 - pt) * 0.6, y + ch], [cx - jw * (1 - pt) * 0.6, y + ch], [cx - jw, y + ch * 0.85], [cx - wd * 0.97, y + Y(1)], [cx - wd, y - cr * 0.85]]);
    const headNodes = [flat({ type: 'path', name: 'head', underlay: true, mat: back ? pal.hair : pal.cloth, d: headD }, back ? 1 : 0)];
    if (!back) {
      headNodes.push(flat({ type: 'path', name: 'peak', mat: pal.hair, d: `M${cx - X(3)} ${y - Y(1)} Q${cx - X(3)} ${y - Y(4.6)} ${cx} ${y - Y(4.6)} Q${cx + X(3)} ${y - Y(4.6)} ${cx + X(3)} ${y - Y(1)} L${cx + X(1.5)} ${y - Y(2.4)} L${cx + k.turn} ${y - Y(0.5)} L${cx - X(1.5)} ${y - Y(2.4)} Z` }, 1));
      for (const e of [-X(1.5), X(1.5)]) headNodes.push({ type: 'rect', name: 'eye', x: Math.round(cx + e + k.turn), y: Math.round(y), w: 1, h: 1, color: 'accent.1' });
    }
    if (back) k.worn(() => headNodes.forEach(n => k.add(n))); else headNodes.forEach(n => k.add(n));
    // the off arm stays inside the cloak; the main (claw) arm: raised at rest, reaching on attack frames 1-3
    const REACH = { 1: [-11.5, -1.5], 2: [-12.2, 1.2], 3: [-10.5, 3.5] };
    k.main(() => {
      const sx = cx - X(5), sy = shoulder + Y(1.2);
      let hx, hy, rot = 0;
      if (ctx.state === 'attack' && REACH[f]) { hx = cx + X(REACH[f][0]); hy = shoulder + Y(REACH[f][1]); rot = -k.P.main; }
      else { hx = k.L + X(1.5); hy = shoulder - Y(2); }
      const ex = (sx + hx) / 2 - X(1), ey = (sy + hy) / 2 + Y(0.8), r = X(1.2);
      const len = Math.hypot(hx - ex, hy - ey), dx = (hx - ex) / len, dy = (hy - ey) / len;
      const kids = [
        flat({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.leather, a: [sx, sy], b: [ex, ey], r, r1: r * 0.9 }, 1),
        flat({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.leather, a: [ex, ey], b: [hx, hy], r: r * 0.85, r1: r * 0.75 }, 1),
        flat({ type: 'circle', name: 'hand', cx: hx, cy: hy, r: X(1), mat: pal.cloth }, 0),
        ...[-1, 0, 1].map(d => flat({ type: 'capsule', name: 'claw', a: [hx, hy], b: [hx + dx * X(2.2) - dy * X(d * 0.9), hy + dy * X(2.2) + dx * X(d * 0.9)], r: X(0.4), mat: pal.cloth }, 0)),
      ];
      k.add(rot ? { type: 'group', name: 'reach', rotate: rot, origin: k.mainShoulder, children: kids } : { type: 'group', name: 'claw-arm', children: kids });
    });
  }, { height: H, shadow: false });
}
const REACH_AT = { 1: [-11.5, -1.5], 2: [-12.2, 1.2], 3: [-10.5, 3.5] };
export const anchors = ctx => {
  const a = bipedAnchors(ctx, { height: H, eyes: 1.5, hand: L => [L.L + L.X(1.5), L.shoulder - L.Y(2)] }), f = (ctx.logical ?? ctx.frame) % 4;
  if (ctx.state === 'attack' && REACH_AT[f]) {
    // the reaching hand is drawn unturned: its anchor is the hand point itself (mirrored on e/n)
    const flip = ctx.facing === 'e' || ctx.facing === 'n', [w] = ctx.size;
    const lean = [1, 0, -1, 0][f], cx = w / 2 + lean, sh = (ctx.size[1] - 2) - 21 + [0, 0, 1, 0][f];
    const x = Math.round(cx + REACH_AT[f][0]), y = Math.round(sh + REACH_AT[f][1]);
    a.hand = [flip ? w - 1 - x : x, y];
  }
  return a;
};
