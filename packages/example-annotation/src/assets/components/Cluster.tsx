import * as Lucide from "lucide-react"
import * as React from "react"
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
  ShapeType,
} from "spec-cluster"
import * as FileContext from "../contexts/File"

type ClusterProps = {
  /** the points the viewers show: their outlines blink */
  shown: (null | string)[]
}

/**
 * the matched files as points: references are magenta pyramids. Selected
 * points are outlined, and the outlines of the ones in the viewers blink
 */
export default function Cluster(props: ClusterProps) {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  return (
    <section className="panel panel-cluster">
      <header>
        <strong>Cluster</strong>
        <span className="muted">
          click a point to select it; Shift adds, Alt removes, drag with either
          for a box
        </span>
      </header>
      <div className="scene-wrap">
        <Scene>
          <Lights />
          <Controls
            maxAzimuthAngle={Math.PI / 4}
            maxPolarAngle={Math.PI - Math.PI / 6}
            minAzimuthAngle={-Math.PI / 4}
            minPolarAngle={Math.PI / 6}
          />
          <Select onSelect={selection.select}>
            {files.matchedFiles.map(file => {
              const reference = file.properties.reference
              const selected = selection.selection.has(file.id)
              return (
                <Point
                  id={file.id}
                  key={file.id}
                  position={[file.dim1, file.dim2, file.dim3]}
                >
                  <Shape
                    blink={props.shown.includes(file.id)}
                    color={reference ? "magenta" : "dodgerblue"}
                    selected={selected}
                    shape={reference ? ShapeType.pyramid : ShapeType.sphere}
                  />
                  {selected && file.label && <Label>{file.label}</Label>}
                </Point>
              )
            })}
          </Select>
        </Scene>
        <aside>
          <ViewControls />
        </aside>
      </div>
    </section>
  )
}

/**
 * the camera's zoom and the axes' scale, over the scene's corner. Closed, it
 * is a gear button in the same place
 */
function ViewControls() {
  const camera = Camera.useContext()
  const scale = Scale.useContext()
  const [open, setOpen] = React.useState(true)
  if (!open)
    return (
      <button
        aria-label="Show view controls"
        children={<Lucide.Settings size="1.25em" aria-hidden />}
        onClick={_ => setOpen(true)}
        title="Show view controls"
        type="button"
      />
    )
  return (
    <div className="panel">
      <header>
        <strong>View</strong>
        <span className="spacer" />
        <button
          aria-label="Hide view controls"
          children={<Lucide.X size="1.25em" aria-hidden />}
          onClick={_ => setOpen(false)}
          title="Hide view controls"
          type="button"
        />
      </header>
      <Camera.Zoom />
      <Scale.Slider axis="x" max={10} />
      <Scale.Slider axis="y" />
      <Scale.Slider axis="z" />
      <button
        onClick={_ => {
          camera.reset()
          scale.reset()
        }}
        type="button"
      >
        <Lucide.RotateCcw size="1.25em" aria-hidden />
        Reset
      </button>
    </div>
  )
}
