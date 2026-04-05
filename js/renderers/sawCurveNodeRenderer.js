import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [216, 156];
const LAYOUT = {
  inputX: 6,
  inputY: 78,
  outputX: 200,
  outputY: 78,
};

export const sawCurveNodeRenderer = createMkrNodeRenderer({
  id: "mkr.curve.saw",
  comfyClass: "MKRSawCurveNode",
  displayName: "MKR Saw Curve Node",
  size: SIZE,
  layout: LAYOUT,
});
