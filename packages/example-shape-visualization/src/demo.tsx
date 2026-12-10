import * as React from "react"
import type * as Reb from "react-error-boundary"
import type { Spectrogram } from "spec-cluster"
import {
  ClickMode,
  Configurator,
  Interface,
  RenderMode,
  Scene,
  Selection,
  UserData,
} from "spec-cluster"
import * as Z from "zod"
import data from "../../data/small.json"
import MultiSelectEditor from "./MultiSelectEditor"
import TableView from "./TableView"

export type UserSpectrogram = Spectrogram<UserProperties>

export type UserProperties = {
  flocation: string
}

const JsonRow = Z.object({
  id: Z.string(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  properties: Z.object({
    flocation: Z.string(),
  }).optional(),
}).transform(
  (row): UserSpectrogram => ({
    ...row,
    image: `${row.id}.png`,
    audio: `${row.id}.wav`,
    properties: row.properties ?? { flocation: "unknown" },
  }),
)

const JsonData = Z.array(JsonRow)

export function Fallback(props: Reb.FallbackProps) {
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

export function DemoApp() {
  const parsedData = React.useMemo(() => JsonData.parse(data), [])
  return (
    <UserData.Provider data={parsedData}>
      <Configurator.Provider renderMode={RenderMode.dot}>
        <Selection.Provider>
          <ClickMode.Provider>
            <DemoScene />
          </ClickMode.Provider>
        </Selection.Provider>
      </Configurator.Provider>
    </UserData.Provider>
  )
}

function DemoScene() {
  const selection = Selection.useContext()
  return (
    <div className="spec-cluster-example">
      <Scene
        controls={{
          minAzimuthAngle: -Math.PI / 4,
          maxAzimuthAngle: Math.PI / 4,
          minPolarAngle: Math.PI / 6,
          maxPolarAngle: Math.PI - Math.PI / 6,
          maxDistance: 120,
          minDistance: 5,
        }}
      />
      <aside>
        <Interface className="panel" />
        {selection.selection.size >= 1 && <MultiSelectEditor />}
      </aside>
      <TableView />
    </div>
  )
}
