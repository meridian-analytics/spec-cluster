import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import * as Vite from "vite"

/** ./data at the repository root, which git ignores: see data/README.md */
const DATA = fileURLToPath(new URL("../../data", import.meta.url))

// https://vitejs.dev/config/
export default Vite.defineConfig({
  define: {
    // the dev server serves files in the workspace at /@fs/<absolute path>
    DATA_URL: JSON.stringify(`/@fs${DATA}`),
  },
  plugins: [react()],
  publicDir: "../website/static",
  server: {
    port: 5174,
  },
})
