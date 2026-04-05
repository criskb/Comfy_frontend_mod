import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [380, 270];
const LAYOUT = {
  inputX: 6,
  inputY: 135,
  outputX: 364,
  outputY: 135,
};

export const realtimeImageFxNodeRenderer = createMkrNodeRenderer({
  id: "mkr.image.fx.realtime",
  comfyClass: "MKRRealtimeImageFXNode",
  displayName: "MKR Realtime Image FX Node",
  size: SIZE,
  layout: LAYOUT,
});
