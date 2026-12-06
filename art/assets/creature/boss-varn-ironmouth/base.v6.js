// boss-varn-ironmouth base.v6 (u1, from base.v5) — SHAPE DRAFT for the owner's redo (Robert, wave 8: "Thick legs and a
// hulking torso instead of stilt legs under a boxy torso; a bigger head and a clear iron jaw"). Silhouette and form only:
// flat materials, no proc layers (but the rig's ground shadow), no decals, no finish. The one change is the body's shape:
// - thick legs: short, bowed dwarf legs, each a heavy thigh tapering to a knee (a knee cap that reads) and a shin
//   tapering to the ankle, set wide over the iron-shod boots, which stay on the pivot row (ground anchor unchanged);
// - a hulking torso: a hunched, curved mass (sloped trapezius, high round shoulder humps under the pauldrons, a deep
//   chest swelling into a round belly, pinched at the belt) instead of the barrel box, wider than half his height;
// - arms that taper: a thick upper arm, a round elbow, a narrower wrist and a big fist;
// - a bigger head sunk low between the shoulders, and a clear iron jaw: a broad jutting iron jaw-plate wider than the
//   face, its corners showing past the cheeks (also from behind), the rust beard hanging from under it to the belly;
// - a 3/4 turn in the drawn facings (s and w; e and n are their mirrors): the head, jaw and beard turn toward the
//   heading and the near shoulder is the bigger one.
// Kept from v5: the horned helm, the maul held clear at his side and its swing (attack arc), the 64 x 80 frame, the
// animation contract and the cloth body ramp (recolour). Planned for the decoration pass: padded-coat cloth shading,
// rivets on the jaw-plate, beard braids, the maul's bands.
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'boss-varn-ironmouth', pass: 'u1', notes: 'shape draft: thick bowed legs, hulking hunched torso, big head with a jutting iron jaw-plate, 3/4 turn; flat materials', mirror: false, recolour: 'cloth' };
const H = 2.4;
export function render(ctx) {
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, foot, P } = k, fy = n => foot - Y(n), back = k.back;
    const up = waist - fy(13); // the pose's bob, carried by everything above the hips
    const by = n => fy(n) + up;
    const tw = -X(1.2); // the 3/4 turn: head, jaw and chest turn toward the heading (screen left)
    const flat = (band = 1) => ({ shade: 'flat', band });
    const headY = by(23.4);
    const sq = Math.max(1, Math.round(k.u));

    // ---- arms: thick upper arm, round elbow, narrower wrist, big fist
    const arm = (sh, el, hd, s = 1, put = k.add) => {
      put({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, ...flat(1), a: sh, b: el, r: X(2.3 * s), r1: X(1.8 * s) });
      put({ type: 'circle', name: 'elbow', cx: el[0], cy: el[1], r: X(1.8 * s), mat: pal.cloth, ...flat(1) });
      put({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, ...flat(1), a: el, b: hd, r: X(1.8 * s), r1: X(1.2 * s) });
      put({ type: 'circle', name: 'hand', cx: hd[0], cy: hd[1], r: X(1.8), mat: pal.skin, ...flat(1) });
    };
    // ---- the maul: the haft held out at his side, its head high on a gap of background. Its own swing (not the rig's
    // main-hand turn, which carried it across his face): each attack frame places the fist and tilts the maul about it
    // (cocked back high, swept out level at the hip, smashed down to the ground ahead, recovering), the arm following.
    // Built once; from behind it is drawn first, behind the body.
    const near = 1.08, far = 0.93, ox = cx + tw * 0.4;
    const hs = back ? 1 : -1; // the maul's side: his right hand, screen left from the front and screen right from behind
    const SWING = [[-8, 15, -40], [-6, 12, -95], [-5, 14, -130], [-5, 14, -115]]; // fist [dx, height] and the tilt
    const maul = () => {
      const sh = [ox + hs * X(7.5 * (back ? near : far)), by(17.6)], list = [], put = n => list.push(n);
      const atk = k.state === 'attack' ? SWING[k.frame % 4] : null;
      const hd = atk ? [ox - hs * X(atk[0]), by(atk[1])] : [cx + hs * X(13.2), by(12.2)];
      const tilt = -hs * (atk ? atk[2] : -8 + (k.state === 'walk' ? P.main * 0.3 : 0));
      const el = [(sh[0] + hd[0]) / 2 + hs * X(1.6), (sh[1] + hd[1]) / 2 + Y(1)];
      const [mx, my] = hd, u = n => my - Y(n); // along the haft, up from the fist
      const m = [
        { type: 'capsule', name: 'haft', underlay: true, mat: pal.leather, ...flat(1), a: [mx, u(-4)], b: [mx, u(10)], r: X(1) },
        { type: 'path', name: 'maul-head', underlay: true, mat: pal.metal, ...flat(1), d: k.smooth([
          [mx - X(5.2), u(9.8)], [mx + X(5.2), u(9.8)], [mx + X(5.6), u(12.8)], [mx + X(5.2), u(15.8)],
          [mx - X(5.2), u(15.8)], [mx - X(5.6), u(12.8)]]) },
      ];
      put({ type: 'group', name: 'maul', rotate: tilt, origin: hd, children: m });
      arm(sh, el, hd, far, put);
      return { type: 'group', name: 'main-hand', children: list };
    };
    if (back) k.add(maul());

    // ---- legs: heavy thighs tapering to a knee, shins tapering to the ankle, bowed out over iron-shod boots
    P.feet.forEach((dy, i) => {
      const sd = i ? 1 : -1, lift = dy * sq;
      const hip = [cx + sd * X(2.6), by(9.6)], knee = [baseCx + sd * X(3.9), fy(5) + lift * 0.6], ank = [baseCx + sd * X(3.5), fy(1.6) + lift];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.leather, ...flat(1), a: hip, b: knee, r: X(2.9), r1: X(2.2) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.leather, ...flat(1), a: knee, b: ank, r: X(2.1), r1: X(1.5) });
      k.add({ type: 'circle', name: 'knee', underlay: true, cx: knee[0] + sd * X(0.5), cy: knee[1], r: X(1.6), mat: pal.leather, ...flat(2) });
      k.add({ type: 'ellipse', name: 'boot', underlay: true, cx: baseCx + sd * X(3.8), cy: foot + Y(0.5) + lift, rx: X(2.5), ry: Y(1.4), mat: pal.metal, ...flat(1) });
    });

    // ---- the hulking torso: hunched, sloped traps, round shoulder humps, a deep chest into a round belly, pinched belt
    const side = [[2.4, 20.8], [5.4, 20.4], [8.1, 18.8], [7.6, 16.2], [7.3, 13.6], [6.4, 11.1], [5, 9.4]];
    const torso = [
      ...side.map(([dx, y]) => [ox + X(dx * near), by(y)]),
      [ox, by(8.8)],
      ...side.slice().reverse().map(([dx, y]) => [ox - X(dx * far), by(y)]),
    ];
    if (back) k.add({ type: 'capsule', name: 'neck', underlay: true, mat: pal.cloth, ...flat(2), a: [ox, by(19.6)], b: [ox, headY + Y(1)], r: X(2.6) });
    k.add({ type: 'path', name: 'torso', underlay: true, mat: pal.cloth, ...flat(1), round: X(2.4), d: k.smooth(torso) });
    k.add({ type: 'path', name: 'belt', underlay: true, mat: pal.leather, ...flat(2), d: k.smooth([[ox - X(5.4 * far), by(10.4)], [ox, by(10.8)], [ox + X(5.4 * near), by(10.4)], [ox + X(5.1 * near), by(8.9)], [ox, by(8.5)], [ox - X(5.1 * far), by(8.9)]]) });
    // pauldrons on the shoulder humps (the near one bigger)
    for (const [sd, s] of [[1, near], [-1, far]]) k.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: ox + sd * X(7.5 * s), cy: by(19), rx: X(3 * s), ry: Y(2.2), mat: pal.metal, ...flat(1) });

    // the off arm hangs at his other side, swinging a little with the step
    const offArm = [], os = -hs, oS = back ? far : near, osh = [ox + os * X(7.5 * oS), by(17.6)];
    arm(osh, [ox + os * X(9.8), by(13.4)], [ox + os * X(9.1), by(9.6)], oS, n => offArm.push(n));
    k.add({ type: 'group', name: 'off-hand', rotate: -os * P.off, origin: osh, children: offArm });

    // ---- the big head, sunk low between the shoulders, under a horned iron helm
    const hx = cx + tw, hw = 5.2;
    const jaw = () => k.add({ type: 'path', name: 'jaw-plate', underlay: true, mat: pal.metal, ...flat(2), d: k.smooth([
      [hx - X(hw + 0.4), headY + Y(1.4)], [hx + X(hw + 0.4), headY + Y(1.4)], [hx + X(hw + 1.2), headY + Y(3.4)],
      [hx + X(3.4), headY + Y(5.2)], [hx - X(3.4), headY + Y(5.2)], [hx - X(hw + 1.2), headY + Y(3.4)]]) });
    if (back) jaw(); // from behind its corners show past the head
    k.add({ type: 'path', name: 'head', underlay: true, mat: back ? pal.hair : pal.skin, ...flat(1), d: k.smooth([
      [hx, headY - Y(4.4)], [hx + X(hw), headY - Y(3.4)], [hx + X(hw), headY + Y(1.8)], [hx + X(3), headY + Y(3.6)],
      [hx - X(3), headY + Y(3.6)], [hx - X(hw), headY + Y(1.8)], [hx - X(hw), headY - Y(3.4)]]) });
    if (back) k.add({ type: 'tube', name: 'braid', underlay: true, mat: pal.hair, ...flat(1), pts: [[hx, headY + Y(2)], [hx + X(0.4), by(16.5)], [hx, by(13.5)]], w: X(2.4), w1: X(1.2) });
    k.front(() => {
      // the rust beard hangs from under the jaw-plate to the belly, then the jutting iron jaw over it
      k.add({ type: 'path', name: 'beard', underlay: true, mat: pal.accent, ...flat(1), d: k.smooth([
        [hx - X(4.6), headY + Y(3.4)], [hx + X(4.6), headY + Y(3.4)], [hx + X(3.8), by(15.2)], [hx + X(0.4), by(10.8)], [hx - X(3.6), by(15.2)]]) });
      jaw();
    });
    // the horned helm: an iron dome down to the brow, horns swept out and up (longer from behind)
    const hl = back ? 1.15 : 1;
    k.add({ type: 'path', name: 'helm', underlay: true, mat: pal.metal, ...flat(1), d: k.smooth([
      [hx - X(hw + 0.5), headY - Y(0.9)], [hx - X(hw + 0.3), headY - Y(3.4)], [hx, headY - Y(5.3)], [hx + X(hw + 0.3), headY - Y(3.4)],
      [hx + X(hw + 0.5), headY - Y(0.9)], [hx + X(2), headY - Y(1.4)], [hx - X(2), headY - Y(1.4)]]) });
    for (const sd of [-1, 1]) k.add({ type: 'path', name: 'horn', underlay: true, mat: pal.hair, ...flat(0), d: k.smooth([
      [hx + sd * X(hw), headY - Y(2)], [hx + sd * X(hw + 2.4 * hl), headY - Y(2.8)], [hx + sd * X(hw + 2.6 * hl), headY - Y(5.6 * hl)],
      [hx + sd * X(hw + 1.2), headY - Y(4.2)], [hx + sd * X(hw - 1.2), headY - Y(3.6)]]) });

    // the eyes under the helm's brow, between brow and jaw
    k.front(() => { for (const e of [-1.9, 1.9]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + X(e) - sq), y: Math.round(headY - Y(0.4)), w: 2 * sq, h: sq, color: 'outline' }); });

    if (!back) k.add(maul());
  }, { height: H });
}
export const anchors = ctx => bipedAnchors(ctx, { height: H, headDy: 3.1, eyes: 1.9, hand: L => [L.cx + (L.back ? 1 : -1) * L.X(13.2), L.foot - L.Y(12.2)] });
