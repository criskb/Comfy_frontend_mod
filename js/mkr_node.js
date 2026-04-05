import { app } from "/scripts/app.js";

import { ensureMkrNodeStyles } from "./lib/assets.js";
import { funkyNodeRenderer } from "./renderers/funkyNodeRenderer.js";
import { horizontalVolumeSliderNodeRenderer } from "./renderers/horizontalVolumeSliderNodeRenderer.js";
import { imagePreviewNodeRenderer } from "./renderers/imagePreviewNodeRenderer.js";
import { landscapeVolumeKnobNodeRenderer } from "./renderers/landscapeVolumeKnobNodeRenderer.js";
import { omniNodeRenderer } from "./renderers/omniNodeRenderer.js";
import { orbitNodeRenderer } from "./renderers/orbitNodeRenderer.js";
import { prismNodeRenderer } from "./renderers/prismNodeRenderer.js";
import { pulseNodeRenderer } from "./renderers/pulseNodeRenderer.js";
import { realtimeImageFxNodeRenderer } from "./renderers/realtimeImageFxNodeRenderer.js";
import { sawCurveNodeRenderer } from "./renderers/sawCurveNodeRenderer.js";
import { scopeNodeRenderer } from "./renderers/scopeNodeRenderer.js";
import { sineCurveNodeRenderer } from "./renderers/sineCurveNodeRenderer.js";
import { toggleNodeRenderer } from "./renderers/toggleNodeRenderer.js";
import { triangleCurveNodeRenderer } from "./renderers/triangleCurveNodeRenderer.js";
import { volumeKnobNodeRenderer } from "./renderers/volumeKnobNodeRenderer.js";
import { volumeSliderNodeRenderer } from "./renderers/volumeSliderNodeRenderer.js";
import { xyPadNodeRenderer } from "./renderers/xyPadNodeRenderer.js";

const RENDERERS = [
  toggleNodeRenderer,
  volumeSliderNodeRenderer,
  horizontalVolumeSliderNodeRenderer,
  volumeKnobNodeRenderer,
  landscapeVolumeKnobNodeRenderer,
  imagePreviewNodeRenderer,
  funkyNodeRenderer,
  omniNodeRenderer,
  xyPadNodeRenderer,
  pulseNodeRenderer,
  realtimeImageFxNodeRenderer,
  sineCurveNodeRenderer,
  triangleCurveNodeRenderer,
  sawCurveNodeRenderer,
  scopeNodeRenderer,
  orbitNodeRenderer,
  prismNodeRenderer,
];
const NATIVE_RENDERER_GLOBAL_KEY = "__comfyVueNodeRenderers";

function findRenderer(predicate) {
  return RENDERERS.find(predicate) || null;
}

function getComfyApiRendererBridge() {
  const bridge = globalThis?.comfyAPI?.nodeRenderers;
  if (!bridge || typeof bridge.hasVueNodeRenderer !== "function") {
    return null;
  }

  return bridge;
}

function getNativeRendererBridge() {
  const bridge = globalThis?.[NATIVE_RENDERER_GLOBAL_KEY];
  if (!bridge || typeof bridge.hasVueNodeRenderer !== "function") {
    return null;
  }

  return bridge;
}

function nativeRendererExists(bridge, renderer) {
  return !!bridge?.hasVueNodeRenderer?.(...(renderer?.nativeRendererKeys || []));
}

function sleep(ms) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms);
  });
}

async function waitForNativeRendererBridge(timeoutMs = 1500) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const comfyApiBridge = getComfyApiRendererBridge();
    if (comfyApiBridge) {
      return comfyApiBridge;
    }

    const globalBridge = getNativeRendererBridge();
    if (globalBridge) {
      return globalBridge;
    }

    await sleep(32);
  }

  const comfyApiBridge = getComfyApiRendererBridge();
  if (comfyApiBridge) {
    return comfyApiBridge;
  }

  const globalBridge = getNativeRendererBridge();
  if (globalBridge) {
    return globalBridge;
  }

  return null;
}

async function hasNativeMkrRenderer(renderer) {
  const bridge = await waitForNativeRendererBridge();
  return nativeRendererExists(bridge, renderer);
}

app.registerExtension({
  name: "mkrshift.node_renderer",

  async beforeRegisterNodeDef(nodeType, nodeData) {
    const renderer = findRenderer((candidate) => candidate.matchesNodeDef?.(nodeData, nodeType));
    if (!renderer) return;
    renderer.setupType?.(nodeType, nodeData);
  },

  async nodeCreated(node) {
    const renderer = findRenderer((candidate) => candidate.matchesNode?.(node));
    if (!renderer) return;

    node.__mkrVueRendererId = renderer.id;
    if (node.constructor) {
      node.constructor.__mkrVueRendererId = renderer.id;
      if (node.constructor.prototype) {
        node.constructor.prototype.__mkrVueRendererId = renderer.id;
      }
    }

    if (await hasNativeMkrRenderer(renderer)) {
      return;
    }

    ensureMkrNodeStyles();
    renderer.attach?.(node);
  },
});
