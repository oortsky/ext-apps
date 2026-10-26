import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";

rmSync("dist", { recursive: true, force: true });
execSync("npx tsc", { stdio: "inherit" });

mkdirSync("dist/src/generated", { recursive: true });
cpSync("src/generated/schema.json", "dist/src/generated/schema.json");

const dev = process.env.NODE_ENV === "development";
const js = (entry, outfile, external = []) =>
  build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "browser",
    minify: !dev,
    sourcemap: dev ? "inline" : false,
    external,
  });

const PEER = [
  "@modelcontextprotocol/client",
  "@modelcontextprotocol/core",
  "@modelcontextprotocol/server",
  "zod",
];

await Promise.all([
  js("src/app.ts", "dist/src/app.js", PEER),
  js("src/app.ts", "dist/src/app-with-deps.js"),
  js("src/app-bridge.ts", "dist/src/app-bridge.js", PEER),
  js("src/react/index.tsx", "dist/src/react/index.js", ["react", "react-dom", ...PEER]),
  js("src/react/index.tsx", "dist/src/react/react-with-deps.js", ["react", "react-dom"]),
  js("src/server/index.ts", "dist/src/server/index.js", PEER),
]);
