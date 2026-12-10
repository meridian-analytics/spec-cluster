import * as Specviz from "@meridian-analytics/specviz"
import * as Lucide from "lucide-react"
import * as React from "react"
import * as ReactErrorBoundary from "react-error-boundary"
import type { UserSpectrogram } from "../../types"
import * as Players from "../contexts/Players"

type ViewerProps = {
  /** names this viewer among the page's players: one plays at a time */
  player: string
  spectrogram: UserSpectrogram
}

/** one spectrogram with its audio: the image, a scrubber and a transport */
export default function Viewer(props: ViewerProps) {
  return (
    // a file that fails to load or decode takes down only its own viewer
    <ReactErrorBoundary.ErrorBoundary
      FallbackComponent={Fallback}
      resetKeys={[props.spectrogram.id]}
    >
      <React.Suspense fallback={<p className="muted">Loading audio...</p>}>
        <AudioProvider {...props}>
          <Visualizer image={props.spectrogram.image} />
          <Specviz.Audio.Scrubber />
          <AudioControls />
        </AudioProvider>
      </React.Suspense>
    </ReactErrorBoundary.ErrorBoundary>
  )
}

function Fallback(props: ReactErrorBoundary.FallbackProps) {
  return <p role="alert">{String(props.error)}</p>
}

function AudioProvider(props: ViewerProps & { children: React.ReactNode }) {
  if (props.spectrogram.audio == null)
    throw Error(`Spectrogram ${props.spectrogram.id} has no audio`)
  // decoded once and cached; suspends until then
  const buffer = React.use(Specviz.Audio.load(props.spectrogram.audio))
  return (
    <Specviz.Audio.Provider buffer={buffer}>
      <ExclusivePlayback player={props.player} />
      <Specviz.Axis.Provider
        children={props.children}
        value={{
          seconds: Specviz.Axis.time(0, buffer.duration),
          hertz: Specviz.Axis.frequency(20000, 0),
        }}
      />
    </Specviz.Audio.Provider>
  )
}

function ExclusivePlayback(props: { player: string }) {
  Players.useExclusivePlayback(props.player)
  return null
}

function AudioControls() {
  const audio = Specviz.Audio.useContext()
  const playing = audio.state.status == "playing"
  return (
    <div role="toolbar" aria-label="Audio controls">
      <fieldset aria-label="Playback">
        <button
          aria-label="Rewind"
          children={<Lucide.Rewind size="1.25em" aria-hidden />}
          onClick={_ => audio.transport.seek(0)}
          title="Rewind"
          type="button"
        />
        <button
          aria-label={playing ? "Pause" : "Play"}
          aria-pressed={playing}
          children={
            playing ? (
              <Lucide.Pause size="1.25em" aria-hidden />
            ) : (
              <Lucide.Play size="1.25em" aria-hidden />
            )
          }
          onClick={_ =>
            playing ? audio.transport.pause() : audio.transport.play()
          }
          title={playing ? "Pause" : "Play"}
          type="button"
        />
      </fieldset>
      <div className="mono">
        <Specviz.Audio.Seek /> / {audio.duration.toFixed(2)}s
      </div>
    </div>
  )
}

function Visualizer(props: { image: UserSpectrogram["image"] }) {
  const src = useImageSrc(props.image)
  return (
    <Specviz.Grid>
      <Specviz.Plane.Provider xaxis="seconds" yaxis="hertz">
        <Specviz.Axis.Vertical />
        {src == null ? (
          // holds the viewer's place until the object URL exists
          <div className="visualization" />
        ) : (
          <Specviz.Visualization src={src} />
        )}
        <Specviz.Axis.Horizontal />
      </Specviz.Plane.Provider>
    </Specviz.Grid>
  )
}

/** a URL for the image: the string itself, or an object URL for a File */
function useImageSrc(image: File | string): null | string {
  const [objectUrl, setObjectUrl] = React.useState<null | string>(null)
  React.useEffect(() => {
    if (typeof image == "string") return
    const url = URL.createObjectURL(image)
    setObjectUrl(url)
    return () => {
      setObjectUrl(null)
      URL.revokeObjectURL(url)
    }
  }, [image])
  return typeof image == "string" ? image : objectUrl
}
