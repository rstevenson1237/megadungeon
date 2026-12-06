// class-priest base.v6 (u1, from base.v3, SHAPE DRAFT) — Robert's redo note (2026-11-21, wave 4): "A flowing robe with
// a tapered hem, not the straight striped box; a low mitre-like cap, mace and holy symbol; no glow." Silhouette and form
// only (flat materials, no decoration, no stole stripes): a long alb that narrows a little to its hem, under a chasuble
// that hangs from the shoulders to a rounded point at the knee in front (a round, lower back panel from behind); both
// hems sway with the step. The tall mitre becomes a low two-lobed cap on a band; the shield goes, the off hand raises a
// sun-disc holy symbol on a short rod beside the head; the right hand holds the flanged mace out at shoulder height. A neck shows between chin and
// collar; the robe is drawn turned (the near, viewer's-left side fuller) for the 3/4 view. No glow anywhere.
// class-priest base.v3 (r3, from base.v2) — the n/w back views show a hood/hair mass, the stole's back a band.
// class-priest base.v2 (r2, from base.v1) — the vestment tapers at the waist and flares at the hem.
// base.v1 (r1) — the Priest on the shared player body (art/lib/person.v1.js).
import { person, personAnchors } from '../../../lib/person.v1.js';
export const meta = { brief: 'class-priest', pass: 'u1', notes: 'shape draft: low two-lobed cap, alb under a pointed chasuble, mace, raised sun-disc holy symbol', mirror: false };

export function render(ctx) {
  return person(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, knee, L, R, P, back } = k;
    // the 3/4 turn: the near side (viewer's left) a little fuller than the far side; the hem sways with the step
    const near = 1.08, far = 0.92, sway = X((P.feet[0] - P.feet[1]) * 0.4);
    const asym = side => k.smooth([
      ...side.map(([dx, y, sw = 0]) => [cx + X(dx) * far + sw * sway, y]),
      ...side.slice().reverse().map(([dx, y, sw = 0]) => [cx - X(dx) * near + sw * sway, y]),
    ]);
    k.boots(pal.leather);
    // the alb: from the shoulders to the ankles, narrowing a little to its hem
    k.add({ type: 'path', name: 'alb', underlay: true, mat: pal.cloth, shade: 'flat', band: 0, round: X(2), d: asym([[0, shoulder - Y(0.5)], [4.4, shoulder], [3.8, waist], [5.6, knee + Y(2.5), 0.6], [4.6, foot - Y(1.4), 1], [3.2, foot - Y(0.6), 1], [0, foot - Y(0.4), 1]]) });
    if (!back) {
      // the chasuble from the front: over the shoulders, falling to a rounded point at the knee
      k.add({ type: 'path', name: 'chasuble', underlay: true, mat: pal.cloth, shade: 'normal', round: X(2), d: asym([[0, shoulder + Y(0.6)], [2, shoulder - Y(0.6)], [5.2, shoulder + Y(0.4)], [5.6, shoulder + Y(3)], [5.4, waist, 0.3], [3.6, knee - Y(1.5), 0.7], [0, knee + Y(1.2), 1]]) });
    } else {
      // from behind: a broader back panel with a round hem lower down, and the cap's two lappets down the nape
      k.add({ type: 'path', name: 'chasuble-back', underlay: true, mat: pal.cloth, shade: 'normal', round: X(2), d: asym([[0, shoulder - Y(0.8)], [5.4, shoulder + Y(0.2)], [5.8, shoulder + Y(3)], [4.8, waist, 0.3], [4.2, knee - Y(0.5), 0.7], [0, knee + Y(2.6), 1]]) });
      for (const dx of [-1.2, 1.2]) k.add({ type: 'rect', name: 'lappet', x: Math.round(cx + X(dx) - X(0.6)), y: Math.round(headY + Y(2)), w: Math.round(X(1.2)), h: Math.round(Y(4.5)), mat: pal.accent, shade: 'flat', band: 1 });
    }
    k.neck();
    k.head(headY, { wide: 3.5, crown: 4.4, jaw: 2.2, chin: 4, point: 0, eyes: 1.8, hair: pal.cloth.slice(1), ears: !back });
    // the low cap: a band round the brow and two shallow lobes over it with a notch between them
    k.add({ type: 'path', name: 'cap', underlay: true, mat: pal.cloth, shade: 'normal', round: X(1), d: k.smooth([[cx, headY - Y(3.5)], [cx - X(0.6), headY - Y(4.4)], [cx - X(2), headY - Y(5.2)], [cx - X(3.9), headY - Y(4)], [cx - X(3.9), headY - Y(1.6)], [cx + X(3.9), headY - Y(1.6)], [cx + X(3.9), headY - Y(4)], [cx + X(2), headY - Y(5.2)], [cx + X(0.6), headY - Y(4.4)]]) });
    k.add({ type: 'rect', name: 'cap-band', x: Math.round(cx - X(3.8)), y: Math.round(headY - Y(2.6)), w: Math.round(X(7.6)), h: 1, mat: pal.accent, shade: 'flat', band: 1 });
    k.off(() => {
      // the holy symbol raised beside the head: hand at the shoulder, a short rod, a sun disc on top
      const hx = R - X(1), hy = shoulder + Y(0.5);
      k.arm(1, pal.cloth, hx, hy);
      k.pole(pal.metal, hx, hy + Y(0.6), hx + X(0.4), hy - Y(4), 0.45, 'symbol-rod');
      k.add({ type: 'circle', name: 'holy-symbol', cx: hx + X(0.5), cy: hy - Y(5.6), r: X(2), mat: pal.metal, shade: 'sphere', underlay: true });
    });
    k.main(() => {
      k.arm(-1, pal.cloth, L + X(1.5), waist - Y(2));
      k.pole(pal.leather, L + X(1.5), waist - Y(0.6), L - X(3.4), shoulder + Y(1.5), 0.6, 'haft');
      // a flanged mace head: a round core with two flanges out to the sides
      k.add({ type: 'ellipse', name: 'mace-head', cx: L - X(3.9), cy: shoulder - Y(0.2), rx: X(1.8), ry: Y(2.1), mat: pal.metal, shade: 'sphere', underlay: true });
      k.add({ type: 'rect', name: 'mace-flange', x: Math.round(L - X(6.2)), y: Math.round(shoulder - Y(0.8)), w: Math.round(X(4.6)), h: Math.round(Y(1.2)), mat: pal.metal, shade: 'flat', band: 1, underlay: true });
    });
  });
}
export const anchors = ctx => personAnchors(ctx, { eyes: 1.8, hand: L => [L.L + L.X(1.5), L.waist - L.Y(2)] });
