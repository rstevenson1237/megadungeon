// family-l base.v8: decor pass on base.v5. Blind note: "dark body sinks into the floor", "lift the back highlight a step".
// Limb thickness and the back-facing head wedge are FORM: the kit cannot fix them (reshade only softens).
import * as shape from './base.v5.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'lift', intent: 'colour: body sinks', op: 'tone', parts: ['body', 'tail'], shift: -1 },
  { id: 'form', intent: 'light', op: 'formShadow', parts: ['body', 'tail', 'lower-leg'] },
  { id: 'rim', intent: 'light: lift back highlight', op: 'rim', parts: ['body', 'head', 'tail'] },
  { id: 'scales', intent: 'accoutrement: reptile skin', op: 'scales', parts: ['body', 'tail'], step: 3, density: 1, margin: 0 },
  { id: 'spec', intent: 'light', op: 'specular', parts: ['head', 'body'], band: 0 },
  { id: 'eyes', intent: 'face', op: 'eyes', kind: 'slit', when: 'front' },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v5' } });
