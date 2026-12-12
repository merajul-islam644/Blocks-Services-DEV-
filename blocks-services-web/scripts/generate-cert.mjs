import fs from "node:fs";
import path from "node:path";
import { generate } from "selfsigned";

function readDevHost() {
  if (process.argv[2]) return process.argv[2];
  if (process.env.VITE_BLOCKS_DEV_HOST) return process.env.VITE_BLOCKS_DEV_HOST;
  const envPath = path.resolve(".env");
  if (fs.existsSync(envPath)) {
    const line = fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith("VITE_BLOCKS_DEV_HOST="));
    if (line) return line.slice("VITE_BLOCKS_DEV_HOST=".length).trim();
  }
  return "";
}

const devHost = readDevHost();
if (!devHost) {
  console.error("No domain given. Set VITE_BLOCKS_DEV_HOST in .env, or run: npm run cert -- <domain>");
  process.exit(1);
}

const pems = await generate(
  [{ name: "commonName", value: devHost }],
  {
    days: 825,
    keySize: 2048,
    extensions: [
      {
        name: "subjectAltName",
        altNames: [
          { type: 2, value: devHost }, // DNS
          { type: 2, value: "localhost" }, // DNS
          { type: 7, ip: "127.0.0.1" }, // IP
        ],
      },
    ],
  },
);

fs.mkdirSync(".cert", { recursive: true });
fs.writeFileSync(".cert/dev-key.pem", pems.private);
fs.writeFileSync(".cert/dev-cert.pem", pems.cert);

console.log(`Wrote .cert/dev-key.pem and .cert/dev-cert.pem for ${devHost}`);
console.log("The cert is self-signed — trust it once to silence the browser warning:");
console.log("  Windows (elevated prompt): certutil -addstore -f Root .cert\\dev-cert.pem");
console.log("  macOS: sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain .cert/dev-cert.pem");
console.log("  Linux: sudo cp .cert/dev-cert.pem /usr/local/share/ca-certificates/blocks-dev.crt && sudo update-ca-certificates");
console.log("Restart the browser afterwards.");
