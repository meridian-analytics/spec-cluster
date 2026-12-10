import type * as React from "react"
import * as Scale from "./scale"

export type InterfaceProps = {
  className?: string // added to "interface"
  style?: React.CSSProperties
  xmax?: number
  xmin?: number
  ymax?: number
  ymin?: number
  zmax?: number
  zmin?: number
}

/** sliders for the Scale context's three factors */
export function Interface(props: InterfaceProps) {
  const scale = Scale.useContext()
  return (
    <fieldset
      className={props.className ? `interface ${props.className}` : "interface"}
      style={props.style}
    >
      <legend>Scale Axes</legend>
      <Slider
        label="x-axis"
        max={props.xmax}
        min={props.xmin}
        setValue={scale.setX}
        value={scale.x}
      />
      <Slider
        label="y-axis"
        max={props.ymax}
        min={props.ymin}
        setValue={scale.setY}
        value={scale.y}
      />
      <Slider
        label="z-axis"
        max={props.zmax}
        min={props.zmin}
        setValue={scale.setZ}
        value={scale.z}
      />
    </fieldset>
  )
}

type SliderProps = {
  label: string
  max?: number
  min?: number
  setValue: (value: number) => void
  value: number
}

function Slider(props: SliderProps) {
  return (
    <label>
      <span>{props.label}</span>
      <input
        max={props.max ?? 5}
        min={props.min ?? 1}
        onChange={e => props.setValue(e.target.valueAsNumber)}
        step={0.01}
        type="range"
        value={props.value}
      />
      <output>{props.value.toFixed(2)}</output>
    </label>
  )
}
