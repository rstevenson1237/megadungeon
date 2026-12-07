// boss-old-mawkin base.v13: decor pass on base.v4 (approved shape). Blind note: "legs straight boxy pillars", "striped
// belly band looks mechanical", "pillow shading on the torso". Form (bent haunches, clawed feet, thicker necks) is a shape revision.
import * as shape from './base.v4.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  // pillow shading on torso, rounder belly (answers: pillow shading, mechanical band)
  { id: 'volume', intent: 'light', op: 'reshade', parts: { torso: 'sphere', belly: 'sphere', legs: 'cyl', neckL: 'cyl-y', neckR: 'cyl-y', skull: 'sphere' } },
  // soften pillar legs and the body bulk with a shadow side (answers: boxy pillars)
  { id: 'form', intent: 'light', op: 'formShadow', parts: ['legs', 'torso', 'belly'] },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['torso', 'head', 'legs'] },
  // belly seam off the torso instead of a hard stripe
  { id: 'seam', intent: 'outline', op: 'innerLine', between: [['torso', 'belly']], band: 'ink' },
  // hide-like scale marks across body and legs to break up the flat bands
  { id: 'hide', intent: 'texture', op: 'scales', parts: ['torso', 'legs'], step: 3, margin: 1, density: 0.6, shift: 1 },
  { id: 'eyes', intent: 'face', op: 'eyes', kind: 'slit', part: 'skull' },
  { id: 'maw', intent: 'face', op: 'mouth', kind: 'fangs', part: 'head' },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v4' } });
