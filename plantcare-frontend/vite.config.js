import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Change the port if your FastAPI backend runs elsewhere
const BACKEND = "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/predict": BACKEND,
      "/auth": BACKEND,
    },
  },
});
