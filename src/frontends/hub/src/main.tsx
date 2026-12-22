import { createRoot } from "react-dom/client";
import { Hub } from "./Hub";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing hub mount point");
}

// Add a registration here only once its API and workspace are ready to present.
createRoot(root).render(<Hub registry={[]} />);
