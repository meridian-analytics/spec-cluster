import * as React from "react"

/** the ids of the selected points */
export type Context = {
  selection: Set<string>
  setSelection: (value: Set<string>) => void
  /** toggles each id: selected ones are removed, the others added */
  updateSelection: (ids: Array<string>) => void
  clearSelection: () => void
}

export type ProviderProps = {
  children: React.ReactNode
}

const defaultContext: Context = {
  selection: new Set(),
  setSelection: () => {
    throw Error("setSelection called outside of Selection.Provider")
  },
  updateSelection: () => {
    throw Error("updateSelection called outside of Selection.Provider")
  },
  clearSelection: () => {
    throw Error("clearSelection called outside of Selection.Provider")
  },
}

const Context = React.createContext(defaultContext)

export function Provider(props: ProviderProps) {
  const [selection, setSelection] = React.useState(defaultContext.selection)
  const updateSelection: Context["updateSelection"] = ids => {
    const next = new Set(selection)
    for (const id of ids) {
      if (next.has(id)) next.delete(id)
      else next.add(id)
    }
    setSelection(next)
  }
  const clearSelection: Context["clearSelection"] = () => {
    setSelection(new Set())
  }
  return (
    <Context.Provider
      children={props.children}
      value={{ selection, setSelection, updateSelection, clearSelection }}
    />
  )
}

export function useContext(): Context {
  return React.useContext(Context)
}
