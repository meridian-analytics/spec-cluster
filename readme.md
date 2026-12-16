# SpecCluster

SpecCluster is a React library for exploring clusters of spectrograms in 3D, built on [React Three Fiber](https://r3f.docs.pmnd.rs). Each sample is a point, placed by its coordinates and drawn as a shape or as its spectrogram image, with selection, labels, and scale and zoom controls.

Documentation, with live examples: [meridian-analytics.github.io/spec-cluster](https://meridian-analytics.github.io/spec-cluster/). Its source is in `packages/website/docs`.

## Examples

* `packages/example-spec-visualization`: spectrogram images in a cluster
* `packages/example-shape-visualization`: shapes, selection, labels and an editor
* `packages/example-annotation`: an application to label a dataset; see its [README](packages/example-annotation/readme.md)

The examples' datasets are not committed: they live in `./data`, which git ignores. See the [data README](data/readme.md). Then:

```sh
$ bun install
$ bun --filter spec-cluster build
$ cd packages/example-shape-visualization
$ bun run dev
```

## Development

See [Development](https://meridian-analytics.github.io/spec-cluster/docs/guides/development) for the repository layout, scripts, and how the website takes its data from `./data`.
