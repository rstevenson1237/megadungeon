// finish.v1 (f) on base.v4 — redo.md: stacked fold layers read via a darker band under the top fold, a collar/hood flap
// folded over a gold clasp (gold ramp allowed on props), highlight only on the lit (upper-left) rim. Tokens only (R11).
export const base = 'base.v4';
export const meta = { notes: 'cloak: dark seam band between folds, collar flap with gold clasp, lit rim only' };
export function finish(g, ctx) {
  const { px } = ctx.lib, { pal } = ctx.dir;
  px.fix.orphans(g);
  const setc = (x, y, c) => { if (g.alpha(x, y) > 0 && px.tokenAt(g, [x, y]) !== 'outline') g.set(x, y, c); };
  // seam band: the top fold's front edge casts a 1 px dark band across the front-left face, then a second step
  for (let x = 7; x <= 15; x++) setc(x, 22 + Math.floor((x - 7) * 0.45), pal.cloth[2]);
  for (let x = 16; x <= 23; x++) setc(x, 25 - Math.floor((x - 16) * 0.55), pal.cloth[2]);
  // collar / hood flap over the clasp: lit rim above, mid body, shadow hem below
  for (let x = 10; x <= 17; x++) { setc(x, 20, pal.cloth[0]); setc(x, 21, pal.cloth[1]); setc(x, 22, pal.cloth[2]); }
  setc(10, 21, pal.cloth[0]); setc(17, 21, pal.cloth[2]);
  g.set(13, 21, pal.gold[0]); g.set(14, 21, pal.gold[0]); g.set(13, 22, pal.gold[1]); g.set(14, 22, pal.gold[1]);
  g.set(12, 23, pal.cloth[2]); g.set(15, 23, pal.cloth[2]);
  px.light.rim(g, { ramps: ['cloth'] });
  px.fix.jaggies(g);
  return g;
}
