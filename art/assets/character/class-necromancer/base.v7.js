// base.v7: the same source as base.v6, recorded under Robert's choice (2026-11-26 14:40 UTC: Robert chose 'Approve 6, keep old sorcerer' on the wave 4 card: ship base.v6).
// class-necromancer base.v6 (x1, DECORATED) — from base.v5, whose shape Robert approved (2026-11-21); the outline is
// kept, this pass only decorates inside it, after the reviewer notes on the shape draft:
// - the staff is a pale wood shaft (wood ramp, cylinder-shaded) with its own ink line against the robe, to the ground,
//   so the skull reads as the staff's head and not a second head;
// - the bone pauldron is dulled to a mid step (hair ramp, the dull bone), so only the skull is bright up there;
// - the ragged hem gets dark notches cut up into the fill above each notch of the hem;
// - the robe's shadow side (away from the light) widens toward the hem, so it reads as flaring, not a box;
// - small details: a rope belt at the waist, the skull shaded with its jaw shadow and nose pit, and a light material
//   noise and rim light on the robe (proc layers). No glow, no accent colours.
// base.v5 header (u1, shape draft, from base.v4, Robert's art redo note, wave 4):
// "Its own caster silhouette: deep cowl over the face, ragged tattered hem, a bone pauldron, a tall skull-topped staff;
// no glow." Silhouette and form only, flat materials, no proc layers, no finish, no decals; same shared player body
// (person.v1), frame, anchor and states as base.v4.
// - the pointed hood becomes a deep cowl: a lower, rounder crown whose brim juts forward (toward the turned face) and
//   droops over a fully dark face opening; the two accent eyes are gone (no glow). From behind the crown bulges back
//   and its tail falls down the back, so the back views keep their own outline.
// - the smooth flared hem becomes a ragged, tattered one: irregular points and notches (cut differently at the back).
// - a bone pauldron (a domed pale cap with two tines) sits over the left (off-hand) shoulder.
// - the staff is taller (the skull head rides above the cowl) and is the one held item: the book is dropped, the left
//   hand hangs open at the side, so no caster in the lineup shares this outline.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-necromancer', pass: 'x1', notes: 'decorated: deep cowl over a dark face, ragged tattered hem, bone pauldron on the left shoulder, tall skull-topped staff, no glow', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, L, R, back } = k;
    const P = (dx, y) => `${cx + X(dx)} ${y}`;
    // the robe: tapered from the shoulders, flared to a ragged hem of uneven points and notches (straight cuts, no smoothing)
    const hem = back
      ? [[-8.6, 38.6], [-6.8, 34.4], [-5.4, 38.4], [-3.2, 35], [-1.4, 38.6], [0.6, 34.2], [2.6, 38.4], [4.4, 35.4], [6.2, 38.6], [7, 35.8], [8.8, 38.2]]
      : [[-8.4, 38.6], [-7.2, 35.6], [-5.6, 38.4], [-3.6, 34.4], [-2, 38.6], [0.2, 35.2], [1.8, 38.4], [3.8, 34.2], [5.6, 38.6], [7, 35], [8.6, 38.2]];
    const left = [[0, shoulder - Y(1)], [-3.8, shoulder], [-4.3, shoulder + Y(3)], [-4.7, waist], [-6.8, foot - Y(5)]];
    const right = [[6.8, foot - Y(5)], [4.7, waist], [4.3, shoulder + Y(3)], [3.8, shoulder]];
    const pts = [...left, ...hem.map(([dx, y]) => [dx, Y(y)]), ...right];
    const robeD = `M${pts.map(([dx, y]) => P(dx, y)).join(' L')} Z`;
    k.add({ type: 'path', name: 'robe', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: robeD });
    // the ragged hem: dark notches cut up into the fill above each notch of the hem
    const notches = hem.filter((p, i) => i > 0 && i < hem.length - 1 && p[1] < 36);
    // the flare: the side away from the light falls into shadow, widening toward the hem (clipped to the robe)
    k.add({ type: 'group', name: 'robe-shade', clip: { type: 'path', d: robeD }, children: [
      ...notches.map(([dx, y]) => ({ type: 'poly', name: 'hem-notch', color: 'leather.2', pts: [[cx + X(dx - 1.1), Y(y + 1)], [cx + X(dx), Y(y - 2.4)], [cx + X(dx + 1.1), Y(y + 1)]] })),
      { type: 'poly', name: 'robe-shadow', color: 'leather.2', pts: [[cx + X(3), shoulder + Y(2)], [cx + X(9), shoulder + Y(2)], [cx + X(9), Y(40)], [cx + X(4.4), Y(40)], [cx + X(3.4), waist]] },
    ] });
    // fold lines from the waist toward the hem's points (form, not decoration)
    for (const [x0, x1] of [[-1.8, -5.8], [0.4, 0], [2.2, 5.8]]) {
      k.add({ type: 'tube', name: 'fold', color: 'leather.2', w: X(1), d: `M${P(x0, waist - Y(1))} Q${P((x0 + x1) / 2 + (x1 < x0 ? -0.6 : 0.6), (waist + foot) / 2)} ${P(x1, foot - Y(3.2))}` });
    }
    // the rope belt, a knotted cord whose ends hang on the off side
    k.add({ type: 'tube', name: 'rope-belt', color: 'hair.1', w: 1, d: `M${P(-4.4, waist)} Q${P(0, waist + Y(0.8))} ${P(4.4, waist)}` });
    k.add({ type: 'tube', name: 'rope-end', color: 'hair.1', w: 1, d: `M${P(2.2, waist + Y(0.4))} L${P(2.6, waist + Y(4))}` });
    // the deep cowl: from the front the brim juts toward the turned face and droops over it; from behind the crown
    // bulges back and a tail falls down the back
    const cowl = back
      ? [[-4.6, shoulder + Y(1.4)], [-5, headY], [-3.6, headY - Y(3.4)], [0.6, headY - Y(5)], [4.6, headY - Y(3.6)], [6, headY - Y(0.6)], [5.4, shoulder + Y(1.4)], [0.4, shoulder + Y(2.4)]]
      : [[-5.2, shoulder + Y(1.4)], [-6.4, headY + Y(2.6)], [-6, headY - Y(2)], [-1.4, headY - Y(5)], [3.6, headY - Y(3.8)], [5, headY], [5, shoulder + Y(1.4)], [0, shoulder + Y(2.4)]];
    k.add({ type: 'path', name: 'cowl', underlay: true, mat: pal.leather, shade: 'flat', band: 1, d: k.smooth(cowl.map(([dx, y]) => [cx + X(dx), y])) });
    k.front(() => {
      // the face is lost in the cowl: one dark opening, set toward the turned side, under the drooping brim
      k.add({ type: 'path', name: 'cowl-shadow', color: 'outline', d: k.smooth([[cx - X(4.6), headY - Y(1.6)], [cx - X(1.6), headY - Y(2.4)], [cx + X(1.6), headY - Y(1.4)], [cx + X(1.8), headY + Y(3)], [cx - X(0.8), headY + Y(5)], [cx - X(3.6), headY + Y(3.6)], [cx - X(4.8), headY + Y(1.2)]]) });
    });
    k.rear(() => {
      k.add({ type: 'path', name: 'cowl-tail', mat: pal.leather, shade: 'flat', band: 1, d: k.smooth([[cx - X(2.4), shoulder], [cx + X(2.8), shoulder], [cx + X(1.6), shoulder + Y(4)], [cx + X(0.4), shoulder + Y(6.4)], [cx - X(0.8), shoulder + Y(3.6)]]) });
    });
    k.main(() => {
      // the tall staff, the skull head riding above the cowl
      k.add({ type: 'tube', name: 'staff', underlay: true, mat: pal.hair, shade: 'cyl', pts: [[L, foot - Y(1)], [L + X(0.5), waist], [L - X(0.5), headY - Y(1)]], w: X(1.3), w1: X(1) });
      const sx = L - X(0.5), sy = headY - Y(3), r = Math.round, c = r(sx) - 1;
      k.add({ type: 'ellipse', name: 'skull', underlay: true, cx: c + 0.5, cy: r(sy) + 0.5, rx: 2.6, ry: 2.4, mat: pal.skin, shade: 'flat', band: 0 });
      k.add({ type: 'rect', name: 'skull-jaw', underlay: true, x: c - 1, y: r(sy) + 2, w: 3, h: 2, mat: pal.skin, shade: 'flat', band: 0 });
      k.add({ type: 'rect', name: 'skull-shade', x: c + 1, y: r(sy) + 2, w: 1, h: 2, color: 'skin.1' });
      k.add({ type: 'rect', name: 'nose-pit', x: c, y: r(sy) + 2, w: 1, h: 1, color: 'outline' });
      for (const dx of [-1, 1]) k.add({ type: 'rect', name: 'socket', x: c + dx - 0.2, y: r(sy) - 0.2, w: 1.4, h: 1.4, color: 'outline' });
      k.arm(-1, pal.leather, L + X(1), waist - Y(3), { r: 1.5 });
    });
    k.off(() => {
      // no book: the left hand hangs open at the side, a little away from the robe
      k.arm(1, pal.leather, R - X(2.4), waist + Y(1.5), { r: 1.5 });
    });
    // the bone pauldron over the left shoulder: a domed pale cap, two tines, a plate line
    k.add({ type: 'path', name: 'pauldron', underlay: true, mat: pal.hair, shade: 'flat', band: 1, d: k.smooth([[cx + X(2.4), shoulder - Y(0.6)], [cx + X(5.4), shoulder - Y(2)], [cx + X(8), shoulder - Y(0.2)], [cx + X(8.4), shoulder + Y(2.6)], [cx + X(6.2), shoulder + Y(3.4)], [cx + X(3.2), shoulder + Y(2.4)]]) });
    for (const [bx, tx, ty] of [[4.4, 4.6, -4.4], [6.6, 8.4, -3.2]]) {
      k.add({ type: 'poly', name: 'tine', underlay: true, mat: pal.hair, shade: 'flat', band: 0, pts: [[cx + X(bx - 0.9), shoulder - Y(0.8)], [cx + X(tx), shoulder + Y(ty)], [cx + X(bx + 0.9), shoulder - Y(0.4)]] });
    }
    k.add({ type: 'tube', name: 'plate-line', color: 'hair.0', w: X(0.6), d: `M${P(3.4, shoulder + Y(1.2))} Q${P(5.8, shoulder - Y(0.2))} ${P(8, shoulder + Y(1.4))}` });
  }, { proc: p => p.add('materialNoise', { part: 'robe', amount: 0.12 }).add('rimLight', { part: 'robe', side: 'left' }).add('rimLight', { part: 'cowl', side: 'left' }) });
}
// the face is shadow: the finish paints nothing there
export const anchors = ctx => personAnchors(ctx, { face: false, hand: L => [L.L + L.X(1), L.waist - L.Y(3)] });
