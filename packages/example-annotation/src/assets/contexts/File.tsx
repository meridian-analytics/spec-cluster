import Papa from "papaparse"
import * as React from "react"
import * as Z from "zod"
import type { UserSpectrogram } from "../../types"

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

export type Context = {
  matchedFiles: UserSpectrogram[]
  unmatchedFiles: UserSpectrogram[]
  setMatchedFiles: React.Dispatch<React.SetStateAction<Context["matchedFiles"]>>
  setUnmatchedFiles: React.Dispatch<
    React.SetStateAction<Context["unmatchedFiles"]>
  >
  /** edits one matched file, e.g. its label or comments */
  updateFile: (
    id: UserSpectrogram["id"],
    update: (file: UserSpectrogram) => UserSpectrogram,
  ) => void
  parseCSV: (file: File, allFiles: File[]) => Promise<ParseResult>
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
  updateFile: () => {
    throw Error("updateFile called outside of context provider")
  },
  parseCSV: () => {
    throw Error("parseCSV called outside of context provider")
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
        updateFile,
        parseCSV,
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
