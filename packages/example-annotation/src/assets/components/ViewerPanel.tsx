import * as Specviz from "@meridian-analytics/specviz"
import * as React from "react"
import type { UserSpectrogram } from "../../types"
import Viewer from "./Viewer"

type ViewerPanelProps = {
  className: string // the panel's place in the layout
  /** shown when no point of this kind is selected */
  empty: string
  /** the point shown changed: its id, or null when there is none */
  onShow: (id: null | string) => void
  spectrograms: UserSpectrogram[]
  title: string
}

/**
 * some of the selected points, one of them shown: a button per point picks
 * which. For comparing by ear: a references panel beside a selection panel
 */
export default function ViewerPanel(props: ViewerPanelProps) {
  // only points with both files from the opened folder can be shown
  const spectrograms = props.spectrograms.filter(
    s => s.audio instanceof File && s.image instanceof File,
  )
  // decode every point's audio as it joins the selection, not when its
  // button is first pressed: switching between points is then immediate.
  // A file that fails says so in its own viewer
  React.useEffect(() => {
    for (const s of spectrograms)
      if (s.audio instanceof File) Specviz.Audio.load(s.audio).catch(() => {})
  })
  const [chosen, setChosen] = React.useState<null | string>(null)
  // a point that just joined the selection is shown at once
  const [known, setKnown] = React.useState<string[]>([])
  const ids = spectrograms.map(s => s.id)
  if (ids.length != known.length || ids.some((id, i) => id != known[i])) {
    const added = ids.find(id => !known.includes(id))
    setKnown(ids)
    if (added != null) setChosen(added)
  }
  // the chosen point, or the first when it has left the selection
  const active = spectrograms.find(s => s.id == chosen) ?? spectrograms[0]
  const activeId = active?.id ?? null
  const onShow = React.useEffectEvent(props.onShow)
  React.useEffect(() => onShow(activeId), [activeId])
  return (
    <section className={`panel viewer-panel ${props.className}`}>
      <header>
        <strong>{props.title}</strong>
        <fieldset aria-label={props.title}>
          {spectrograms.map(s => (
            <button
              aria-pressed={s.id == active?.id}
              children={s.label ? `${s.id} · ${s.label}` : s.id}
              key={s.id}
              onClick={_ => setChosen(s.id)}
              type="button"
            />
          ))}
        </fieldset>
      </header>
      {active == null ? (
        <p className="muted">{props.empty}</p>
      ) : (
        // keyed: each point has its own audio, position and loading state
        <Viewer key={active.id} spectrogram={active} />
      )}
    </section>
  )
}
