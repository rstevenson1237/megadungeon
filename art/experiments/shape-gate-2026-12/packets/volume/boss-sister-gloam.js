// boss-sister-gloam base.v9: shape-gate 2a VOLUME DRAFT on base.v6 (the approved flat shape: 13 flat parts). Gate image only.
// rim and face tone copied from route B's base.v9 (kept by 2 of 2 reviewers each); the reshade is the design's plan for
// Gloam (design.md section D), not drawn in the December test. lock.mjs must PASS against base.v6.
import * as shape from './base.v6.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { robe: 'normal', mantle: 'sphere', hood: 'sphere', sleeve: 'cyl', staff: 'cyl' } },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['hood', 'mantle'] },
  { id: 'face', intent: 'tone: face one step lighter', op: 'tone', part: 'face', shift: -1 },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v6' } });
