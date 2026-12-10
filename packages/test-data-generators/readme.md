# Test data generators

Scripts that make synthetic datasets for the examples. Each writes a folder
under `data/` at the repository root, which git ignores: the scripts are
committed, their output is not.

There is deliberately no `package.json`: the scripts use only Bun and
`ffmpeg`, and are not a workspace package.

## SRKW calls

A dataset to open in `example-annotation`: 4 labelled reference calls of
southern resident killer whales, 40 unknown calls of the same types, and 3
junk samples. Requires `ffmpeg` on the PATH. From the repository root:

    bun packages/test-data-generators/srkw-calls.ts

It writes `data/srkw-calls`, with a `README.md` that describes the dataset
and holds the answer key. The output is deterministic.
