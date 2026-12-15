import * as Specviz from "@meridian-analytics/specviz"
import * as Lucide from "lucide-react"
import * as React from "react"
import * as ReactErrorBoundary from "react-error-boundary"
import type { UserSpectrogram } from "../../types"

/** a viewer panel's settings, from the gear in its heading */
export type ViewerSettings = {
  /** at the end of the file, start again */
  repeat: boolean
  /** the position and duration over the spectrogram's top right corner */
  timecode: boolean
}

type ViewerProps = {
  settings: ViewerSettings
  spectrogram: UserSpectrogram
}

/**
 * one spectrogram with its audio: the image, then a transport bar docked
 * to the bottom of the panel.
 * Specviz keeps the page's viewers to one sound at a time: a viewer that
 * starts playing pauses the others, which keep their position
 */
export default function Viewer(props: ViewerProps) {
  return (
    // a file that fails to load or decode takes down only its own viewer
    <ReactErrorBoundary.ErrorBoundary
      FallbackComponent={Fallback}
      resetKeys={[props.spectrogram.id]}
    >
      <React.Suspense fallback={<Skeleton />}>
        <AudioProvider {...props}>
          <Repeat on={props.settings.repeat} />
          <Visualizer
            image={props.spectrogram.image}
            timecode={props.settings.timecode}
          />
          <AudioControls />
        </AudioProvider>
      </React.Suspense>
    </ReactErrorBoundary.ErrorBoundary>
  )
}

/**
 * shown while the audio decodes: the viewer's own rows as placeholders, so
 * nothing moves when it arrives
 */
function Skeleton() {
  return (
    <div
      aria-busy
      aria-label="Loading audio"
      className="skeleton"
      role="status"
    >
      <div className="visualizer">
        <Specviz.Grid fill>
          <div className="specviz-axis-y" />
          <div className="specviz-visualization" />
          <div className="specviz-axis-x" />
        </Specviz.Grid>
      </div>
      <footer className="transport" role="toolbar" aria-label="Audio controls">
        <fieldset aria-label="Playback">
          <button disabled type="button">
            <Lucide.Rewind size="1.25em" aria-hidden />
          </button>
          <button disabled type="button">
            <Lucide.Play size="1.25em" aria-hidden />
          </button>
        </fieldset>
        <div className="specviz-scrubber" />
      </footer>
    </div>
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
    <Specviz.Audio.Provider
      buffer={buffer}
      initAutoRepeat={props.settings.repeat}
    >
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

/** keeps the audio's repeat in step with the panel's setting */
function Repeat(props: { on: boolean }) {
  const audio = Specviz.Audio.useContext()
  const setAutoRepeat = React.useEffectEvent(audio.setAutoRepeat)
  React.useEffect(() => setAutoRepeat(props.on), [props.on])
  return null
}

/**
 * the transport bar: rewind, play or pause, and a scrubber to seek with,
 * docked to the bottom of the panel like a status bar
 */
function AudioControls() {
  const audio = Specviz.Audio.useContext()
  const playing = audio.state.status == "playing"
  return (
    <footer className="transport" role="toolbar" aria-label="Audio controls">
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
      <Specviz.Audio.Scrubber />
    </footer>
  )
}

/**
 * the position and duration, floated over the spectrogram; after a repeat
 * icon when the file starts again at its end
 */
function Timecode() {
  const audio = Specviz.Audio.useContext()
  return (
    <div className="mono timecode">
      {audio.autoRepeat && (
        <Lucide.Repeat aria-label="Repeat" role="img" size="1em" />
      )}
      <Specviz.Audio.Seek /> / {audio.duration.toFixed(2)}s
    </div>
  )
}

function Visualizer(props: {
  image: UserSpectrogram["image"]
  timecode: boolean
}) {
  const src = useImageSrc(props.image)
  return (
    // the timecode is placed over the grid from outside it: a child of the
    // grid would take a row of its own
    <div className="visualizer">
      {/* fill: the grid takes the height the panel has left */}
      <Specviz.Grid fill>
        <Specviz.Plane.Provider xaxis="seconds" yaxis="hertz">
          <Specviz.Axis.Vertical />
          {src == null ? (
            // holds the viewer's place until the object URL exists
            <div className="specviz-visualization" />
          ) : (
            <Specviz.Visualization src={src} />
          )}
          <Specviz.Axis.Horizontal />
        </Specviz.Plane.Provider>
      </Specviz.Grid>
      {props.timecode && <Timecode />}
    </div>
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
