import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Root } from "@stratakit/mui";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./styles/app.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root colorScheme="dark">
      <App />
    </Root>
  </StrictMode>
);
