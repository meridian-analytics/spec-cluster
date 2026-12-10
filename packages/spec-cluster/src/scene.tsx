import { Select as DreiSelect, OrbitControls } from "@react-three/drei"
import * as Fiber from "@react-three/fiber"
import * as React from "react"

export type SceneProps = {
  camera?: Fiber.CanvasProps["camera"] // default: at [0, 0, 100]
  children?: React.ReactNode
  className?: string // added to "scene"
  /** a click that hit nothing in the scene */
  onPointerMissed?: (event: MouseEvent) => void
  style?: React.CSSProperties
}

/**
 * the canvas. Its children are three.js objects: this library's Lights,
 * Controls, Select and Point, or your own react-three-fiber elements
 */
export function Scene(props: SceneProps) {
  return (
    <Fiber.Canvas
      camera={props.camera ?? { position: [0, 0, 100] }}
      className={props.className ? `scene ${props.className}` : "scene"}
      onPointerMissed={props.onPointerMissed}
      style={props.style}
    >
      {/* an Image suspends while its texture loads */}
      <React.Suspense fallback={null}>{props.children}</React.Suspense>
    </Fiber.Canvas>
  )
}

export type LightsProps = {
  position?: Fiber.Vector3 // of the directional light; default: [0, 0, 2]
}

/** a directional light and an ambient light */
export function Lights(props: LightsProps) {
  return (
    <>
      <directionalLight position={props.position ?? [0, 0, 2]} />
      <ambientLight />
    </>
  )
}

export type ControlsProps = React.ComponentProps<typeof OrbitControls>

/** orbit, zoom and pan with the pointer */
export function Controls(props: ControlsProps) {
  return <OrbitControls makeDefault {...props} />
}

export type SelectProps = {
  children?: React.ReactNode
  /**
   * the ids of the points picked by a click, or by a box dragged with Shift
   * held. What that does to a selection is up to the caller
   */
  onSelect: (ids: string[]) => void
}

/** picks the points among its children, by click or by box */
export function Select(props: SelectProps) {
  return (
    <DreiSelect
      box
      multiple
      onChangePointerUp={objects => {
        // a point may draw several meshes; each carries the point's id
        const ids = new Set<string>()
        for (const object of objects) {
          const id: unknown = object.userData.id
          if (typeof id == "string") ids.add(id)
        }
        props.onSelect(Array.from(ids))
      }}
    >
      {props.children}
    </DreiSelect>
  )
}
