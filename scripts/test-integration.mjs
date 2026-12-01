import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";

const directory = await mkdtemp("node_modules/.integration-test-");
try {
  const outfile = resolve(directory, "ProductConfigurator.test.cjs");
  await build({
    entryPoints: ["src/components/sections/ProductConfigurator.integration.test.jsx"],
    outfile,
    bundle: true,
    platform: "node",
    target: "node20.9",
    packages: "external",
    jsx: "automatic",
    loader: { ".css": "empty" },
    plugins: [{
      name: "stub-helmet-preview",
      setup(build) {
        build.onResolve({ filter: /^(next\/dynamic|\.\/HelmetExperience)$/ }, ({ path }) => ({
          path,
          namespace: "helmet-preview",
        }));
        build.onLoad({ filter: /.*/, namespace: "helmet-preview" }, ({ path }) => ({
          contents: path === "next/dynamic"
            ? "export default () => () => null;"
            : "export const useProductCanvasAllowed = () => true;",
        }));
      },
    }],
  });

  const result = spawnSync(process.execPath, ["--test", outfile], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  await rm(directory, { recursive: true, force: true });
}
