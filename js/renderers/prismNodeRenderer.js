import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [176, 196];
const LAYOUT = {
  inputX: 6,
  inputY: 98,
  outputX: 160,
  outputY: 98,
};

export const prismNodeRenderer = createMkrNodeRenderer({
  id: "mkr.prism",
  comfyClass: "MKRPrismNode",
  displayName: "MKR Prism Node",
  size: SIZE,
  layout: LAYOUT,
});
