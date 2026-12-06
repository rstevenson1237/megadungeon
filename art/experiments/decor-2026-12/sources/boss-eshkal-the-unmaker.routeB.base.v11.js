// boss-eshkal-the-unmaker base.v11: decor pass on base.v7 (approved shape). Blind note: flat pillow shading, rubbery
// limbs, "model the torso with plane shading", "crack motif fewer and darker", wing stub reads as a hand.
// Form (taper, joined limbs, jointed claws, bigger wings/head) cannot be fixed here: that is a shape revision.
import * as shape from './base.v7.js';
import { decorate } from '../../../lib/decor.v1.js';
export const LAYERS = [
  { id: 'torso-volume', intent: 'plane shading on torso (note)', op: 'reshade', parts: { torso: { shade: 'sphere', gain: 0.8 }, neck: { shade: 'cyl', gain: 0.5 }, 'fore-leg': { shade: 'cyl', gain: 0.5 }, 'hind-leg': { shade: 'cyl', gain: 0.5 }, tail: { shade: 'cyl', gain: 0.5 } } },
  { id: 'form', intent: 'unpillow limbs', op: 'formShadow', parts: ['torso', 'hind-leg', 'fore-leg', 'tail'] },
  { id: 'rim', intent: 'light', op: 'rim', parts: ['torso', 'head', 'horn'] },
  { id: 'back-scales', intent: 'texture instead of flat tone', op: 'scales', parts: ['torso', 'tail'], step: 3, density: 0.5, margin: 1 },
  { id: 'claws', intent: 'jointed claws read', op: 'specular', parts: ['claw', 'wing-claw', 'horn'], n: 2 },
  { id: 'finger-ink', intent: 'wing fingers read as fingers, not a hand', op: 'innerLine', between: [['wing-finger', 'membrane']] },
  { id: 'eyes', intent: 'face', op: 'eyes', kind: 'glow', core: true },
  { id: 'fangs', intent: 'face', op: 'mouth', kind: 'fangs', part: 'head' },
];
export const { render, anchors, meta, params } = decorate(shape, LAYERS, { meta: { pass: 'b1', notes: 'decor pass on base.v7' } });
