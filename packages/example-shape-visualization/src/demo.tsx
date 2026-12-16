import * as React from "react"
import type * as Reb from "react-error-boundary"
import {
  Camera,
  Controls,
  Label,
  Lights,
  Point,
  Scale,
  Scene,
  Select,
  Selection,
  Shape,
} from "spec-cluster"
import * as Data from "./data"
import MultiSelectEditor from "./MultiSelectEditor"
import Settings from "./Settings"
import TableView from "./TableView"

export function Fallback(props: Reb.FallbackProps) {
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

export function DemoApp() {
  return (
    <Data.Provider>
      <Camera.Provider max={120} min={5}>
        <Scale.Provider>
          <Selection.Provider>
            <Demo />
          </Selection.Provider>
        </Scale.Provider>
      </Camera.Provider>
    </Data.Provider>
  )
}

function Demo() {
  const data = Data.useContext()
  const selection = Selection.useContext()
  return (
    <div className="example-app">
      <Scene>
        <Lights />
        <Controls
          maxAzimuthAngle={Math.PI / 4}
          maxPolarAngle={Math.PI - Math.PI / 6}
          minAzimuthAngle={-Math.PI / 4}
          minPolarAngle={Math.PI / 6}
        />
        <Select onSelect={selection.select}>
          {Array.from(data.rows.values(), row => {
            const selected = selection.selection.has(row.id)
            return (
              <Point
                id={row.id}
                key={row.id}
                position={[row.dim1, row.dim2, row.dim3]}
              >
                <Shape
                  color={row.color}
                  selected={selected}
                  shape={row.shape}
                  size={row.size}
                />
                {selected && row.label && <Label>{row.label}</Label>}
              </Point>
            )
          })}
        </Select>
      </Scene>
      <aside>
        <Settings />
        {selection.selection.size >= 1 && <MultiSelectEditor />}
      </aside>
      <TableView />
    </div>
  )
}
