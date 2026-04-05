import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [196, 196];
const LAYOUT = {
  inputX: 6,
  inputY: 98,
  outputX: 180,
  outputY: 98,
};

export const xyPadNodeRenderer = createMkrNodeRenderer({
  id: "mkr.xy.pad",
  comfyClass: "MKRXYPadNode",
  displayName: "MKR XY Pad Node",
  size: SIZE,
  layout: LAYOUT,
});
