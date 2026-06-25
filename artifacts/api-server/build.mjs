import { build } from "esbuild";
import { esbuildPluginPino } from "esbuild-plugin-pino";

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node24",
  format: "cjs",
  outdir: "dist",
  external: ["pg-native"],
  plugins: [esbuildPluginPino({ transports: ["pino-pretty"] })],
});
console.log("Build complete");
