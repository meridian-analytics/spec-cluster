import * as React from "react"

/**
 * the camera's distance from what it looks at, shared between the scene and
 * the page: Controls reports it as the pointer zooms, and moves the camera
 * when it is set from outside, as by Zoom
 */
export type Context = {
  /** null until a Controls in the scene has reported it */
  distance: null | number
  max: number
  min: number
  setDistance: (distance: number) => void
  /** puts the camera back where it started: position, target and distance */
  reset: () => void
  /** counts the calls to reset; Controls acts on a change */
  resets: number
}

export type ProviderProps = {
  children: React.ReactNode
  /** the farthest the camera may be: zoom 1 */
  max: number
  /** the nearest the camera may be */
  min: number
}

const Context = React.createContext<null | Context>(null)

export function Provider(props: ProviderProps) {
  const [distance, setDistance] = React.useState<null | number>(null)
  const [resets, setResets] = React.useState(0)
  return (
    <Context.Provider
      children={props.children}
      value={{
        distance,
        max: props.max,
        min: props.min,
        setDistance: next =>
          setDistance(Math.max(props.min, Math.min(props.max, next))),
        reset: () => setResets(count => count + 1),
        resets,
      }}
    />
  )
}

export function useContext(): Context {
  const context = React.useContext(Context)
  if (context == null)
    throw Error("useContext must be called within a Camera.Provider")
  return context
}

/** null outside a Provider: for components that work with or without one */
export function useOptionalContext(): null | Context {
  return React.useContext(Context)
}

export type ZoomProps = {
  className?: string // added to "spec-cluster-camera-zoom"
  label?: string // default: "zoom"
  style?: React.CSSProperties
}

/**
 * a slider for the camera's distance, as a zoom factor: 1 at the Provider's
 * max, rising as the camera nears. Each step multiplies the distance by the
 * same ratio, so the slider feels even from far to near
 */
export function Zoom(props: ZoomProps) {
  const camera = useContext()
  const { distance, max, min } = camera
  // 0 at max (zoomed out), 1 at min (zoomed in)
  const range = Math.log(max / min)
  const position = distance == null ? 0 : Math.log(max / distance) / range
  return (
    <label
      className={
        props.className
          ? `spec-cluster-camera-zoom ${props.className}`
          : "spec-cluster-camera-zoom"
      }
      style={props.style}
    >
      <span>{props.label ?? "zoom"}</span>
      <input
        disabled={distance == null}
        max={1}
        min={0}
        onChange={e =>
          camera.setDistance(max * Math.exp(-e.target.valueAsNumber * range))
        }
        step={0.001}
        type="range"
        value={position}
      />
      <output>
        {distance == null ? "" : `${(max / distance).toFixed(1)}×`}
      </output>
    </label>
  )
}
