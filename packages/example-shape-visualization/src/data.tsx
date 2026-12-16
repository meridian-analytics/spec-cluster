import * as React from "react"
import type { ShapeType } from "spec-cluster"
import * as Z from "zod"
import data from "../../../data/small.json"

/** a point of the cluster, and how this example draws it */
export type Row = {
  id: string
  dim1: number
  dim2: number
  dim3: number
  flocation: string
  color?: string
  label?: string
  shape?: ShapeType
  size?: number
}

const JsonRow = Z.object({
  id: Z.string(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  properties: Z.object({
    flocation: Z.string(),
  }).optional(),
}).transform(
  (row): Row => ({
    id: row.id,
    dim1: row.dim1,
    dim2: row.dim2,
    dim3: row.dim3,
    flocation: row.properties?.flocation ?? "unknown",
  }),
)

const JsonData = Z.array(JsonRow)

export type Context = {
  rows: Map<Row["id"], Row>
  /** applies a change to every row in ids */
  update: (ids: Iterable<Row["id"]>, change: Partial<Row>) => void
}

const Context = React.createContext<null | Context>(null)

/** the example's rows, in React state */
export function Provider(props: { children: React.ReactNode }) {
  const [rows, setRows] = React.useState(
    () => new Map(JsonData.parse(data).map(row => [row.id, row])),
  )
  const update: Context["update"] = (ids, change) => {
    setRows(prev => {
      const next = new Map(prev)
      for (const id of ids) {
        const row = prev.get(id)
        if (row != null) next.set(id, { ...row, ...change })
      }
      return next
    })
  }
  return <Context.Provider children={props.children} value={{ rows, update }} />
}

export function useContext(): Context {
  const context = React.useContext(Context)
  if (context == null) throw Error("useContext must be called within Provider")
  return context
}
