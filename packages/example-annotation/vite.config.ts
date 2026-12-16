import * as Fs from "node:fs"
import * as Path from "node:path"
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import * as Vite from "vite"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))

// settings for this checkout, in .env at the repository root: see .env.example
if (Fs.existsSync(Path.join(ROOT, ".env")))
  process.loadEnvFile(Path.join(ROOT, ".env"))
const SPECVIZ = process.env.SPECVIZ || undefined

/** ./data at the repository root, which git ignores: see data/README.md */
const DATA = Path.join(ROOT, "data")

/**
 * A local specviz checkout to use in place of the published package, in the
 * dev server only: a build always uses the published package. The path is
 * relative to the repository root. The checkout must be built.
 */
function specviz(local: undefined | string): Vite.AliasOptions {
  if (local == null) return []
  const dir = Path.resolve(ROOT, local)
  const entry = Path.join(dir, "dist/index.js")
  if (!Fs.existsSync(entry))
    throw Error(`SPECVIZ: ${entry} does not exist; build specviz first`)
  return [
    { find: /^@meridian-analytics\/specviz$/, replacement: entry },
    { find: /^@meridian-analytics\/specviz\/(.*)$/, replacement: `${dir}/$1` },
  ]
}

// https://vitejs.dev/config/
export default Vite.defineConfig(({ command }) => {
  const local = command === "serve" ? SPECVIZ : undefined
  return {
    define: {
      // the dev server serves files in the workspace at /@fs/<absolute path>
      DATA_URL: JSON.stringify(`/@fs${DATA}`),
    },
    plugins: [react()],
    publicDir: "../website/static",
    resolve: {
      alias: specviz(local),
      // a local specviz checkout has its own copy of React
      dedupe: ["react", "react-dom"],
    },
    server: {
      fs: {
        allow: [
          Vite.searchForWorkspaceRoot(process.cwd()),
          ...(local == null ? [] : [Path.resolve(ROOT, local)]),
        ],
      },
      port: 5175,
    },
  }
})
