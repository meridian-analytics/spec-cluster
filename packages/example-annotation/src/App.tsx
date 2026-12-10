import React from "react"
import * as ReactErrorBoundary from "react-error-boundary"
import {
  Configurator,
  Interface,
  RenderMode,
  Selection,
  UserData,
} from "spec-cluster"
import Cluster from "./assets/components/Cluster"
import FileUpload from "./assets/components/FileUpload"
import SpectrogramGroups from "./assets/components/SpectrogramGroups"
import Table from "./assets/components/Table"
import UnmatchedFiles from "./assets/components/UnmatchedFiles"
import * as FileContext from "./assets/contexts/File"

function UserDataProvider(props: { children: React.ReactNode }) {
  const { matchedFiles } = FileContext.useContext()
  // this is a hack to force the threejs to re-render when the context changes
  const key = React.useMemo(() => JSON.stringify(matchedFiles), [matchedFiles])
  return (
    <UserData.Provider
      key={key}
      data={matchedFiles}
      children={props.children}
    />
  )
}

function Provider(props: { children: React.ReactNode }) {
  return (
    <FileContext.Provider>
      <UserDataProvider>
        <Configurator.Provider renderMode={RenderMode.dot}>
          <Selection.Provider>{props.children}</Selection.Provider>
        </Configurator.Provider>
      </UserDataProvider>
    </FileContext.Provider>
  )
}

function App() {
  const files = FileContext.useContext()
  if (files.matchedFiles.length == 0)
    return (
      <div className="spec-cluster-example annotation-app empty">
        <FileUpload />
        <UnmatchedFiles />
      </div>
    )
  return (
    <div className="spec-cluster-example annotation-app">
      <SpectrogramGroups />
      <div className="cluster">
        <Cluster />
        <aside>
          <Interface className="panel" xmax={10} />
        </aside>
      </div>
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
    <div className="spec-cluster-example" role="alert">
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

export default function () {
  return (
    <ReactErrorBoundary.ErrorBoundary FallbackComponent={Fallback}>
      <Provider>
        <App />
      </Provider>
    </ReactErrorBoundary.ErrorBoundary>
  )
}
