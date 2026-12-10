import * as React from "react"

/** a factor for each axis: every Point's position is multiplied by it */
export type Context = {
  x: number
  y: number
  z: number
  setX: (value: number) => void
  setY: (value: number) => void
  setZ: (value: number) => void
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
}

const Context = React.createContext(defaultContext)

export function Provider(props: ProviderProps) {
  const [x, setX] = React.useState(props.x ?? defaultContext.x)
  const [y, setY] = React.useState(props.y ?? defaultContext.y)
  const [z, setZ] = React.useState(props.z ?? defaultContext.z)
  return (
    <Context.Provider
      children={props.children}
      value={{ x, y, z, setX, setY, setZ }}
    />
  )
}

export function useContext(): Context {
  return React.useContext(Context)
}
