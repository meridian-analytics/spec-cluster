import { Html, useTexture } from "@react-three/drei"
import * as Fiber from "@react-three/fiber"
import * as React from "react"
import { BackSide, type Mesh } from "three"
import * as Scale from "./scale"

export enum ShapeType {
  cube = "cube",
  pyramid = "pyramid",
  sphere = "sphere",
}

const PointContext = React.createContext<null | string>(null)

/** the id of the enclosing Point, stamped on meshes so Select can report it */
function usePointId(): string {
  const id = React.useContext(PointContext)
  if (id == null) throw Error("Shape and Image must be inside a Point")
  return id
}

export type PointProps = {
  children?: React.ReactNode
  id: string
  onClick?: (event: Fiber.ThreeEvent<MouseEvent>) => void
  /** in data units; multiplied by the Scale context, if there is one */
  position: [x: number, y: number, z: number]
}

/**
 * one point of the cluster. It only places its children: draw it with a
 * Shape or an Image, name it with a Label, or use your own meshes
 */
export function Point(props: PointProps) {
  const scale = Scale.useContext()
  const [x, y, z] = props.position
  return (
    <PointContext.Provider value={props.id}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a three.js object, not a DOM element */}
      <group
        onClick={props.onClick}
        position={[x * scale.x, y * scale.y, z * scale.z]}
      >
        {props.children}
      </group>
    </PointContext.Provider>
  )
}

/** the outline of a selected Shape: amber, clear of most fills */
const HIGHLIGHT = "#f59e0b"

export type ShapeProps = {
  /**
   * the outline pulses, to mark one point among the selected: the one in
   * focus, or shown elsewhere on the page. Outlines it without `selected`
   */
  blink?: boolean
  color?: string // default: "blue"
  outlineColor?: string // default: amber
  /**
   * how far a blinking outline grows: it moves between outlineSize and
   * outlineSize + outlinePulse. 0 holds it still. default: 0.37
   */
  outlinePulse?: number
  /** the outline's size, as a multiple of the shape's. default: 1.18 */
  outlineSize?: number
  selected?: boolean // draws an outline
  shape?: ShapeType // default: sphere
  size?: number // default: 0.9
}

export function Shape(props: ShapeProps) {
  const id = usePointId()
  const geometry = (
    <ShapeGeometry
      shape={props.shape ?? ShapeType.sphere}
      size={props.size ?? 0.9}
    />
  )
  return (
    <>
      {(props.selected || props.blink) && (
        <Outline
          blink={props.blink ?? false}
          color={props.outlineColor ?? HIGHLIGHT}
          pulse={props.outlinePulse ?? OUTLINE_PULSE}
          size={props.outlineSize ?? OUTLINE}
          id={id}
        >
          {geometry}
        </Outline>
      )}
      <mesh userData={{ id }}>
        {geometry}
        <meshStandardMaterial color={props.color ?? "blue"} />
      </mesh>
    </>
  )
}

/** the outline's size, as a multiple of the shape's; blinking: this much more */
const OUTLINE = 1.18
const OUTLINE_PULSE = 0.37
const BLINK_PERIOD = 0.9 // seconds

/** a larger copy of the shape, drawn inside out behind it */
function Outline(props: {
  blink: boolean
  children: React.ReactNode // the geometry
  color: string
  id: string
  pulse: number
  size: number
}) {
  const mesh = React.useRef<Mesh>(null)
  Fiber.useFrame(state => {
    if (mesh.current == null) return
    // a still, thicker outline for those who asked for less motion
    const phase = !props.blink
      ? 0
      : reducedMotion()
        ? 0.5
        : (1 -
            Math.cos((state.clock.elapsedTime * 2 * Math.PI) / BLINK_PERIOD)) /
          2
    mesh.current.scale.setScalar(props.size + props.pulse * phase)
  })
  return (
    <mesh ref={mesh} scale={props.size} userData={{ id: props.id }}>
      {props.children}
      <meshBasicMaterial color={props.color} side={BackSide} />
    </mesh>
  )
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function ShapeGeometry(props: { shape: ShapeType; size: number }) {
  const { shape, size } = props
  if (shape == ShapeType.cube)
    return <boxGeometry args={[size * 1.5, size * 1.5, size * 1.5]} />
  if (shape == ShapeType.pyramid)
    return <coneGeometry args={[size, 2 * size, 4]} />
  if (shape == ShapeType.sphere) return <sphereGeometry args={[size, 64, 32]} />
  throw Error(`Invalid shape type ${shape}`)
}

export type ImageProps = {
  height?: number // default: 3
  src: string
  width?: number // default: 3
}

/** a picture on a flat panel, such as a spectrogram */
export function Image(props: ImageProps) {
  const id = usePointId()
  const texture = useTexture(props.src)
  return (
    <mesh userData={{ id }}>
      <planeGeometry args={[props.width ?? 3, props.height ?? 3]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  )
}

export type LabelProps = {
  children?: React.ReactNode
  className?: string // added to "spec-cluster-scene-label"
}

/** HTML over the scene, at the point */
export function Label(props: LabelProps) {
  return (
    <Html
      className={
        props.className
          ? `spec-cluster-scene-label ${props.className}`
          : "spec-cluster-scene-label"
      }
    >
      {props.children}
    </Html>
  )
}
