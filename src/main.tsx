import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

// Load the faces the 3D canvases draw with, so wall text renders in the right font.
["800 40px Montserrat", "700 40px Montserrat", "600 40px \"Plus Jakarta Sans\"", "600 60px \"Dancing Script\""].forEach((f) => document.fonts?.load(f).catch(() => {}));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
