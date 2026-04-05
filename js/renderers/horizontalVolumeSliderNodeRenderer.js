import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [236, 124];
const LAYOUT = {
  inputX: 6,
  inputY: 40,
  outputX: 220,
  outputY: SIZE[1] - 40,
};

export const horizontalVolumeSliderNodeRenderer = createMkrNodeRenderer({
  id: "mkr.volume.slider.horizontal",
  comfyClass: "MKRHorizontalVolumeSliderNode",
  displayName: "MKR Horizontal Volume Slider Node",
  size: SIZE,
  layout: LAYOUT,
});
