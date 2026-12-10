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

/** a setting for references, and for the other points */
type Both<T> = { references: T; others: T }

/** a dropdown's choices: each value and its name */
type Choices<T> = [value: T, name: string][]

const SHOW: Choices<Show> = [
  ["always", "always"],
  ["selected", "when selected"],
  ["never", "never"],
]

/** a point's colour: the taxonomy's colour for its label, when it has one */
const BY_LABEL = "label"

/** the colour of a point whose label has none, or that has no label */
const PLAIN: Both<string> = { references: "#a855f7", others: "dodgerblue" }

const COLORS: Choices<string> = [
  ["#a855f7", "purple"],
  ["dodgerblue", "blue"],
  ["#14b8a6", "teal"],
  ["#22c55e", "green"],
  ["#ef4444", "red"],
  ["#ec4899", "pink"],
  ["#9ca3af", "grey"],
]

const SHAPES: Choices<ShapeType> = [
  [ShapeType.pyramid, "pyramid"],
  [ShapeType.sphere, "sphere"],
]

/** how the points are drawn */
type Look = {
  size: Both<number>
  /** a colour, or BY_LABEL */
  color: Both<string>
  shape: Both<ShapeType>
}

const LOOK: Look = {
  size: { references: 0.8, others: 0.3 },
  color: { references: BY_LABEL, others: BY_LABEL },
  shape: { references: ShapeType.pyramid, others: ShapeType.sphere },
}

type ClusterProps = {
  /** the points the viewers show: their outlines blink */
  shown: (null | string)[]
}

/**
 * the matched files as points: by default references are pyramids and the
 * rest spheres, in the colour of their label, or purple and blue without
 * one; the settings change the size, colour and shape of each kind. Selected points are outlined, and the outlines of the ones in the viewers blink
 */
export default function Cluster(props: ClusterProps) {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  const [look, setLook] = React.useState(LOOK)
  const [showLabels, setShowLabels] = React.useState<Both<Show>>({
    references: "always",
    others: "selected",
  })
  const [showIds, setShowIds] = React.useState<Both<Show>>({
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
              // coloured by label, a point without a label's colour keeps
              // its kind's default
              const color =
                look.color[kind] == BY_LABEL
                  ? (files.taxonomy.options.find(o => o.value == file.label)
                      ?.color ?? PLAIN[kind])
                  : look.color[kind]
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
                    color={color}
                    selected={selected}
                    shape={look.shape[kind]}
                    size={look.size[kind]}
                  />
                  {text && <Label>{text}</Label>}
                </Point>
              )
            })}
          </Select>
        </Scene>
        <aside>
          <ViewControls
            colors={[
              [BY_LABEL, `by ${files.taxonomy.name.toLowerCase()}`],
              ...COLORS,
            ]}
            labelName={files.taxonomy.name}
            look={look}
            setLook={setLook}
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

type SettingsProps = {
  colors: Choices<string>
  /** what a label is called in this dataset */
  labelName: string
  look: Look
  setLook: (look: Look) => void
  setShowIds: (show: Both<Show>) => void
  setShowLabels: (show: Both<Show>) => void
  showIds: Both<Show>
  showLabels: Both<Show>
}

/**
 * the camera's zoom, the axes' scale, how the points are drawn and which
 * are named, over the scene's corner. Closed, it is a gear button in the same place
 */
function ViewControls(props: SettingsProps) {
  const camera = Camera.useContext()
  const scale = Scale.useContext()
  const [open, setOpen] = React.useState(false)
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
        <Scale.Slider axis="x" max={10} min={0.1} />
        <Scale.Slider axis="y" max={10} min={0.1} />
        <Scale.Slider axis="z" max={10} min={0.1} />
      </fieldset>
      <KindSettings {...props} kind="references" legend="References" />
      <KindSettings {...props} kind="others" legend="Non-references" />
    </div>
  )
}

/**
 * the settings of one kind of point, the references or the rest: how they
 * are drawn, and when their label and id are written beside them
 */
function KindSettings(
  props: SettingsProps & { kind: keyof Both<unknown>; legend: string },
) {
  const { kind, look } = props
  const size = look.size[kind]
  return (
    <fieldset className="group options">
      <legend>{props.legend}</legend>
      <label className="spec-cluster-scale-slider">
        <span>Size</span>
        <input
          max={1}
          min={0.1}
          onChange={e =>
            props.setLook({
              ...look,
              size: { ...look.size, [kind]: e.target.valueAsNumber },
            })
          }
          step={0.05}
          type="range"
          value={size}
        />
        <output>{size.toFixed(2)}</output>
      </label>
      <Option
        choices={props.colors}
        name="Colour"
        onChange={color =>
          props.setLook({ ...look, color: { ...look.color, [kind]: color } })
        }
        value={look.color[kind]}
      />
      <Option
        choices={SHAPES}
        name="Shape"
        onChange={shape =>
          props.setLook({ ...look, shape: { ...look.shape, [kind]: shape } })
        }
        value={look.shape[kind]}
      />
      <Option
        choices={SHOW}
        name={`Show ${props.labelName}`}
        onChange={show =>
          props.setShowLabels({ ...props.showLabels, [kind]: show })
        }
        value={props.showLabels[kind]}
      />
      <Option
        choices={SHOW}
        name="Show ID"
        onChange={show => props.setShowIds({ ...props.showIds, [kind]: show })}
        value={props.showIds[kind]}
      />
    </fieldset>
  )
}

/** a named dropdown */
function Option<T extends string>(props: {
  choices: Choices<T>
  name: string
  onChange: (value: T) => void
  value: T
}) {
  return (
    <label>
      {props.name}
      <select
        onChange={e => props.onChange(e.target.value as T)}
        value={props.value}
      >
        {props.choices.map(([value, text]) => (
          <option children={text} key={value} value={value} />
        ))}
      </select>
    </label>
  )
}
