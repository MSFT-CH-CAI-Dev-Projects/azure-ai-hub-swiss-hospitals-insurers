import { createRoot } from "react-dom/client";
import { Hub } from "./Hub";
import { costApproval } from "./uc001/CompletedCase";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing hub mount point");
}

createRoot(root).render(<Hub registry={[costApproval]} />);
