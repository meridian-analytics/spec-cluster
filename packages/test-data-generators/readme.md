# Test Data Generators

Scripts that make synthetic datasets for the examples. Each writes into
`data/` at the repository root, which git ignores: the scripts are
committed, their output is not. The output is deterministic: the same
scripts write the same files.

It is a workspace package, so `bun run check` and `bun run tsc` cover it,
but nothing imports it. The scripts use only Bun and `ffmpeg`. Run them
through the scripts in the root `package.json`, from the repository root:

    bun run generate:all            # all of the below, in order
    bun run generate:small          # data/small.json
    bun run generate:spectrograms   # data/spectrogram_plots
    bun run generate:annotation     # data/srkw-calls

`lib.ts` holds what they share: deterministic noise, smooth contours, and
the WAV and spectrogram files.

## Small

`small.json` for `example-spec-visualization` and
`example-shape-visualization`: 10 points in three clusters, one per ocean.
Each row has an `id`, the coordinates `dim1`, `dim2` and `dim3` as
strings, and `properties.flocation`, the ocean.

## Spectrograms

A spectrogram picture, `<id>.png`, for each point of `small.json`, so run
`generate:small` first. The sounds are synthesized, one kind per ocean, so
the clusters look different: whistles in the Mediterranean, pulsed calls
in the Pacific, low moans in the Atlantic. Requires `ffmpeg` on the PATH.

## SRKW calls

A dataset to open in `example-annotation`: 4 labelled reference calls of
southern resident killer whales, 40 unknown calls of the same types, and 3
junk samples. Requires `ffmpeg` on the PATH. It writes `data/srkw-calls`,
with a `README.md` that describes the dataset and holds the answer key.
