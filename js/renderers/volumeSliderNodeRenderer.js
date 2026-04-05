import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [142, 244];
const LAYOUT = {
  inputX: 0,
  inputY: 8,
  outputX: 0,
  outputY: SIZE[1] - 10,
};

export const volumeSliderNodeRenderer = createMkrNodeRenderer({
  id: "mkr.volume.slider",
  comfyClass: "MKRVolumeSliderNode",
  displayName: "MKR Volume Slider Node",
  size: SIZE,
  layout: LAYOUT,
});
