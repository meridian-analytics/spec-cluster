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

/** when a point's label or id is written beside it in the scene */
type Show = "always" | "selected" | "never"

/** for references, and for the other points */
type ShowBoth = { references: Show; others: Show }

const SHOW: [Show, string][] = [
  ["always", "always"],
  ["selected", "when selected"],
  ["never", "never"],
]

type ClusterProps = {
  /** the points the viewers show: their outlines blink */
  shown: (null | string)[]
}

/**
 * the matched files as points: references are pyramids. A point takes its
 * label's colour, when the taxonomy gives one; otherwise references are
 * magenta and the rest blue. Selected points are outlined, and the outlines of the ones in the viewers blink
 */
export default function Cluster(props: ClusterProps) {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  const [showLabels, setShowLabels] = React.useState<ShowBoth>({
    references: "always",
    others: "selected",
  })
  const [showIds, setShowIds] = React.useState<ShowBoth>({
    references: "always",
    others: "selected",
  })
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
              const kind = reference ? "references" : "others"
              const color = files.taxonomy.options.find(
                o => o.value == file.label,
              )?.color
              const shows = (show: Show) =>
                show == "always" || (show == "selected" && selected)
              // the id, the label, or both; a point without a label has
              // none to show
              const text = [
                shows(showIds[kind]) ? file.id : null,
                shows(showLabels[kind]) ? file.label : null,
              ]
                .filter(Boolean)
                .join(" · ")
              return (
                <Point
                  id={file.id}
                  key={file.id}
                  position={[file.dim1, file.dim2, file.dim3]}
                >
                  <Shape
                    blink={props.shown.includes(file.id)}
                    color={color ?? (reference ? "magenta" : "dodgerblue")}
                    selected={selected}
                    shape={reference ? ShapeType.pyramid : ShapeType.sphere}
                  />
                  {text && <Label>{text}</Label>}
                </Point>
              )
            })}
          </Select>
        </Scene>
        <aside>
          <ViewControls
            labelName={files.taxonomy.name}
            setShowIds={setShowIds}
            setShowLabels={setShowLabels}
            showIds={showIds}
            showLabels={showLabels}
          />
        </aside>
      </div>
    </section>
  )
}

/**
 * the camera's zoom, the axes' scale and which points are named, over the
 * scene's corner. Closed, it is a gear button in the same place
 */
function ViewControls(props: {
  /** what a label is called in this dataset */
  labelName: string
  setShowIds: (show: ShowBoth) => void
  setShowLabels: (show: ShowBoth) => void
  showIds: ShowBoth
  showLabels: ShowBoth
}) {
  const camera = Camera.useContext()
  const scale = Scale.useContext()
  const [open, setOpen] = React.useState(true)
  if (!open)
    return (
      <button
        aria-label="Show settings"
        children={<Lucide.Settings size="1.25em" aria-hidden />}
        onClick={_ => setOpen(true)}
        title="Show settings"
        type="button"
      />
    )
  return (
    <div className="panel">
      <header>
        <strong>Settings</strong>
        <span className="spacer" />
        <button
          aria-label="Hide settings"
          children={<Lucide.X size="1.25em" aria-hidden />}
          onClick={_ => setOpen(false)}
          title="Hide settings"
          type="button"
        />
      </header>
      <fieldset className="group">
        <legend>
          Camera
          <button
            children="reset"
            onClick={_ => {
              camera.reset()
              scale.reset()
            }}
            type="button"
          />
        </legend>
        <Camera.Zoom />
        <Scale.Slider axis="x" max={10} />
        <Scale.Slider axis="y" />
        <Scale.Slider axis="z" />
      </fieldset>
      <ShowOptions
        legend={`Show ${props.labelName.toLowerCase()}`}
        onChange={props.setShowLabels}
        value={props.showLabels}
      />
      <ShowOptions
        legend="Show IDs"
        onChange={props.setShowIds}
        value={props.showIds}
      />
    </div>
  )
}

/** when to name the references, and when the other points */
function ShowOptions(props: {
  legend: string
  onChange: (value: ShowBoth) => void
  value: ShowBoth
}) {
  const select = (kind: keyof ShowBoth, name: string) => (
    <label>
      {name}
      <select
        onChange={e =>
          props.onChange({ ...props.value, [kind]: e.target.value as Show })
        }
        value={props.value[kind]}
      >
        {SHOW.map(([value, text]) => (
          <option children={text} key={value} value={value} />
        ))}
      </select>
    </label>
  )
  return (
    <fieldset className="group options">
      <legend>{props.legend}</legend>
      {select("references", "References")}
      {select("others", "Non-references")}
    </fieldset>
  )
}
