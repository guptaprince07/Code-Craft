import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./placify.css";

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
