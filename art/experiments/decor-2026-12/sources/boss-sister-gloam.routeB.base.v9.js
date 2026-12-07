// boss-sister-gloam base.v9: decor pass on base.v6 (approved shape). Blind note: face is a flat dark blob, no eyes/jaw,
// hands orange, hood rim flat, ragged hem stray pixels.
import * as shape from './base.v6.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'robe-vol', intent: 'light: robe volume', op: 'formShadow', parts: ['robe', 'mantle'] },
  { id: 'rim', intent: 'light: lit edge on hood and mantle', op: 'rim', parts: ['hood', 'mantle'] },
  { id: 'face', intent: 'face: lighter cheeks/jaw', op: 'tone', part: 'face', shift: -1 },
  { id: 'hood-rim', intent: 'hood inner rim darker', op: 'innerLine', between: [['hood', 'face']], band: 'ink' },
  { id: 'eyes', intent: 'face: 2 bright eye pixels', op: 'eyes', kind: 'pair', part: 'face', mat: 'metal', band: 0 },
  { id: 'mouth', intent: 'face: jaw line', op: 'mouth', kind: 'line', part: 'face' },
  { id: 'hem', intent: 'hem: consistent trim', op: 'trim', part: 'robe', edge: 'bottom', mat: 'cloth', band: 'ink' },
  { id: 'crook', intent: 'light', op: 'specular', part: 'crook' },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v6' } });
