import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [188, 188];
const LAYOUT = {
  inputX: 6,
  inputY: 94,
  outputX: 172,
  outputY: 94,
};

export const omniNodeRenderer = createMkrNodeRenderer({
  id: "mkr.omni",
  comfyClass: "MKROmniNode",
  displayName: "MKR Omni Node",
  size: SIZE,
  layout: LAYOUT,
});
