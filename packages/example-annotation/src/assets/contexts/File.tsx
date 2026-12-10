import Papa from "papaparse"
import * as React from "react"
import * as Z from "zod"
import type { Taxonomy, UserSpectrogram } from "../../types"

type Csv = Z.infer<typeof Csv>

type ParseResult = [UserSpectrogram[], UserSpectrogram[]]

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

export type Context = {
  matchedFiles: UserSpectrogram[]
  unmatchedFiles: UserSpectrogram[]
  setMatchedFiles: React.Dispatch<React.SetStateAction<Context["matchedFiles"]>>
  setUnmatchedFiles: React.Dispatch<
    React.SetStateAction<Context["unmatchedFiles"]>
  >
  /** the labels a point can be given */
  taxonomy: Taxonomy
  setTaxonomy: React.Dispatch<React.SetStateAction<Taxonomy>>
  /** edits one matched file, e.g. its label or comments */
  updateFile: (
    id: UserSpectrogram["id"],
    update: (file: UserSpectrogram) => UserSpectrogram,
  ) => void
  parseCSV: (file: File, allFiles: File[]) => Promise<ParseResult>
  /**
   * the taxonomy of a dataset: its config.json, when it has one, and any
   * other label its rows already use
   */
  parseTaxonomy: (
    config: File | undefined,
    rows: UserSpectrogram[],
  ) => Promise<Taxonomy>
}

export type ProviderProps = {
  children: React.ReactNode
}

const defaultContext: Context = {
  matchedFiles: [],
  unmatchedFiles: [],
  setMatchedFiles: () => {
    throw Error("setMatchedFiles called outside of context provider")
  },
  setUnmatchedFiles: () => {
    throw Error("setUnmatchedFiles called outside of context provider")
  },
  taxonomy: { name: "Label", options: [] },
  setTaxonomy: () => {
    throw Error("setTaxonomy called outside of context provider")
  },
  updateFile: () => {
    throw Error("updateFile called outside of context provider")
  },
  parseCSV: () => {
    throw Error("parseCSV called outside of context provider")
  },
  parseTaxonomy: () => {
    throw Error("parseTaxonomy called outside of context provider")
  },
}

const Context = React.createContext(defaultContext)

export const Provider = ({ children }: ProviderProps) => {
  const [matchedFiles, setMatchedFiles] = React.useState(
    defaultContext.matchedFiles,
  )
  const [unmatchedFiles, setUnmatchedFiles] = React.useState(
    defaultContext.unmatchedFiles,
  )
  const [taxonomy, setTaxonomy] = React.useState(defaultContext.taxonomy)
  const updateFile: Context["updateFile"] = (id, update) => {
    setMatchedFiles(files => files.map(f => (f.id == id ? update(f) : f)))
  }
  return (
    <Context.Provider
      value={{
        matchedFiles,
        unmatchedFiles,
        setMatchedFiles,
        setUnmatchedFiles,
        taxonomy,
        setTaxonomy,
        updateFile,
        parseCSV,
        parseTaxonomy,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export const useContext = () => {
  return React.useContext(Context)
}

function matchFiles(csvData: Csv, allFiles: File[]): ParseResult {
  const matched: UserSpectrogram[] = []
  const unmatched: UserSpectrogram[] = []

  for (const [index, row] of csvData.entries()) {
    const matchingImageFile = allFiles.find(file =>
      file.webkitRelativePath.endsWith(row.image),
    )
    const rowAudio = row.audio // find requires constant
    const matchingAudioFile = rowAudio
      ? allFiles.find(file => file.webkitRelativePath.endsWith(rowAudio))
      : undefined

    if (matchingImageFile) {
      matched.push({
        id: row.id ?? String(index + 1), // 1-based
        dim1: row.dim1,
        dim2: row.dim2,
        dim3: row.dim3,
        image: matchingImageFile,
        audio: matchingAudioFile,
        label: row.label,
        properties: {
          lineNumber: index + 2, // 1-based, plus 1 for header
          image: row.image,
          audio: row.audio ?? "",
          reference: row.reference,
          comments: row.comments,
        },
      })
    } else {
      unmatched.push({
        id: row.id ?? String(index + 1), // 1-based
        dim1: row.dim1,
        dim2: row.dim2,
        dim3: row.dim3,
        image: row.image,
        audio: row.audio,
        label: row.label,
        properties: {
          lineNumber: index + 2, // 1-based, plus 1 for header
          image: row.image,
          audio: row.audio ?? "",
          reference: row.reference,
          comments: row.comments,
        },
      })
    }
  }

  return [matched, unmatched]
}

async function parseTaxonomy(
  config: File | undefined,
  rows: UserSpectrogram[],
): Promise<Taxonomy> {
  const label = config
    ? Config.parse(JSON.parse(await config.text())).label
    : undefined
  const options = [...(label?.options ?? [])]
  // a label the config does not list stays in the menu, so opening a
  // dataset never loses one
  for (const row of rows) {
    if (row.label && !options.some(o => o.value == row.label))
      options.push({ value: row.label })
  }
  return { name: label?.name ?? "Label", options }
}

function parseCSV(file: File, allFiles: File[]): Promise<ParseResult> {
  return new Promise((resolve, reject) =>
    Papa.parse(file, {
      complete: result => {
        try {
          const csvRow = Csv.parse(result.data)
          resolve(matchFiles(csvRow, allFiles))
        } catch (err) {
          reject(err)
        }
      },
      error: err => {
        reject(err)
      },
      header: true,
      skipEmptyLines: true,
    }),
  )
}
