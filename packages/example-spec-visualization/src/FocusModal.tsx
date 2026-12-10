import * as React from "react"
import type { Row } from "./demo"

type FocusModalProps = {
  onClose: () => void
  row: Row
  src: string
}

/** details of one spectrogram, in a modal dialog */
export default function FocusModal(props: FocusModalProps) {
  const ref = React.useRef<HTMLDialogElement>(null)
  React.useEffect(() => {
    if (ref.current?.open == false) ref.current.showModal()
  }, [])
  const { row } = props
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the dialog closes on Escape by itself
    <dialog
      // a click on the backdrop lands on the dialog itself
      onClick={e => {
        if (e.target == e.currentTarget) props.onClose()
      }}
      // Escape closes the dialog
      onClose={props.onClose}
      ref={ref}
    >
      <header>
        <h3>Spectrogram Details</h3>
        <button children="Close" onClick={props.onClose} type="button" />
      </header>
      <div>
        <img alt="spectrogram" src={props.src} />
        <pre
          children={[
            `id: ${row.id}`,
            `dim1: ${row.dim1}`,
            `dim2: ${row.dim2}`,
            `dim3: ${row.dim3}`,
            `flocation: ${row.properties?.flocation ?? "unknown"}`,
          ].join("\n")}
        />
      </div>
    </dialog>
  )
}
