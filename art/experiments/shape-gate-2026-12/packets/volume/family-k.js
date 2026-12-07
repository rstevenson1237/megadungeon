// family-k base.v9: shape-gate 2a VOLUME DRAFT on base.v5 (the approved shape). Gate image only.
// vol copied from route B's base.v9 (kept by 2 of 2); rim added on the head and belly (the design's plan for the
// kobold). lock.mjs must PASS against base.v5.
import * as shape from './base.v5.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { belly: 'sphere', head: 'sphere', snout: 'cyl-x' } },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['head', 'belly'] },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v5' } });
