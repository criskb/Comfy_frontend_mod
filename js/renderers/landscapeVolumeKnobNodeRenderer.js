import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [248, 128];
const LAYOUT = {
  inputX: 6,
  inputY: 64,
  outputX: 232,
  outputY: 64,
};

export const landscapeVolumeKnobNodeRenderer = createMkrNodeRenderer({
  id: "mkr.volume.knob.landscape",
  comfyClass: "MKRLandscapeVolumeKnobNode",
  displayName: "MKR Landscape Volume Knob Node",
  size: SIZE,
  layout: LAYOUT,
});
