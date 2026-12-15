import { OrbitControls } from "@react-three/drei"
import * as Fiber from "@react-three/fiber"
import * as React from "react"
import * as Three from "three"
import * as Camera from "./camera"
import * as Label from "./label"
import { SelectionMode } from "./selection"

export type SceneProps = {
  camera?: Fiber.CanvasProps["camera"] // default: at [0, 0, 100]
  children?: React.ReactNode
  className?: string // added to "spec-cluster-scene"
  /** a click that hit nothing in the scene (Select reports its own) */
  onPointerMissed?: (event: MouseEvent) => void
  style?: React.CSSProperties
}

/**
 * the canvas. Its children are three.js objects: this library's Lights,
 * Controls, Select and Point, or your own react-three-fiber elements
 */
export function Scene(props: SceneProps) {
  // the labels: registered from inside the canvas, drawn in a layer over it
  const [labels] = React.useState(Label.createStore)
  const [parent, setParent] = React.useState<null | HTMLElement>(null)
  return (
    <Label.Context value={labels}>
      <Fiber.Canvas
        camera={props.camera ?? { position: [0, 0, 100] }}
        className={
          props.className
            ? `spec-cluster-scene ${props.className}`
            : "spec-cluster-scene"
        }
        onCreated={state => setParent(state.gl.domElement.parentElement)}
        onPointerMissed={props.onPointerMissed}
        style={props.style}
      >
        {/* an Image suspends while its texture loads */}
        <React.Suspense fallback={null}>{props.children}</React.Suspense>
      </Fiber.Canvas>
      {parent && <Label.Layer parent={parent} store={labels} />}
    </Label.Context>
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

/** how far two distances may differ and still count as the same */
const EPSILON = 1e-3

/**
 * orbit, zoom and pan with the pointer. Inside a Camera.Provider, the
 * camera's distance is kept between its min and max, reported to it, and
 * follows it when it is set from outside
 */
export function Controls(props: ControlsProps) {
  const camera = Camera.useOptionalContext()
  const controls = React.useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const report = React.useEffectEvent(() => {
    const distance = controls.current?.getDistance()
    if (camera == null || distance == null) return
    if (
      camera.distance == null ||
      Math.abs(distance - camera.distance) > EPSILON
    )
      camera.setDistance(distance)
  })
  // where the camera starts
  React.useEffect(() => report(), [])
  // a distance set from outside: move the camera along its line of sight
  const distance = camera?.distance
  React.useEffect(() => {
    const current = controls.current
    if (current == null || distance == null) return
    if (Math.abs(current.getDistance() - distance) <= EPSILON) return
    const offset = current.object.position.clone().sub(current.target)
    current.object.position.copy(current.target).add(offset.setLength(distance))
    current.update()
  }, [distance])
  const resets = camera?.resets ?? 0
  React.useEffect(() => {
    if (resets > 0) controls.current?.reset()
  }, [resets])
  return (
    <OrbitControls
      makeDefault
      {...(camera && { maxDistance: camera.max, minDistance: camera.min })}
      {...props}
      onChange={event => {
        report()
        props.onChange?.(event)
      }}
      ref={controls}
    />
  )
}

export type SelectProps = {
  children?: React.ReactNode
  /**
   * the ids of the points picked, and what the held keys ask to do with
   * them: replace the selection (no key), add (Shift), subtract (Alt) or
   * toggle each (Cmd or Ctrl). A click picks the point under it, or nothing;
   * a drag with one of those keys held picks the points inside its box
   */
  onSelect: (ids: string[], mode: SelectionMode) => void
}

type Modifiers = Pick<MouseEvent, "altKey" | "ctrlKey" | "metaKey" | "shiftKey">

function selectionMode(event: Modifiers): SelectionMode {
  if (event.shiftKey) return SelectionMode.add
  if (event.altKey) return SelectionMode.subtract
  if (event.metaKey || event.ctrlKey) return SelectionMode.invert
  return SelectionMode.replace
}

/** a drag shorter than this, in pixels, is a click */
const DRAG_THRESHOLD = 3

/** picks the points among its children, by click or by box */
export function Select(props: SelectProps) {
  const group = React.useRef<Three.Group>(null)
  const camera = Fiber.useThree(state => state.camera)
  const canvas = Fiber.useThree(state => state.gl.domElement)
  const controls = Fiber.useThree(state => state.controls)
  const onSelect = React.useEffectEvent(props.onSelect)
  // the box: a drag on the canvas with a modifier held. Without one, a drag
  // belongs to the camera controls
  React.useEffect(() => {
    const parent = canvas.parentElement
    if (parent == null) return
    const box = document.createElement("div")
    box.className = "spec-cluster-scene-selection"
    let start: null | { x: number; y: number; mode: SelectionMode } = null
    // the controls, switched off for the length of the drag
    let paused: null | { enabled: boolean } = null
    function local(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    function bounds(event: PointerEvent) {
      const end = local(event)
      const from = start ?? end
      return {
        left: Math.min(from.x, end.x),
        top: Math.min(from.y, end.y),
        width: Math.abs(from.x - end.x),
        height: Math.abs(from.y - end.y),
      }
    }
    function onPointerDown(event: PointerEvent) {
      const mode = selectionMode(event)
      if (event.button != 0 || mode == SelectionMode.replace) return
      start = { ...local(event), mode }
      if (isControls(controls) && controls.enabled) {
        controls.enabled = false
        paused = controls
      }
    }
    function onPointerMove(event: PointerEvent) {
      if (start == null) return
      const { left, top, width, height } = bounds(event)
      if (Math.max(width, height) < DRAG_THRESHOLD) return
      box.style.left = `${left}px`
      box.style.top = `${top}px`
      box.style.width = `${width}px`
      box.style.height = `${height}px`
      if (box.parentElement == null) parent?.appendChild(box)
    }
    function onPointerUp(event: PointerEvent) {
      if (start == null) return
      const { left, top, width, height } = bounds(event)
      const mode = start.mode
      start = null
      box.remove()
      if (paused) paused.enabled = true
      paused = null
      // a click: the group's onClick or onPointerMissed reports it
      if (Math.max(width, height) < DRAG_THRESHOLD) return
      const ids = new Set<string>()
      const position = new Three.Vector3()
      group.current?.traverse(object => {
        const id: unknown = object.userData.id
        if (typeof id != "string") return
        // where the object's origin is drawn, in canvas pixels
        object.getWorldPosition(position).project(camera)
        const x = ((position.x + 1) / 2) * canvas.clientWidth
        const y = ((1 - position.y) / 2) * canvas.clientHeight
        const inside =
          x >= left && x <= left + width && y >= top && y <= top + height
        // z outside -1..1 is behind the camera or beyond its range
        if (inside && Math.abs(position.z) <= 1) ids.add(id)
      })
      onSelect(Array.from(ids), mode)
    }
    // on the parent, in the capture phase: before the controls' own
    // listener on the canvas, so they are off by the time it runs
    parent.addEventListener("pointerdown", onPointerDown, { capture: true })
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
    return () => {
      parent.removeEventListener("pointerdown", onPointerDown, {
        capture: true,
      })
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
      box.remove()
      if (paused) paused.enabled = true
    }
  }, [camera, canvas, controls])
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a three.js object, not a DOM element
    <group
      onClick={event => {
        const id: unknown = event.object.userData.id
        if (typeof id != "string") return
        // the nearest point takes the click; those behind it don't
        event.stopPropagation()
        props.onSelect([id], selectionMode(event))
      }}
      // a click on nothing picks nothing: in replace mode, that deselects
      onPointerMissed={event => props.onSelect([], selectionMode(event))}
      ref={group}
    >
      {props.children}
    </group>
  )
}

function isControls(value: unknown): value is { enabled: boolean } {
  return (
    typeof value == "object" &&
    value != null &&
    "enabled" in value &&
    typeof value.enabled == "boolean"
  )
}
