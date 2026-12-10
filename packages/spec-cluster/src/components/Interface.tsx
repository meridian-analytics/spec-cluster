import type * as React from "react"
import * as Configurator from "../contexts/Configurator"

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

export default function Interface(props: InterfaceProps) {
  const config = Configurator.useContext()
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
        setValue={config.setScaleX}
        value={config.scaleX}
      />
      <Slider
        label="y-axis"
        max={props.ymax}
        min={props.ymin}
        setValue={config.setScaleY}
        value={config.scaleY}
      />
      <Slider
        label="z-axis"
        max={props.zmax}
        min={props.zmin}
        setValue={config.setScaleZ}
        value={config.scaleZ}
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
