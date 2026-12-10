import { Selection } from "spec-cluster"
import * as Data from "./data"

export default function TableView() {
  const data = Data.useContext()
  const selection = Selection.useContext()
  const selected = Array.from(selection.selection, id =>
    data.rows.get(id),
  ).filter(row => row != null)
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
            selected.map(row => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td className="mono">{row.dim1}</td>
                <td className="mono">{row.dim2}</td>
                <td className="mono">{row.dim3}</td>
                <td>{row.color ?? "blue"}</td>
                <td>{row.flocation}</td>
                <td>{row.label}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </footer>
  )
}
