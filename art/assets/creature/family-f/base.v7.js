// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-27 16:40 UTC: Robert chose 'Approve 6, keep wolf, bear' on the wave 5 card: ship base.v6).
// family-f base.v6 (x1, decorated pass, from base.v5 whose shape Robert approved on 2026-11-27) — the approved
// mushroom silhouette is kept (broad drooping cap on a thick bulbed stalk); this pass decorates it and answers the
// reviewer's outline notes ("a plain button mushroom, no horror cue, four facings nearly identical"):
//  - the cap's rim is torn: a few notches bitten out of the lower edge and two ragged flaps hanging from it;
//  - gills: a dark ribbed underside shows between the rim and the stalk (front facings), ribs as decals;
//  - a maw: on the front facings a toothed vertical slit splits the stalk under the gills (it gapes in the attack), so
//    the front and back facings read apart; from behind the stalk shows a dark rot seam instead;
//  - root legs: four gnarled roots (was three stubby nubs), a little longer, splayed from the bulb;
//  - spore blotches: mould patches and pale spore warts on the cap (decals, the cap's ramp stays the main area);
//  - materials and light: the cap lit as a dome with a rim light, a light material noise on cap and stalk, the
//    attack's spore puff in a pale sickly tone; the rig's ground shadow stays.
// Recolour stays `skin` (cap, stalk, bulb and roots are that ramp); the ground line and anchors are unchanged.
// family-f base.v5 (u1, shape draft, from base.v3) — the user's note (Robert, 2026-11-27, art redo wave 5): "A clear
// mushroom cap and stalk silhouette, not a small humanoid." A broad drooping dome cap on a short thick stalk swelling
// into a bulb with stubby root nubs; idle sags, walk rocks, attack rears then pitches the cap forward with a spore puff.
// family-f base.v3 (r3) — a thicker stem and eye spots; base.v2 (r2) — the skin ramp, 75% scale; base.v1 (r1) — a
// walking fungus on the creature rig (art/lib/beast.v1.js).
import { creature, groundAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-f', pass: 'x1', notes: 'decorated: torn cap rim, gills, toothed stalk maw (front), root legs, mould blotches and spore warts', mirror: false, recolour: 'skin' };
const GROUND = 3;
export function render(ctx) {
  const decals = [];
  const decal = (name, part, mat, shape, band) => decals.push(band === undefined ? { name, part, mat, shape } : { name, part, mat, shape, band });
  const proc = p => {
    p = p.add('materialNoise', { part: ['cap', 'stalk', 'bulb'], amount: 0.07, scale: 3, seed: ctx.variant ?? 0 })
      .add('rimLight', { part: ['cap'] });
    for (const d of decals) p = p.add('decal', d);
    return p;
  };
  return creature(ctx, k => {
    const { at, depth, step, P } = k, c = 'skin';
    const rock = P.walking ? Math.sin(P.phase * Math.PI * 2) * 1.2 : 0;
    const lean = 1.5 + rock + P.lunge * 14, sag = k.state === 'idle' ? k.frame : 0;
    const pt = (h, v = 0) => at(lean * h / 22, v, h);
    // root legs: four gnarled roots splayed from the bulb, each bent once at a knot
    for (const [u, v, ph] of [[3.2, -4.6, 0], [-3.6, -3, 0.5], [0.8, 5.2, 0.25], [-2.4, 3.6, 0.75]]) {
      const s = step(ph, 1.2, 1), mid = at(u * 0.6 + s.du * 0.5, v * 0.6, 1.4 + s.dh * 0.5);
      k.add({ type: 'tube', name: 'root', underlay: true, mat: c, shade: 'cyl', pts: [at(u * 0.25, v * 0.25, 1.8), mid, at(u + s.du, v, 0.4 + s.dh)], w: 2.3, w1: 1 }, depth(u, v) - 2);
    }
    // the bulb at the stalk's foot
    const b = pt(2.5);
    k.add({ type: 'ellipse', name: 'bulb', underlay: true, mat: c, shade: 'sphere', cx: b[0], cy: b[1], rx: 6, ry: 2.5 }, depth(0) - 1);
    // the stalk
    const s0 = pt(3), s1 = pt(7.5), s2 = pt(12 - sag);
    k.add({ type: 'path', name: 'stalk', underlay: true, mat: c, shade: 'cyl', d: k.smooth([
      [s0[0] - 5, s0[1] + 1], [s1[0] - 4.5, s1[1]], [s2[0] - 3.5, s2[1]], [s2[0] + 3.5, s2[1]], [s1[0] + 4.5, s1[1]], [s0[0] + 5, s0[1] + 1],
    ]) }, depth(0));
    // the cap geometry (as v5)
    const r = pt(11 - sag), pitch = lean * 0.45, droop = k.back ? [0, 1.5] : [1.5, 0];
    const L0 = r[1] + 2 + pitch + droop[0], R0 = r[1] + 2 - pitch + droop[1];
    // gills: the cap's dark ribbed underside, seen between the rim and the stalk (from the front)
    if (!k.back) {
      const gy = r[1] + 1.6;
      k.add({ type: 'ellipse', name: 'gills', mat: c, shade: 'flat', band: 2, cx: r[0], cy: gy, rx: 9, ry: 1.9 }, depth(0) + 0.2);
      for (const dx of [-3.5, -1, 1.5, 4, 6.5]) {
        const x = Math.round(r[0] + dx);
        decal('gill', 'gills', c, { type: 'rect', x, y: Math.round(gy), w: 1, h: 2 }, 1);
      }
    }
    // the cap, its lower edge torn: notches bitten out of the rim
    const capD = k.smooth([
      [r[0] - 13.5, L0 + 1], [r[0] - 12, r[1] - 4 + pitch * 0.5 + droop[0]], [r[0] - 6, r[1] - 9], [r[0] + 6, r[1] - 9], [r[0] + 12, r[1] - 4 - pitch * 0.5 + droop[1]], [r[0] + 13.5, R0 + 1],
      [r[0] + 7, r[1] + 0.5], [r[0] - 7, r[1] + 0.5],
    ]);
    const notch = (x, y, wd, ht) => ({ type: 'poly', pts: [[x - wd, y + 1.5], [x + wd, y + 1.5], [x, y - ht]] });
    const tears = k.back
      ? [notch(r[0] - 9.5, L0 + 0.3, 1.4, 2), notch(r[0] + 4, r[1] + 1.5, 1.3, 2), notch(r[0] + 11, R0 + 0.8, 1.2, 1.8)]
      : [notch(r[0] - 10.5, L0 + 0.8, 1.3, 2), notch(r[0] + 9, R0 - 0.2, 1.4, 2.2), notch(r[0] - 3, r[1] + 1.2, 1.1, 1.5)];
    k.add({ type: 'subtract', name: 'cap', underlay: true, mat: c, shade: 'sphere', shapes: [{ type: 'path', d: capD }, ...tears] }, depth(0) + 0.5);
    // two ragged flaps of the torn rim hanging below the edge
    const flaps = k.back ? [[r[0] + 8.5, R0 - 0.3, 1.6, 2.4], [r[0] - 12.5, L0 + 0.5, 1.2, 2]] : [[r[0] - 7.5, L0 - 0.8, 1.6, 2.6], [r[0] + 12, R0 + 0.4, 1.2, 2]];
    for (const [x, y, wd, ht] of flaps) {
      k.add({ type: 'poly', name: 'cap-flap', underlay: true, mat: c, shade: 'flat', band: 1, pts: [[x - wd, y], [x + wd, y], [x + wd * 0.3, y + ht], [x - wd * 0.2, y + ht * 0.7]] }, depth(0) + 0.6);
    }
    // mould blotches and pale spore warts on the cap (more of the top shows from behind)
    const blot = k.back
      ? [[-5, -5.5, 2.4, 1.4], [5.5, -3, 2, 1.2], [-1, -1.5, 1.6, 1]]
      : [[-6, -4.5, 2.2, 1.3], [4.5, -6, 1.8, 1.1], [7, -3, 1.5, 1]];
    blot.forEach(([dx, dy, rx, ry], i) => {
      decal('mould', 'cap', 'grass', { type: 'ellipse', cx: r[0] + dx, cy: r[1] + dy, rx, ry }, 1);
      decal('rot', 'cap', c, { type: 'rect', x: Math.round(r[0] + dx + (i % 2 ? -0.5 : 0.5)), y: Math.round(r[1] + dy), w: 1, h: 1 }, 2);
    });
    const warts = k.back ? [[0, -7.5], [-8, -3.5], [8.5, -2.5], [2.5, -4.5], [-3.5, -3]] : [[-1, -7.5], [-9.5, -1.5], [1.5, -3.5], [10, -3.5], [-3, -1]];
    for (const [dx, dy] of warts) decal('spore-wart', 'cap', c, { type: 'rect', x: Math.round(r[0] + dx), y: Math.round(r[1] + dy), w: 1, h: 1 }, 0);
    // the maw: a toothed vertical slit splitting the stalk's front under the gills; it gapes in the attack
    if (!k.back) {
      const m = at(2.2 + lean * 0.25, -0.5, 6), hw = 0.9 + P.open * 1.3, hh = 1.9 + P.open * 0.6;
      decal('maw', 'stalk', 'accent', { type: 'ellipse', cx: m[0], cy: m[1], rx: hw, ry: hh }, 2);
      const tx = Math.round(m[0]);
      for (const [dx, dy] of [[-1, -1], [-1, 1]]) decal('teeth', 'stalk', c, { type: 'rect', x: tx + dx + (P.open > 0.5 ? -1 : 0), y: Math.round(m[1] + dy), w: 1, h: 1 }, 0);
      for (const [dx, dy] of [[1, 0]]) decal('teeth', 'stalk', c, { type: 'rect', x: tx + dx + (P.open > 0.5 ? 1 : 0), y: Math.round(m[1] + dy), w: 1, h: 1 }, 0);
    } else {
      // from behind, a dark rot seam runs down the stalk
      const a = pt(10.5 - sag, 0.5), bb = pt(4.5, -0.5);
      decal('rot-seam', 'stalk', c, { type: 'poly', pts: [[a[0] - 0.5, a[1]], [a[0] + 0.6, a[1]], [bb[0] + 0.8, bb[1]], [bb[0] - 0.4, bb[1]]] }, 2);
    }
    // spores puffed out in front of the dipped rim at contact, in a pale sickly tone
    if (P.open >= 1) {
      const p = at(lean + 9, 0, 9);
      for (const [dx, dy, rr] of [[0, 0, 2.2], [-2.5, 2, 1.6], [2, 2.5, 1.5]]) k.add({ type: 'circle', name: 'spores', cx: p[0] + dx, cy: p[1] + dy, r: rr, mat: 'grass', shade: 'flat', band: 0 }, 100);
    }
  }, { ground: GROUND, proc });
}
export const anchors = ctx => groundAnchors(ctx, { head: [0, 0, 18], hand: [3, 0, 10] }, { ground: GROUND });
