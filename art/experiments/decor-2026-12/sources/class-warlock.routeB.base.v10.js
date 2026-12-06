// class-warlock base.v10: decor pass on base.v7. Answers blind notes: "dark olive sinks" (coat tone, rim),
// "reads as soldier" (accent hem + lining, glow eyes, tome chain), "horns vanish" (specular).
import * as shape from './base.v7.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'coat', intent: 'colour: lift body ramp one step', op: 'tone', part: 'coat', shift: -1 },
  { id: 'form', intent: 'light: volume on coat', op: 'formShadow', parts: ['coat', 'upper-arm'] },
  { id: 'rim', intent: 'light: lit edge against dark floors', op: 'rim', parts: ['coat', 'head'] },
  { id: 'belt', intent: 'clothing', op: 'belt', part: 'belt', y: 0, band: 2 },
  { id: 'hem', intent: 'robe read: dark leather hem (accent budget)', op: 'trim', part: 'coat', edge: 'bottom', mat: 'leather', band: 1 },
  { id: 'eyes', intent: 'face', op: 'eyes', kind: 'slit' },
  { id: 'horns', intent: 'horns lit so they show at 1x', op: 'specular', parts: ['circlet-horn', 'dagger'] },
  { id: 'chain', intent: 'accoutrement: tome chain', op: 'strap', part: 'tome', from: 'tl', to: 'br', mat: 'metal', band: 1, chain: true },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v7' } });
