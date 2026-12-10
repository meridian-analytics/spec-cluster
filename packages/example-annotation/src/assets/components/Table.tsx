import { Selection } from "spec-cluster"
import type { LabelOption, UserSpectrogram } from "../../types"
import * as FileContext from "../contexts/File"

/** every point in the cluster, with its editable label and comments */
export default function Table() {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  return (
    <section className="panel panel-points">
      <header>
        <strong>Points</strong>
        <span className="mono">
          {selection.selection.size} / {files.matchedFiles.length} selected
        </span>
      </header>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th className="center">Reference</th>
              <th>{files.taxonomy.name}</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {files.matchedFiles.map(spec => (
              <TableRow key={spec.id} spectrogram={spec} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function TableRow(props: { spectrogram: UserSpectrogram }) {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  const spec = props.spectrogram
  return (
    <tr
      className={selection.selection.has(spec.id) ? "selected" : undefined}
      // selects like a click on the point; not when editing the row
      onClick={event => {
        if (
          event.target instanceof Element &&
          event.target.closest("input, select")
        )
          return
        selection.select(
          [spec.id],
          event.shiftKey
            ? Selection.SelectionMode.add
            : event.altKey
              ? Selection.SelectionMode.subtract
              : event.metaKey || event.ctrlKey
                ? Selection.SelectionMode.invert
                : Selection.SelectionMode.replace,
        )
      }}
    >
      <td className="mono">{spec.id}</td>
      <td className="center">
        <input
          aria-label="Reference"
          checked={spec.properties.reference}
          disabled
          type="checkbox"
        />
      </td>
      <td>
        <select
          aria-label={files.taxonomy.name}
          onChange={e =>
            files.updateFile(spec.id, prev => ({
              ...prev,
              label: e.target.value,
            }))
          }
          value={spec.label ?? ""}
        >
          <option value="">Unlabeled</option>
          {groups(files.taxonomy.options).map(([group, options]) => {
            const items = options.map(o => (
              <option
                children={o.name ?? o.value}
                key={o.value}
                value={o.value}
              />
            ))
            return group == null ? (
              items
            ) : (
              <optgroup children={items} key={group} label={group} />
            )
          })}
        </select>
      </td>
      <td>
        <input
          aria-label="Comments"
          onChange={e =>
            files.updateFile(spec.id, prev => ({
              ...prev,
              properties: { ...prev.properties, comments: e.target.value },
            }))
          }
          placeholder="comment"
          type="text"
          value={spec.properties.comments}
        />
      </td>
    </tr>
  )
}

/** the options under their headings, in the order the headings first appear */
function groups(options: LabelOption[]) {
  const map = new Map<string | undefined, LabelOption[]>()
  for (const option of options) {
    const group = map.get(option.group) ?? []
    group.push(option)
    map.set(option.group, group)
  }
  return [...map]
}
