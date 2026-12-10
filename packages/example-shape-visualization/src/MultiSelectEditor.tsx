import { Selection, ShapeType } from "spec-cluster"
import * as Util from "spec-cluster-utils"
import * as Data from "./data"

/** edits every selected point; the fields show the first one's values */
export default function MultiSelectEditor() {
  const data = Data.useContext()
  const selection = Selection.useContext()
  const [selectedId] = selection.selection
  const row = selectedId == null ? undefined : data.rows.get(selectedId)

  if (row == null) {
    throw Error(`MultiSelectEditor could not find row by id: ${selectedId}`)
  }

  function update(change: Partial<Data.Row>) {
    data.update(selection.selection, change)
  }

  function setSize(newSize: number) {
    // an emptied number field has no value
    if (Number.isNaN(newSize)) return
    update({ size: newSize })
  }

  function setShape(newShape: string) {
    Util.invariantEnum(newShape, ShapeType, "ShapeType")
    update({ shape: newShape })
  }

  return (
    <form className="panel" onSubmit={e => e.preventDefault()}>
      <header>Editor</header>
      <label className="field">
        Color
        <select
          onChange={e => update({ color: e.target.value })}
          value={row.color ?? "blue"}
        >
          <option value="blue">Blue (default)</option>
          <option value="green">Green</option>
          <option value="red">Red</option>
          <option value="yellow">Yellow</option>
          <option value="brown">Brown</option>
        </select>
      </label>
      <label className="field">
        Label
        <input
          onChange={e => update({ label: e.target.value })}
          type="text"
          value={row.label ?? ""}
        />
      </label>
      <label className="field">
        Size
        <input
          min={0}
          onChange={e => setSize(e.target.valueAsNumber)}
          step={0.1}
          type="number"
          value={row.size ?? 0.9}
        />
      </label>
      <label className="field">
        Shape
        <select
          onChange={e => setShape(e.target.value)}
          value={row.shape ?? ShapeType.sphere}
        >
          <option value={ShapeType.sphere}>Sphere</option>
          <option value={ShapeType.pyramid}>Pyramid</option>
          <option value={ShapeType.cube}>Cube</option>
        </select>
      </label>
    </form>
  )
}
