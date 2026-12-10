import { Html, useTexture } from "@react-three/drei"
import type * as Fiber from "@react-three/fiber"
import * as React from "react"
import { BackSide } from "three"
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

export type ShapeProps = {
  color?: string // default: "blue"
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
      {props.selected && (
        // the outline: a larger copy, drawn inside out behind the shape
        <mesh scale={[1.3, 1.3, 1.3]} userData={{ id }}>
          {geometry}
          <meshBasicMaterial color="black" side={BackSide} />
        </mesh>
      )}
      <mesh userData={{ id }}>
        {geometry}
        <meshStandardMaterial color={props.color ?? "blue"} />
      </mesh>
    </>
  )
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
  className?: string // added to "scene-label"
}

/** HTML over the scene, at the point */
export function Label(props: LabelProps) {
  return (
    <Html
      className={
        props.className ? `scene-label ${props.className}` : "scene-label"
      }
    >
      {props.children}
    </Html>
  )
}
