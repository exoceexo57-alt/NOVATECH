import React from "react";
import ReactDOM from "react-dom/client";
import App from "@/App";

// Mount React into the hidden #root div (the actual site is pure HTML/CSS/JS in public/)
const rootEl = document.getElementById("root");
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(<App />);
}
