import React from "react";
import { createRoot } from "react-dom/client";
import ShinobiLife from "./ShinobiLife.jsx";
import { CrashGuard } from "./game/ui/crash.jsx";

const root = createRoot(document.getElementById("root"));
root.render(<CrashGuard><ShinobiLife /></CrashGuard>);
