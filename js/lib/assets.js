const STYLE_ID = "mkr-node-renderer-style";

export function ensureMkrNodeStyles() {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) {
    return;
  }

  const link = document.createElement("link");
  link.id = STYLE_ID;
  link.rel = "stylesheet";
  link.href = new URL("../mkr_node.css", import.meta.url).href;
  document.head.appendChild(link);
}
