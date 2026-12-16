import "spec-cluster/style.css"
import "@meridian-analytics/specviz/style.css"
import * as React from "react"
import * as ReactDOM from "react-dom/client"
import App from "./App"

/** the URL of ./data, set by vite.config.ts */
declare const DATA_URL: string

// ?dataset=srkw-calls opens data/srkw-calls/coordinates.csv; without it,
// the user opens a folder
const dataset = new URLSearchParams(location.search).get("dataset")

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App
      dataset={
        dataset == null ? undefined : `${DATA_URL}/${dataset}/coordinates.csv`
      }
    />
  </React.StrictMode>,
)
