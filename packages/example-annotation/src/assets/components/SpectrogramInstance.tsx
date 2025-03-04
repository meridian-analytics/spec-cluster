import * as Specviz from "@meridian-analytics/specviz"
import * as React from "react"
import type { UserSpectrogram } from "../../types"
import * as utils from "../../utils"

type SpectrogramInstanceProps = {
  spectrogram: UserSpectrogram
}

type Context = {
  spectrogram: UserSpectrogram
  audioBuffer: AudioBuffer
  imageSrc: string
}

export default function SpectrogramInstance(props: SpectrogramInstanceProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        // gap: "1rem",
        scrollSnapAlign: "start",
        height: "30vh",
      }}
    >
      <AppProvider {...props}>
        <Visualizer />
        <AudioControls />
        <Specviz.Audio.Effect />
      </AppProvider>
    </div>
  )
}

const Context = React.createContext<Context | null>(null)

function useContext() {
  const context = React.useContext(Context)
  if (context == null)
    throw Error("useContext must be called within a Provider")
  return context
}

function AppProvider(
  props: SpectrogramInstanceProps & { children: React.ReactNode },
) {
  const [audioBuffer, setAudioBuffer] = React.useState<null | AudioBuffer>(null)
  const [imageSrc, setImageSrc] = React.useState<null | string>(null)
  React.useEffect(() => {
    // load image
    if (props.spectrogram.image instanceof File) {
      utils.readDataURL(props.spectrogram.image).then(setImageSrc)
    } else {
      setImageSrc(props.spectrogram.image)
    }
    // load audio
    if (props.spectrogram.audio instanceof File) {
      utils
        .readArrayBuffer(props.spectrogram.audio)
        .then(utils.decodeAudioData)
        .then(setAudioBuffer)
    } else if (typeof props.spectrogram.audio === "string") {
      Specviz.Audio.load(props.spectrogram.audio).then(setAudioBuffer)
    }
  }, [props.spectrogram.audio, props.spectrogram.image])
  if (audioBuffer == null) return "Loading audio..."
  if (imageSrc == null) return "Loading image..."
  return (
    <Context.Provider
      value={{
        spectrogram: props.spectrogram,
        audioBuffer,
        imageSrc,
      }}
    >
      <Specviz.Audio.Provider buffer={audioBuffer}>
        <AxisProvider>{props.children}</AxisProvider>
      </Specviz.Audio.Provider>
    </Context.Provider>
  )
}

function AxisProvider(props: { children: React.ReactNode }) {
  const app = useContext()
  const axes: Specviz.Axis.Context = React.useMemo(
    () => ({
      seconds: Specviz.Axis.time(0, app.audioBuffer.duration),
      hertz: Specviz.Axis.frequency(20000, 0),
    }),
    [app.audioBuffer],
  )
  return <Specviz.Axis.Provider children={props.children} value={axes} />
}

function AudioControls() {
  const audio = Specviz.Audio.useContext()
  return (
    <div
      style={{
        display: "flex",
        gap: "1rem",
      }}
    >
      <button
        children="Rewind"
        onClick={_ => audio.transport.seek(0)}
        type="button"
      />
      <button
        children="Play"
        onClick={_ => audio.transport.play()}
        style={audio.state.pause ? {} : { color: "orchid" }}
        type="button"
      />
      <button
        children="Stop"
        onClick={_ => audio.transport.stop()}
        style={audio.state.pause ? { color: "orchid" } : {}}
        type="button"
      />
    </div>
  )
}

function Visualizer() {
  const app = useContext()
  return (
    <div
      style={{
        backgroundColor: "cornsilk",
        border: "1px solid burlywood",
        boxSizing: "border-box",
        display: "grid",
        gridGap: "1rem",
        gridTemplateColumns: "90px 1fr",
        gridTemplateRows: "1fr 30px",
        gridTemplateAreas: `
          "y spec"
          ". x"
        `,
        height: "20vh",
        marginBottom: "1rem",
        padding: "1rem",
        width: "30vw",
      }}
    >
      <Specviz.Plane.Provider xaxis="seconds" yaxis="hertz">
        <p>{app.spectrogram.id}</p>
        <div style={{ gridArea: "x", overflow: "visible" }}>
          <Specviz.Axis.Horizontal />
        </div>
        <div style={{ gridArea: "y", overflow: "visible" }}>
          <Specviz.Axis.Vertical />
        </div>
        <div style={{ gridArea: "spec" }}>
          <Specviz.Visualization src={app.imageSrc} />
        </div>
      </Specviz.Plane.Provider>
    </div>
  )
}
