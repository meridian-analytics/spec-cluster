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

function Viewer() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        height: "100%",
      }}
    >
      <div
        children={<SpectrogramGroups />}
        style={{
          boxShadow: "0 0 10px 0 rgba(0, 0, 0, 0.3)",
          height: "100%",
          width: "30vw",
        }}
      />
      <div
        children={<Cluster />}
        style={{
          flexGrow: 1,
          height: "100%",
        }}
      />
    </div>
  )
}

function App() {
  const files = FileContext.useContext()
  const hasFiles = files.matchedFiles.length > 0
  return (
    <>
      <div
        children={hasFiles ? <Viewer /> : <FileUpload />}
        style={{
          backgroundColor: "#fafafa",
          height: "60vh",
          width: "100%",
        }}
      />
      <div
        children={hasFiles ? <Table /> : <p>No data available</p>}
        style={{
          position: "absolute",
          top: "60vh",
          height: "40vh",
          width: "100%",
          zIndex: 10,
        }}
      />
      {hasFiles && <Interface xmax={10} />}
      <UnmatchedFiles />
    </>
  )
}

export function Fallback(props: ReactErrorBoundary.FallbackProps) {
  React.useEffect(() => {
    console.error(props.error)
  }, [props.error])
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre style={{ color: "red" }}>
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
