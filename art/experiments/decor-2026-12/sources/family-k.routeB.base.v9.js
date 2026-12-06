// family-k base.v9: decor pass on base.v5 (approved shape). Blind note: "head is a round bald skull, no reptile snout or
// horns", "scaly skin on the body ramp", "clean the torso clusters", "front facings noisy". Form (snout length, horn size) is locked.
import * as shape from './base.v5.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'vol', intent: 'clean torso clusters: even volume', op: 'reshade', parts: { belly: 'sphere', head: 'sphere', snout: 'cyl-x' } },
  { id: 'form', intent: 'light: clean one-step shadow', op: 'formShadow', parts: ['body', 'tail', 'leg'] },
  { id: 'scales', intent: 'scaly skin on the body ramp', op: 'scales', parts: ['tail', 'body', 'leg'], step: 3, density: 0.6, margin: 0, shift: 1 },
  { id: 'horn', intent: 'horns read: lit tips', op: 'specular', part: 'horn', n: 1, band: 0, mat: 'hair' },
  { id: 'mouth', intent: 'snout: reptile jaw line', op: 'mouth', kind: 'jaw', part: 'snout', w: 3 },
  { id: 'eyes', intent: 'face: slit reptile eyes', op: 'eyes', kind: 'slit' },
  { id: 'belt', intent: 'clothing: belt', op: 'belt', part: 'belly', y: 0.85, band: 1, buckle: false },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v5' } });
