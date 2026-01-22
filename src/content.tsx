import React from "react";
import ReactDOM from "react-dom/client";
import { ContentApp } from "./components/content/ContentApp";
import css from "./content.css?inline";

const rootId = "scraper-agent-root";
const existingRoot = document.getElementById(rootId);

if (!existingRoot) {
  const rootDiv = document.createElement("div");
  rootDiv.id = rootId;
  document.body.appendChild(rootDiv);

  const shadowRoot = rootDiv.attachShadow({ mode: "open" });

  const styleSheet = document.createElement("style");
  styleSheet.textContent = css;
  shadowRoot.appendChild(styleSheet);

  const root = ReactDOM.createRoot(shadowRoot);

  root.render(
    <React.StrictMode>
      <ContentApp />
    </React.StrictMode>,
  );
}
