// class-sorcerer base.v6 (u1, from base.v3, the version the user saw) — SHAPE DRAFT for Robert's art redo, wave 4:
// "Its own caster silhouette: bareheaded with wild swept hair, sleeveless tunic and sash, no hood; the only caster
// with a glow, small and dimmer, in both hands." The robe, spiked collar, dagger and big haloed orb are gone. Now: a
// bare head under a wild mane swept back and up in flame-like locks (one-sided, not horns), a neck, a sleeveless
// knee-length tunic with bare arms bent at the elbow, a sash at the waist with its tail at one hip, trousered legs
// with knees and boots, and a small dim glow (accent's light step: the character palette has no glow ramp) cupped in each hand. From behind the mane falls to
// the nape and the sash tail hangs on the other side, so the back facings read apart. Flat materials, no proc
// layers (only the shared body's ground shadow), no finish. Same body (person.v1), frame, pivot and contract.
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-sorcerer', pass: 'u1', notes: 'shape draft: bare head, wild swept hair, sleeveless tunic and sash, a small glow in both hands', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, shoulder, headY, foot, knee, L, R, back } = k;
    const flat = { shade: 'flat', band: 1 };
    // legs with knees under the tunic's hem, boots
    k.legs(pal.leather, 2.2, 1.5);
    k.boots(pal.leather);
    // the knees: a small bulge where the hem ends, so the leg's bend reads
    k.P.feet.forEach((dy, i) => k.add({ type: 'ellipse', name: 'knee', underlay: true, cx: baseCx + (i ? 1 : -1) * X(2.1), cy: knee + dy / 2, rx: X(1.5), ry: Y(1.3), mat: pal.leather, ...flat }));
    k.neck();
    // the sleeveless tunic: narrow at the shoulders (bare shoulder caps show), in at the waist, a short flare to above the knee
    k.shape('tunic', pal.accent, [[0, shoulder - Y(0.6)], [3.6, shoulder - Y(0.2)], [4.2, shoulder + Y(2.5)], [3.4, waist - Y(1.5)], [3.6, waist + Y(1)], [5, knee - Y(2)], [4.4, knee - Y(0.8)], [0, knee - Y(1.2)]], flat);
    // the sash: a band round the waist, its knot and tail at one hip (the viewer's right in front, left from behind)
    const sx = back ? -1 : 1;
    k.add({ type: 'path', name: 'sash', underlay: true, mat: pal.cloth, ...flat, d: k.smooth([[cx - X(3.9), waist - Y(1.2)], [cx + X(3.9), waist - Y(1.2)], [cx + X(4), waist + Y(0.9)], [cx - X(4), waist + Y(0.9)]]) });
    k.add({ type: 'path', name: 'sash-tail', underlay: true, mat: pal.cloth, ...flat, d: k.smooth([[cx + sx * X(3), waist - Y(0.4)], [cx + sx * X(5.2), waist + Y(1)], [cx + sx * X(6), waist + Y(5.5)], [cx + sx * X(5.2), waist + Y(6)], [cx + sx * X(4.4), waist + Y(2)]]) });
    // the mane is a ragged polygon (no smoothing), so its swept locks end in points; the bare head over it
    const poly = pts => 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
    const headOpts = { ears: false, wide: 3, crown: 4.0, jaw: 1.4, chin: 4.4, point: 0.4, eyes: 1.5 };
    if (back) {
      // from behind: the mane covers the head and falls in ragged locks to the nape, flaring out to both sides
      k.head(headY, headOpts);
      k.add({ type: 'path', name: 'hair', underlay: true, mat: pal.hair, ...flat, d: poly([
        [cx - X(2.4), headY - Y(4.0)], [cx + X(2.4), headY - Y(4.0)], [cx + X(6.2), headY - Y(3)], [cx + X(4), headY - Y(1.4)],
        [cx + X(6.6), headY + Y(1.2)], [cx + X(3.6), headY + Y(1.8)], [cx + X(4.4), headY + Y(4.8)], [cx + X(1.4), headY + Y(3.6)],
        [cx, headY + Y(5.8)], [cx - X(1.4), headY + Y(3.6)], [cx - X(4.2), headY + Y(4.4)], [cx - X(3.4), headY + Y(1.6)],
        [cx - X(6), headY + Y(0.2)], [cx - X(3.8), headY - Y(1.6)], [cx - X(5.2), headY - Y(3.4)]]) });
    } else {
      // in front: a mane swept back off the brow, its locks streaming to the viewer's right (behind the turned face),
      // the bare face over it and a short swept fringe on the crown
      const hx = cx - 1;
      k.add({ type: 'path', name: 'mane', underlay: true, mat: pal.hair, ...flat, d: poly([
        [hx - X(2.8), headY - Y(2.6)], [hx - X(0.6), headY - Y(4.1)], [hx + X(3), headY - Y(4.1)], [hx + X(8), headY - Y(4.0)],
        [hx + X(4.8), headY - Y(2.4)], [hx + X(8.6), headY - Y(0.6)], [hx + X(5), headY + Y(0.8)], [hx + X(7.4), headY + Y(3.6)],
        [hx + X(3.8), headY + Y(2.6)], [hx + X(4.6), headY + Y(5.4)], [hx + X(1.6), headY + Y(2.4)], [hx, headY - Y(1)]]) });
      k.head(headY, headOpts);
      k.add({ type: 'path', name: 'fringe', mat: pal.hair, ...flat, d: poly([
        [hx - X(3.2), headY - Y(1.2)], [hx - X(2.6), headY - Y(3.6)], [hx, headY - Y(4.1)], [hx + X(3.4), headY - Y(3.8)],
        [hx + X(3.2), headY - Y(1)], [hx + X(1.6), headY - Y(2.6)], [hx - X(0.8), headY - Y(2.8)]]) });
    }
    const glow = (x, y) => k.add({ type: 'circle', name: 'glow', cx: x, cy: y, r: X(1.1), color: 'accent.0' });
    // the right hand (viewer's left): bare arm bent at the elbow, the palm held low and forward with a small glow
    k.main(() => {
      const hx = L + X(0.5), hy = waist - Y(1);
      k.arm(-1, pal.skin, hx, hy, { r: 1.3, wide: 4.2 });
      glow(hx - X(1.4), hy - Y(1.6));
    });
    // the left hand (viewer's right): bare arm bent up, the palm open at the chest with a small glow above it
    k.off(() => {
      const hx = R - X(0.5), hy = shoulder + Y(1);
      k.arm(1, pal.skin, hx, hy, { r: 1.3, wide: 4.2 });
      glow(hx + X(0.6), hy - Y(2.2));
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.5, hand: L => [L.L + L.X(0.5), L.waist - L.Y(1)] });
