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

/** colours for the outline of the selected points */
const OUTLINES: Choices<string> = [
  ["#f59e0b", "amber"],
  ["#facc15", "yellow"],
  ["#22d3ee", "cyan"],
  ["#ef4444", "red"],
  ["#ffffff", "white"],
  ["#18181b", "black"],
]

/** the outline of the selected points */
type Outline = {
  color: string
  /** as a multiple of the point's size */
  size: number
  /**
   * how far the outline of a point in a viewer grows and shrinks: between
   * size and size + pulse. 0 holds it still
   */
  pulse: number
}

const OUTLINE: Outline = { color: "#f59e0b", size: 1.18, pulse: 0.37 }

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
  const [outline, setOutline] = React.useState(OUTLINE)
  const [showLabels, setShowLabels] = React.useState<Both<Show>>({
    references: "always",
    others: "selected",
  })
  const [showIds, setShowIds] = React.useState<Both<Show>>({
    references: "never",
    others: "selected",
  })
  return (
    <section className="panel panel-cluster">
      <header>
        <strong>Cluster</strong>
        <span className="spacer" />
        <span
          className="muted hint"
          title="Click a point to select it; Shift adds, Alt removes, drag with either for a box"
        >
          Selection <span className="action">Add</span>
          <Key icon={Lucide.ArrowBigUp} name="Shift" />
          <Key icon={Lucide.MouseLeft} name="Left mouse button" />
          {" / "}
          <span className="action">Remove</span>
          <Key icon={Lucide.Option} name="Alt" />
          <Key icon={Lucide.MouseLeft} name="Left mouse button" />
        </span>
        <span className="spacer" />
        <span className="muted hint">
          Camera <span className="action">Orbit</span>{" "}
          <Key icon={Lucide.MouseLeft} name="Left mouse button" />
          {" / "}
          <span className="action">Zoom</span>{" "}
          <Key icon={Lucide.Mouse} name="Middle mouse button" />
          {" / "}
          <span className="action">Pan</span>{" "}
          <Key icon={Lucide.MouseRight} name="Right mouse button" />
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
                    outlineColor={outline.color}
                    outlinePulse={outline.pulse}
                    outlineSize={outline.size}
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
            outline={outline}
            setLook={setLook}
            setOutline={setOutline}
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
  outline: Outline
  setLook: (look: Look) => void
  setOutline: (outline: Outline) => void
  setShowIds: (show: Both<Show>) => void
  setShowLabels: (show: Both<Show>) => void
  showIds: Both<Show>
  showLabels: Both<Show>
}

/** a key or mouse button in a hint, as its icon in a key cap */
function Key(props: { icon: Lucide.LucideIcon; name: string }) {
  return (
    <kbd aria-label={props.name} title={props.name}>
      <props.icon size="1.25em" aria-hidden />
    </kbd>
  )
}

/**
 * the camera's zoom, the axes' scale, how the points are drawn and which
 * are named, and the outline of the selected, over the scene's corner. Closed, it is a gear button in the same place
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
    <div className="panel settings">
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
      <fieldset className="group options">
        <legend>Selection</legend>
        <Option
          choices={OUTLINES}
          name="Colour"
          onChange={color => props.setOutline({ ...props.outline, color })}
          value={props.outline.color}
        />
        <Slider
          max={2}
          min={1.05}
          name="Size"
          onChange={size => props.setOutline({ ...props.outline, size })}
          value={props.outline.size}
        />
        <Slider
          max={1}
          min={0}
          name="Pulse"
          onChange={pulse => props.setOutline({ ...props.outline, pulse })}
          value={props.outline.pulse}
        />
      </fieldset>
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
  return (
    <fieldset className="group options">
      <legend>{props.legend}</legend>
      <Slider
        max={1}
        min={0.1}
        name="Size"
        onChange={size =>
          props.setLook({ ...look, size: { ...look.size, [kind]: size } })
        }
        value={look.size[kind]}
      />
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

/** a named slider, with its value */
function Slider(props: {
  max: number
  min: number
  name: string
  onChange: (value: number) => void
  value: number
}) {
  return (
    <label className="spec-cluster-scale-slider">
      <span>{props.name}</span>
      <input
        max={props.max}
        min={props.min}
        onChange={e => props.onChange(e.target.valueAsNumber)}
        step={0.01}
        type="range"
        value={props.value}
      />
      <output>{props.value.toFixed(2)}</output>
    </label>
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
