import React from "react";
import { createRoot } from "react-dom/client";
import ShinobiLife from "./ShinobiLife.jsx";
import { CrashGuard } from "./game/ui/crash.jsx";
import { ReportRoot } from "./game/ui/report.jsx";

const root = createRoot(document.getElementById("root"));
root.render(<CrashGuard><ShinobiLife /></CrashGuard>);
/* beside the game, so that it opens over everything and still works when a page is broken */
const beside = document.createElement("div"); beside.id = "beside"; document.body.appendChild(beside);
createRoot(beside).render(<ReportRoot />);
