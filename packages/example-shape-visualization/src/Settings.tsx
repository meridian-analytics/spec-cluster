import * as Lucide from "lucide-react"
import * as React from "react"
import { Camera, Scale } from "spec-cluster"

/**
 * the camera's zoom and the axes' scale, over the scene's corner. Closed, it
 * is a gear button in the same place
 */
export default function Settings() {
  const camera = Camera.useContext()
  const scale = Scale.useContext()
  const [open, setOpen] = React.useState(false)
  if (!open)
    return (
      <button
        aria-label="Show settings"
        children={<Lucide.Settings size="1.25em" aria-hidden />}
        onClick={_ => setOpen(true)}
        title="Show settings"
        type="button"
      />
    )
  return (
    <div className="panel settings">
      <header>
        <strong>Settings</strong>
        <span className="spacer" />
        <button
          aria-label="Hide settings"
          children={<Lucide.X size="1.25em" aria-hidden />}
          onClick={_ => setOpen(false)}
          title="Hide settings"
          type="button"
        />
      </header>
      <fieldset className="group">
        <legend>
          Camera
          <button
            children="reset"
            onClick={_ => {
              camera.reset()
              scale.reset()
            }}
            type="button"
          />
        </legend>
        <Camera.Zoom />
        <Scale.Slider axis="x" max={10} min={0.1} />
        <Scale.Slider axis="y" max={10} min={0.1} />
        <Scale.Slider axis="z" max={10} min={0.1} />
      </fieldset>
    </div>
  )
}
