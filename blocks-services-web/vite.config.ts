import fs from "node:fs";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const devHost = env.VITE_BLOCKS_DEV_HOST || "localhost";
  const devPort = Number(env.VITE_BLOCKS_DEV_PORT || 5173);
  const keyPath = path.resolve(".cert/dev-key.pem");
  const certPath = path.resolve(".cert/dev-cert.pem");
  const https =
    fs.existsSync(keyPath) && fs.existsSync(certPath)
      ? { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
      : undefined;

  return {
    plugins: [react()],
    server: {
      https,
      host: devHost,
      port: devPort,
      // The port is baked into the registered OIDC redirect URI — never let Vite drift.
      strictPort: true,
      allowedHosts: [devHost],
    },
  };
});
