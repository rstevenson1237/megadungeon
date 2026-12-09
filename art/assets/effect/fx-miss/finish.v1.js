// finish.v1 (f) on base.v2 — warm dusty grey-brown: the cool cloth whoosh is remapped to the stone ramp tinted warm with
// accent.0 (peach) on the lit steps, so it reads as kicked-up dust, not snow; the arc stays open (no closing outline).
export const base = 'base.v2';
export const meta = { notes: 'recolour whoosh to warm dust: stone + accent.0, open arc' };
export function finish(g, ctx) {
  const P = ctx.dir.pal, w = g.w, h = g.h;
  const swap = new Map([[P.cloth[0].toLowerCase(), P.accent[0]], [P.cloth[1].toLowerCase(), P.stone[0]]]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = g.get(x, y);
    if (typeof c === 'string' && swap.has(c.toLowerCase())) g.set(x, y, ((x + y) % 3 === 0) ? P.stone[1] : swap.get(c.toLowerCase()));
  }
  return g;
}
