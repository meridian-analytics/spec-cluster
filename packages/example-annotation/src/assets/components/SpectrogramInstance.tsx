import * as Specviz from "@meridian-analytics/specviz"
import * as React from "react"
import * as ReactErrorBoundary from "react-error-boundary"
import type { UserSpectrogram } from "../../types"

type SpectrogramInstanceProps = {
  spectrogram: UserSpectrogram
}

export default function SpectrogramInstance(props: SpectrogramInstanceProps) {
  return (
    <figure className="viewer">
      <figcaption className="mono">{props.spectrogram.id}</figcaption>
      {/* a file that fails to load or decode takes down only its own viewer */}
      <ReactErrorBoundary.ErrorBoundary FallbackComponent={Fallback}>
        <React.Suspense fallback={<p className="muted">Loading audio...</p>}>
          <AppProvider {...props}>
            <Visualizer image={props.spectrogram.image} />
            <AudioControls />
          </AppProvider>
        </React.Suspense>
      </ReactErrorBoundary.ErrorBoundary>
    </figure>
  )
}

function Fallback(props: ReactErrorBoundary.FallbackProps) {
  return <p role="alert">{String(props.error)}</p>
}

function AppProvider(
  props: SpectrogramInstanceProps & { children: React.ReactNode },
) {
  if (props.spectrogram.audio == null)
    throw Error(`Spectrogram ${props.spectrogram.id} has no audio`)
  // decoded once and cached; suspends until then
  const buffer = React.use(Specviz.Audio.load(props.spectrogram.audio))
  return (
    <Specviz.Audio.Provider buffer={buffer}>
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

function AudioControls() {
  const audio = Specviz.Audio.useContext()
  const playing = audio.state.status == "playing"
  return (
    <div role="toolbar" aria-label="Audio controls">
      <button
        children="Rewind"
        onClick={_ => audio.transport.seek(0)}
        type="button"
      />
      <button
        children="Play"
        onClick={_ => audio.transport.play()}
        aria-pressed={playing}
        type="button"
      />
      <button
        children="Stop"
        onClick={_ => audio.transport.stop()}
        aria-pressed={!playing}
        type="button"
      />
    </div>
  )
}

function Visualizer(props: { image: UserSpectrogram["image"] }) {
  const src = useImageSrc(props.image)
  return (
    <Specviz.Grid className="panel">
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
