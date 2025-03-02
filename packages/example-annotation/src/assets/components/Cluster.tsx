import * as React from "react"
import type * as Reb from "react-error-boundary"
import {
  Configurator,
  Focus,
  Interface,
  RenderMode,
  Scene,
  Selection,
  UserData,
} from "spec-cluster"

import * as FileContext from "../contexts/File"

export function Fallback(props: Reb.FallbackProps) {
  React.useEffect(() => {
    console.error(props.error)
  }, [props.error])
  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre style={{ color: "red" }}>{props.error.message}</pre>
      <button
        type="button"
        onClick={props.resetErrorBoundary}
        children="Try again"
      />
    </div>
  )
}

export default function Cluster() {
  const { matchedFiles } = FileContext.useContext()
  // this is a hack to force the threejs to re-render when the context changes
  const key = React.useMemo(() => JSON.stringify(matchedFiles), [matchedFiles])
  return (
    <UserData.Provider key={key} data={matchedFiles}>
      <Configurator.Provider renderMode={RenderMode.dot}>
        <Selection.Provider>
          <Focus.Provider>
            <DemoScene />
            <Interface xmax={10} />
          </Focus.Provider>
        </Selection.Provider>
      </Configurator.Provider>
    </UserData.Provider>
  )
}

function DemoScene() {
  return (
    <div id="scene-container" style={{ width: "100%", height: "100vh" }}>
      <Scene
        controls={{
          minAzimuthAngle: -Math.PI / 4,
          maxAzimuthAngle: Math.PI / 4,
          minPolarAngle: Math.PI / 6,
          maxPolarAngle: Math.PI - Math.PI / 6,
          maxDistance: 120,
          minDistance: 5,
        }}
        onSpecClick={point => {
          console.log(point)
        }}
      />
    </div>
  )
}
