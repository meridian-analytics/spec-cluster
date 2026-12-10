---
sidebar_position: 4
title: Scale.Slider
---
`Scale.Slider` is a slider for the scale of one axis (x, y or z). It reads and updates the `Scale` context, so every `Point` follows the slider as it moves.

### Usage
Import the default stylesheet once, then render the sliders inside a `Scale.Provider`. Group and name them with your own markup:

```tsx
import { Scale } from "spec-cluster"
import "spec-cluster/style.css"

<Scale.Provider>
  <fieldset>
    <legend>Scale Axes</legend>
    <Scale.Slider axis="x" max={10} />
    <Scale.Slider axis="y" />
    <Scale.Slider axis="z" />
  </fieldset>
</Scale.Provider>
```

### Props

```ts
type SliderProps = {
  axis: "x" | "y" | "z"
  className?: string // added to "spec-cluster-scale-slider"
  label?: string // default: "x-axis", "y-axis" or "z-axis"
  max?: number // default: 5
  min?: number // default: 1
  step?: number // default: 0.01
  style?: React.CSSProperties
}
```

### Markup and styling
`Scale.Slider` renders a `<label class="spec-cluster-scale-slider">` holding the axis name, a native `<input type="range">` and the value in an `<output>`. The name's column has a fixed width, so sliders stacked in a column line up. See [CSS Styling](../../css-styling.md) for the tokens.
