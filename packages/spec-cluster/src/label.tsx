import * as Fiber from "@react-three/fiber"
import * as React from "react"
import * as ReactDOM from "react-dom"
import * as Three from "three"

/**
 * Labels are HTML over the canvas. A three.js tree cannot hold DOM
 * elements, so each Label registers its content in the Scene's Store, and
 * the Scene's Layer renders them all, in one element over the canvas; the
 * Label moves its own element to where its point is drawn, every frame.
 * One React tree for every label: no root per label to mount and unmount
 */

type Entry = {
  children: React.ReactNode
  className: string
  /** the label's element, set by the Layer, moved by the Label */
  element: React.RefObject<null | HTMLDivElement>
}

/**
 * the labels of one Scene. Outside React state, so a label that changes
 * renders the Layer again, and not the canvas and every other label
 */
export type Store = {
  set: (key: string, entry: Entry) => void
  delete: (key: string) => void
  subscribe: (listener: () => void) => () => void
  entries: () => ReadonlyMap<string, Entry>
}

export function createStore(): Store {
  let entries: ReadonlyMap<string, Entry> = new Map()
  const listeners = new Set<() => void>()
  const update = (next: ReadonlyMap<string, Entry>) => {
    entries = next
    for (const listener of listeners) listener()
  }
  return {
    set: (key, entry) => update(new Map(entries).set(key, entry)),
    delete: key => {
      if (!entries.has(key)) return
      const next = new Map(entries)
      next.delete(key)
      update(next)
    },
    subscribe: listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    entries: () => entries,
  }
}

export const Context = React.createContext<null | Store>(null)

/** the labels' element, in the one that holds the canvas */
export function Layer(props: { parent: HTMLElement; store: Store }) {
  const entries = React.useSyncExternalStore(
    props.store.subscribe,
    props.store.entries,
  )
  return ReactDOM.createPortal(
    <div className="spec-cluster-scene-labels">
      {[...entries].map(([key, entry]) => (
        <div
          children={entry.children}
          className={entry.className}
          key={key}
          ref={entry.element}
          // hidden until its Label places it, on the next frame
          style={{ visibility: "hidden" }}
        />
      ))}
    </div>,
    props.parent,
  )
}

export type LabelProps = {
  children?: React.ReactNode
  className?: string // added to "spec-cluster-scene-label"
}

/** where a Label's point is drawn, reused every frame */
const position = new Three.Vector3()

/** HTML over the scene, at the point: its top left corner on the point */
export function Label(props: LabelProps) {
  const store = React.useContext(Context)
  if (store == null) throw Error("Label must be inside a Scene")
  const key = React.useId()
  const group = React.useRef<Three.Group>(null)
  const element = React.useRef<null | HTMLDivElement>(null)
  const className = props.className
    ? `spec-cluster-scene-label ${props.className}`
    : "spec-cluster-scene-label"
  // set again when the content changes. Setting and deleting are
  // idempotent, so effects run twice (StrictMode) end where they should
  React.useLayoutEffect(() => {
    store.set(key, { children: props.children, className, element })
  }, [store, key, props.children, className])
  React.useLayoutEffect(() => () => store.delete(key), [store, key])
  Fiber.useFrame(state => {
    const el = element.current
    if (el == null || group.current == null) return
    group.current.getWorldPosition(position).project(state.camera)
    // z outside -1..1 is behind the camera or beyond its range
    if (Math.abs(position.z) > 1) {
      el.style.visibility = "hidden"
      return
    }
    const x = ((position.x + 1) / 2) * state.size.width
    const y = ((1 - position.y) / 2) * state.size.height
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    el.style.visibility = ""
    // the nearer on top
    el.style.zIndex = String(Math.round((1 - position.z) * 1e6))
  })
  return <group ref={group} />
}
