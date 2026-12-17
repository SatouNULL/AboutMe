import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { applyPfpColours } from "./pfpColours";
import { preloadImages } from "./preloadImages";
import "./style.css";

applyPfpColours();
preloadImages();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
