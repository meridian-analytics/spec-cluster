import * as React from "react"
import { Selection } from "spec-cluster"
import type { UserSpectrogram } from "../../types"
import * as FileContext from "../contexts/File"
import SpectrogramInstance from "./SpectrogramInstance"

export default function SpectrogramGroups() {
  const files = FileContext.useContext()
  const selection = Selection.useContext()
  // partition selected points into references and non-references
  const [references, nonreferences] = React.useMemo(() => {
    const yes: UserSpectrogram[] = []
    const no: UserSpectrogram[] = []
    for (const f of files.matchedFiles) {
      if (selection.selection.has(f.id)) {
        if (f.properties?.reference) yes.push(f)
        else no.push(f)
      }
    }
    return [yes, no]
  }, [files.matchedFiles, selection.selection])
  return (
    <div className="viewers">
      <Group
        empty="Select a reference point"
        spectrograms={references}
        title="References"
      />
      <Group
        empty="Select a non-reference point"
        spectrograms={nonreferences}
        title="Selection"
      />
    </div>
  )
}

function Group(props: {
  empty: string
  spectrograms: UserSpectrogram[]
  title: string
}) {
  // todo: use IntersectionObserver to track which spectrogram is in view
  return (
    <section>
      <h2>{props.title}</h2>
      {props.spectrograms.length == 0 ? (
        <p className="muted">{props.empty}</p>
      ) : (
        <div className="viewer-row">
          {props.spectrograms.flatMap(f =>
            f.audio instanceof File && f.image instanceof File
              ? [<SpectrogramInstance key={f.id} spectrogram={f} />]
              : [],
          )}
        </div>
      )}
    </section>
  )
}
