import react from "@vitejs/plugin-react"
import * as Vite from "vite"

// https://vitejs.dev/config/
export default Vite.defineConfig({
  plugins: [react()],
  publicDir: "../website/static",
  resolve: {
    // specviz is linked from another repo, which has its own copy of React
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: 5175,
  },
})
