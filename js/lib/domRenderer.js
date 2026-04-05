function hasArrayValue(value) {
  return Array.isArray(value) && value.length >= 2;
}

export function getLiteGraphGlobal() {
  return globalThis.LiteGraph || globalThis.window?.LiteGraph || null;
}

export function setNodeTitleMode(node, titleMode) {
  if (!node) {
    return false;
  }

  let target = node;
  let descriptor = null;

  while (target && !descriptor) {
    descriptor = Object.getOwnPropertyDescriptor(target, "title_mode") || null;
    target = Object.getPrototypeOf(target);
  }

  try {
    if (!descriptor || descriptor.writable || typeof descriptor.set === "function") {
      node.title_mode = titleMode;
      return true;
    }

    if (descriptor.configurable) {
      Object.defineProperty(node, "title_mode", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: titleMode,
      });
      return true;
    }
  } catch (_error) {
    return false;
  }

  return false;
}

export function getWidget(node, name) {
  const widgetName = String(name || "");
  return Array.isArray(node?.widgets)
    ? node.widgets.find((widget) => String(widget?.name || "") === widgetName) || null
    : null;
}

export function setWidgetValue(node, name, value) {
  const widget = getWidget(node, name);
  if (!widget) return false;
  widget.value = value;
  widget.callback?.(value);
  return true;
}

export function isInputLinked(node, slotIndex = 0) {
  return Boolean(node?.inputs?.[slotIndex]?.link);
}

export function hideWidget(widget, seen = new Set()) {
  if (!widget || seen.has(widget)) {
    return;
  }
  seen.add(widget);

  widget.hidden = true;
  widget.visible = false;
  widget.type = "hidden";
  widget.options = {
    ...(widget.options || {}),
    hidden: true,
    visible: false,
    serialize: true,
  };
  widget.computeSize = () => [0, -4];
  widget.computeLayoutSize = () => ({
    minHeight: 0,
    maxHeight: 0,
    minWidth: 0,
    preferredWidth: 0,
  });
  widget.draw = () => {};
  widget.last_y = 0;
  widget.y = 0;

  for (const key of ["element", "inputEl", "textarea", "controlEl"]) {
    const element = widget?.[key];
    if (!element?.style) continue;
    element.style.display = "none";
    element.style.visibility = "hidden";
    element.style.height = "0px";
    element.style.minHeight = "0px";
    element.style.maxHeight = "0px";
    element.style.margin = "0";
    element.style.padding = "0";
    element.style.overflow = "hidden";
    if (element.parentElement?.style) {
      element.parentElement.style.display = "none";
      element.parentElement.style.visibility = "hidden";
      element.parentElement.style.height = "0px";
      element.parentElement.style.minHeight = "0px";
      element.parentElement.style.maxHeight = "0px";
      element.parentElement.style.margin = "0";
      element.parentElement.style.padding = "0";
      element.parentElement.style.overflow = "hidden";
    }
  }

  const linkedWidgets = Array.isArray(widget.linkedWidgets)
    ? widget.linkedWidgets
    : Array.isArray(widget.linked_widgets)
      ? widget.linked_widgets
      : [];
  linkedWidgets.forEach((linkedWidget) => hideWidget(linkedWidget, seen));
}

export function applyNodeChrome(node, size) {
  if (!node || !hasArrayValue(size)) return;

  const litegraph = getLiteGraphGlobal();
  node.resizable = false;
  node.collapsable = false;
  node.flags = typeof node.flags === "object" && node.flags !== null ? node.flags : {};
  node.flags.resizable = false;
  node.title = "";
  if (litegraph?.NO_TITLE !== undefined) {
    setNodeTitleMode(node, litegraph.NO_TITLE);
  }

  node.size = [...size];

  for (const slot of node.inputs || []) {
    slot.label = "";
  }
  for (const slot of node.outputs || []) {
    slot.label = "";
  }
}

export function installConnectionLayout(node, size, layout) {
  if (!node || !hasArrayValue(size) || node.__mkrConnectionLayoutInstalled) {
    return;
  }

  const originalGetConnectionPos =
    typeof node.getConnectionPos === "function" ? node.getConnectionPos : null;
  const originalComputeSize =
    typeof node.computeSize === "function" ? node.computeSize : null;

  node.__mkrConnectionLayoutInstalled = true;
  node.getConnectionPos = function getConnectionPos(isInput, slotNumber, out) {
    if (this.flags?.collapsed && originalGetConnectionPos) {
      return originalGetConnectionPos.call(this, isInput, slotNumber, out);
    }

    const target = out || [0, 0];
    target[0] = this.pos[0] + (isInput ? layout.inputX : layout.outputX);
    target[1] = this.pos[1] + (isInput ? layout.inputY : layout.outputY);
    return target;
  };

  node.computeSize = function computeSize() {
    if (this.flags?.collapsed && originalComputeSize) {
      return originalComputeSize.apply(this, arguments);
    }
    return [...size];
  };
}

export function addDomWidget(node, widgetName, root, size) {
  if (!node?.addDOMWidget || !root || !hasArrayValue(size)) {
    return null;
  }

  const widget = node.addDOMWidget(widgetName, "DOM", root, {
    serialize: false,
    hideOnZoom: false,
  });
  widget.computeSize = () => [...size];
  widget.computeLayoutSize = () => ({
    minHeight: size[1],
    maxHeight: size[1],
    minWidth: size[0],
    preferredWidth: size[0],
  });
  widget.y = 0;
  widget.last_y = 0;
  return widget;
}

function normalizeColor(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function applyNodePaletteVars(element, node, defaults = {}) {
  if (!element?.style) {
    return;
  }

  const accent = normalizeColor(node?.bgcolor || node?.color, defaults.accent || "#93d84f");
  const shell = normalizeColor(defaults.shell, "#14181d");

  element.style.setProperty("--mkr-accent", accent);
  element.style.setProperty("--mkr-shell", shell);
}

function syncHostChrome(node, options) {
  const root = node?.__mkrRendererRoot;
  if (!root?.isConnected) {
    return false;
  }

  const body = root.closest('[data-testid^="node-body-"]');
  const host = body?.closest(".lg-node") || root.closest(".lg-node");
  if (!host) {
    return false;
  }

  host.classList.add(options.hostClass);
  host.style.setProperty("--mkr-node-width", `${options.size[0]}px`);
  host.style.setProperty("--mkr-node-height", `${options.size[1]}px`);
  host.style.setProperty("--mkr-node-input-x", `${options.layout.inputX}px`);
  host.style.setProperty("--mkr-node-input-y", `${options.layout.inputY}px`);
  host.style.setProperty("--mkr-node-output-x", `${options.layout.outputX}px`);
  host.style.setProperty("--mkr-node-output-y", `${options.layout.outputY}px`);
  return true;
}

export function scheduleHostChromeSync(node, options) {
  if (!node || !options) return;

  if (node.__mkrHostChromeFrame) {
    cancelAnimationFrame(node.__mkrHostChromeFrame);
  }

  let attempts = 0;
  const tick = () => {
    attempts += 1;
    if (syncHostChrome(node, options) || attempts > 24) {
      node.__mkrHostChromeFrame = null;
      return;
    }
    node.__mkrHostChromeFrame = requestAnimationFrame(tick);
  };

  node.__mkrHostChromeFrame = requestAnimationFrame(tick);
}

export function clearHostChromeSync(node) {
  if (!node?.__mkrHostChromeFrame) return;
  cancelAnimationFrame(node.__mkrHostChromeFrame);
  node.__mkrHostChromeFrame = null;
}
