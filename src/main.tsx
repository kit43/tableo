import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { ToastProvider } from "./components/ToastProvider";

// Le build multi-fichiers est servi en HTTP (BrowserRouter).
// Le fichier standalone.html est ouvert en file:// : HashRouter évite les 404.
const Router = window.location.protocol === "file:" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Router>
      <ToastProvider>
        <App />
      </ToastProvider>
    </Router>
  </StrictMode>
);
