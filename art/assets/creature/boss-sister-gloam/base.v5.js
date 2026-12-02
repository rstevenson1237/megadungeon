// boss-sister-gloam base.v5 (u1, from base.v4, the version the user saw) — SHAPE DRAFT for Robert's art redo, wave 8:
// "A flowing robe with a tapered, ragged hem instead of the boxy robe with a flat hem." The one change is the robe: its
// sides now bow out from the belt in curves (no straight trapezoid), it falls lower, and its hem is a row of tattered
// points of uneven length with notches between them (feet and legs show through the gaps); the outermost points taper
// out past the sides. The hem flows: it trails behind the walk in profile and 3/4, sways a little with the walk and
// idle, and swings back against the attack. As a shape draft it is flat: every material flat, no proc layers, no decals
// (v4's folds, stole, trim, veil and orb glow return in the decoration pass). Mitre, head, arms, staff, rig, height,
// frame and animation contract are those of v4; feet stay on the pivot row (ground anchor unchanged).
// boss-sister-gloam base.v4 (r4, from base.v3) — RESCALE to the new brief height, 2.9 m (46 px at 16 px a metre, 1.3x the
// drawn player), in the 64 x 80 large frame. The rig height follows the brief, and every hard-coded figure size (limb and
// sleeve radii, feet, belt, buckle, staff, ring, orb, mitre point, hem lift, fold and veil offsets) is multiplied by the
// figure scale k = 2.9 / 2.3, so the design, colours, facings and animation are those of v3 at the bigger size.
// One cheap fix from the v3 blind note (the face read as a dark mask): the face is flat on the skin ramp's lit mid step.
// boss-sister-gloam base.v3 (r3, from base.v2) — the decoration pass on the owner-approved v2 shape (silhouette kept,
// inside the line only). The robe, sleeves and mitre move to the cloth ramp, the family-h recolour ramp (meta.recolour),
// so the boss row's dusk violet dresses her in game; the robe is lit along the direction's light (linear, lit side
// up-left) with AO and light noise, and its folds are decals: dark fold lines with a lit edge on their light side. The
// mitre gets metal trim (a band at the brim and an orphrey up the front) and its brow shadow falls on the face; a pale
// accent stole runs down the robe front. The ring staff's orb glows (glow.1 orb, hot glow.0 core toward the light, a lit
// metal pixel on the ring). Side view: the near sleeve is a lit step over the robe with a cast shadow on the robe behind
// it, and a fold line down the skirt. Back view: a veil hangs from the mitre over the hair to the shoulders.
// boss-sister-gloam base.v2 (r2): feet now on the pivot row (ground = h-1), drawn to height 2.3 m, slimmer torso and skirt, robe hem lifted with feet showing; mitre and ring staff kept.
// was: base.v1 (r1) SHAPE DRAFT: Sister Gloam, a violet-robed caster of the ruined temple: tall pointed mitre, wide bell-sleeved
// robe flaring to the ground, a ring-headed staff held upright. Flat materials, no proc layers.
// template: — template: iso humanoid walker — facings and a walk cycle, each cell a 2D sprite standing on a 2:1
// ground shadow (the iso hero approach; use 3D mode when every facing must come from one model), on the shared biped rig
// (`ctx.lib.rigs.body`). Facings s, se, e, ne, n are drawn here; the engine mirrors the west ones. The rig turns the figure
// (`yaw`: 0 = facing the viewer, 90 = east, 180 = back): the face slides toward the facing side and disappears from behind,
// the body narrows in profile. Its walk steps the feet on the ground with a 1 px bob on the contact frames and swings the
// arms against the legs; `attack` swings the right arm, `hurt` recoils. This file only dresses the skeleton: silhouette
// first, then costume, gear and face; keep every size relative to ctx.size and colours to role ramps (R11).
export const meta = { brief: 'boss-sister-gloam', pass: 'u1', notes: 'shape draft: flowing robe with a tapered, ragged hem; flat materials', recolour: 'cloth' };

