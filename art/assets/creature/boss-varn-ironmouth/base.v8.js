// base.v8: the same source as base.v7, recorded under Robert's choice (Robert chose Approve 4, detail Gloam and Qorra on the wave 8 card (2026-12-02)).
// boss-varn-ironmouth base.v7 (x1, from base.v6) — the DECORATION pass on the shape Robert approved (base.v6, 2026-12-02),
// with the reviewers' outline notes on v6 fixed in the same pass (own 6.5, blind 6.5). Rig, 64 x 80 frame, ground anchor,
// states, frame counts and facings are unchanged.
// Outline fixes:
// - the iron jaw: a lighter metal underbite plate whose lower corners stick out past the face each side, a band of
//   face (the eyes) left open under the helm brim as the notch, two short iron fangs up from its top edge;
// - the torso is a barrel: narrow at the traps, widest at the chest, drawn in to a narrower belt, rounded pauldrons;
// - the helm about 2 px lower and the head a little narrower; the legs 2.5 px longer (the body above the hips raised)
//   with a knee break, and a gorget collar showing between beard and pauldrons;
// - the walk strides: feet 2.5 px fore and aft, the passing foot lifted 2 px with its knee forward, the rig's 1 px bob,
//   a wider off-arm swing;
// - from behind: a plain iron dome down to the nape and one rust braid below it (no dark stripe up the head);
// - the attack is an overhead smash: maul head above the helm, then down to the ground in front of the feet, the
//   front foot stepping in; the fist drawn over an iron haft (pommel showing below it); the maul head 1.5 px smaller.
// Decoration: cyl-shaded tapering limbs, a normal-shaded padded coat (light from the upper left) with a little noise and
// AO, the beard shaded with two braid tips and an iron ring, the maul's iron bands, a belt buckle decal. The cloth body
// ramp stays the recolour ramp and the largest area; the rust beard is the one bright accent.
import { biped, bipedAnchors } from '../../../lib/beast.v1.js';
export const meta = { brief: 'boss-varn-ironmouth', pass: 'x1', notes: 'decorated: light iron underbite jaw, barrel torso, longer legs with gorget, striding walk, overhead smash, braid from behind', mirror: false, recolour: 'cloth' };
const H = 2.4;
const LEG = 1.9; // extra leg length (probe units): everything above the hips is raised by it
// overhead smash, per attack frame: fist [dx toward the maul side, height above the feet] and the maul's tilt
const SWING = [[-6.5, 24.5, 12], [-7.5, 19, -62], [-6.5, 16.5, -158], [-7, 14, -112]];
export function render(ctx) {
  const decals = [];
  const proc = p => {
    p = p.add('ao', { part: ['torso'] })
      .add('materialNoise', { part: ['torso'], amount: 0.05, scale: 3, seed: ctx.variant ?? 0 });
    for (const d of decals) p = p.add('decal', d);
    return p;
  };
  return biped(ctx, k => {
    const { pal, X, Y, cx, baseCx, waist, foot, P } = k, fy = n => foot - Y(n), back = k.back;
    const up = waist - fy(13); // the pose's bob, carried by everything above the hips
    const by = n => fy(n + LEG) + up;
    const tw = -X(1.2); // the 3/4 turn: head, jaw and chest turn toward the heading (screen left)
    const flat = (band = 1) => ({ shade: 'flat', band });
    const cyl = { shade: 'cyl' };
    const headY = by(23.6);
    const sq = Math.max(1, Math.round(k.u));
    const atk = k.state === 'attack' ? SWING[k.frame % 4] : null;

    // ---- arms: thick upper arm, round elbow, narrower wrist, big fist
    const arm = (sh, el, hd, s = 1, put = k.add) => {
      put({ type: 'capsule', name: 'upper-arm', underlay: true, mat: pal.cloth, ...cyl, a: sh, b: el, r: X(2.2 * s), r1: X(1.7 * s) });
      put({ type: 'capsule', name: 'forearm', underlay: true, mat: pal.cloth, ...cyl, a: el, b: hd, r: X(1.7 * s), r1: X(1.15 * s) });
      put({ type: 'circle', name: 'hand', underlay: true, cx: hd[0], cy: hd[1], r: X(1.6), mat: pal.skin, shade: 'sphere' });
    };
    // ---- the maul: an iron haft and a banded iron head, held out at his side; the attack an overhead smash
    const near = 1.08, far = 0.93, ox = cx + tw * 0.4;
    const hs = back ? 1 : -1; // the maul's side: his right hand, screen left from the front and screen right from behind
    const maul = () => {
      const sh = [ox + hs * X(7.4 * (back ? near : far)), by(17.8)], list = [], put = n => list.push(n);
      const hd = atk ? [ox - hs * X(atk[0]), fy(atk[1]) + up] : [cx + hs * X(13), by(12.2)];
      const tilt = -hs * (atk ? atk[2] : -8 + (k.state === 'walk' ? P.main * 0.3 : 0));
      const el = atk && atk[1] > 20 ? [sh[0] + hs * X(3), sh[1] - Y(2)] : [(sh[0] + hd[0]) / 2 + hs * X(1.6), (sh[1] + hd[1]) / 2 + Y(1)];
      const [mx, my] = hd, u = n => my - Y(n); // along the haft, up from the fist
      const hw = 4.6, h0 = 9.6, h1 = 14.6, hm = (h0 + h1) / 2;
      const m = [
        { type: 'capsule', name: 'haft', underlay: true, mat: pal.metal, ...flat(2), a: [mx, u(-3.6)], b: [mx, u(h0 + 0.5)], r: X(0.75) },
        { type: 'circle', name: 'pommel', underlay: true, cx: mx, cy: u(-3.8), r: X(1), mat: pal.metal, ...flat(1) },
        { type: 'path', name: 'maul-head', underlay: true, mat: pal.metal, shade: 'linear', gain: 1, d: k.smooth([
          [mx - X(hw), u(h0)], [mx + X(hw), u(h0)], [mx + X(hw + 0.4), u(hm)], [mx + X(hw), u(h1)],
          [mx - X(hw), u(h1)], [mx - X(hw + 0.4), u(hm)]]) },
      ];
      for (const sd of [-1, 1]) m.push({ type: 'rect', name: 'maul-band', x: mx + sd * X(hw - 1.2) - X(0.55), y: u(h1) - Y(0.1), w: X(1.1), h: Y(h1 - h0) + Y(0.2), mat: pal.metal, ...flat(2) });
      put({ type: 'group', name: 'maul', rotate: tilt, origin: hd, children: m });
      arm(sh, el, hd, far, put);
      return { type: 'group', name: 'main-hand', children: list };
    };
    if (back) k.add(maul());

    // ---- legs: heavy thighs to a knee break, shins tapering to the ankle, iron-shod boots; the walk strides
    const F = { walk: [[1, -1, 0, 0], [0, 0, 0, 1], [-1, 1, 0, 0], [0, 0, 1, 0]], attack: [[0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]] };
    const fr = F[k.state] ? F[k.state][k.frame % 4] : [0, 0, 0, 0];
    [0, 1].forEach(i => {
      const sd = i ? 1 : -1, fwd = fr[i], lifted = fr[2 + i];
      const dx = -fwd * X(2.2), dy = (back ? fwd > 0 : fwd < 0) ? -sq : 0, lift = lifted ? -2 * sq : 0;
      const hip = [cx + sd * X(2.7), by(9.8)];
      const ank = [baseCx + sd * X(3.3) + dx + (lifted ? X(0.6) : 0), fy(1.6) + dy + lift];
      const knee = [(hip[0] + ank[0]) / 2 + sd * X(1.3) + dx * 0.3 - (lifted ? X(1.2) : 0), fy(6.2) + dy * 0.5 + lift * 0.6];
      k.add({ type: 'capsule', name: 'thigh', underlay: true, mat: pal.leather, ...cyl, a: hip, b: knee, r: X(2.8), r1: X(2.0) });
      k.add({ type: 'capsule', name: 'shin', underlay: true, mat: pal.leather, ...cyl, a: knee, b: ank, r: X(1.9), r1: X(1.35) });
      k.add({ type: 'circle', name: 'knee', cx: knee[0] + sd * X(0.2), cy: knee[1] - Y(0.3), r: X(1.3), mat: pal.leather, ...flat(1) });
      k.add({ type: 'ellipse', name: 'boot', underlay: true, cx: ank[0] + sd * X(0.3) - X(0.4), cy: foot + Y(0.5) + dy + lift, rx: X(2.5), ry: Y(1.4), mat: pal.metal, shade: 'sphere' });
    });

    // ---- the barrel torso: narrow at the traps, widest at the chest, drawn in to a narrower belt
    const side = [[2.8, 21.2], [5.6, 20.8], [7.3, 19.5], [7.9, 17.1], [7.6, 14.5], [6.5, 12.1], [4.6, 10.1]];
    const torso = [
      ...side.map(([dx, y]) => [ox + X(dx * near), by(y)]),
      [ox, by(9.5)],
      ...side.slice().reverse().map(([dx, y]) => [ox - X(dx * far), by(y)]),
    ];
    k.add({ type: 'path', name: 'torso', underlay: true, mat: pal.cloth, shade: 'normal', round: X(3), d: k.smooth(torso) });
    k.add({ type: 'path', name: 'belt', underlay: true, mat: pal.leather, ...flat(2), d: k.smooth([[ox - X(4.7 * far), by(10.9)], [ox, by(11.2)], [ox + X(4.7 * near), by(10.9)], [ox + X(4.4 * near), by(9.4)], [ox, by(9.1)], [ox - X(4.4 * far), by(9.4)]]) });
    if (!back) decals.push({ name: 'buckle', part: 'belt', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(ox + tw * 0.6 - X(0.8)), y: Math.round(by(10.9)), w: 2 * sq, h: 2 * sq } });
    // the gorget: an iron collar between the shoulders, under the head
    k.add({ type: 'path', name: 'gorget', underlay: true, mat: pal.metal, shade: 'linear', gain: 0.8, d: k.smooth([
      [ox + tw * 0.6 - X(5), by(20.6)], [ox + tw * 0.6, by(22)], [ox + tw * 0.6 + X(5), by(20.6)], [ox + tw * 0.6 + X(4.4), by(19.2)], [ox + tw * 0.6, by(19.8)], [ox + tw * 0.6 - X(4.4), by(19.2)]]) });
    // rounded pauldrons on the shoulders (the near one bigger)
    for (const [sd, s] of [[1, near], [-1, far]]) k.add({ type: 'ellipse', name: 'pauldron', underlay: true, cx: ox + sd * X(7.4 * s), cy: by(19.3), rx: X(3 * s), ry: Y(2.5), mat: pal.metal, shade: 'sphere' });

    // the off arm hangs at his other side, swinging against the step
    const offArm = [], os = -hs, oS = back ? far : near, osh = [ox + os * X(7.4 * oS), by(17.8)];
    arm(osh, [ox + os * X(9.6), by(13.6)], [ox + os * X(8.9), by(9.8)], oS, n => offArm.push(n));
    k.add({ type: 'group', name: 'off-hand', rotate: -os * P.off * 1.5, origin: osh, children: offArm });

    // ---- the head between the shoulders, under a horned iron helm, over a light iron underbite jaw
    const hx = cx + tw, hw = 4.6;
    const jaw = () => {
      k.add({ type: 'path', name: 'jaw-plate', underlay: true, mat: pal.metal, ...flat(1), d: k.smooth([
        [hx - X(hw - 0.8), headY + Y(2.2)], [hx + X(hw - 0.8), headY + Y(2.2)], [hx + X(hw + 1.4), headY + Y(2.4)],
        [hx + X(hw + 1.2), headY + Y(3.6)], [hx + X(2.8), headY + Y(4.5)], [hx - X(2.8), headY + Y(4.5)], [hx - X(hw + 1.2), headY + Y(3.6)],
        [hx - X(hw + 1.4), headY + Y(2.4)]]) });
      // a light top edge catching the light, the lower lip in the dark iron: a jutting underbite
      if (!back) decals.push({ name: 'jaw-edge', part: 'jaw-plate', mat: 'metal', band: 0, shape: { type: 'rect', x: Math.round(hx - X(hw + 1.4)), y: Math.round(headY + Y(2.2)), w: Math.round(X(2 * hw + 1.6)), h: sq } });
      // its lower lip, so the light plate reads as a jutting underbite
      if (!back) decals.push({ name: 'jaw-lip', part: 'jaw-plate', mat: 'metal', band: 2, shape: { type: 'poly', pts: [[hx - X(hw + 1.4), headY + Y(3.5)], [hx + X(hw + 1.4), headY + Y(3.5)], [hx + X(2.8), headY + Y(4.8)], [hx - X(2.8), headY + Y(4.8)]] } });
      if (!back) for (const e of [-1, 1]) k.add({ type: 'rect', name: 'fang', x: Math.round(hx + e * X(hw - 1.4)) - (e < 0 ? 0 : sq), y: Math.round(headY + Y(2.2)) - 2 * sq, w: sq, h: 2 * sq, mat: pal.metal, ...flat(0) });
    };
    if (back) jaw(); // from behind its corners show past the helm
    k.add({ type: 'path', name: 'head', underlay: true, mat: pal.skin, ...flat(1), d: k.smooth([
      [hx, headY - Y(3.6)], [hx + X(hw), headY - Y(2.8)], [hx + X(hw), headY + Y(1.8)], [hx + X(2.8), headY + Y(3.4)],
      [hx - X(2.8), headY + Y(3.4)], [hx - X(hw), headY + Y(1.8)], [hx - X(hw), headY - Y(2.8)]]) });
    if (back) {
      // one rust braid hanging from under the dome down the back, tied with an iron ring
      k.add({ type: 'tube', name: 'braid', underlay: true, mat: pal.accent, ...flat(2), pts: [[hx, headY + Y(2.2)], [hx + X(0.4), by(17.6)], [hx + X(0.1), by(14.4)]], w: X(2.2), w1: X(1.3) });
      k.add({ type: 'rect', name: 'braid-ring', x: Math.round(hx + X(0.3) - X(1)), y: Math.round(by(16.4)), w: Math.round(X(2)), h: sq, mat: pal.metal, ...flat(1) });
    }
    k.front(() => {
      // the rust beard hangs from under the jaw to the belly, two braided tips, then the jutting iron jaw over it
      const beard = [[hx - X(4.4), headY + Y(3)], [hx + X(4.4), headY + Y(3)], [hx + X(4), by(17.6)], [hx + X(2.4), by(14.2)], [hx + X(0.3), by(15)], [hx - X(2.2), by(14.2)], [hx - X(3.8), by(17.6)]];
      k.add({ type: 'path', name: 'beard', underlay: true, mat: pal.accent, ...flat(1), d: k.smooth(beard) });
      // the beard's shadow side and two strands, in the dark rust
      decals.push({ name: 'beard-shade', part: 'beard', mat: 'accent', band: 2, shape: [
        { type: 'poly', pts: [[hx + X(2.2), headY + Y(4.4)], [hx + X(4.2), headY + Y(4.4)], [hx + X(3.8), by(17.6)], [hx + X(2.5), by(14.6)], [hx + X(1.5), by(16.4)]] },
        { type: 'rect', x: Math.round(hx - X(1.6)), y: Math.round(by(19)), w: sq, h: Math.round(Y(2.6)) },
      ] });
      for (const e of [-1, 1]) {
        k.add({ type: 'capsule', name: 'beard-braid', underlay: true, mat: pal.accent, ...flat(e > 0 ? 2 : 1), a: [hx + e * X(1.9), by(15)], b: [hx + e * X(2.1), by(11.6)], r: X(1), r1: X(0.65) });
        k.add({ type: 'rect', name: 'beard-ring', x: Math.round(hx + e * X(2) - X(0.75)), y: Math.round(by(12.9)), w: 2 * sq, h: sq, mat: pal.metal, ...flat(0) });
      }
      jaw();
    });
    // the horned helm: an iron dome down to the brow (from behind, down to the nape), horns swept out and up
    const hl = back ? 1.1 : 1, rim = back ? 2.4 : -0.9;
    k.add({ type: 'path', name: 'helm', underlay: true, mat: pal.metal, shade: back ? 'sphere' : 'linear', gain: 0.9, d: k.smooth([
      [hx - X(hw + 0.5), headY + Y(rim)], [hx - X(hw + 0.4), headY - Y(2.6)], [hx, headY - Y(4.2)], [hx + X(hw + 0.4), headY - Y(2.6)],
      [hx + X(hw + 0.5), headY + Y(rim)], [hx + X(2), headY + Y(rim - (back ? 0.2 : 0.5))], [hx - X(2), headY + Y(rim - (back ? 0.2 : 0.5))]]) });
    if (!back) k.add({ type: 'rect', name: 'helm-brim', x: Math.round(hx - X(hw + 0.4)), y: Math.round(headY - Y(1.5)), w: Math.round(X(2 * hw + 0.8)), h: sq, mat: pal.metal, ...flat(2) });
    for (const sd of [-1, 1]) k.add({ type: 'path', name: 'horn', underlay: true, mat: pal.hair, shade: 'linear', gain: 0.7, d: k.smooth([
      [hx + sd * X(hw), headY - Y(1.6)], [hx + sd * X(hw + 2.3 * hl), headY - Y(2.4)], [hx + sd * X(hw + 2.5 * hl), headY - Y(5 * hl)],
      [hx + sd * X(hw + 1.1), headY - Y(3.7)], [hx + sd * X(hw - 1.2), headY - Y(3.1)]]) });

    // the eyes in the band of face between the brow and the jaw
    k.front(() => { for (const e of [-1.7, 1.7]) k.add({ type: 'rect', name: 'eye', x: Math.round(hx + X(e) - sq), y: Math.round(headY - Y(0.1)), w: 2 * sq, h: sq, color: 'outline' }); });

    if (!back) k.add(maul());
  }, { height: H, proc });
}
export const anchors = ctx => bipedAnchors(ctx, { height: H, headDy: 26.5 - 23.6 - LEG, eyes: 1.7, hand: L => [L.cx + (L.back ? 1 : -1) * L.X(13), L.foot - L.Y(12.2 + LEG)] });
