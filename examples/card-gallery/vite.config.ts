import { gui } from "@opencode/plugin/gui/vite"
import { defineConfig } from "vite"

// Builds dist/gui-experimental.cjs from src/gui.tsx, as Wide Mode itself does.
export default defineConfig({ root: import.meta.dirname, plugins: [gui()] })
