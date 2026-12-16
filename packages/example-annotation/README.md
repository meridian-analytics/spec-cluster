# example-annotation

### About

`example-annotation` is an application for visualizing and annotating spectrograms in a three-dimensional cluster.

### How to prepare your data

The application opens a folder, or loads a dataset from a URL: `<App dataset="/srkw-calls/coordinates.csv" />`, the CSV file's URL, with the files it lists beside it. The documentation website embeds it this way. For an example, a synthetic set of killer whale calls, run `bun run generate:annotation` from the repository root (requires `ffmpeg`): it writes the folder `data/srkw-calls`, which git ignores. The folder holds:

- a CSV file, with one row per point. Its columns are `image` and `audio`, paths within the folder; `dim1`, `dim2` and `dim3`, the point's coordinates; `reference`, `true` for a reference point; `label`; and `comments`. `audio`, `label` and `comments` may be empty. An `id` column is optional: without it, rows are numbered from 1.
- the images and audio files the CSV lists.
- optionally, `config.json`, which names the labels:

```json
{
  "label": {
    "name": "Call",
    "options": [
      { "value": "S1", "name": "S1 · common in J pod", "group": "SRKW calls", "color": "#ec4899" },
      { "value": "noise" }
    ]
  }
}
```

`name` is what a label is called in the application, "Label" by default. Each option's `value` is the label as the CSV holds it. `name` is shown in the menu in its place, `group` puts the option under a heading, and `color` colours the points with that label; all three are optional. Without a `config.json`, the menu offers the labels the CSV already uses.

### How to use this application

This example is a workspace package of the [SpecCluster][spec-cluster] monorepo. It uses [Specviz][specviz] 2.0, which is published on npm under the `next` tag. Install the dependencies from the repository root and build the `spec-cluster` library:

```none
git clone https://github.com/meridian-analytics/spec-cluster.git
```

```none
cd spec-cluster
```

```none
bun install
```

```none
bun --filter spec-cluster build
```

Then run the example:

```none
cd packages/example-annotation
```

```none
bun run dev
```

You can access the application via the displayed URL, [http://localhost:5175](http://localhost:5175) by default. Add `?dataset=srkw-calls` to open `data/srkw-calls` without choosing a folder.

To work against a local Specviz checkout instead of the published package, build it, copy `.env.example` to `.env` at the repository root, and set `SPECVIZ` there to its path, relative to the repository root:

```none
SPECVIZ=../specviz-react/packages/specviz
```

### History

This example was developed as the standalone [spec-cluster-annot][spec-cluster-annot] application and merged into this repository with its history.

[spec-cluster]: https://github.com/meridian-analytics/spec-cluster
[specviz]: https://github.com/meridian-analytics/specviz
[spec-cluster-annot]: https://github.com/meridian-analytics/spec-cluster-annot
