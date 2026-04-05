import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [206, 200];
const LAYOUT = {
  inputX: 6,
  inputY: 93,
  outputX: 6,
  outputY: 93,
};

export const imagePreviewNodeRenderer = createMkrNodeRenderer({
  id: "mkr.image.preview",
  comfyClass: "MKRImagePreviewNode",
  displayName: "MKR Image Preview Node",
  size: SIZE,
  layout: LAYOUT,
});
