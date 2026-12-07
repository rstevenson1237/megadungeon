// boss-old-mawkin base.v13: shape-gate 2a VOLUME DRAFT on base.v4 (the approved flat shape). Gate image only.
// Layers copied from route B's base.v13 (December 6 test): volume (reshade) and rim. lock.mjs must PASS against base.v4.
import * as shape from './base.v4.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { torso: 'sphere', belly: 'sphere', legs: 'cyl', neckL: 'cyl-y', neckR: 'cyl-y', skull: 'sphere' } },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['torso', 'head', 'legs'] },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v4' } });
