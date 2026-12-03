import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Root } from "@stratakit/mui";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./styles/app.css";
import "./styles/dragon-motion.css";
import "./styles/atlas-v12.css";
import "./styles/overview.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root colorScheme="dark">
      <App />
    </Root>
  </StrictMode>
);
