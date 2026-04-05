import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [168, 194];
const LAYOUT = {
  inputX: -8,
  inputY: 40,
  outputX: SIZE[0] + 8,
  outputY: SIZE[1] - 40,
};

export const funkyNodeRenderer = createMkrNodeRenderer({
  id: "mkr.funky",
  comfyClass: "MKRFunkyNode",
  displayName: "MKR Funky Node",
  size: SIZE,
  layout: LAYOUT,
});
