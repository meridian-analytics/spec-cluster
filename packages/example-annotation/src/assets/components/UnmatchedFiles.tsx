import * as React from "react"
import * as FileContext from "../contexts/File"

/** lists the CSV rows whose files were not in the opened folder */
export default function UnmatchedFiles() {
  const { unmatchedFiles, setUnmatchedFiles } = FileContext.useContext()
  const ref = React.useRef<HTMLDialogElement>(null)
  const open = unmatchedFiles.length > 0
  const onClose = () => setUnmatchedFiles([])
  React.useEffect(() => {
    if (open && ref.current?.open == false) ref.current.showModal()
  }, [open])
  if (!open) return null
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the dialog closes on Escape by itself
    <dialog
      // a click on the backdrop lands on the dialog itself
      onClick={e => {
        if (e.target == e.currentTarget) onClose()
      }}
      // Escape closes the dialog
      onClose={onClose}
      ref={ref}
    >
      <header>
        <h3>Unmatched files</h3>
        <button children="Close" onClick={onClose} type="button" />
      </header>
      <div>
        <p>The following files were not found in the opened folder:</p>
        <table>
          <thead>
            <tr>
              <th>Line</th>
              <th>Image</th>
              <th>Audio</th>
            </tr>
          </thead>
          <tbody>
            {unmatchedFiles.map(spec => (
              <tr key={spec.id}>
                <td className="mono">
                  {spec.properties?.lineNumber ?? spec.id}
                </td>
                <td>{spec.properties?.image || "missing_image"}</td>
                <td>{spec.properties?.audio || "missing_audio"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </dialog>
  )
}
