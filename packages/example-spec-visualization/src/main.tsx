import "spec-cluster/style.css"
import * as React from "react"
import * as ReactDOM from "react-dom/client"
import * as Reb from "react-error-boundary"
import * as Demo from "./demo"

/** the URL of ./data, set by vite.config.ts */
declare const DATA_URL: string

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Reb.ErrorBoundary FallbackComponent={Demo.Fallback}>
      <Demo.SpecDemoApp baseUrl={`${DATA_URL}/spectrogram_plots`} />
    </Reb.ErrorBoundary>
  </React.StrictMode>,
)
