import * as React from "react"

/** what a pick does to the selection; the same modes as specviz's Note */
export enum SelectionMode {
  add = "add",
  invert = "invert", // toggles each picked id
  replace = "replace",
  subtract = "subtract",
}

/** the ids of the selected points */
export type Context = {
  selection: Set<string>
  setSelection: (value: Set<string>) => void
  /** applies a pick, as Select reports it: `<Select onSelect={select} />` */
  select: (ids: Array<string>, mode: SelectionMode) => void
  clearSelection: () => void
}

/** the selection after picking ids in a mode */
export function apply(
  selection: Set<string>,
  ids: Array<string>,
  mode: SelectionMode,
): Set<string> {
  if (mode == SelectionMode.replace) return new Set(ids)
  const next = new Set(selection)
  for (const id of ids) {
    if (mode == SelectionMode.add) next.add(id)
    else if (mode == SelectionMode.subtract) next.delete(id)
    else if (next.has(id)) next.delete(id)
    else next.add(id)
  }
  return next
}

export type ProviderProps = {
  children: React.ReactNode
}

const defaultContext: Context = {
  selection: new Set(),
  setSelection: () => {
    throw Error("setSelection called outside of Selection.Provider")
  },
  select: () => {
    throw Error("select called outside of Selection.Provider")
  },
  clearSelection: () => {
    throw Error("clearSelection called outside of Selection.Provider")
  },
}

const Context = React.createContext(defaultContext)

export function Provider(props: ProviderProps) {
  const [selection, setSelection] = React.useState(defaultContext.selection)
  const select: Context["select"] = (ids, mode) => {
    setSelection(prev => apply(prev, ids, mode))
  }
  const clearSelection: Context["clearSelection"] = () => {
    setSelection(new Set())
  }
  return (
    <Context.Provider
      children={props.children}
      value={{ selection, setSelection, select, clearSelection }}
    />
  )
}

export function useContext(): Context {
  return React.useContext(Context)
}
