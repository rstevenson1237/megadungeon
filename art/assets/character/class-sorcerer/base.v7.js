// class-sorcerer base.v7 (x1, DECORATED) — from base.v6, whose shape Robert approved (2026-11-21 23:46 UTC); the outline
// is kept, this pass only decorates inside it, after the reviewer notes on the shape draft:
// - the hair no longer reads as a flat-topped hat: on the flat mid-step mane and fringe, 3 lighter
//   locks sweep across the crown to the trailing side, with dark partings cut between them into the top edge;
// - the glow in each hand reads: a 2x2 cluster on the accent light step with one brighter (skin light) pixel, held
//   just off a palm that is shaded a step darker so the glow separates from it;
// - the tunic is tapered at the sash: dark side wedges narrow toward the sash from above and below, a lit panel down
//   the left of the chest, a dark neckline and a blue hem trim (decal), and a light material noise;
// - the face is lifted to the skin mid step with a lit brow and cheek (it was half in the head sphere's shadow);
// - the sash is shaded as a wrapped band with a knot, the legs and boots keep their cylinder/sphere shading.
// --- base.v6 header ---
// class-sorcerer base.v6 (u1, from base.v3, the version the user saw) — SHAPE DRAFT for Robert's art redo, wave 4:
// "Its own caster silhouette: bareheaded with wild swept hair, sleeveless tunic and sash, no hood; the only caster
// with a glow, small and dimmer, in both hands." The robe, spiked collar, dagger and big haloed orb are gone. Now: a
// bare head under a wild mane swept back and up in flame-like locks (one-sided, not horns), a neck, a sleeveless
// knee-length tunic with bare arms bent at the elbow, a sash at the waist with its tail at one hip, trousered legs
// with knees and boots, and a small dim glow (accent's light step: the character palette has no glow ramp) cupped in each hand. From behind the mane falls to
// the nape and the sash tail hangs on the other side, so the back facings read apart. Flat materials, no proc
// layers (only the shared body's ground shadow), no finish. Same body (person.v1), frame, pivot and contract.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-sorcerer', pass: 'x1', notes: 'decorated: bare head, wild swept hair, sleeveless tunic and sash, a small glow in both hands', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, L, R, back } = k;
    const flat = { shade: 'flat', band: 1 };
    const P = (dx, y) => `${cx + X(dx)} ${y}`;
    // legs with knees under the tunic's hem, boots (cylinder/sphere shaded by the kit)
    k.legs(pal.leather, 2.2, 1.5);
    k.boots(pal.leather);
    k.P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'knee', underlay: true, cx: baseCx + (i ? 1 : -1) * X(2.1), cy: knee + dy / 2, rx: X(1.5), ry: Y(1.3), mat: pal.leather, shade: 'sphere' }));
    k.neck();
    // the sleeveless tunic (same outline as v6), shaded lit on the left
    k.shape('tunic', pal.accent, [[0, shoulder - Y(0.6)], [3.6, shoulder - Y(0.2)], [4.2, shoulder + Y(2.5)], [3.4, waist - Y(1.5)], [3.6, waist + Y(1)], [5, knee - Y(2)], [4.4, knee - Y(0.8)], [0, knee - Y(1.2)]], flat);
    // the taper: dark wedges down both sides that narrow in to the sash and flare out again below it
    for (const s of [-1, 1]) {
      k.add({ type: 'poly', name: 'tunic-side', color: 'accent.2', pts: [[cx + s * X(4.3), shoulder + Y(2.4)], [cx + s * X(2.6), shoulder + Y(3.6)], [cx + s * X(2.4), waist - Y(1.4)], [cx + s * X(3.6), waist - Y(1)]] });
      k.add({ type: 'poly', name: 'tunic-side', color: 'accent.2', pts: [[cx + s * X(3.7), waist + Y(1)], [cx + s * X(3.1), waist + Y(1.2)], [cx + s * X(4.0), knee - Y(1.2)], [cx + s * X(5.1), knee - Y(1.6)]] });
    }
    // a lit panel down the left of the chest (light from the upper left), not the brightest step
    k.front(() => k.add({ type: 'poly', name: 'tunic-light', color: 'accent.0', pts: [[cx - X(2.4), shoulder + Y(1.2)], [cx - X(1.4), shoulder + Y(1)], [cx - X(1.4), shoulder + Y(4)], [cx - X(2.2), waist - Y(2)]] }));
    // the neckline: a short dark V under the neck
    k.front(() => k.add({ type: 'poly', name: 'neckline', color: 'accent.2', pts: [[cx - X(1.6), shoulder - Y(0.4)], [cx + X(1.6), shoulder - Y(0.4)], [cx, shoulder + Y(1.8)]] }));
    // the sash: a wrapped band, light along its top edge and dark along its bottom, its knot and tail at one hip
    const sx = back ? -1 : 1;
    k.add({ type: 'path', name: 'sash', underlay: true, mat: pal.cloth, shade: 'cyl', axis: 'x', d: k.smooth([[cx - X(3.9), waist - Y(1.2)], [cx + X(3.9), waist - Y(1.2)], [cx + X(4), waist + Y(0.9)], [cx - X(4), waist + Y(0.9)]]) });
    k.add({ type: 'path', name: 'sash-tail', underlay: true, mat: pal.cloth, ...flat, d: k.smooth([[cx + sx * X(3), waist - Y(0.4)], [cx + sx * X(5.2), waist + Y(1)], [cx + sx * X(6), waist + Y(5.5)], [cx + sx * X(5.2), waist + Y(6)], [cx + sx * X(4.4), waist + Y(2)]]) });
    k.add({ type: 'tube', name: 'sash-tail-fold', color: 'cloth.2', w: 1, d: `M${P(sx * 4.4, waist + Y(1.4))} L${P(sx * 5.3, waist + Y(5))}` });
    k.add({ type: 'ellipse', name: 'sash-knot', cx: cx + sx * X(3.4), cy: waist - Y(0.1), rx: X(0.9), ry: Y(0.8), mat: pal.cloth, shade: 'sphere' });
    // the hair: ragged polygons (no smoothing) shaded lit upper left, then lighter locks swept across the crown to the
    // trailing side, with dark partings cut between them into the top edge so it never reads as a flat hat brim
    const poly = pts => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
    const lock = (name, color, pts, w = 1, w1 = 0.6) => k.add({ type: 'tube', name, color, pts, w: X(w), w1: X(w1) });
    const headOpts = { ears: false, wide: 3, crown: 4.0, jaw: 1.4, chin: 4.4, point: 0.4, eyes: 1.5 };
    if (back) {
      k.head(headY, headOpts);
      k.add({ type: 'path', name: 'hair', underlay: true, mat: pal.hair, ...flat, d: poly([
        [cx - X(2.4), headY - Y(4.0)], [cx + X(2.4), headY - Y(4.0)], [cx + X(6.2), headY - Y(3)], [cx + X(4), headY - Y(1.4)],
        [cx + X(6.6), headY + Y(1.2)], [cx + X(3.6), headY + Y(1.8)], [cx + X(4.4), headY + Y(4.8)], [cx + X(1.4), headY + Y(3.6)],
        [cx, headY + Y(5.8)], [cx - X(1.4), headY + Y(3.6)], [cx - X(4.2), headY + Y(4.4)], [cx - X(3.4), headY + Y(1.6)],
        [cx - X(6), headY + Y(0.2)], [cx - X(3.8), headY - Y(1.6)], [cx - X(5.2), headY - Y(3.4)]]) });
      // swept locks over the crown toward one side, partings between them
      lock('lock', 'hair.0', [[cx - X(3.2), headY - Y(2.6)], [cx, headY - Y(3.6)], [cx + X(3.6), headY - Y(3.2)], [cx + X(5.4), headY - Y(2.8)]], 1, 0.5);
      lock('lock', 'hair.0', [[cx - X(2.6), headY - Y(0.8)], [cx + X(0.6), headY - Y(1.8)], [cx + X(3.6), headY - Y(0.6)], [cx + X(4.8), headY + Y(0.4)]], 1, 0.5);
      lock('parting', 'hair.2', [[cx - X(1.2), headY - Y(3.4)], [cx + X(1.6), headY - Y(2.4)], [cx + X(3.6), headY - Y(1.6)]], 0.8, 0.5);
      lock('parting', 'hair.2', [[cx + X(1.6), headY - Y(3.9)], [cx + X(2.4), headY - Y(3.1)]], 0.8, 0.5);
    } else {
      const hx = cx - 1;
      k.add({ type: 'path', name: 'mane', underlay: true, mat: pal.hair, ...flat, d: poly([
        [hx - X(2.8), headY - Y(2.6)], [hx - X(0.6), headY - Y(4.1)], [hx + X(3), headY - Y(4.1)], [hx + X(8), headY - Y(4.0)],
        [hx + X(4.8), headY - Y(2.4)], [hx + X(8.6), headY - Y(0.6)], [hx + X(5), headY + Y(0.8)], [hx + X(7.4), headY + Y(3.6)],
        [hx + X(3.8), headY + Y(2.6)], [hx + X(4.6), headY + Y(5.4)], [hx + X(1.6), headY + Y(2.4)], [hx, headY - Y(1)]]) });
      // the streaming locks behind the face: light along the upper two
      lock('lock', 'hair.0', [[hx + X(3.6), headY - Y(3.2)], [hx + X(6), headY - Y(3.4)], [hx + X(7.6), headY - Y(3.8)]], 1, 0.5);
      lock('lock', 'hair.0', [[hx + X(4.2), headY - Y(1.2)], [hx + X(6.4), headY - Y(0.6)], [hx + X(8), headY - Y(0.6)]], 0.9, 0.5);
      k.head(headY, headOpts);
      // the face lifted out of the sphere's dark side: skin mid with a lit brow and cheek, the eyes and nose redrawn
      k.add({ type: 'path', name: 'face', color: 'skin.1', d: k.smooth([[hx - X(1.8), headY - Y(1.6)], [hx + X(2.2), headY - Y(1.6)], [hx + X(2.2), headY + Y(1)], [hx + X(1), headY + Y(3.2)], [hx, headY + Y(3.6)], [hx - X(0.8), headY + Y(3)], [hx - X(1.8), headY + Y(1)]]) });
      k.add({ type: 'ellipse', name: 'face-light', cx: hx - X(1), cy: headY - Y(1), rx: X(1.2), ry: Y(0.8), color: 'skin.0' });
      k.add({ type: 'rect', name: 'cheek-light', x: Math.round(hx - X(1.1)), y: Math.round(headY + Y(1.2)), w: 1, h: 1, color: 'skin.0' });
      for (const e of [-1.5, 1.5]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + X(e)), y: Math.round(headY), w: 1, h: 1, color: 'outline' });
      k.add({ type: 'rect', name: 'nose', x: Math.round(hx), y: Math.round(headY + Y(1.4)), w: 1, h: 1, color: 'skin.2' });
      k.add({ type: 'path', name: 'fringe', mat: pal.hair, shade: 'flat', band: 1, d: poly([
        [hx - X(3.2), headY - Y(1.2)], [hx - X(2.6), headY - Y(3.6)], [hx, headY - Y(4.1)], [hx + X(3.4), headY - Y(3.8)],
        [hx + X(3.2), headY - Y(1)], [hx + X(1.6), headY - Y(2.6)], [hx - X(0.8), headY - Y(2.8)]]) });
      // three swept locks across the crown, lighter, running from the brow up and back to the trailing side
      lock('lock', 'hair.0', [[hx - X(2.6), headY - Y(2.2)], [hx - X(0.4), headY - Y(3.6)], [hx + X(2.8), headY - Y(3.7)]], 0.8, 0.4);
      lock('lock', 'hair.0', [[hx - X(1.6), headY - Y(1.4)], [hx + X(0.8), headY - Y(2.4)], [hx + X(3.2), headY - Y(2)]], 0.7, 0.4);
      // partings between the locks, cut up into the top edge
      lock('parting', 'hair.2', [[hx - X(0.6), headY - Y(2.8)], [hx + X(1.2), headY - Y(3.2)], [hx + X(2.2), headY - Y(4.1)]], 0.8, 0.5);
    }
    // a small, dim glow: a 2x2 cluster on the accent light step with one brighter pixel, just off the palm
    const glow = (x, y) => {
      k.add({ type: 'circle', name: 'glow', cx: x, cy: y, r: X(1.1), color: 'accent.0' });
      // the brighter pixel: the cluster's upper-left (lit) quarter, cut from the same circle so it never leaves it
      k.add({ type: 'intersect', name: 'glow-core', color: 'skin.0', shapes: [{ type: 'circle', cx: x, cy: y, r: X(1.1) }, { type: 'rect', x: x - X(1.6), y: y - Y(1.6), w: X(1.6), h: Y(1.6) }] });
    };
    // the palms a step darker than the lit skin, so the glow over them separates
    const palm = [pal.skin[1], pal.skin[1], pal.skin[2]];
    k.main(() => {
      const hx = L + X(0.5), hy = waist - Y(1);
      k.arm(-1, pal.skin, hx, hy, { r: 1.3, wide: 4.2, glove: palm });
      glow(hx - X(1.4), hy - Y(1.6));
    });
    k.off(() => {
      const hx = R - X(0.5), hy = shoulder + Y(1);
      k.arm(1, pal.skin, hx, hy, { r: 1.3, wide: 4.2, glove: palm });
      glow(hx + X(0.6), hy - Y(2.2));
    });
  }, {
    proc: p => p
      .add('materialNoise', { part: 'tunic', amount: 0.1 })
      // the hem trim: a band of the sash's blue along the tunic's hem, kept as a decal on the tunic
      .add('decal', { name: 'hem-trim', part: 'tunic', mat: 'cloth', band: 1, shape: { type: 'rect', x: 10, y: 28, w: 12, h: 1 } }),
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.5, hand: L => [L.L + L.X(0.5), L.waist - L.Y(1)] });
