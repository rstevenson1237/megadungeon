// base.v7: the same source as base.v6, recorded under Robert's choice (Robert chose Approve 7, list Eshkal on the wave 7 card (2026-12-01)).
// boss-hexmother-yarrow base.v6 (x2, from base.v5) - the retry after the blind review of base.v5 (6). One revision,
// the blind reviewer's notes, in their order: the hair (from behind a near-black slab) is repainted on the hair ramp's
// middle step with lit strands and dark partings (3 steps) and falls in curved locks; the face is an egg-shaped head with
// a narrower jaw, eyes, a nose line, a mouth and a neck showing under the jaw; the skirt now falls to the ankles so the
// stiff shins are hidden and only the shoes show; side on the staff is held out in front of her, clear of the face, and
// the wind-up and overhead swing pass behind her head and hat; her
// eyes glow in the orb's accent under the brim (the second boss accent); the robe's flat bands are evened out (the
// shawl and the dress lit, mid and shaded in three steps instead of a dark slab and a hard linear split, a thinner hem
// band). Same rig, bone lengths, frame
// size, ground pivot and animation contract.
// boss-hexmother-yarrow base.v5 (x1, from base.v4, the shape Robert approved on 2026-12-01) - the one decorated pass.
// Outline notes fixed first, as Robert chose (reviewers: "still reads as a narrow column; the shawl hump and wide brim do
// not show; the staff clips the frame top in the wind-up and vanishes into the body on the strike"): the bodice, hips and
// skirt are widened (the ragged hem spans about 70% of the frame), the arms hang further out, the shawl is larger and its
// hump is pushed back and up so it breaks the back line side on and from behind, the hat brim is twice as wide, every
// part of the staff (tines and hex ring included) is kept 3 px inside the frame, and the strike and recovery swing the
// staff out to her right, clear of the skirt. Same rig, bone lengths, frame size, ground pivot and animation contract.
// Then decoration (inside the line): lit materials (the dress and shawl linear-lit from the direction's up-left light,
// limbs and the staff as cylinders, the face a sphere), AO and light cloth noise on the dress, a ground shadow, and marks
// as decals on their parts: skirt folds with lit edges, a soiled hem band, a metal brooch on the shawl's front and a
// leather sash, a lit upper-left rim on the shawl, a leather hatband with a metal clasp, a lit edge on the cone, the brim's
// dark front edge and the cone's shadow on it, brow shadow and mouth. The hex ring is her one bright
// accent (a lit upper-left edge that spreads over half the ring on the held hit frame).
// Colours from ctx.dir only (R11); the dress, shawl and hat stay on the cloth ramp (the family recolour ramp).
// boss-hexmother-yarrow base.v4 (u1, from base.v3, the version the owner saw) - SHAPE DRAFT. One change, the owner's
// note (Robert, 2026-11-30, art redo wave 7): "Thin, barely bigger than a player." Same height, same design, same
// animation and the feet on the same pivot row; she is now a heavy old witch, about twice as broad: a round, hunched
// shawl over her shoulders and upper back (the hump rises behind the neck and turns with the facing), a stout bodice
// and hips, a full skirt flaring to a wide ragged hem, thicker arms held further out with big hands, sturdier shins,
// a bigger head and a much wider hat brim (her exaggerated part), a heavier staff and a larger hex ring in the accent
// (her one bright accent). Flat materials (shape stage): no proc layers, no decals, no finish.
// boss-hexmother-yarrow base.v2 (r2) SHAPE DRAFT, from base.v1. One change: the body is redrawn to the shape note
// ("the robe is a straight-sided slab hiding arms and legs, the head sits on the shoulders with no neck"). The slab robe
// and the hump are gone: a fitted bodice narrows from the shoulders to a waist, the skirt hangs close over the hips and
// flares only toward a ragged, uneven hem at mid-calf, with tapered shins and pointed shoes under it; the arms are tapered,
// held clear of the body and bent at the elbow (the left hand spread to cast, the right gripping the staff); the head is
// bigger and sits on a visible neck, with long hair falling behind it and a tall pointed witch hat whose tip hooks back
// and to her left; the yarrow halo (seven stalks with umbel heads) fans out behind the hat and the forked staff with its
// hex ring stays. The attack is a wider sweep: wound back over her right shoulder, swung overhead, then held on the
// contact frame (frame 2, 120 ms) with the staff driven forward, down and across her body, the body leaning in.
// Silhouette and form only, in flat materials: no proc layers, no texture, no decals. Colours from ctx.dir (R11); the
// dress and hat are the cloth ramp (the family-h recolour ramp), so the row's violet dresses her.
export const meta = { brief: 'boss-hexmother-yarrow', pass: 'x2', notes: 'decorated: broad hunched witch, shawl hump, wide ragged skirt, double-wide brim hooked hat, yarrow halo, forked staff with the accent hex ring', recolour: 'cloth' };

