import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [164, 176];
const LAYOUT = {
  inputX: 6,
  inputY: 88,
  outputX: 148,
  outputY: 88,
};

export const pulseNodeRenderer = createMkrNodeRenderer({
  id: "mkr.pulse",
  comfyClass: "MKRPulseNode",
  displayName: "MKR Pulse Node",
  size: SIZE,
  layout: LAYOUT,
});
