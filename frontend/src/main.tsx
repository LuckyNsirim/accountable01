import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { client } from "./api/client";
import { App } from "./app/App";
import { restoreDisplayMode } from "./app/displayMode";
import "./styles/tokens.css";
import "./styles/folio.css";
import "./styles/app.css";

restoreDisplayMode();
const router = createBrowserRouter([{ path: "*", element: <App /> }]);
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
