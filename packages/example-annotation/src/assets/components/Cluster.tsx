import {
  Controls,
  Label,
  Lights,
  Point,
  Scene,
  Select,
  Selection,
  Shape,
  ShapeType,
} from "spec-cluster"
import * as FileContext from "../contexts/File"

/** the matched files as points: references are magenta pyramids */
export default function Cluster() {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  return (
    <Scene onPointerMissed={selection.clearSelection}>
      <Lights />
      <Controls
        maxAzimuthAngle={Math.PI / 4}
        maxDistance={120}
        maxPolarAngle={Math.PI - Math.PI / 6}
        minAzimuthAngle={-Math.PI / 4}
        minDistance={5}
        minPolarAngle={Math.PI / 6}
      />
      {/* a click, or a box dragged with Shift, toggles the points it picks */}
      <Select onSelect={selection.updateSelection}>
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
  )
}
