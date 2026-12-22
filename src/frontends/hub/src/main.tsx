import { createRoot } from "react-dom/client";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing hub mount point");
}

// No public landing page while the presenter boundary is being built.
createRoot(root).render(null);