export const params = {};

function layout(ctx) {
  const [w, h] = ctx.size, X = v => (v * w) / 64;
  const ground = h - 1, H = Math.round(54 * h / 80);
  const rig = ctx.lib.rigs.body('biped', ctx, { ground, height: H, proportions: { hip: 0.02, spine: 0.3, neck: 0.075, head: 0.2, leg_up: 0.2, leg_lo: 0.2, arm_up: 0.17, arm_lo: 0.16, armSep: 0.15, legSep: 0.075 } });
  const P0 = rig.pose(ctx.state, ctx.t), a0 = P0.angles;
  const attack = ctx.state === 'attack', f = attack ? ((ctx.frame ?? Math.floor((ctx.t ?? 0) * 4)) % 4 + 4) % 4 : 0;
  const angles = {};
  if (attack) {
    // wind back over the right shoulder, swing overhead, the held hit forward and down, recover
    const R = [[-25, 30], [40, 25], [115, 8], [140, 20]][f], lean = [-6, 2, 12, 6][f];
    Object.assign(angles, { armR_up: R[0], armR_lo: R[1], armL_up: [200, 190, 160, 170][f], armL_lo: [40, 50, 30, 40][f], spine: lean, neck: -lean * 0.5 });
  } else {
    const sw = ctx.state === 'walk' ? (a0.armL_up ?? 180) - 180 : 0;
    Object.assign(angles, { armL_up: 168 + sw, armL_lo: -70, armR_up: 166 - sw, armR_lo: -50, spine: (a0.spine ?? 0) + 3, neck: (a0.neck ?? 0) - 3 });
  }
  const P = rig.pose(ctx.state, ctx.t, { angles });
  const { sx, front, side } = rig, profile = side > 0.9;
  return { w, h, X, rig, P, sx, front, side, profile, ground, H, attack, f };
}

