# Spec-Cluster-Annot

### About

Spec-Cluster-Annot is an application for visualizing and annotating spectrograms in a three-dimensional cluster.

### How to prepare your data

TODO: write this section

### How to use this application

This application currently depends on [Spec-Cluster][spec-cluster] which needs to be linked using the [bun link][bun-link] command:

First, clone the Spec-Cluster repository:

```none
git clone https://github.com/meridian-analytics/spec-cluster.git
```
```none
cd spec-cluster/packages/spec-cluster
```
```none
bun link
```

You will see the following output:
```none
bun link v1.2.4 (fd9a5ea6)
Success! Registered "spec-cluster"

To use spec-cluster in a project, run:
  bun link spec-cluster

Or add it in dependencies in your package.json file:
  "spec-cluster": "link:spec-cluster"
```

Next clone this repository and install the dependencies:

```none
git clone https://github.com/meridian-analytics/spec-cluster-annot.git
```

```none
cd spec-cluster-annot
```

```none
bun install
```

Output:

```none
bun install v1.2.4 (fd9a5ea6)

+ @biomejs/biome@1.9.4
+ @types/papaparse@5.3.15
+ @types/react@18.3.18
+ @types/react-dom@18.3.5
+ @vitejs/plugin-react@4.3.4
+ vite@6.2.0
+ @emotion/react@11.14.0
+ @emotion/styled@11.14.0
+ @mui/material@6.4.6
+ papaparse@5.5.2
+ react@18.3.1
+ react-dom@18.3.1
+ react-error-boundary@5.0.0
+ spec-cluster@link:spec-cluster
+ zod@3.24.2

132 packages installed [333.00ms]
```

The project is now ready to run:

```none
bun run dev
```

You can access the application via the displayed URL:

```none
VITE v6.2.0  ready in 628 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

[spec-cluster]: https://github.com/meridian-analytics/spec-cluster
[bun-link]: https://bun.sh/docs/cli/link
