import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [158, 200];
const LAYOUT = {
  inputX: 0,
  inputY: 6,
  outputX: 0,
  outputY: SIZE[1] - 8,
};

export const volumeKnobNodeRenderer = createMkrNodeRenderer({
  id: "mkr.volume.knob",
  comfyClass: "MKRVolumeKnobNode",
  displayName: "MKR Volume Knob Node",
  size: SIZE,
  layout: LAYOUT,
});
