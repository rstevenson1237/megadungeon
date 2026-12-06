// family-f base.v5 (u1, shape draft, from base.v3) — the user's note (Robert, 2026-11-27, art redo wave 5): "A clear
// mushroom cap and stalk silhouette, not a small humanoid." The ropy arms, the root legs, the mouth, the eye spots, the
// cap spots and the spore dots are gone. The fungus is now one mushroom: a broad drooping dome cap (~25 px across, most
// of the frame width) on a short, thick, slightly tapering stalk that swells into a bulb at the floor, with three
// stubby root nubs splayed from the bulb. It moves as a mushroom: idle sags 1 px, walk rocks the whole stalk along the
// heading while the nubs shuffle, attack rears the cap back, then pitches it forward and down at its target (the
// heading-side rim dips) with a puff of spores in front of the rim at contact. Flat materials, one ramp (skin, the
// recoloured ramp) for cap, stalk and bulb, no proc layers. Drawn at full scale (the v2/v3 0.75 shrink is dropped);
// 1.4 m stands ~22 px. The ground line sits 3 px from the frame's bottom (was 6) so the feet meet the pivot; the
// `ground` anchor follows it.
// family-f base.v3 (r3, from base.v2) — changed: the stem is thickened into a ~5 px trunk (wider at every point, flaring
// at the foot), and on the front facings (s/e) two pale eye spots glint in a band of shadow under the cap's rim.
// family-f base.v2 (r2, from base.v1) — changed: the stalk, root legs and arms are drawn in the skin ramp and the whole
// fungus is scaled to 75% about its ground point, so it stands ~23 px for 1.4 m.
// family-f base.v1 (r1) — fungus horrors and spore beasts (glyph f, 1.4 m): a walking fungus on the creature rig
// (art/lib/beast.v1.js). The cap and stalk are the recoloured ramp (recolour: skin).
import { creature, groundAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-f', pass: 'u1', notes: 'shape draft: a walking mushroom, broad drooping cap on a thick bulbed stalk', mirror: false, recolour: 'skin' };
const GROUND = 3;
export function render(ctx) {
  return creature(ctx, k => {
    const { pal, at, depth, step, P } = k, c = pal.skin;
    // lean: px the cap top moves along the heading (walk rocks, attack rears then pitches)
    const rock = P.walking ? Math.sin(P.phase * Math.PI * 2) * 1.2 : 0;
    const lean = 1.5 + rock + P.lunge * 14, sag = k.state === 'idle' ? k.frame : 0;
    const pt = (h, v = 0) => at(lean * h / 22, v, h);
    // root nubs splayed from the bulb (behind it)
    for (const [u, v, ph] of [[2.5, -4, 0], [-3, -2.5, 0.5], [0.5, 4.5, 0.25]]) {
      const s = step(ph, 1.2, 1);
      k.add({ type: 'tube', name: 'root', underlay: true, mat: c, shade: 'cyl', pts: [at(u * 0.3, v * 0.3, 1.5), at(u + s.du, v, 0.5 + s.dh)], w: 2.2, w1: 1.2 }, depth(u, v) - 2);
    }
    // the bulb at the stalk's foot
    const b = pt(2.5);
    k.add({ type: 'ellipse', name: 'bulb', underlay: true, mat: c, shade: 'sphere', cx: b[0], cy: b[1], rx: 6, ry: 2.5 }, depth(0) - 1);
    // the stalk: thick, tapering a little to the cap
    const s0 = pt(3), s1 = pt(7.5), s2 = pt(12 - sag);
    k.add({ type: 'path', name: 'stalk', underlay: true, mat: c, shade: 'cyl', d: k.smooth([
      [s0[0] - 5, s0[1] + 1], [s1[0] - 4.5, s1[1]], [s2[0] - 3.5, s2[1]], [s2[0] + 3.5, s2[1]], [s1[0] + 4.5, s1[1]], [s0[0] + 5, s0[1] + 1],
    ]) }, depth(0));
    // the cap: a broad dome whose rim droops; the heading-side rim (screen left) dips when the cap pitches forward
    // the creature's right lobe droops lower than its left (screen left in front, screen right from behind), so the
    // facings read apart
    const r = pt(11 - sag), pitch = lean * 0.45, droop = k.back ? [0, 1.5] : [1.5, 0];
    const L0 = r[1] + 2 + pitch + droop[0], R0 = r[1] + 2 - pitch + droop[1];
    k.add({ type: 'path', name: 'cap', underlay: true, mat: c, shade: 'sphere', d: k.smooth([
      [r[0] - 13.5, L0 + 1], [r[0] - 12, r[1] - 4 + pitch * 0.5 + droop[0]], [r[0] - 6, r[1] - 9], [r[0] + 6, r[1] - 9], [r[0] + 12, r[1] - 4 - pitch * 0.5 + droop[1]], [r[0] + 13.5, R0 + 1],
      [r[0] + 7, r[1] + 0.5], [r[0] - 7, r[1] + 0.5],
    ]) }, depth(0) + 0.5);
    // spores puffed out in front of the dipped rim at contact
    if (P.open >= 1) {
      const p = at(lean + 9, 0, 9);
      for (const [dx, dy, rr] of [[0, 0, 2.2], [-2.5, 2, 1.6], [2, 2.5, 1.5]]) k.add({ type: 'circle', name: 'spores', cx: p[0] + dx, cy: p[1] + dy, r: rr, mat: c, shade: 'flat', band: 0 }, 100);
    }
  }, { ground: GROUND });
}
export const anchors = ctx => groundAnchors(ctx, { head: [0, 0, 18], hand: [3, 0, 10] }, { ground: GROUND });
