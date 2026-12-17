import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { applyPfpColours } from "./pfpColours";
import { preloadOtherTabs } from "./preloadImages";
import "./style.css";

applyPfpColours();
preloadOtherTabs();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
