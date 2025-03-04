import * as M from "@mui/material"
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
    <div
      style={{
        height: "60vh",
        overflowY: "auto",
      }}
    >
      <Group
        noRowsOverlay={<M.Typography>Select a reference point</M.Typography>}
        spectrograms={references}
      />
      <Group
        noRowsOverlay={
          <M.Typography>Select a non-reference point</M.Typography>
        }
        spectrograms={nonreferences}
      />
    </div>
  )
}

function Group(props: {
  noRowsOverlay?: React.ReactNode
  spectrograms: UserSpectrogram[]
}) {
  // todo: use IntersectionObserver to track which spectrogram is in view
  return (
    <div
      children={
        props.spectrograms.length == 0
          ? (props.noRowsOverlay ?? (
              <M.Typography>Select a spectrogram</M.Typography>
            ))
          : props.spectrograms.flatMap(f =>
              f.audio instanceof File && f.image instanceof File
                ? [<SpectrogramInstance key={f.id} spectrogram={f} />]
                : [],
            )
      }
      style={{
        display: "flex",
        flexDirection: "row",
        scrollSnapType: "x mandatory",
        height: "30vh",
        overflowX: "scroll",
      }}
    />
  )
}
