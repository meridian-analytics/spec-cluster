import * as React from "react"

export type Axis = "x" | "y" | "z"

/** a factor for each axis: every Point's position is multiplied by it */
export type Context = {
  x: number
  y: number
  z: number
  setX: (value: number) => void
  setY: (value: number) => void
  setZ: (value: number) => void
  /** back to the Provider's initial factors */
  reset: () => void
}

export type ProviderProps = {
  children: React.ReactNode
  // initial values; default: 1
  x?: number
  y?: number
  z?: number
}

// outside a Provider, points are placed as given
const defaultContext: Context = {
  x: 1,
  y: 1,
  z: 1,
  setX: () => {
    throw Error("setX called outside of Scale.Provider")
  },
  setY: () => {
    throw Error("setY called outside of Scale.Provider")
  },
  setZ: () => {
    throw Error("setZ called outside of Scale.Provider")
  },
  reset: () => {
    throw Error("reset called outside of Scale.Provider")
  },
}

const Context = React.createContext(defaultContext)

export function Provider(props: ProviderProps) {
  const [x, setX] = React.useState(props.x ?? defaultContext.x)
  const [y, setY] = React.useState(props.y ?? defaultContext.y)
  const [z, setZ] = React.useState(props.z ?? defaultContext.z)
  const reset = () => {
    setX(props.x ?? defaultContext.x)
    setY(props.y ?? defaultContext.y)
    setZ(props.z ?? defaultContext.z)
  }
  return (
    <Context.Provider
      children={props.children}
      value={{ x, y, z, setX, setY, setZ, reset }}
    />
  )
}

export function useContext(): Context {
  return React.useContext(Context)
}

export type SliderProps = {
  axis: Axis
  className?: string // added to "spec-cluster-scale-slider"
  label?: string // default: "x-axis", "y-axis" or "z-axis"
  max?: number // default: 5
  min?: number // default: 1
  step?: number // default: 0.01
  style?: React.CSSProperties
}

/** a slider for one axis's factor: its name, a range input and the value */
export function Slider(props: SliderProps) {
  const scale = useContext()
  const setValue = { x: scale.setX, y: scale.setY, z: scale.setZ }[props.axis]
  const value = scale[props.axis]
  return (
    <label
      className={
        props.className
          ? `spec-cluster-scale-slider ${props.className}`
          : "spec-cluster-scale-slider"
      }
      style={props.style}
    >
      <span>{props.label ?? `${props.axis}-axis`}</span>
      <input
        max={props.max ?? 5}
        min={props.min ?? 1}
        onChange={e => setValue(e.target.valueAsNumber)}
        step={props.step ?? 0.01}
        type="range"
        value={value}
      />
      <output>{value.toFixed(2)}</output>
    </label>
  )
}