export function render(ctx) {
  const { pal } = ctx.dir, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx);
  const { X, P: pose, sx, front, side, profile, ground, attack, f } = L;
  const items = [], put = (depth, node) => items.push({ depth, node, i: items.length });
  const D = (bone, fwd = 0, sd = 0) => pose.depth(bone) + fwd * front + sd * sx;
  const at = (...a) => pose.at(...a);
  const pt = p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  const smooth = pts => {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
    let d = `M${pt(m(pts[n - 1], pts[0]))}`;
    for (let i = 0; i < n; i++) d += ` Q${pt(pts[i])} ${pt(m(pts[i], pts[(i + 1) % n]))}`;
    return d + ' Z';
  };
  const poly = p => `M${p.map(pt).join(' L')} Z`;
  const narrow = 1 - 0.08 * side;
  const HO = X(attack ? 4 : 6.5), FO = attack ? X(3) * side : X(19) * side; // FO: side on, the staff hand is held out in front of her face // the staff hand's side offset (the arms are held out past the wide shawl) // the body is thinner seen side on

  // --- legs: tapered shins and pointed shoes under the hem
  for (const n of ['legL', 'legR']) {
    const k = pose.start(`${n}_lo`), e = pose.end(`${n}_lo`), toe = pose.at(`${n}_lo`, 1, X(3.2), 0, 0);
    put(D(`${n}_lo`) - 0.3, { type: 'group', name: n, underlay: true, children: [
            { type: 'path', name: 'shoe', d: smooth([[e[0] - X(2.2), ground], [e[0] - X(1.6), ground - X(3)], [toe[0], ground - X(1.4)], [toe[0] + (toe[0] - e[0]) * 0.35, ground - X(0.1)]]), mat: pal.leather, shade: 'flat', band: 2 },
    ] });
  }

  // --- dress: a fitted bodice narrowing to the waist, the skirt close over the hips, flared only at the ragged hem
  const sh = at('spine', 0.95), waist = at('spine', 0.28), hip = at('hip', 0);
  const knees = ['legL_lo', 'legR_lo'].map(n => pose.at(n, 0.45));
  const kneeC = [(knees[0][0] + knees[1][0]) / 2, (knees[0][1] + knees[1][1]) / 2];
  const hemY = ground - X(3.6), hemC = kneeC[0] * 0.6 + hip[0] * 0.4;
  const shw = X(10) * narrow, ww = X(8.4) * narrow, hpw = X(12.5) * narrow, lw = X(16.5) * narrow, hemW = X(22) * (1 - 0.06 * side);
  const lowY = hip[1] + (hemY - hip[1]) * 0.55, lowC = hip[0] * 0.5 + hemC * 0.5;
  const rag = [0, 2.6, 0.4, 1.4, 3.2, 0.6, 2, 0.2, 2.8, 0.8, 0];
  const hem = rag.map((r, i) => { const u = i / (rag.length - 1); return [hemC + hemW * (1 - 2 * u) * (i % 2 ? 0.94 : 1), hemY - X(1.5) + X(r) - X(1.2) * u]; });
  const dressD = (dx = 0, dy = 0) => { const pd = q => pt([q[0] + dx, q[1] + dy]); return `M${pd([sh[0] - shw, sh[1] + X(1.2)])} Q${pd([sh[0], sh[1] - X(1.4)])} ${pd([sh[0] + shw, sh[1] + X(1.2)])}`
    + ` Q${pd([sh[0] + shw * 0.95, (sh[1] + waist[1]) / 2 + X(1)])} ${pd([waist[0] + ww, waist[1]])}`
    + ` Q${pd([hip[0] + hpw, hip[1] - X(1)])} ${pd([hip[0] + hpw, hip[1] + X(1)])}`
    + ` L${pd([lowC + lw, lowY])} Q${pd([hemC + hemW * 0.62, hemY - X(3)])} ${pd([hemC + hemW, hemY - X(1.5)])}`
    + ` L${hem.map(pd).join(' L')}`
    + ` Q${pd([hemC - hemW * 0.62, hemY - X(3)])} ${pd([lowC - lw, lowY])} L${pd([hip[0] - hpw, hip[1] + X(1)])}`
    + ` Q${pd([hip[0] - hpw, hip[1] - X(1)])} ${pd([waist[0] - ww, waist[1]])}`
    + ` Q${pd([sh[0] - shw * 0.95, (sh[1] + waist[1]) / 2 + X(1)])} ${pd([sh[0] - shw, sh[1] + X(1.2)])} Z`; };
  const dress = dressD();
  put(D('spine'), { type: 'path', name: 'dress', underlay: true, d: dress, mat: pal.cloth, shade: 'flat', band: 1 });

  // --- the shawl: a round mantle over the shoulders and upper back, the hump rising behind the neck. Its outline is the
  // hull of a ring of points in the body's own frame (forward, side, up), so it turns with the facing.
  const ring = [];
  for (let k = 0; k < 16; k++) {
    const t = (k / 16) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
    ring.push(at('spine', 0.97, c * X(6.5), sn * X(8.5), 0));
    ring.push(at('spine', 0.72, c * X(9.5) - (c < 0 ? X(3) : 0), sn * X(13), 0));
    ring.push(at('spine', 0.4 - 0.2 * c * c, c * X(5.5), sn * X(7), 0)); // the shawl's points hang lowest front and back
  }
  ring.push(at('spine', 0.95, -X(13), 0, X(8.5)), at('spine', 0.92, -X(12), -X(4.5), X(6.5)), at('spine', 0.92, -X(12), X(4.5), X(6.5)), at('spine', 0.78, -X(15.5), -X(3.5), X(3)), at('spine', 0.78, -X(15.5), X(3.5), X(3)), at('spine', 0.55, -X(14), 0, 0)); // the hump: back and up, past the neck
  const hull = pts => { const q = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const p of q) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of q.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1)); };
  const shawlHull = hull(ring);
  put(D('spine') + 0.2, { type: 'path', name: 'shawl', underlay: true, d: smooth(shawlHull), mat: pal.cloth, shade: 'flat', band: 1 });

  // --- hair: long, falling behind the head to below the shoulders (in front of the dress from behind)
  const hc = at('head', 0.45), htop = at('head', 1), hh = pose.bone('head').len, hw = X(5.2) * (1 - 0.1 * side);
  const hairB = at('spine', 0.8, -X(1.6), 0, 0), hairW = X(7) * (1 - 0.5 * side);
  const hairPts = [
    [htop[0] - hw * 1.05, htop[1] + X(0.5)], [htop[0] + hw * 1.05, htop[1] + X(0.5)],
    [hc[0] + hw + X(1.8), hc[1] + hh * 0.4], [hairB[0] + hairW, hairB[1]], [hairB[0] + hairW * 0.3, hairB[1] + X(2)],
    [hairB[0] - hairW * 0.4, hairB[1] + X(1)], [hairB[0] - hairW, hairB[1] + X(2.4)], [hc[0] - hw - X(1), hc[1] + hh * 0.4],
  ];
  // the bottom edge falls in curved locks (tips and partings), not a straight cut
  hairPts.splice(3, 4, [hairB[0] + hairW * 1.05, hairB[1] - X(0.5)], [hairB[0] + hairW * 0.8, hairB[1] + X(4.5)], [hairB[0] + hairW * 0.45, hairB[1] + X(0.6)],
    [hairB[0] + hairW * 0.05, hairB[1] + X(5.5)], [hairB[0] - hairW * 0.35, hairB[1] + X(1)], [hairB[0] - hairW * 0.75, hairB[1] + X(4.8)], [hairB[0] - hairW * 1.05, hairB[1] + X(0.2)]);
  hairPts[hairPts.length - 1] = [hc[0] - hw - X(1.8), hc[1] + hh * 0.4];
  const back = -sx * side * X(2.4); // side on, the hair falls from the back of the head, clear of the face
  put(front > -0.3 ? D('head') - 1.5 : D('spine') + 3, { type: 'path', name: 'hair', underlay: true, d: smooth(hairPts.map(([x, y]) => [x + back, y])), mat: pal.hair, shade: 'flat', band: 1 });

  const behindHead = attack && f <= 1 && side > 0.5, hD0 = Math.max(D('head') + 1, D('spine') + 1); // side on, the wind-up passes behind the head
  // --- arms: tapered, held out from the body, bent at the elbow; a short ragged cuff at the elbow
  const arm = (k, claws) => {
    const o = k === 'L' ? -1 : 1;
    const a = at(`arm${k}_up`, 0, 0, o * X(3.5), 0), e = at(`arm${k}_up`, 1, 0, o * X(8.5), 0), hnd = at(`arm${k}_lo`, 1, k === 'R' ? FO : 0, o * (k === 'R' ? HO : X(6.5)), k === 'L' && !attack ? X(2.5) : 0);
    const kids = [
      { type: 'capsule', name: 'upper-arm', a, b: e, r: X(2.5), r1: X(2), mat: pal.cloth, shade: 'cyl' },
      { type: 'path', name: 'cuff', d: smooth([[e[0] - X(2.6), e[1] - X(0.8)], [e[0] + X(2.6), e[1] - X(0.8)], [e[0] + X(2), e[1] + X(3.4)], [e[0], e[1] + X(2)], [e[0] - X(1.8), e[1] + X(4)]]), mat: pal.cloth, shade: 'flat', band: 1 },
      { type: 'capsule', name: 'forearm', a: e, b: hnd, r: X(1.5), r1: X(1.1), mat: pal.skin, shade: 'cyl' },
      { type: 'circle', name: 'hand', cx: hnd[0], cy: hnd[1], r: X(1.9), mat: pal.skin, shade: 'flat', band: 1 },
    ];
    if (claws) {
      const dx = hnd[0] - e[0], dy = hnd[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l];
      for (const t of [-0.8, 0, 0.8]) {
        const c = Math.cos(t), sn = Math.sin(t), dd = [d[0] * c - d[1] * sn, d[0] * sn + d[1] * c];
        kids.push({ type: 'capsule', name: 'claw', a: hnd, b: [hnd[0] + dd[0] * X(3.6), hnd[1] + dd[1] * X(3.6)], r: X(0.7), r1: X(0.35), mat: pal.skin, shade: 'flat', band: 1 });
      }
    }
    put(k === 'R' && behindHead ? Math.min(D(`arm${k}_up`) + 0.5, hD0 - 0.15) : D(`arm${k}_up`) + 0.5, { type: 'group', name: `arm${k}`, underlay: true, children: kids });
    return { e, hnd };
  };
  arm('L', true);
  const armR = arm('R', false);

  // --- the staff: tall, crooked, forked at the top with a hex ring hanging in the fork; in the right hand.
  // Its direction is a 3D vector (fwd, side, up) projected through the rig, so the sweep turns with the facing.
  const SL = L.H * 1.0;
  const dirs = [[-0.45, 0.45, 0.77], [0.62, 0.25, 0.74], [0.8, 0.5, 0.4], [0.5, 0.7, -0.5]]; // the strike and recovery swing out to her right, clear of the skirt
  const d3 = attack ? dirs[f] : [0.08, 0.06, 1];
  const n3 = Math.hypot(...d3), u3 = d3.map(v => v / n3);
  const grip = armR.hnd;
  const S3 = (k, m = 0) => { // a point k along the staff from the hand, m across it (screen-normal)
    const p = at('armR_lo', 1, FO + u3[0] * k, HO + u3[1] * k, u3[2] * k);
    const q = at('armR_lo', 1, FO + u3[0] * (k + 1), HO + u3[1] * (k + 1), u3[2] * (k + 1));
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / l) * m, p[1] + (dx / l) * m];
  };
  // at rest the butt stands on the ground; in the swing it trails a short way behind the hand
  let down = attack ? SL * 0.16 : Math.max(0, (ground - X(0.5) - grip[1]) / (u3[2] * (1 - 0.3 * 0)));
  let up = SL - down;
  // keep every part of the staff (butt, tines, the hanging hex ring with its line) 3 px inside the frame
  const M = 3, RR = X(3.4) + X(0.8) + 1;
  const inside = (p, r = 1) => p[0] - r >= M && p[0] + r <= L.w - 1 - M && p[1] - r >= M && p[1] + r <= ground;
  const ringAt = m => { const t = S3(m * 0.95, 0); return [t[0], Math.min(ground - X(3), t[1] + X(attack && f >= 2 ? 4 : 5.8))]; };
  const fits = m => inside(S3(m, -X(3)), 2) && inside(S3(m * 1.02, X(2.6)), 2) && inside(S3(m * 0.86), 2) && inside(ringAt(m), RR);
  if (!fits(up)) {
    let lo = X(6), hi = up;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
    up = lo;
  }
  if (attack) { while (down > X(1) && !inside(S3(-down), 2)) down -= 0.5; }
  const bend = [[-down, 0], [-down * 0.45, X(0.8)], [up * 0.25, -X(0.6)], [up * 0.62, X(0.9)], [up * 0.86, 0]];
  const staff = [];
  for (let i = 0; i < bend.length - 1; i++) if (bend[i + 1][0] - bend[i][0] > 0.5) staff.push({ type: 'capsule', name: 'staff', a: S3(...bend[i]), b: S3(...bend[i + 1]), r: X(i ? 1.4 : 1.2), r1: X(1.4), mat: pal.leather, shade: 'cyl' });
  const fork = S3(up * 0.86, 0);
  staff.push({ type: 'capsule', name: 'tine', a: fork, b: S3(up, -X(3)), r: X(1.25), r1: X(0.6), mat: pal.leather, shade: 'flat', band: 1 });
  staff.push({ type: 'capsule', name: 'tine', a: fork, b: S3(up * 1.02, X(2.6)), r: X(1.25), r1: X(0.6), mat: pal.leather, shade: 'flat', band: 1 });
  const top = S3(up * 0.95, 0), ringC = [top[0], Math.min(ground - X(3), top[1] + X(attack && f >= 2 ? 4 : 5.8))];
  staff.push({ type: 'capsule', name: 'cord', a: top, b: [ringC[0], ringC[1] - X(2.5)], r: X(0.45), mat: pal.leather, shade: 'flat', band: 2 });
  staff.push({ type: 'arc', name: 'hex-ring', cx: ringC[0], cy: ringC[1], r: X(3.4), w: Math.max(1, X(1.6)), a0: 0, a1: 360, mat: pal.accent, shade: 'flat', band: 1 });
  // side on, the wind-up and the overhead swing pass behind her head and hat, not across the face
  put(behindHead ? Math.min(D('armR_lo') + 0.4, hD0 - 0.1) : D('armR_lo') + 0.4, { type: 'group', name: 'staff', underlay: true, children: staff });

  // --- head on a visible neck: a long face with a pointed chin, a hooked nose side on
  const nk0 = pose.start('neck'), nk1 = pose.end('neck'), hD = Math.max(D('head') + 1, D('spine') + 1); // the head and hat always over the shawl's hump
  const showFace = front > -0.3, hb_y = () => at('head', 0.95, 0, 0, 0)[1];
  const head = [];
  if (showFace) head.push(
    { type: 'capsule', name: 'neck', a: [nk0[0], nk0[1] + X(0.5)], b: nk1, r: X(2.3), r1: X(2.1), mat: pal.skin, shade: 'flat', band: 2 }, // in the jaw's shadow
  );
  // an egg-shaped head: a round cranium, widest at the brow, narrowing to a small jaw (side on the jaw sits forward)
  const jx = hc[0] + sx * side * hw * 0.35, jy = hc[1] + hh * 0.6;
  if (showFace) head.push({ type: 'path', name: 'skull', d: smooth([[hc[0] - hw, hc[1] - hh * 0.15], [htop[0] - hw * 0.9, htop[1] + X(0.4)], [htop[0] + hw * 0.9, htop[1] + X(0.4)], [hc[0] + hw, hc[1] - hh * 0.15], [jx + hw * 0.85, hc[1] + hh * 0.3], [jx + hw * 0.32, jy + X(0.8)], [jx - hw * 0.32, jy + X(0.8)], [jx - hw * 0.85, hc[1] + hh * 0.3]]), mat: pal.skin, shade: 'flat', band: 1 });
  if (showFace) {
    const fsx = sx, fx = hc[0] + fsx * hw * 0.45 * side;
    const eyeY = Math.round(hb_y() + X(3.6)) + 2;
    if (side > 0.3) head.push({ type: 'path', name: 'nose', d: poly([[fx + fsx * hw * 0.5, eyeY], [fx + fsx * (hw + X(2.4)), eyeY + X(2.8)], [fx + fsx * hw * 0.7, eyeY + X(2.4)]]), mat: pal.skin, shade: 'flat', band: 1 });
    // glowing eyes in the orb's accent under the brim (her second boss accent)
    const eyes = profile ? [fx + fsx * hw * 0.25] : side > 0.3 ? [fx - hw * 0.55, fx + fsx * hw * 0.3] : [hc[0] - X(2.6), hc[0] + X(1.4)];
    for (const ex of eyes) head.push({ type: 'rect', name: 'eye', x: Math.round(ex) - (profile ? 0 : 0), y: eyeY, w: 2, h: 1, color: 'accent.1' });
  }
  put(hD, { type: 'group', name: 'head', underlay: true, children: head });

  // --- the hat: a wide brim and a tall cone whose tip hooks back and to her left (the same hat in every facing)
  const hb = at('head', 0.95, 0, 0, 0);
  const c1 = at('head', 1, -X(1), -X(0.8), X(7)), c2 = at('head', 1, -X(3.5), -X(2.6), X(12.5)), tip = at('head', 1, -X(8.5), -X(5.5), X(10.5));
  const cw = hw * 1.1, cone = `M${pt([hb[0] - cw, hb[1]])} Q${pt([c1[0] - X(1.6), c1[1]])} ${pt([c2[0] - X(0.6), c2[1] - X(0.6)])} L${pt(tip)} L${pt([c2[0] + X(0.8), c2[1] + X(0.9)])} Q${pt([c1[0] + X(1.6), c1[1] + X(0.4)])} ${pt([hb[0] + cw, hb[1]])} Z`;
  const hat = [
    { type: 'path', name: 'cone', d: cone, mat: pal.cloth, shade: 'flat', band: 1 },
    { type: 'ellipse', name: 'brim', cx: hb[0], cy: hb[1], rx: X(24) * (1 - 0.1 * side), ry: X(3.6), mat: pal.cloth, shade: 'flat', band: 1 },
  ];
  put(hD + 0.5, { type: 'group', name: 'hat', underlay: true, children: hat });

  // --- yarrow halo: seven dried stalks fanned out behind the hat, each ending in a flat umbel head
  const crown = [];
  for (let i = -3; i <= 3; i++) {
    const r = Math.abs(i), base = at('head', 0.8, -X(1), X(i * 0.6), 0);
    const tip2 = at('head', 0.8, X(i * 2.4) - X(2), X(i * 4.6), X(7.5 - r * r * 0.9 + (i === 1 ? 1 : i === -2 ? -1 : 0)));
    crown.push({ type: 'capsule', name: 'stalk', a: base, b: tip2, r: X(0.5), r1: X(0.45), mat: pal.grass, shade: 'flat', band: 2 });
    crown.push({ type: 'ellipse', name: 'umbel', cx: tip2[0], cy: tip2[1], rx: X(1.5), ry: X(0.9), mat: pal.grass, shade: 'flat', band: 0 });
  }
  put(front > -0.3 ? hD - 2 : hD + 0.2, { type: 'group', name: 'crown', underlay: true, children: crown });

  items.sort((a, b) => a.depth - b.depth || a.i - b.i).forEach(it => s.add(it.node));

  // --- decoration (S2), inside the line only: every mark is a decal on its part
  const decals = [], R = Math.round, one = v => Math.max(1, R(v));
  const strip = (x0, ya, x1, yb) => ({ type: 'poly', pts: [[x0, ya], [x0 + 1, ya], [x1 + 1, yb], [x1, yb]] });
  // the shawl is lit on its upper-left rim (the light's side): its own outline shifted down-right darkens the rest
  decals.push({ name: 'shawl-lit', part: 'shawl', mat: 'cloth', band: 0, shape: { type: 'path', d: smooth(shawlHull) } });
  decals.push({ name: 'shawl-mid', part: 'shawl', mat: 'cloth', band: 1, shape: { type: 'path', d: smooth(shawlHull.map(([x, y]) => [x + 1.2, y + 1.4])) } });
  decals.push({ name: 'shawl-shade', part: 'shawl', mat: 'cloth', band: 2, shape: { type: 'path', d: smooth(shawlHull.map(([x, y]) => [x + 3, y + 5.5])) } });
  // the dress in three even steps instead of a hard linear split: a lit rim on the light's (left) side, the middle
  // step, and a shaded crescent down its right side
  const rightEdge = [[sh[0] + shw, sh[1]], [waist[0] + ww, waist[1]], [hip[0] + hpw, hip[1] + X(1)], [lowC + lw, lowY], [hemC + hemW, hemY + X(3)]];
  const leftEdge = [[sh[0] - shw, sh[1]], [waist[0] - ww, waist[1]], [hip[0] - hpw, hip[1] + X(1)], [lowC - lw, lowY], [hemC - hemW, hemY + X(3)]];
  const inset = [X(2.5), X(3), X(4), X(5.5), X(7)];
  decals.push({ name: 'dress-lit', part: 'dress', mat: 'cloth', band: 0, shape: { type: 'path', d: smooth([...leftEdge.map(([x, y], i) => [x + X(1.6) + i * 0.2, y]), [leftEdge[4][0] - X(6), hemY + X(5)], [leftEdge[0][0] - X(6), sh[1] - X(4)]]) } });
  decals.push({ name: 'dress-shade', part: 'dress', mat: 'cloth', band: 2, shape: { type: 'path', d: smooth([...rightEdge.map(([x, y], i) => [x - inset[i], y]), [rightEdge[4][0] + X(6), hemY + X(5)], [rightEdge[0][0] + X(6), sh[1] - X(4)]].reverse()) } });
  // skirt folds: a dark crease with a lit edge on its light (left) side, fanning from the hips to the hem
  for (const [i, u] of (profile ? [-0.3, 0.25] : [-0.55, 0.05, 0.6]).entries()) {
    const xa = R(hip[0] + u * hpw * 0.7), ya = R(hip[1] + X(3)), xb = R(hemC + u * hemW * 0.75), yb = R(hemY - X(1.5));
    decals.push({ name: `fold${i}`, part: 'dress', mat: 'cloth', band: 2, shape: strip(xa, ya, xb, yb) });
  }
  // the ragged hem is soiled: a dark band that follows its cut
  decals.push({ name: 'hem-soil', part: 'dress', mat: 'cloth', band: 2, shape: { type: 'poly', pts: [...hem, ...hem.slice().reverse().map(([x, y], i) => [x, y - X(i % 2 ? 1 : 1.8)])] } });
  // a leather sash at the waist; from the front a stomacher laced with metal down the bodice
  if (!profile) decals.push({ name: 'sash', part: 'dress', mat: 'leather', band: 2, shape: { type: 'rect', x: R(waist[0] - ww - X(1)), y: R(waist[1] - X(0.4)), w: R(2 * (ww + X(1))), h: one(X(2)) } });
  // from the front a metal brooch pins the shawl closed over the breast
  if (front > 0.3 && !profile) { const c = at('spine', 0.5, 0, 0, 0); decals.push({ name: 'brooch', part: 'shawl', mat: 'metal', band: 0, shape: { type: 'rect', x: R(c[0]) - 1, y: R(c[1]) - 1, w: 2, h: 2 } }); }
  // the hat: a lit edge down the cone's left side, a leather band above the brim with a metal clasp, the brim lit on its
  // upper left rim and shadowed under the cone
  const hatHidden = false; // the staff now passes behind the head and hat in the wind-up
  if (!hatHidden) decals.push({ name: 'cone-lit', part: 'cone', mat: 'cloth', band: 0, shape: strip(R(c2[0] - X(1)), R(c2[1] + X(0.5)), R(hb[0] - cw * 0.55), R(hb[1] - X(3.4))) });
  if (!hatHidden) decals.push({ name: 'hatband', part: 'cone', mat: 'leather', band: 2, shape: { type: 'rect', x: R(hb[0] - cw - X(1)), y: R(hb[1] - X(5.6)), w: R(2 * cw + X(2)), h: one(X(1.6)) } });
  if (showFace && !hatHidden) decals.push({ name: 'clasp', part: 'cone', mat: 'metal', band: 0, shape: { type: 'rect', x: R(hb[0] + sx * cw * 0.35) - 1, y: R(hb[1] - X(5.6)), w: 2, h: one(X(1.6)) } });
  const brx = X(24) * (1 - 0.1 * side), bry = X(3.6);
  decals.push({ name: 'brim-edge', part: 'brim', mat: 'cloth', band: 2, shape: { type: 'path', d: `M${pt([hb[0] - brx, hb[1]])} Q${pt([hb[0], hb[1] + bry * 2 - X(1.4)])} ${pt([hb[0] + brx, hb[1]])} Q${pt([hb[0], hb[1] + bry * 2 + X(1)])} ${pt([hb[0] - brx, hb[1]])} Z` } });
  decals.push({ name: 'brim-shade', part: 'brim', mat: 'cloth', band: 2, shape: { type: 'poly', pts: [[hb[0] + cw * 0.6, hb[1] - X(0.6)], [hb[0] + cw + X(5), hb[1] - X(0.6)], [hb[0] + cw + X(7), hb[1] + bry], [hb[0] + cw * 0.6, hb[1] + bry]] } });
  // the face: the brim's shadow over the brow, a nose line (shaded on the side away from the light), a thin mouth,
  // and the jaw's shadow on the neck
  if (showFace) {
    const fx = hc[0] + sx * hw * 0.45 * side, eyeY = R(hb[1] + X(3.6)) + 2;
    decals.push({ name: 'brow-shadow', part: 'skull', mat: 'skin', band: 2, shape: { type: 'rect', x: R(hc[0] - hw), y: eyeY - 1, w: R(2 * hw), h: 1 } });
    if (side <= 0.3) decals.push({ name: 'nose-line', part: 'skull', mat: 'skin', band: 2, shape: { type: 'rect', x: R(hc[0]), y: eyeY + 1, w: 1, h: 2 } });
    if (!hatHidden) decals.push({ name: 'mouth', part: 'skull', mat: 'skin', band: 2, shape: { type: 'rect', x: R(side > 0.3 ? fx + sx * X(1.2) - 1 : hc[0] - 1), y: eyeY + 4, w: 2, h: 1 } });
  }
  // the hair on its ramp in three steps: the middle step, lit strands on the light's side, dark partings between locks
  if (front <= -0.3) {
    const bx = hairB[0] + back, by = hairB[1], tx = hc[0] + back, ty = hc[1];
    decals.push({ name: 'hair-lit', part: 'hair', mat: 'hair', band: 0, shape: [strip(R(tx - hw * 0.55), R(ty - hh * 0.25), R(tx - hw * 0.75), R(ty + hh * 0.5)), strip(R(tx - hw * 0.15), R(ty - hh * 0.2), R(tx - hw * 0.25), R(ty + hh * 0.35))] });
    decals.push({ name: 'hair-part', part: 'hair', mat: 'hair', band: 2, shape: [strip(R(tx + hw * 0.3), R(ty + hh * 0.3), R(bx + hairW * 0.25), R(by + X(2.5))), strip(R(tx - hw * 0.35), R(ty + hh * 0.7), R(bx - hairW * 0.55), R(by + X(2.5)))] });
  }
  // the staff: the hex ring lit on its upper left, more of it on the held hit frame
  const rr = X(3.4) + X(1.6);
  const ul = { type: 'poly', pts: [[ringC[0] - rr, ringC[1] + X(0.5)], [ringC[0] - rr, ringC[1] - rr], [ringC[0] + X(0.5), ringC[1] - rr], [ringC[0] + X(0.5), ringC[1] + X(0.5)]] };
  if (attack && f === 2) {
    decals.push({ name: 'ring-flare', part: 'hex-ring', mat: 'accent', band: 0, shape: { type: 'poly', pts: [[ringC[0] - rr, ringC[1] + X(1.5)], [ringC[0] - rr, ringC[1] - rr], [ringC[0] + X(1.5), ringC[1] - rr], [ringC[0] + X(1.5), ringC[1] + X(1.5)]] } });
  } else decals.push({ name: 'ring-lit', part: 'hex-ring', mat: 'accent', band: 0, shape: ul });

  let pr = ctx.lib.proc(s)
    .add('ao', { part: ['dress', 'shawl'] })
    .add('materialNoise', { part: 'dress', amount: 0.06, scale: 3, seed: ctx.variant ?? 0 });
  for (const d of decals) pr = pr.add('decal', d);
  return pr.add('groundShadow', {}).render();
}

export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P) };
  const hc = L.P.at('head', 0.5);
  a.head = [Math.round(hc[0]), Math.round(hc[1])];
  delete a.ground;
  return a;
};
