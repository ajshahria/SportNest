import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    strictPort: true,
    // The browser only ever talks to this origin, so cookies stay first-party.
    proxy: {
      "/api": loadEnv(mode, process.cwd(), "").API_URL || "http://localhost:5000",
    },
  },
}));
