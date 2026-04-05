import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [216, 156];
const LAYOUT = {
  inputX: 6,
  inputY: 78,
  outputX: 200,
  outputY: 78,
};

export const sineCurveNodeRenderer = createMkrNodeRenderer({
  id: "mkr.curve.sine",
  comfyClass: "MKRSineCurveNode",
  displayName: "MKR Sine Curve Node",
  size: SIZE,
  layout: LAYOUT,
});
