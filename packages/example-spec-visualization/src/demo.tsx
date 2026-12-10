import * as React from "react"
import type * as Reb from "react-error-boundary"
import { Controls, Image, Lights, Point, Scale, Scene } from "spec-cluster"
import * as Z from "zod"
import data from "../../data/small.json"
import FocusModal from "./FocusModal"

/** a point of the cluster; its image is `${id}.png` under the base URL */
export type Row = Z.infer<typeof JsonRow>

const JsonRow = Z.object({
  id: Z.string(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  properties: Z.object({
    flocation: Z.string(),
  }).optional(),
})

const ROWS = Z.array(JsonRow).parse(data)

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

type SpecDemoAppProps = {
  baseUrl?: string
}

export function SpecDemoApp(props: SpecDemoAppProps) {
  const baseUrl = props.baseUrl ?? ""
  // the spectrogram shown in the dialog
  const [focused, setFocused] = React.useState<null | Row>(null)
  return (
    <Scale.Provider>
      <div className="spec-cluster-example">
        <Scene>
          <Lights />
          <Controls
            maxAzimuthAngle={Math.PI / 4}
            maxDistance={120}
            maxPolarAngle={Math.PI - Math.PI / 6}
            minAzimuthAngle={-Math.PI / 4}
            minDistance={5}
            minPolarAngle={Math.PI / 6}
          />
          {ROWS.map(row => (
            <Point
              id={row.id}
              key={row.id}
              onClick={() => setFocused(row)}
              position={[row.dim1, row.dim2, row.dim3]}
            >
              <Image src={`${baseUrl}/${row.id}.png`} />
            </Point>
          ))}
        </Scene>
        <aside>
          <fieldset className="panel">
            <legend>Scale Axes</legend>
            <Scale.Slider axis="x" />
            <Scale.Slider axis="y" />
            <Scale.Slider axis="z" />
          </fieldset>
        </aside>
        {focused && (
          <FocusModal
            onClose={() => setFocused(null)}
            row={focused}
            src={`${baseUrl}/${focused.id}.png`}
          />
        )}
      </div>
    </Scale.Provider>
  )
}
