---
sidebar_position: 2
title: CSS Styling
---

spec-cluster components are styled with CSS. The default stylesheet ships with the package. It defines its colors and fonts as `--spec-cluster-*` custom properties, then applies those tokens to the component class names. Import it once, before your own styles:

```tsx
import "spec-cluster/style.css"
```

## Theme tokens

To restyle spec-cluster, override the tokens on `:root` or on any ancestor element.

```css
:root {
  --spec-cluster-slider-accent: hotpink;
  --spec-cluster-label-color: gold;
}
```

| Token | Used for |
| --- | --- |
| `--spec-cluster-scene-background` | Background behind the 3D scene |
| `--spec-cluster-label-background` | Background of a selected point's label |
| `--spec-cluster-label-color` | Text of a selected point's label |
| `--spec-cluster-label-font` | Label text (CSS `font` shorthand) |
| `--spec-cluster-selection-fill` | Fill of the box dragged by Select |
| `--spec-cluster-selection-stroke` | Outline of the box dragged by Select |
| `--spec-cluster-slider-accent` | Scale.Slider's thumb and track |
| `--spec-cluster-slider-gap` | Gap between Scale.Slider's name, input and value |
| `--spec-cluster-slider-label-width` | Width of Scale.Slider's name column |

## Dark mode

`style.css` ships dark values for the label, selection and slider accent tokens. They apply when `<html data-theme="dark">` is set (as Docusaurus does), or when the system prefers dark and no `data-theme="light"` is set.

## Names

spec-cluster shares the page with your application, so it keeps to its own names:

- Every class spec-cluster writes starts with `spec-cluster-`, and every custom property with `--spec-cluster-`.
- Your application defines no class or property of its own under those prefixes. You may *use* them: select one in your CSS, or set a token.
- In `style.css`, every selector starts at a `.spec-cluster-*` class. The only exception is `:root`, which holds the tokens. No rule can match an element outside a spec-cluster component, whatever your application calls its own elements.
- Inherited properties, such as `color` and `font`, are set only on the elements that draw.

## Class names

A `className` prop on `Scene`, `Label`, `Scale.Slider` or `Camera.Zoom` is added to its root's class.

```css
.spec-cluster-scene            /* Scene root <div>, around the <canvas> */
.spec-cluster-scene-label      /* a Label: HTML over the scene, at a point */
.spec-cluster-scene-selection  /* the box dragged by Select */
.spec-cluster-scale-slider     /* Scale.Slider root <label> */
.spec-cluster-camera-zoom      /* Camera.Zoom root <label> */
```

`Scene` fills its container, and a `Scale.Slider` fills the width it is given. Layout is the application's choice.
