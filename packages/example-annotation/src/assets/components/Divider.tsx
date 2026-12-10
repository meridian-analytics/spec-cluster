import * as React from "react"

type DividerProps = {
  /** the width asked for, in pixels from the layout's left edge */
  onResize: (width: number) => void
}

/** the layout's edges a width is kept away from, in pixels */
const MIN = 240
const MIN_REST = 320

/** a keyboard step, in pixels */
const STEP = 24

/**
 * the bar between the viewers and the cluster: drag it, or focus it and
 * press the arrow keys, to give the viewers more or less width
 */
export default function Divider(props: DividerProps) {
  // the viewers' share of the layout, for assistive technology; the
  // stylesheet's default until the bar is moved
  const [percent, setPercent] = React.useState(45)
  function resize(bar: HTMLElement, x: number) {
    const layout = bar.parentElement
    if (layout == null) return
    const rect = layout.getBoundingClientRect()
    const padding = Number.parseFloat(getComputedStyle(layout).paddingLeft)
    const width = x - rect.left - padding
    const max = rect.width - 2 * padding - MIN_REST
    const clamped = Math.max(MIN, Math.min(max, width))
    setPercent(Math.round((clamped / rect.width) * 100))
    props.onResize(clamped)
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    // only while dragging: the bar holds the pointer from press to release
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    resize(event.currentTarget, event.clientX)
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const direction =
      event.key == "ArrowLeft" ? -1 : event.key == "ArrowRight" ? 1 : 0
    if (direction == 0) return
    event.preventDefault()
    const bar = event.currentTarget
    resize(bar, bar.getBoundingClientRect().left + direction * STEP)
  }
  return (
    // biome-ignore lint/a11y/useSemanticElements: <hr> cannot be focused or dragged
    <div
      aria-label="Resize the viewers"
      aria-orientation="vertical"
      aria-valuenow={percent}
      className="divider"
      onKeyDown={onKeyDown}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={onPointerMove}
      role="separator"
      tabIndex={0}
    />
  )
}
