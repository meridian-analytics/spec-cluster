import React from "react"
import * as ReactErrorBoundary from "react-error-boundary"
import { Camera, Scale, Selection } from "spec-cluster"
import Cluster from "./assets/components/Cluster"
import Divider from "./assets/components/Divider"
import FileUpload from "./assets/components/FileUpload"
import Table from "./assets/components/Table"
import UnmatchedFiles from "./assets/components/UnmatchedFiles"
import ViewerPanel from "./assets/components/ViewerPanel"
import * as FileContext from "./assets/contexts/File"
import type { UserSpectrogram } from "./types"

type AppProps = {
  /**
   * the URL of a dataset's CSV file, with config.json and the files it
   * lists beside it. Without one, the user opens a folder
   */
  dataset?: string
}

/** the dataset at props.dataset, loaded; suspends until then */
function Provider(props: AppProps & { children: React.ReactNode }) {
  const initial =
    props.dataset == null
      ? undefined
      : React.use(FileContext.load(props.dataset))
  return (
    <FileContext.Provider initial={initial}>
      <Camera.Provider max={120} min={5}>
        <Scale.Provider>
          <Selection.Provider>{props.children}</Selection.Provider>
        </Scale.Provider>
      </Camera.Provider>
    </FileContext.Provider>
  )
}

function App() {
  const files = FileContext.useContext()
  if (files.matchedFiles.length == 0)
    return (
      <div className="example-app annotation-app empty">
        <FileUpload />
        <UnmatchedFiles />
      </div>
    )
  return <Workspace />
}

/**
 * the panels: the selected points' viewers beside the cluster, over the
 * table of every point. See annotation.css for the layout
 */
function Workspace() {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  // the viewers' width once the divider has been moved; until then, the
  // stylesheet's default
  const [width, setWidth] = React.useState<null | number>(null)
  // the point each viewer shows, for the cluster to mark
  const [reference, setReference] = React.useState<null | string>(null)
  const [other, setOther] = React.useState<null | string>(null)
  // the selected points: references, and the rest
  const references: UserSpectrogram[] = []
  const others: UserSpectrogram[] = []
  for (const file of files.matchedFiles) {
    if (!selection.selection.has(file.id)) continue
    if (file.properties.reference) references.push(file)
    else others.push(file)
  }
  return (
    <div
      className="example-app annotation-app"
      style={
        width == null
          ? undefined
          : ({ "--viewers-width": `${width}px` } as React.CSSProperties)
      }
    >
      <ViewerPanel
        className="panel-references"
        empty="Select a reference point"
        onShow={setReference}
        spectrograms={references}
        title="References"
      />
      <ViewerPanel
        className="panel-selection"
        empty="Select a non-reference point"
        onShow={setOther}
        spectrograms={others}
        title="Selection"
      />
      <Divider onResize={setWidth} />
      <Cluster shown={[reference, other]} />
      <Table />
      <UnmatchedFiles />
    </div>
  )
}

export function Fallback(props: ReactErrorBoundary.FallbackProps) {
  React.useEffect(() => {
    console.error(props.error)
  }, [props.error])
  return (
    <div className="example-app" role="alert">
      <p>Something went wrong:</p>
      <pre>
        {props.error instanceof Error
          ? props.error.message
          : String(props.error)}
      </pre>
      <button
        type="button"
        onClick={props.resetErrorBoundary}
        children="Try again"
      />
    </div>
  )
}

function Loading() {
  return (
    <div className="example-app annotation-app empty">
      <p className="panel muted" role="status">
        Loading the dataset…
      </p>
    </div>
  )
}

export default function (props: AppProps) {
  return (
    <ReactErrorBoundary.ErrorBoundary FallbackComponent={Fallback}>
      <React.Suspense fallback={<Loading />}>
        <Provider dataset={props.dataset}>
          <App />
        </Provider>
      </React.Suspense>
    </ReactErrorBoundary.ErrorBoundary>
  )
}
