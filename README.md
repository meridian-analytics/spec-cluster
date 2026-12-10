## <a name="top"></a> spec-cluster
* [intro](#intro)
* [examples](#examples)
* [docs](#docs)

## <a name="intro"></a> intro

`SpecCluster` is a react package designed for generating cluster visualizations of spectrograms. Visualizing acoustic samples is essential for understanding complex audio data, enabling users to identify patterns, detect anomalies, and analyze relationships between sound samples. With `SpecCluster`, you can simply visualize spectrogram data to easily interpret the information and draw meaningful conclusions.


## <a name="examples"></a> examples

This repo contains three example packages to demostrate various features and configurations of SpecCluster.

* `example-spec-visualization`
* `example-shape-visualization`
* `example-annotation` — annotate spectrograms in a cluster; see its [readme](packages/example-annotation/README.md), it runs with `bun run dev`


To run the examples, change to the package's directory, install the dependecies, and run the `start` script.

```sh
> cd packages/example-spec-visualization
> bun install
> bun start
```

The example webserver will display the connection URL. In the default case, [http://localhost:5173](http://localhost:5173).

```none
VITE v4.5.2  ready in 205 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h to show help
```

<small>[back to top](#top)</small>
## <a name="docs"></a> docs

See `packages/spec-cluster/readme.md`.
