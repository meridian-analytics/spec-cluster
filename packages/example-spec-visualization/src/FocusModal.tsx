import * as React from "react"
import { Focus, UserData } from "spec-cluster"
import type { UserProperties } from "./demo"

/** details of the focused spectrogram, in a modal dialog */
export default function FocusModal() {
  const userData = UserData.useContext()
  const focus = Focus.useContext<UserProperties>()
  const ref = React.useRef<HTMLDialogElement>(null)
  const spec = focus.focusedItem
  const open = spec != null
  React.useEffect(() => {
    if (open && ref.current?.open == false) ref.current.showModal()
  }, [open])
  if (spec == null) return null
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the dialog closes on Escape by itself
    <dialog
      // a click on the backdrop lands on the dialog itself
      onClick={e => {
        if (e.target == e.currentTarget) focus.unsetFocus()
      }}
      // Escape closes the dialog
      onClose={focus.unsetFocus}
      ref={ref}
    >
      <header>
        <h3>Spectrogram Details</h3>
        <button children="Close" onClick={focus.unsetFocus} type="button" />
      </header>
      <div>
        <img alt="spectrogram" src={`${userData.baseUrl}/${spec.image}`} />
        <pre
          children={[
            `id: ${spec.id}`,
            `image: ${spec.image}`,
            `audio: ${spec.audio ?? "none"}`,
            `dim1: ${spec.dim1}`,
            `dim2: ${spec.dim2}`,
            `dim3: ${spec.dim3}`,
            `flocation: ${spec.properties.flocation}`,
          ].join("\n")}
        />
      </div>
    </dialog>
  )
}
