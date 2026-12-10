// finish.v1 (f) on base.v2 — redrawn by direct pixels: a wider linen bundle with big planes (cloth.0 top, cloth.1 side,
// cloth.2 under), one unbroken leather cord with a knot, a gathered tied tip raised on top and a red tag hanging from the knot.
export const base = 'base.v2';
export const meta = { notes: 'cloth planes, unbroken cord + knot, raised tied tip, red tag' };
const ROWS = [
  '....oo....',
  '...oLLo.oo',
  '...oLkooAo',
  '..oLLLLoAo',
  '.oLLLLLMMo',
  '.oLLLLMMMo',
  '.occkcccco',
  '.oLLLMMMMo',
  '.oLLMMMMDo',
  '.oLMMMMDDo',
  '.oMMMDDDDo',
  '.oDDDDDDDo',
  '..oooooooo',
];
export function finish(g, ctx) {
  const { px } = ctx.lib;
  const P = ctx.dir.pal, map = { o: ctx.dir.outline, L: P.cloth[0], M: P.cloth[1], D: P.cloth[2], c: P.leather[1], k: P.leather[0], A: P.accent[1] };
  ROWS.forEach((r, j) => [...r].forEach((ch, i) => { if (map[ch]) g.set(11 + i, 12 + j, map[ch]); }));
  px.fix.orphans(g);
  return g;
}
