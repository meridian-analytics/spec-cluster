# data

Datasets for the examples and the documentation website. Git ignores
everything in this folder except this file: datasets are not committed.

| Path | Used by | Source |
| --- | --- | --- |
| `small.json` | `example-spec-visualization`, `example-shape-visualization`, website | `bun run generate:small` |
| `large.json` | nothing yet | not generated: ask a maintainer |
| `spectrogram_plots/` | `example-spec-visualization`, website | `bun run generate:spectrograms`, after `small.json` |
| `srkw-calls/` | `example-annotation`, website | `bun run generate:annotation` |

`bun run generate:all` writes every generated dataset, from the repository
root; the spectrograms and `srkw-calls` require `ffmpeg`. The scripts are in
`packages/test-data-generators`.

The examples import `small.json`, and request `spectrogram_plots/` and
`srkw-calls/` by URL. The website's build copies what its live examples need from here into
the site (see `exampleData` in `packages/website/docusaurus.config.ts`), and
fails with a list of the missing files when any are not here.
