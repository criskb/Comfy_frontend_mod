import {
  addDomWidget,
  applyNodeChrome,
  applyNodePaletteVars,
  clearHostChromeSync,
  getWidget,
  hideWidget,
  installConnectionLayout,
  scheduleHostChromeSync,
  setWidgetValue,
} from "../lib/domRenderer.js";
import { createMkrNodeRenderer } from "./createMkrNodeRenderer.js";

const HOST_CLASS = "mkr-node-host";
const PANEL_WIDGET_NAME = "mkr_toggle_panel";
const SIZE = [136, 244];
const LAYOUT = {
  inputX: 0,
  inputY: 12,
  outputX: SIZE[0],
  outputY: SIZE[1] - 12,
};

function stopEvent(event) {
  event.preventDefault();
  event.stopPropagation();
}

function createPanel(node) {
  const root = document.createElement("div");
  root.className = "mkr-node";

  const inputSocket = document.createElement("div");
  inputSocket.className = "mkr-node__socket mkr-node__socket--input";

  const outputSocket = document.createElement("div");
  outputSocket.className = "mkr-node__socket mkr-node__socket--output";

  const card = document.createElement("div");
  card.className = "mkr-node__card";

  const badge = document.createElement("div");
  badge.className = "mkr-node__badge";
  badge.textContent = "MKR";

  const route = document.createElement("div");
  route.className = "mkr-node__route";

  const title = document.createElement("div");
  title.className = "mkr-node__title";
  title.textContent = "Toggle Node";

  const caption = document.createElement("div");
  caption.className = "mkr-node__caption";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "mkr-node__toggle";
  button.title = "Open or close the gate";

  const buttonState = document.createElement("span");
  buttonState.className = "mkr-node__toggle-state";

  const buttonHint = document.createElement("span");
  buttonHint.className = "mkr-node__toggle-hint";

  button.append(buttonState, buttonHint);
  card.append(badge, route, title, caption, button);
  root.append(inputSocket, card, outputSocket);

  button.addEventListener("pointerdown", (event) => event.stopPropagation());
  button.addEventListener("dblclick", stopEvent);
  button.addEventListener("click", (event) => {
    stopEvent(event);
    const enabled = !!getWidget(node, "enabled")?.value;
    if (setWidgetValue(node, "enabled", !enabled)) {
      syncPanel(node);
    }
  });

  node.__mkrPanel = {
    root,
    caption,
    button,
    buttonState,
    buttonHint,
  };

  syncPanel(node);
  return root;
}

function syncPanel(node) {
  const panel = node?.__mkrPanel;
  if (!panel) return;

  const enabled = !!getWidget(node, "enabled")?.value;
  applyNodePaletteVars(panel.root, node, {
    accent: "#93d84f",
    shell: "#15181d",
  });

  panel.root.dataset.state = enabled ? "on" : "off";
  panel.buttonState.textContent = enabled ? "ON" : "OFF";
  panel.buttonHint.textContent = enabled ? "tap to mute" : "tap to pass";
  panel.caption.textContent = enabled
    ? "Signal is flowing through the gate."
    : "Signal is blocked at the gate.";

  scheduleHostChromeSync(node, {
    hostClass: HOST_CLASS,
    size: SIZE,
    layout: LAYOUT,
  });
  node.setDirtyCanvas?.(true, true);
}

function attachNode(node) {
  if (!node || node.__mkrToggleAttached) {
    syncPanel(node);
    return;
  }
  node.__mkrToggleAttached = true;

  const enabledWidget = getWidget(node, "enabled");
  if (!node.addDOMWidget) {
    return;
  }

  hideWidget(enabledWidget);
  applyNodeChrome(node, SIZE);
  installConnectionLayout(node, SIZE, LAYOUT);

  const root = createPanel(node);
  node.__mkrRendererRoot = root;
  node.__mkrPanelWidget = addDomWidget(node, PANEL_WIDGET_NAME, root, SIZE);

  const originalWidgetCallback = enabledWidget?.callback;
  if (enabledWidget) {
    enabledWidget.callback = function onEnabledChanged() {
      originalWidgetCallback?.apply(this, arguments);
      syncPanel(node);
    };
  }

  const originalForeground = node.onDrawForeground;
  node.onDrawForeground = function onDrawForeground() {
    if (this.flags?.collapsed && originalForeground) {
      return originalForeground.apply(this, arguments);
    }
    applyNodePaletteVars(this.__mkrRendererRoot, this, {
      accent: "#93d84f",
      shell: "#15181d",
    });
    scheduleHostChromeSync(this, {
      hostClass: HOST_CLASS,
      size: SIZE,
      layout: LAYOUT,
    });
    return undefined;
  };

  const originalConnectionsChange = node.onConnectionsChange;
  node.onConnectionsChange = function onConnectionsChange() {
    const result = originalConnectionsChange?.apply(this, arguments);
    syncPanel(this);
    return result;
  };

  const originalExecuted = node.onExecuted;
  node.onExecuted = function onExecuted() {
    const result = originalExecuted?.apply(this, arguments);
    syncPanel(this);
    return result;
  };

  const originalRemoved = node.onRemoved;
  node.onRemoved = function onRemoved() {
    clearHostChromeSync(this);
    this.__mkrRendererRoot?.remove?.();
    this.__mkrRendererRoot = null;
    this.__mkrPanel = null;
    return originalRemoved?.apply(this, arguments);
  };

  syncPanel(node);
}

export const toggleNodeRenderer = createMkrNodeRenderer({
  id: "mkr.toggle",
  comfyClass: "MKRToggleNode",
  displayName: "MKR Toggle Node",
  size: SIZE,
  layout: LAYOUT,
  attach: attachNode,
});
