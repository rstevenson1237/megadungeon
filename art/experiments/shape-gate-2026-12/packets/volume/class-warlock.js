// class-warlock base.v11: shape-gate 2a VOLUME DRAFT on base.v7 (the approved shape). Gate image only.
// rim copied from route B's base.v10 (kept by 2 of 2). Route B's coat tone (one step lighter) is left out on purpose:
// it cost the Warlock its dark-caster read (review section 2, "tone"). lock.mjs must PASS against base.v7.
import * as shape from './base.v7.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'volume', op: 'reshade', parts: { coat: 'normal', head: 'sphere', 'upper-arm': 'cyl', forearm: 'cyl', thigh: 'cyl', shin: 'cyl' } },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['coat', 'head'] },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'g1', notes: 'shape-gate 2a volume draft on base.v7' } });
