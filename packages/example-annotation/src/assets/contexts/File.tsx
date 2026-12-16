import Papa from "papaparse"
import * as React from "react"
import * as Z from "zod"
import type { Source, Taxonomy, UserSpectrogram } from "../../types"

const CsvRow = Z.object({
  id: Z.string().optional(),
  image: Z.string(),
  audio: Z.string().optional(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  reference: Z.string().transform(v => v == "true"),
  label: Z.string().optional().default(""),
  comments: Z.string().optional().default(""),
})

const Csv = Z.array(CsvRow)

/** the dataset's optional config.json */
const Config = Z.object({
  label: Z.object({
    name: Z.string().min(1).default("Label"),
    options: Z.array(
      Z.object({
        value: Z.string().min(1),
        name: Z.string().optional(),
        group: Z.string().optional(),
        color: Z.string().optional(),
      }),
    ).default([]),
  }).optional(),
})

/**
 * where a dataset's files come from: a folder the user opened, or a URL.
 * The CSV and config.json are read through it, and the paths the CSV
 * lists are resolved against it
 */
export type Folder = {
  /** the CSV file's text */
  csv: () => Promise<string>
  /** config.json's text, or undefined when the dataset has none */
  config: () => Promise<undefined | string>
  /** the file at a path the CSV lists, or undefined when it is missing */
  resolve: (path: string) => undefined | Source
}

/**
 * the files of a folder from `<input type="file" webkitdirectory>`. Throws
 * when it holds no CSV file
 */
export function fromFiles(files: File[]): Folder {
  const csv = files.find(file => file.name.toLowerCase().endsWith(".csv"))
  if (csv == null)
    throw Error(
      "Could not find a .csv data file. Please include a CSV file in the folder",
    )
  const config = files.find(file => file.name == "config.json")
  return {
    csv: () => csv.text(),
    config: async () => config?.text(),
    resolve: path => files.find(file => file.webkitRelativePath.endsWith(path)),
  }
}

/**
 * a dataset served over HTTP: the CSV file's URL, with config.json and
 * the files it lists beside it. A file the CSV lists is assumed to be
 * there: a missing one fails when it is loaded
 */
export function fromUrl(csv: string): Folder {
  const url = new URL(csv, document.baseURI)
  return {
    csv: () => fetchText(url),
    config: async () => {
      const response = await fetch(new URL("config.json", url))
      return response.ok ? response.text() : undefined
    },
    resolve: path => new URL(path, url).href,
  }
}

async function fetchText(url: URL): Promise<string> {
  const response = await fetch(url)
  if (!response.ok)
    throw Error(
      `Could not load ${url}: ${response.status} ${response.statusText}`,
    )
  return response.text()
}

/** a dataset, opened */
export type Dataset = {
  /** the rows whose image was found */
  matchedFiles: UserSpectrogram[]
  /** the rows whose image was not found */
  unmatchedFiles: UserSpectrogram[]
  taxonomy: Taxonomy
}

/** reads a dataset's CSV and config.json, and finds the files it lists */
export async function open(folder: Folder): Promise<Dataset> {
  const [csv, config] = await Promise.all([folder.csv(), folder.config()])
  const result = Papa.parse(csv, { header: true, skipEmptyLines: true })
  const [matchedFiles, unmatchedFiles] = matchFiles(
    Csv.parse(result.data),
    folder,
  )
  const taxonomy = parseTaxonomy(config, [...matchedFiles, ...unmatchedFiles])
  return { matchedFiles, unmatchedFiles, taxonomy }
}

const loads = new Map<string, Promise<Dataset>>()

/**
 * the dataset at a CSV file's URL, opened: the same promise for the same
 * URL on every call, for React.use. A failed load is forgotten, so the
 * next call tries again
 */
export function load(csv: string): Promise<Dataset> {
  let promise = loads.get(csv)
  if (promise == null) {
    promise = open(fromUrl(csv))
    promise.catch(() => loads.delete(csv))
    loads.set(csv, promise)
  }
  return promise
}

export type Context = Dataset & {
  setMatchedFiles: React.Dispatch<React.SetStateAction<Context["matchedFiles"]>>
  setUnmatchedFiles: React.Dispatch<
    React.SetStateAction<Context["unmatchedFiles"]>
  >
  setTaxonomy: React.Dispatch<React.SetStateAction<Taxonomy>>
  /** replaces the dataset, e.g. with one just opened */
  setDataset: (dataset: Dataset) => void
  /** edits one matched file, e.g. its label or comments */
  updateFile: (
    id: UserSpectrogram["id"],
    update: (file: UserSpectrogram) => UserSpectrogram,
  ) => void
}

export type ProviderProps = {
  children: React.ReactNode
  /** the dataset to start with; without one, the user opens a folder */
  initial?: Dataset
}

const empty: Dataset = {
  matchedFiles: [],
  unmatchedFiles: [],
  taxonomy: { name: "Label", options: [] },
}

const defaultContext: Context = {
  ...empty,
  setMatchedFiles: () => {
    throw Error("setMatchedFiles called outside of context provider")
  },
  setUnmatchedFiles: () => {
    throw Error("setUnmatchedFiles called outside of context provider")
  },
  setTaxonomy: () => {
    throw Error("setTaxonomy called outside of context provider")
  },
  setDataset: () => {
    throw Error("setDataset called outside of context provider")
  },
  updateFile: () => {
    throw Error("updateFile called outside of context provider")
  },
}

const Context = React.createContext(defaultContext)

export const Provider = ({ children, initial = empty }: ProviderProps) => {
  const [matchedFiles, setMatchedFiles] = React.useState(initial.matchedFiles)
  const [unmatchedFiles, setUnmatchedFiles] = React.useState(
    initial.unmatchedFiles,
  )
  const [taxonomy, setTaxonomy] = React.useState(initial.taxonomy)
  const setDataset: Context["setDataset"] = dataset => {
    setMatchedFiles(dataset.matchedFiles)
    setUnmatchedFiles(dataset.unmatchedFiles)
    setTaxonomy(dataset.taxonomy)
  }
  const updateFile: Context["updateFile"] = (id, update) => {
    setMatchedFiles(files => files.map(f => (f.id == id ? update(f) : f)))
  }
  return (
    <Context.Provider
      value={{
        matchedFiles,
        unmatchedFiles,
        taxonomy,
        setMatchedFiles,
        setUnmatchedFiles,
        setTaxonomy,
        setDataset,
        updateFile,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export const useContext = () => {
  return React.useContext(Context)
}

type Csv = Z.infer<typeof Csv>

function matchFiles(
  csvData: Csv,
  folder: Folder,
): [UserSpectrogram[], UserSpectrogram[]] {
  const matched: UserSpectrogram[] = []
  const unmatched: UserSpectrogram[] = []

  for (const [index, row] of csvData.entries()) {
    const image = folder.resolve(row.image)
    const audio = row.audio ? folder.resolve(row.audio) : undefined
    const spectrogram: UserSpectrogram = {
      id: row.id ?? String(index + 1), // 1-based
      dim1: row.dim1,
      dim2: row.dim2,
      dim3: row.dim3,
      // an unmatched row keeps the CSV's path, for the list of missing files
      image: image ?? row.image,
      audio,
      label: row.label,
      properties: {
        lineNumber: index + 2, // 1-based, plus 1 for header
        image: row.image,
        audio: row.audio ?? "",
        reference: row.reference,
        comments: row.comments,
      },
    }
    if (image) matched.push(spectrogram)
    else unmatched.push(spectrogram)
  }

  return [matched, unmatched]
}

/**
 * the taxonomy of a dataset: its config.json, when it has one, and any
 * other label its rows already use
 */
function parseTaxonomy(
  config: undefined | string,
  rows: UserSpectrogram[],
): Taxonomy {
  const label = config ? Config.parse(JSON.parse(config)).label : undefined
  const options = [...(label?.options ?? [])]
  // a label the config does not list stays in the menu, so opening a
  // dataset never loses one
  for (const row of rows) {
    if (row.label && !options.some(o => o.value == row.label))
      options.push({ value: row.label })
  }
  return { name: label?.name ?? "Label", options }
}