export const params = {
  cloth: { type: 'swap', options: ['cloth', 'leather', 'accent'], default: 'cloth' },
  item: { type: 'choice', options: ['blade', 'staff', 'none'], default: 'staff' },
  hood: { type: 'toggle', default: true, p: 0.35 },
};

// Geometry shared by render() and anchors(): the rig's pose for this state and phase, then head, face and hand on it, so the
// face and hand anchors sit exactly on the drawn pixels in every cell.
function layout(ctx) {
  const [w, h] = ctx.size, HM = 2.9, k = HM / 2.3, X = v => (v * w) / 64 * k, metre = ctx.dir.scale.metre ?? 16, hr = ctx.dir.scale.proportions?.headRatio ?? 0.4;
  const ground = h - 1, rig = ctx.lib.rigs.body('biped', ctx, { ground, height: Math.round((HM * metre - 7 * k) * 0.97), proportions: { head: hr * 0.951 } });
  const { sx, front, side } = rig, P = rig.pose(ctx.state, ctx.t), headH = rig.lengths.head / 0.92;
  const headW = Math.min(w * 0.62, headH * 1.2) * (1 - 0.12 * side), bodyW = Math.max(X(7), headW * 0.7) * (1 - 0.3 * side);
  const profile = side > 0.9, hcx = P.at('head', 0.5)[0], top = P.end('head')[1], hand = P.end('armR_lo');
  const fx = sx * headW * 0.24, fw = headW * (0.72 - 0.3 * side);
  // the face is seen from the front and in profile, not from behind; eyes on whole pixels (the finish repaints them)
  const showFace = front > -0.3, ey = Math.round(top + headH * 0.52), eh = Math.max(1, Math.round(X(2)));
  const eyes = !showFace ? [] : (profile ? [hcx + fx + fw * 0.15] : [hcx + fx - fw * 0.28, hcx + fx + fw * 0.2]).map(Math.round);
  const mouth = showFace ? [profile ? eyes[0] : Math.round(hcx + fx - 0.5), ey + eh] : null;
  return { w, h, X, rig, P, sx, front, side, ground, headH, headW, bodyW, profile, hcx, top, hand, fx, fw, showFace, eyes, ey, eh, mouth };
}

