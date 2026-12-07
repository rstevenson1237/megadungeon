// boss-eshkal-the-unmaker base.v15: shape-gate 2a VOLUME DRAFT on base.v14 (Robert's revised shape draft, S1). Gate image only.
// Layers copied from route B's base.v11 (December 6 test): torso-volume (kept by 2 of 2 reviewers) and rim. No pixel
// outside the shape changes (lock.mjs must PASS against base.v14).
import * as shape from './base.v14.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { torso: { shade: 'sphere', gain: 0.8 }, neck: { shade: 'cyl', gain: 0.5 }, 'fore-leg': { shade: 'cyl', gain: 0.5 }, 'hind-leg': { shade: 'cyl', gain: 0.5 }, tail: { shade: 'cyl', gain: 0.5 } } },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['torso', 'head', 'horn'] },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v14' } });
