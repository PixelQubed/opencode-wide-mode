import { gui } from "@opencode/plugin/gui/vite"
import { defineConfig } from "vite"

export default defineConfig({
  root: import.meta.dirname + "/../..",
  plugins: [gui({ entry: "tools/qa-harness/gui.ts", outFile: ".qualification/plugins/harness/dist/gui-experimental.cjs" })],
})