export function render(ctx) {
  const { pal } = ctx.dir, P = ctx.params, s = ctx.lib.t2.scene(...ctx.size), L = layout(ctx), cloth = pal[P.cloth];
  const { X, P: pose, sx, front, ground, headH, headW, bodyW, profile, hcx, top, hand, fx, fw, showFace, eyes, ey, eh } = L;
  const neck = pose.start('neck'), hip = pose.start('spine');
  let staffX = null;
  const limb = (a, b, r) => ({ type: 'capsule', a: pose.start(a), b: pose.end(b), r, mat: cloth, shade: 'flat', band: 1 });
  // legs, far side first: side by side facing the viewer or away, a stride in profile
  const legR = (profile ? 0.5 : 0.3) * bodyW / 2;
  s.add({ type: 'group', name: 'legs', underlay: true, mat: pal.leather, shade: 'flat', children: pose.far(['legL_up', 'legR_up']).flatMap(n => [{ ...limb(n, n, legR), mat: pal.leather }, { ...limb(n.replace('_up', '_lo'), n.replace('_up', '_lo'), legR), mat: pal.leather }]) });
  for (const n of pose.far(['legL_lo', 'legR_lo'])) { const e = pose.end(n); s.add({ type: 'ellipse', name: 'foot', underlay: true, cx: e[0] + sx * X(1), cy: ground - X(1), rx: Math.max(1.5, X(2.2)), ry: Math.max(1, X(1.2)), mat: pal.leather, shade: 'flat', band: 0 }); }
  // the held item: a blade turns with the hand, a staff stands beside it
  const item = () => {
    if (P.item === 'blade') {
      const a = pose.angles.armR_up - 180 + pose.angles.armR_lo + pose.angles.spine, dir = (180 - (ctx.state === 'walk' || ctx.state === 'idle' ? 0 : 0.4 * a)) * Math.PI / 180, len = X(15);
      const tip = pose.at('armR_lo', 1, len * Math.sin(dir), 0, -len * Math.cos(dir)), dx = tip[0] - hand[0], dy = tip[1] - hand[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]], hw = X(1.1), gw = X(1.2 + 1.3 * Math.abs(front));
      const at = (k, m) => `${hand[0] + d[0] * k + n[0] * m} ${hand[1] + d[1] * k + n[1] * m}`;
      s.add({ type: 'group', name: 'blade', underlay: true, children: [
        { type: 'path', d: `M${at(0, -hw)} L${at(l - X(3), -hw)} L${at(l, 0)} L${at(l - X(3), hw)} L${at(0, hw)} Z`, mat: pal.metal, shade: 'flat' },
        { type: 'path', d: `M${at(0, -gw)} L${at(Math.max(1, X(1.4)), -gw)} L${at(Math.max(1, X(1.4)), gw)} L${at(0, gw)} Z`, mat: pal.accent, shade: 'flat', band: 1 },
      ] });
    } else if (P.item === 'staff') { const hx = hand[0] + (profile ? 0 : Math.sign(hand[0] - pose.start('spine')[0] || 1) * X(3)); staffX = hx; s.add({ type: 'group', name: 'staff', underlay: true, children: [
      { type: 'rect', x: hx - X(0.75), y: top - X(1), w: Math.max(1, X(2)), h: ground - top, mat: pal.leather, shade: 'flat', band: 1 },
      { type: 'arc', name: 'ring', cx: hx, cy: top - X(2), r: X(3), w: Math.max(1, X(1.4)), a0: 0, a1: 360, mat: pal.metal, shade: 'flat', band: 1 },
      { type: 'circle', name: 'orb', cx: hx, cy: top - X(2), r: Math.max(1, X(1.2)), mat: pal.glow, shade: 'flat', band: 0 },
    ] }); }
  };
  if (front < -0.2) item(); // carried in front of the body: hidden behind it from the back
  const arm = n => ({ type: 'group', name: 'arm', underlay: true, children: [{ ...limb(`arm${n}_up`, `arm${n}_up`, Math.max(1, X(1.6))), name: 'sleeve' }, { ...limb(`arm${n}_lo`, `arm${n}_lo`, Math.max(1, X(1.6))), name: 'sleeve' }, { type: 'circle', cx: pose.end(`arm${n}_lo`)[0], cy: pose.end(`arm${n}_lo`)[1], r: Math.max(0.8, X(1.4)), mat: pal.skin, shade: 'flat', band: 0 }] });
  const arms = pose.far(['armL_up', 'armR_up']).map(n => n[3]);
  if (profile) s.add(arm(arms[0]));
  // the robe: one flowing A-line from the shoulders, its sides curving out to a ragged hem of tapered points of uneven
  // length (feet show through the notches); the hem trails behind the walk in profile and 3/4, sways, and swings back on
  // the attack
  const side = L.side, T = 2 * Math.PI * (ctx.t ?? 0), sh = bodyW / 2 + X(0.5), sw = bodyW * (profile ? 1.15 : 1.4), hem = ground - X(5);
  const trail = -sx * X(3) * side;
  const sway = ctx.state === 'walk' ? X(1.2) * Math.sin(T) : ctx.state === 'attack' ? -sx * X(1.6) * Math.sin(Math.PI * Math.min(1, (ctx.t ?? 0) * 1.4)) : X(0.5) * Math.sin(T);
  const tips = profile ? [0.7, 1, 0.5, 0.9] : [0.95, 0.45, 1, 0.55, 0.9], n = tips.length, drop = X(5);
  const flowAt = f => (trail + sway) * f; // the deeper the point, the more it flows
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), back = side > 0.3 ? (sx > 0 ? 1 - u : u) * 0.4 * side : 0, f = tips[i] + back;
    const flare = i === 0 ? -X(1.5) : i === n - 1 ? X(1.5) : 0, x = hip[0] - sw + 2 * sw * u + flare;
    pts.push([x + flowAt(f), Math.min(ground - 1, hem + drop * f)]);
    if (i < n - 1) pts.push([hip[0] - sw + 2 * sw * (i + 0.5) / (n - 1) + flowAt(0.15), hem - X(1) * (i % 2)]);
  }
  const r0 = pts[pts.length - 1], l0 = pts[0], cy = neck[1] + (hem - neck[1]) * 0.6, cw = sh + (sw - sh) * 0.3;
  let d = `M${neck[0] - sh} ${neck[1]} H${neck[0] + sh} Q${hip[0] + cw + flowAt(0.3)} ${cy} ${r0[0]} ${r0[1]}`;
  for (let i = pts.length - 2; i >= 1; i--) d += ` L${pts[i][0]} ${pts[i][1]}`;
  d += ` L${l0[0]} ${l0[1]} Q${hip[0] - cw + flowAt(0.3)} ${cy} ${neck[0] - sh} ${neck[1]} Z`;
  s.add({ type: 'path', name: 'robe', underlay: true, d, mat: cloth, shade: 'flat' });
  s.add({ type: 'group', name: 'body', underlay: true, children: [
    { type: 'rect', name: 'belt', x: hip[0] - bodyW / 2 - X(0.5), y: hip[1] - X(2), w: bodyW + X(1), h: Math.max(1, X(1.2)), mat: pal.leather, shade: 'flat', band: 2 },
    ...(front > 0.2 ? [{ type: 'rect', name: 'buckle', x: hip[0] - X(1) + sx * bodyW * 0.3, y: hip[1] - X(2), w: X(2), h: Math.max(1, X(1.2)), mat: pal.accent, shade: 'flat', band: 0 }] : []),
  ] });
  // arms: both sides facing the viewer or away, the near arm swinging in profile; the hand closes over the item's grip
  if (front >= -0.2) item();
  s.add(arm(profile ? arms[1] : arms[0]));
  if (!profile) s.add(arm(arms[1]));
  s.add({ type: 'group', name: 'head', underlay: true, children: [
    { type: 'ellipse', name: 'hair', cx: hcx, cy: top + headH * 0.48, rx: headW / 2, ry: headH * 0.5, mat: pal.hair, shade: 'flat' },
    ...(showFace ? [{ type: 'path', name: 'face', d: `M${hcx + fx - fw / 2} ${top + headH * 0.45} Q${hcx + fx} ${top + headH * 0.25} ${hcx + fx + fw / 2} ${top + headH * 0.45} V${top + headH * 0.72} Q${hcx + fx} ${top + headH * 1.02} ${hcx + fx - fw / 2} ${top + headH * 0.72} Z`, mat: pal.skin, shade: 'flat', band: 1 }] : []),
    ...(P.hood ? [{ type: 'path', name: 'mitre', d: `M${hcx - headW / 2 - X(1)} ${top + headH * 0.5} L${hcx} ${top - X(6)} L${hcx + headW / 2 + X(1)} ${top + headH * 0.5} Q${hcx} ${top + headH * 0.3} ${hcx - headW / 2 - X(1)} ${top + headH * 0.5} Z`, mat: cloth, shade: 'flat' }] : []),
  ] });
  for (const ex of eyes) s.add({ type: 'rect', name: 'eye', x: ex, y: ey, w: 1, h: eh, color: 'outline' });
  return s.render();
}

// Named points per frame: the finishing pass paints the face at eye/eye2/mouth (only where the face is visible);
// `hand` is exported in pack.json so effects and held props follow it in game (sprite.anchor('hand')).
export const anchors = ctx => {
  const L = layout(ctx), a = { ...L.rig.anchors(L.P), head: [Math.round(L.hcx + L.sx * L.w * 0.08), Math.round(L.top + L.headH * 0.5)] };
  delete a.ground;
  L.eyes.forEach((x, i) => { a[i ? 'eye2' : 'eye'] = [x, L.ey]; });
  if (L.mouth) a.mouth = L.mouth;
  return a;
};
