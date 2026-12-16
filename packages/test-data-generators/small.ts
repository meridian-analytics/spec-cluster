/**
 * generate data/small.json, at the repository root: 10 points in three
 * clusters, one per ocean, for the Spec Visualization and Shape
 * Visualization examples.
 *
 *   bun run generate:small   (from the repository root)
 *
 * each row is an id, its coordinates as strings, as a dimensionality
 * reduction might export them, and the ocean it was recorded in. the
 * spectrograms in data/spectrogram_plots are drawn for these ids: see
 * spectrograms.ts.
 *
 * the output is deterministic: the same script gives the same file.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { gauss, rng } from "./lib"

const OUT = resolve(import.meta.dir, "../../data/small.json")

/** each ocean's cluster: its centre, and the ids recorded there */
const OCEANS: {
  name: string
  centre: [number, number, number]
  ids: string[]
}[] = [
  {
    name: "mediterranean",
    centre: [8, 5, -4],
    ids: ["A_1019", "A_239", "A_748"],
  },
  {
    name: "pacific",
    centre: [-8, 4, 2],
    ids: ["A_530", "A_1385", "A_100", "A_385"],
  },
  {
    name: "atlantic-ocean",
    centre: [1, -8, 4],
    ids: ["A_1156", "A_877", "A_697"],
  },
]

/** how far a point strays from its cluster's centre, on each axis */
const SPREAD = 1.5

const random = rng(20261215)

const rows = OCEANS.flatMap(ocean =>
  ocean.ids.map(id => {
    const [dim1, dim2, dim3] = ocean.centre.map(c =>
      (c + SPREAD * gauss(random)).toFixed(6),
    )
    return { id, dim1, dim2, dim3, properties: { flocation: ocean.name } }
  }),
)

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, `${JSON.stringify(rows, null, 2)}\n`)
console.log(`wrote ${rows.length} points to ${OUT}`)
