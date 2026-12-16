# Synthetic SRKW call dataset

A dataset to open in `example-annotation`: choose this folder in the app.

Everything here is synthetic, made by
`packages/test-data-generators/srkw-calls.ts`. The calls
imitate four southern resident killer whale (SRKW) call types. Their
contours follow the spectrograms of the [Orcasound call
catalogue](https://www.orcasound.net/data/product/SRKW/call-catalog/srkw-orca-call-catalog.html)
and of Ford (1989), read off by eye: close in shape, duration and pitch, but
not measured, and not recordings. Do not use this as reference material.

- `coordinates.csv`: one row per sample, with its place in the cluster
- `config.json`: the labels to choose from, here the call types, and the
  colour of each one's points
- `audio/`: 2.5 s clips, 44.1 kHz mono WAV, one sound each
- `images/`: the spectrogram of each clip, 0 Hz at the bottom to
  22.05 kHz at the top

There are 4 labelled references (`R_*`), one per call type, and
43 unlabelled samples (`U_*`): 13 S1, 10 S4, 9 S16, 8 S19, and 3 junk samples that are not
SRKW calls. Fainter calls sit closer to the middle of the cluster, between
the types.

To regenerate, from the repository root (requires ffmpeg):

    bun run generate:annotation

## Answer key

Rows are numbered as the app numbers them: the first row after the header
is 1. Call is the label to give the row.

| Row | File | What it is | Call |
| --- | --- | --- | --- |
| 1 | U_001 | S4 | S4 |
| 2 | U_002 | S1 | S1 |
| 3 | U_003 | S19 | S19 |
| 4 | U_004 | S16 | S16 |
| 5 | U_005 | S1 | S1 |
| 6 | R_S1 | S1 (reference) | S1 |
| 7 | U_006 | S1 | S1 |
| 8 | U_007 | junk: crackle (snaps) | noise |
| 9 | U_008 | S19 | S19 |
| 10 | U_009 | S16 | S16 |
| 11 | U_010 | S4 | S4 |
| 12 | U_011 | S1 | S1 |
| 13 | U_012 | S1 | S1 |
| 14 | U_013 | S1 | S1 |
| 15 | U_014 | S19 | S19 |
| 16 | U_015 | S19 | S19 |
| 17 | U_016 | S4 | S4 |
| 18 | U_017 | S19 | S19 |
| 19 | U_018 | S1 | S1 |
| 20 | R_S4 | S4 (reference) | S4 |
| 21 | U_019 | S16 | S16 |
| 22 | U_020 | S4 | S4 |
| 23 | U_021 | junk: vessel noise | noise |
| 24 | U_022 | S19 | S19 |
| 25 | R_S16 | S16 (reference) | S16 |
| 26 | R_S19 | S19 (reference) | S19 |
| 27 | U_023 | S1 | S1 |
| 28 | U_024 | S4 | S4 |
| 29 | U_025 | S4 | S4 |
| 30 | U_026 | S16 | S16 |
| 31 | U_027 | junk: dolphin whistle and clicks | other species |
| 32 | U_028 | S4 | S4 |
| 33 | U_029 | S16 | S16 |
| 34 | U_030 | S1 | S1 |
| 35 | U_031 | S16 | S16 |
| 36 | U_032 | S4 | S4 |
| 37 | U_033 | S1 | S1 |
| 38 | U_034 | S19 | S19 |
| 39 | U_035 | S16 | S16 |
| 40 | U_036 | S4 | S4 |
| 41 | U_037 | S16 | S16 |
| 42 | U_038 | S16 | S16 |
| 43 | U_039 | S19 | S19 |
| 44 | U_040 | S1 | S1 |
| 45 | U_041 | S1 | S1 |
| 46 | U_042 | S1 | S1 |
| 47 | U_043 | S4 | S4 |
