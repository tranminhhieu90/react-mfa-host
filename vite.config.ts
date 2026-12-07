import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "host",
      dts: false,
      remotes: {
        remote_a: {
          type: "module",
          name: "remote_a",
          entry: "http://localhost:3001/remoteEntry.js",
        },
        remote_cards: {
          type: "module",
          name: "remote_cards",
          entry: "http://localhost:3002/remoteEntry.js",
        },
      },
      shared: {
        react: { singleton: true },
        "react-dom": { singleton: true },
        antd: { singleton: true },
        zustand: { singleton: true },
      },
    }),
  ],
  server: { port: 3000 },
  build: { target: "chrome89" },
  base: process.env.VITE_BASE ?? "/",
});
