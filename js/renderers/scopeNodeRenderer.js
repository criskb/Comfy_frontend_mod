import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const SIZE = [228, 144];
const LAYOUT = {
  inputX: 6,
  inputY: 72,
  outputX: 222,
  outputY: 72,
};

export const scopeNodeRenderer = createMkrNodeRenderer({
  id: "mkr.scope",
  comfyClass: "MKRScopeNode",
  displayName: "MKR Scope Node",
  size: SIZE,
  layout: LAYOUT,
});
