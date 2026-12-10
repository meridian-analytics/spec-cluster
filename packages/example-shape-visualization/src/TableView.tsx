import { Selection, UserData } from "spec-cluster"
import type { UserProperties } from "./demo"

export default function TableView() {
  const userData = UserData.useContext<UserProperties>()
  const selection = Selection.useContext()
  const selected = Array.from(selection.selection, id =>
    userData.spectrograms.get(id),
  ).filter(spectrogram => spectrogram != null)
  return (
    <footer className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Filename</th>
            <th>Dim1</th>
            <th>Dim2</th>
            <th>Dim3</th>
            <th>Color</th>
            <th>Location (made up)</th>
            <th>Label</th>
          </tr>
        </thead>
        <tbody>
          {selected.length == 0 ? (
            <tr>
              <td className="muted" colSpan={7}>
                No spectrograms selected
              </td>
            </tr>
          ) : (
            selected.map(spectrogram => (
              <tr key={spectrogram.id}>
                <td>{spectrogram.id}</td>
                <td className="mono">{spectrogram.dim1}</td>
                <td className="mono">{spectrogram.dim2}</td>
                <td className="mono">{spectrogram.dim3}</td>
                <td>{spectrogram.color ?? "blue"}</td>
                <td>{spectrogram.properties.flocation}</td>
                <td>{spectrogram.label}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </footer>
  )
}
