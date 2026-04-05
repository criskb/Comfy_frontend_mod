import { getLiteGraphGlobal, setNodeTitleMode } from "../lib/domRenderer.js";

function hasArrayValue(value) {
  return Array.isArray(value) && value.length >= 2;
}

function normalizeKeys(keys) {
  return Array.from(
    new Set(
      (keys || [])
        .map((value) => String(value || "").trim())
        .filter((value) => value.length > 0),
    ),
  );
}

function matchesValue(keys, value) {
  if (!value) {
    return false;
  }

  return keys.includes(String(value).trim());
}

function setExactNodeSize(node, size) {
  if (!node || !hasArrayValue(size)) {
    return;
  }

  const nextSize = [...size];
  const currentWidth = Number(node.size?.[0]) || 0;
  const currentHeight = Number(node.size?.[1]) || 0;

  if (currentWidth === nextSize[0] && currentHeight === nextSize[1]) {
    return;
  }

  if (typeof node.setSize === "function") {
    node.setSize(nextSize);
    return;
  }

  node.size = nextSize;
}

function applyNodeDefaults(node, config) {
  if (!node) {
    return;
  }

  const litegraph = getLiteGraphGlobal();
  node.collapsable = false;
  node.resizable = false;
  node.flags = typeof node.flags === "object" && node.flags !== null ? node.flags : {};
  node.flags.collapsable = false;
  node.flags.resizable = false;
  node.title = "";

  if (litegraph?.NO_TITLE !== undefined) {
    setNodeTitleMode(node, litegraph.NO_TITLE);
  }

  setExactNodeSize(node, config.size);
  config.applyInstanceDefaults?.(node);
}

export function createMkrNodeRenderer(config) {
  const nodeKeys = normalizeKeys([
    config.id,
    config.comfyClass,
    config.displayName,
    ...(config.aliases || []),
  ]);

  return {
    ...config,
    nativeRendererKeys: nodeKeys,

    matchesNodeDef(nodeData) {
      return [nodeData?.name, nodeData?.display_name, nodeData?.type].some((value) =>
        matchesValue(nodeKeys, value),
      );
    },

    matchesNode(node) {
      const runtimeNodeData = node?.constructor?.nodeData;
      return [
        node?.__mkrVueRendererId,
        node?.constructor?.__mkrVueRendererId,
        node?.constructor?.prototype?.__mkrVueRendererId,
        node?.comfyClass,
        node?.constructor?.comfyClass,
        node?.constructor?.type,
        node?.type,
        node?.title,
        runtimeNodeData?.name,
        runtimeNodeData?.display_name,
      ].some((value) => matchesValue(nodeKeys, value));
    },

    setupType(nodeType) {
      const setupFlag = `__mkrSetupComplete_${config.id.replaceAll(".", "_")}`;
      if (nodeType?.[setupFlag]) {
        return;
      }

      nodeType[setupFlag] = true;
      nodeType.__mkrVueRendererId = config.id;
      nodeType.comfyClass = nodeType.comfyClass || config.comfyClass;
      nodeType.title = config.displayName;
      nodeType.size = [...config.size];

      if (nodeType.prototype) {
        nodeType.prototype.__mkrVueRendererId = config.id;
      }

      const litegraph = getLiteGraphGlobal();
      if (litegraph?.NO_TITLE !== undefined) {
        setNodeTitleMode(nodeType, litegraph.NO_TITLE);
      }
      nodeType.collapsable = false;

      const originalOnNodeCreated = nodeType.prototype?.onNodeCreated;
      nodeType.prototype.onNodeCreated = function onNodeCreated() {
        const result = originalOnNodeCreated?.apply(this, arguments);
        applyNodeDefaults(this, config);
        return result;
      };

      const originalOnGraphConfigured = nodeType.prototype?.onGraphConfigured;
      nodeType.prototype.onGraphConfigured = function onGraphConfigured() {
        const result = originalOnGraphConfigured?.apply(this, arguments);
        applyNodeDefaults(this, config);
        return result;
      };

      const originalOnAfterGraphConfigured =
        nodeType.prototype?.onAfterGraphConfigured;
      nodeType.prototype.onAfterGraphConfigured =
        function onAfterGraphConfigured() {
          const result = originalOnAfterGraphConfigured?.apply(this, arguments);
          applyNodeDefaults(this, config);
          return result;
        };
    },
  };
}
