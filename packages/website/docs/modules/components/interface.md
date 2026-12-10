---
sidebar_position: 4
title: Interface
---
The Interface component provides sliders for the scale of the three axes (x, y and z). It reads and updates the **configurator** context, so the scene follows the sliders as they move.

### Usage
Import the default stylesheet once, then render `Interface` inside a `Configurator.Provider`.

```tsx
import { Configurator, Interface } from "spec-cluster"
import "spec-cluster/style.css"

<Configurator.Provider>
  <Interface xmax={10} />
</Configurator.Provider>
```

### Props

```ts
type InterfaceProps = {
  className?: string // added to "interface"
  style?: React.CSSProperties
  xmax?: number // default 5
  xmin?: number // default 1
  ymax?: number
  ymin?: number
  zmax?: number
  zmin?: number
}
```

### Markup and styling
`Interface` renders a `<fieldset class="interface">` with a `<legend>` and one `<label>` per axis, each holding the axis name, a native `<input type="range">` and the value in an `<output>`. It has no position or background of its own: place it and give it a surface from your own CSS, with the `className` prop or the `.interface` selector. See [CSS Styling](../../css-styling.md) for the tokens.
