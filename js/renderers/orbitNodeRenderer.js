import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [184, 184];
const LAYOUT = {
  inputX: 6,
  inputY: 92,
  outputX: 168,
  outputY: 92,
};

export const orbitNodeRenderer = createMkrNodeRenderer({
  id: "mkr.orbit",
  comfyClass: "MKROrbitNode",
  displayName: "MKR Orbit Node",
  size: SIZE,
  layout: LAYOUT,
});
