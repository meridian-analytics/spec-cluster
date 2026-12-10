import { Selection, UserData } from "spec-cluster"
import type { UserProperties, UserSpectrogram } from "../../types"

/** every point in the cluster, with its editable label and comments */
export default function Table() {
  const userData = UserData.useContext<UserProperties>()
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th className="center">Reference</th>
            <th>Label</th>
            <th>Comments</th>
          </tr>
        </thead>
        <tbody>
          {Array.from(userData.spectrograms.values(), spec => (
            <TableRow key={spec.id} spectrogram={spec} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TableRow(props: { spectrogram: UserSpectrogram }) {
  const userData = UserData.useContext<UserProperties>()
  const selection = Selection.useContext()
  const spec = props.spectrogram
  return (
    <tr className={selection.selection.has(spec.id) ? "selected" : undefined}>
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
          aria-label="Label"
          onChange={e =>
            userData.updateSpectrogram(spec.id, prev => ({
              ...prev,
              label: e.target.value,
            }))
          }
          value={spec.label ?? ""}
        >
          <option value="">Unlabeled</option>
          <option value="thing">Thing</option>
          <option value="stuff">Stuff</option>
          <option value="object">Object</option>
        </select>
      </td>
      <td>
        <input
          aria-label="Comments"
          onChange={e =>
            userData.updateSpectrogramProperties(spec.id, prev => ({
              ...prev,
              comments: e.target.value,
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
