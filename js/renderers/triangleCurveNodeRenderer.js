import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [216, 156];
const LAYOUT = {
  inputX: 6,
  inputY: 78,
  outputX: 200,
  outputY: 78,
};

export const triangleCurveNodeRenderer = createMkrNodeRenderer({
  id: "mkr.curve.triangle",
  comfyClass: "MKRTriangleCurveNode",
  displayName: "MKR Triangle Curve Node",
  size: SIZE,
  layout: LAYOUT,
});
