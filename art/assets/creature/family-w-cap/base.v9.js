// base.v9 (redo, from base.v8): two drawn facings; height raised to the 2.7 m brief (H 1.9 -> 2.3 so it draws ~43 px), eye glints 3x3, thicker hands and claws.
// base.v8: the same source as base.v7, recorded under Robert's choice (2026-11-30 20:08 UTC: Robert chose 'Approve all 8' on the wave 6 card: ship base.v7).
// family-w-cap base.v7 (x2, from base.v6) — the retry after the blind review of v6 (5.5): "too small; back reads as a
// pointed onion with a dark centre stripe; stick arms; 1 px peg wisp; banded light streaks on the robe".
// SIZE: the drawn height stays at the gate's ceiling (2 m = 32 px, +15 % at most, so 36 px; 44-48 px would fail the
// height gate, and the player is drawn 29 px, not 40), so the figure reads bigger by MASS instead: the hem is lowered
// (more of the 36 px is robe, less is wisp) and the shoulders, chest and flared hem are widened on every facing.
// BACK: wider shoulders and flare, the hood's tail cut short and the folds moved off the centre line (no stripe).
// ARMS: bent at a dropped elbow, forearms rising to clawed hands whose three claws hook downward.
// WISP: a tapering wisp, wide where it leaves the hem, narrowing in a curve to a 1 px tip on the pivot row 79.
// FOLDS: the five fold streaks and two tears become two dark folds and one lit fold, wider, on the body ramp.
// family-w-cap base.v6 (x1, from base.v5, whose SHAPE Robert approved 2026-11-27) — the one decorated pass, with the
// outline fixes Robert chose for this pass (reviewers: thin narrow cone, flat-topped hood that read as a cap, tiny arms,
// hem on the ground so it didn't float):
// FORM: (1) a tall POINTED hood (one sharp peak, upright from behind, leaning just back from the front) with a dark face
// opening and two pale glow eye points; (2) the shroud WIDENED (shoulders, chest and flared hem); (3) LIFTED off the
// ground: the torn strips now end well above the floor and one tapering wisp falls from the hem to the pivot row, so
// the feet anchor and the pivot still pass while the figure floats over its shadow; (4) LONGER reaching arms (front
// lead hand far forward, the rake reaches further); the torn hem is kept.
// DECORATION: the shroud is flat cloth whose hem ends in sharp torn teeth, with fold decals running into the notches
// (shadowed folds a band down, lit folds a band up, light from the upper left), two dark tears and (front only) a
// tarnished metal clasp at the throat; the hood is softly shaded (normal) with a faint weave noise; sleeves and thicker
// bone forearms are cyl-shaded; a procedural pass adds ambient occlusion under the hood and the ground shadow. The
// body ramp stays grass (meta.recolour) and the main area; glow is only the eyes, metal only the clasp.
// base.v5 (u1, shape draft) — peaked hood with a deep face opening, ragged hem trailing behind, arms reaching forward.
// base.v3 (r3) — curved shroud: narrow chest, flared ragged hem. base.v2 — tall grim shroud, long arms.
// v1: wraiths and shades (glyph W, 2 m) on the biped layout (art/lib/beast.v1.js) at the large frame, floating with no
// legs. The shroud is the recoloured ramp (recolour: grass) and stays the main body area.
import { biped, bipedAnchors, bipedLayout } from '../../../lib/beast.v1.js';
export const meta = { brief: 'family-w-cap', pass: 'x2', notes: 'retry: wider, fuller shroud with a lower hem, bent clawed arms, tapering wisp, two dark and one lit fold, short hood tail', mirror: false, recolour: 'grass' };
const H = 2.3;
const r2 = v => Math.round(v * 2) / 2;
const poly = pts => 'M' + pts.map(p => p.map(r2).join(' ')).join(' L') + ' Z';
// a smooth closed path whose points listed in `sharp` stay sharp corners (the hood's peak)
const mixed = (pts, sharp = []) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  let d = `M${m(pts[n - 1], pts[0]).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const nx = m(pts[i], pts[(i + 1) % n]);
    d += sharp.includes(i) ? ` L${pts[i].join(' ')} L${nx.join(' ')}` : ` Q${pts[i].join(' ')} ${nx.join(' ')}`;
  }
  return d + ' Z';
};

// main (screen-left, leading) hand per attack frame, in body units from cx and the shoulder line
const RAKE = [[-4.5, -8, -9, -2], [-14, -3.5, -10.5, 2], [-16, 5.5, -11, -0.5], [-13, 9, -11, 4.5]]; // hand dx, dy; elbow dx, dy
const REST_FRONT = [-13, -4], REST_BACK = [-10.5, -2.5]; // the lead hand at rest: dx from cx, dy from the waist

export function render(ctx) {
  let deco = null;
  return biped(ctx, k => {
    const { pal, X, Y, cx, waist, shoulder, headY, foot, back } = k, c = pal.grass, P = k.P;
    const f = k.frame, idle = k.state === 'idle', atk = k.state === 'attack';
    const hover = idle ? Y(f) : 0, sway = P.walking ? Math.sin(P.phase * Math.PI * 2) : (idle ? f * 0.6 : 0);
    const sh = shoulder - hover, hd = headY - hover, chest = sh + (waist - sh) * 0.5, hemY = waist + Y(5) - hover;
    const lean = back ? -X(0.6) : -X(1.2), hx = cx + lean; // the hood leans into the heading (screen left)
    const flat = (name, d, band = 1) => k.add({ type: 'path', name, underlay: true, mat: c, shade: 'flat', band, d });

    // ARMS: long bone arms in torn sleeves; behind the shroud from the back, reaching out in front of it from the front
    const arms = () => {
      for (const side of [-1, 1]) {
        const lead = side < 0, sx = cx + side * X(6.2), sy = sh + Y(1.4);
        let hand, elbow;
        // every pose bends at a dropped elbow: the upper arm hangs out and down, the forearm rises to the claws
        if (atk && lead) { const [a, b, e, g] = RAKE[f % 4]; hand = [cx + X(a), sh + Y(b)]; elbow = [cx + X(e), sh + Y(g)]; }
        else if (back) { hand = lead ? [cx + X(REST_BACK[0]), waist + Y(REST_BACK[1])] : [cx + X(10.5), waist - Y(1.5)]; elbow = [cx + side * X(9.6), waist + Y(0.5)]; }
        else if (lead) { const r = P.walking ? sway * 0.8 : 0; hand = [cx + X(REST_FRONT[0] - r), waist + Y(REST_FRONT[1])]; elbow = [cx - X(9.8), waist + Y(0.6)]; }
        else { hand = [cx + X(12.4), waist - Y(3)]; elbow = [cx + X(10), waist + Y(1)]; }
        // the sleeve: wide at the elbow, torn into a point hanging below it
        k.add({ type: 'path', name: 'sleeve', underlay: true, mat: c, shade: 'cyl', d: poly([[sx - X(1.5), sy - Y(0.7)], [sx + X(1.5), sy + Y(0.7)], [elbow[0] + X(1.9) * -side, elbow[1] + Y(1.3)], [elbow[0] + X(0.6) * side, elbow[1] + Y(3.6)], [elbow[0] - X(1.7) * -side, elbow[1] + Y(1.7)], [elbow[0] - X(1.3) * side, elbow[1] - Y(0.9)]]) });
        k.add({ type: 'capsule', name: 'forearm', underlay: true, mat: c, shade: 'cyl', a: elbow, b: hand, r: X(0.95), r1: X(0.75) });
        // three hooked claws, pointing away from the forearm, in the ramp's palest step
        const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
        k.add({ type: 'circle', name: 'hand', underlay: true, cx: hand[0], cy: hand[1], r: X(1.1), mat: c, shade: 'flat', band: 1 });
        for (const s of [-0.45, 0, 0.45]) {
          const ax = ux * Math.cos(s) - uy * Math.sin(s), ay = ux * Math.sin(s) + uy * Math.cos(s), l = X(2.8 - Math.abs(s) * 1.6);
          const kn = [hand[0] + ax * l, hand[1] + ay * l];
          k.add({ type: 'capsule', name: 'claw', mat: c, shade: 'flat', band: 0, a: hand, b: kn, r: X(0.95) });
          k.add({ type: 'capsule', name: 'claw', mat: c, shade: 'flat', band: 0, a: kn, b: [kn[0] + ax * X(0.6), kn[1] + Y(1.2)], r: X(0.85) });
        }
      }
    };
    if (back) arms();

    // THE WISP: one thin tapering tail from the middle of the hem down to the floor (the pivot row), curling back
    const ws = sway * 1.2, wx = cx + X(back ? 1 : 1.6), wt = hemY + Y(2);
    flat('wisp', k.smooth([[cx - X(2.6), wt - Y(1)], [cx + X(2.8), wt - Y(1)], [wx + X(2.2) + ws * 0.4, wt + Y(3)], [wx + X(2.4) + ws, foot + 2], [wx + X(2) + ws, foot + 3], [wx + X(1.4) + ws, foot + 2],
      [wx + X(0.6) + ws * 0.4, wt + Y(3.5)], [cx - X(1.4), wt + Y(1.5)]]), 2);

    // RAGGED HEM: torn strips lifted well clear of the floor, the outer ones short, the inner ones longer and drawn in
    // toward the wisp, so the shroud tapers down to it like a drifting flame
    const strips = back
      ? [[-9, -5.4, -8.4, 2.4, 0.4], [-5.6, -2, -3.4, 4.4, -0.6], [1.2, 4.8, 3.8, 4.6, -0.4], [4.6, 8.2, 8, 3.4, 0.6], [7.4, 10.2, 11.4, 2, -0.5]]
      : [[-9, -5.4, -8.2, 2.6, 0.5], [-5.6, -2, -3.2, 4.6, -0.5], [1.4, 5, 3.6, 4.8, -0.4], [4.8, 8.4, 8, 3.4, 0.5], [7.6, 10.4, 11.6, 2.2, -0.6]];
    strips.forEach(([x0, x1, tip, len, ph], i) => {
      const s = sway * ph * 1.6;
      flat('hem', poly([[cx + X(x0), hemY - Y(2)], [cx + X(x1), hemY - Y(2)], [cx + X(tip) + s, hemY + Y(len)]]), i % 2 ? 2 : 1);
    });

    // SHROUD: off the shoulders, widest at the waist, ending in a torn hem of sharp teeth drawn in toward the wisp
    const tw = (dx, dy, ph) => [cx + X(dx) + sway * ph, hemY + Y(dy)];
    const hemPts = [[tw(11, 1.4, 0.8), 1], [tw(8.2, -2.4, 0.3), 0], [tw(7.2, 3, -0.8), 1], [tw(4.6, -1, 0.3), 0], [tw(2.8, 4.2, 0.9), 1], [tw(0.4, 1.2, 0), 0],
      [tw(-2.4, 4, -0.9), 1], [tw(-4.4, -1, 0.3), 0], [tw(-6.8, 2.8, 0.8), 1], [tw(-8.2, -2.4, 0.3), 0], [tw(-10.6, 1, -0.7), 1]];
    const shroudPts = [[hx - X(1), sh - Y(1.4)], [cx + X(5.8), sh + Y(0.2)], [cx + X(6.8), sh + Y(2.4)], [cx + X(7.6), chest], [cx + X(9.4), waist + Y(1.6)],
      ...hemPts.map(h => h[0]), [cx - X(9.2), waist + Y(1.6)], [cx - X(7.4), chest], [cx - X(6.6), sh + Y(2.4)], [cx - X(5.8), sh + Y(0.2)]];
    const shroud = k.add({ type: 'path', name: 'shroud', underlay: true, mat: c, shade: 'flat', band: 1, d: mixed(shroudPts, hemPts.map((h, i) => h[1] ? i + 5 : -1)) });

    // HOOD: a tall pointed cowl, one sharp peak; from the front the peak leans a little back (screen right)
    const hood = back
      ? [[hx + X(0.4), hd - Y(5)], [hx + X(2.6), hd - Y(1.8)], [hx + X(4.8), hd + Y(0.8)], [hx + X(4.4), sh + Y(0.8)], [hx + X(1.6), sh + Y(1.8)], [hx - X(1.6), sh + Y(1.8)], [hx - X(4.4), sh + Y(0.8)], [hx - X(4.8), hd + Y(0.8)], [hx - X(2.4), hd - Y(1.8)]]
      : [[hx + X(1.6), hd - Y(5)], [hx + X(3.4), hd - Y(1.6)], [hx + X(4.8), hd + Y(1)], [hx + X(3.8), sh + Y(0.8)], [hx - X(1.2), sh + Y(0.6)], [hx - X(3.8), hd + Y(3.2)], [hx - X(4.8), hd + Y(0.4)], [hx - X(3.6), hd - Y(1.8)], [hx - X(1), hd - Y(3.2)]];
    k.add({ type: 'path', name: 'hood', underlay: true, mat: c, shade: 'normal', round: X(1.5), d: mixed(hood, [0]) });
    k.rear(() => flat('liripipe', poly([[hx - X(1.4), sh - Y(0.5)], [hx + X(2), sh - Y(0.5)], [hx + X(1.8), sh + Y(4)]]), 1));
    let clasp = null;
    k.front(() => {
      // the face opening: a dark hollow turned toward the heading, two pale eye points of cold light inside it
      k.add({ type: 'path', name: 'void', color: 'outline', d: k.smooth([[hx - X(4), hd - Y(1.4)], [hx - X(1.4), hd - Y(3.2)], [hx + X(1.4), hd - Y(1.8)], [hx + X(1.2), hd + Y(2.6)], [hx - X(1.2), hd + Y(3.6)], [hx - X(3.6), hd + Y(2)]]) });
      [-3.4, -0.2].forEach(e => k.add({ type: 'rect', name: 'eye-point', x: Math.round(hx + X(e) - 0.5), y: Math.round(hd - Y(0.2)), w: 3, h: 3, color: 'glow.0' }));
      clasp = [hx - X(0.2), sh + Y(1.6)];
      arms();
    });

    // decals on the shroud: (front only) a tarnished metal clasp at the throat
    // cloth folds running down into the hem's notches: shadowed folds a band down, lit folds (light from the upper left) a band up
    const fold = (x0, y0, x1, y1, w = 0.6) => ({ type: 'poly', pts: [[x0 - w, y0], [x0 + w, y0], [x1 + 0.5, y1], [x1 - 0.5, y1]] });
    const nx = i => hemPts[i][0];
    // two dark folds into the notches either side of the centre and one lit fold on the left (light from the upper left);
    // none on the centre line, so the back has no stripe
    const darkFolds = [fold(cx + X(3.4), chest + Y(1.5), nx(3)[0], nx(3)[1] + Y(1), 0.9), fold(cx - X(2.6), waist - Y(1.5), nx(7)[0], nx(7)[1] + Y(1), 0.9)];
    const litFolds = [fold(cx - X(4.6), chest + Y(1.5), nx(9)[0] + X(1.8), nx(9)[1] + Y(0.5), 0.9)];
    deco = { darkFolds, litFolds, shroud, clasp };
  }, {
    height: H,
    shadow: { rx: 7 },
    proc: pr => {
      pr = pr.add('ao', { part: ['shroud', 'hood'] })
        .add('materialNoise', { part: ['hood'], amount: 0.04, scale: 3, seed: ctx.variant ?? 0 })
        .add('decal', { name: 'folds', part: 'shroud', mat: 'grass', band: 2, shape: deco.darkFolds })
        .add('decal', { name: 'lit-folds', part: 'shroud', mat: 'grass', band: 0, shape: deco.litFolds });
      if (deco.clasp) pr = pr.add('decal', { name: 'clasp', part: 'shroud', mat: 'metal', band: 1, shape: { type: 'rect', x: Math.round(deco.clasp[0]) - 1, y: Math.round(deco.clasp[1]), w: 2, h: 2 } });
      return pr;
    },
  });
}
// the hand anchor follows the drawn leading claw (this asset poses its own arm instead of the rig's rotation)
export const anchors = ctx => {
  const out = bipedAnchors(ctx, { height: H, face: false }), L = bipedLayout(ctx, H), back = ctx.facing === 'n' || ctx.facing === 'w';
  const sh = L.shoulder - (ctx.state === 'idle' ? L.Y(ctx.frame) : 0);
  const [x, y] = ctx.state === 'attack' ? [L.cx + L.X(RAKE[ctx.frame % 4][0]), sh + L.Y(RAKE[ctx.frame % 4][1])]
    : back ? [L.cx + L.X(REST_BACK[0]), L.waist + L.Y(REST_BACK[1])] : [L.cx + L.X(REST_FRONT[0]), L.waist + L.Y(REST_FRONT[1])];
  const px = Math.round(x);
  out.hand = [ctx.facing === 'e' || ctx.facing === 'n' ? L.w - 1 - px : px, Math.round(y)];
  return out;
};
