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
  --spec-cluster-interface-accent: hotpink;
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
| `--spec-cluster-interface-accent` | Interface's slider thumbs and tracks |
| `--spec-cluster-interface-gap` | Gap between Interface's rows and columns |

## Dark mode

`style.css` ships dark values for the label and accent tokens. They apply when `<html data-theme="dark">` is set (as Docusaurus does), or when the system prefers dark and no `data-theme="light"` is set.

## Class names

A `className` prop on `Scene` or `Interface` is added to its root's class.

```css
.scene            /* Scene root <div>, around the <canvas> */
.scene-label      /* a Label: HTML over the scene, at a point */
.scene-selection  /* the box dragged by Select */
.interface        /* Interface root <fieldset> */
```

`Interface` has no position or background of its own, and `Scene` fills its container. Layout is the application's choice.
