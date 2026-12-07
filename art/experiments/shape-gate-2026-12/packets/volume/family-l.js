// family-l base.v9: shape-gate 2a VOLUME DRAFT on base.v5 (the approved shape; its limbs are already cyl-shaded).
// Gate image only. lift (tone) and rim copied from route B's base.v8. lock.mjs must PASS against base.v5.
import * as shape from './base.v5.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { body: 'normal', head: 'sphere' } },
  { id: 'lift', intent: 'tone: body one step lighter (sinks into the floor)', op: 'tone', parts: ['body', 'tail'], shift: -1 },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['body', 'head', 'tail'] },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v5' } });
