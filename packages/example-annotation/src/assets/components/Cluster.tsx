import * as React from "react"
import type * as Reb from "react-error-boundary"
import {
  Configurator,
  Focus,
  Interface,
  Scene,
  Selection,
  UserData,
} from "spec-cluster"
import * as Z from "zod"
import * as FileContext from "../contexts/File"

const Spectrogram = Z.object({
  filename: Z.string(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  size: Z.number().optional().default(0.9),
  color: Z.string().optional().default("Blue"),
  width: Z.number().optional().default(5),
  height: Z.number().optional().default(5),
  label: Z.string().optional().default(""),
  flocation: Z.string(),
  shape: Z.string().optional().default("Sphere"),
})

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

type ClusterProps = {
  baseUrl?: string
}

export default function Cluster(props: ClusterProps) {
  const { matchedFiles } = FileContext.useContext()
  const data = matchedFiles.map(f => ({
    filename: f.imageFile.name,
    dim1: f.csvData.dim1,
    dim2: f.csvData.dim2,
    dim3: f.csvData.dim3,
    size: 0.9,
    /**
     * Spectrogram.color: Hex code or English color name such as blue or red*/
    color: "red",
    width: 3,
    height: 3,
    label: f.csvData.label ?? "no label",
    flocation: "test location",
    shape: "Sphere",
  }))
  console.log("Userdata:", data)
  return (
    <UserData.Provider key={JSON.stringify(data)} data={data}>
      <Configurator.Provider>
        <Selection.Provider>
          <Focus.Provider>
            <DemoScene baseUrl={props.baseUrl} />
            <Interface />
          </Focus.Provider>
        </Selection.Provider>
      </Configurator.Provider>
    </UserData.Provider>
  )
}

function DemoScene(props: ClusterProps) {
  const { spectrograms } = UserData.useContext()
  return (
    <div id="scene-container" style={{ width: "100%", height: "100vh" }}>
      <Scene
        renderMode="dot"
        spectrograms={Array.from(spectrograms.values())}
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
        baseUrl={props.baseUrl}
      />
    </div>
  )
}
