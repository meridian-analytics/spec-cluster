import type { Spectrogram } from "spec-cluster"
import { Selection, ShapeType, UserData } from "spec-cluster"
import * as Util from "spec-cluster-utils"

/** edits every selected point; the fields show the first one's values */
export default function MultiSelectEditor() {
  const userData = UserData.useContext()
  const selection = Selection.useContext()
  const selectedIds = Array.from(selection.selection)
  const selectedId = selectedIds[0]
  const spectrogram =
    selectedId == null ? undefined : userData.spectrograms.get(selectedId)

  if (spectrogram == null) {
    throw Error(
      `MultiSelectEditor could not find spectrogram by id: ${selectedId}`,
    )
  }

  function update(change: Partial<Spectrogram>) {
    for (const id of selectedIds) {
      userData.updateSpectrogram(id, prev => ({ ...prev, ...change }))
    }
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
          value={spectrogram.color ?? "blue"}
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
          value={spectrogram.label ?? ""}
        />
      </label>
      <label className="field">
        Size
        <input
          min={0}
          onChange={e => setSize(e.target.valueAsNumber)}
          step={0.1}
          type="number"
          value={spectrogram.size ?? 0.9}
        />
      </label>
      <label className="field">
        Shape
        <select
          onChange={e => setShape(e.target.value)}
          value={spectrogram.shape ?? ShapeType.sphere}
        >
          <option value={ShapeType.sphere}>Sphere</option>
          <option value={ShapeType.pyramid}>Pyramid</option>
          <option value={ShapeType.cube}>Cube</option>
        </select>
      </label>
    </form>
  )
}
