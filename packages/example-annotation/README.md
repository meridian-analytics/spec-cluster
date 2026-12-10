# example-annotation

### About

`example-annotation` is an application for visualizing and annotating spectrograms in a three-dimensional cluster.

### How to prepare your data

TODO: write this section

### How to use this application

This example is a workspace package of the [spec-cluster][spec-cluster] monorepo. It uses [specviz][specviz] 2.0, which is not published yet, so the dependency is a `link:` to a local checkout. Register that checkout once, before installing here:

```none
cd specviz-react/packages/specviz
```

```none
bun link
```

Then install the dependencies from the repository root and build the `spec-cluster` library:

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

You can access the application via the displayed URL, [http://localhost:5175](http://localhost:5175) by default.

### History

This example was developed as the standalone [spec-cluster-annot][spec-cluster-annot] application and merged into this repository with its history.

[spec-cluster]: https://github.com/meridian-analytics/spec-cluster
[specviz]: https://github.com/meridian-analytics/specviz
[spec-cluster-annot]: https://github.com/meridian-analytics/spec-cluster-annot
