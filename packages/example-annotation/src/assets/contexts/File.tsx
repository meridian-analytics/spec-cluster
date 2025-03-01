import Papa from "papaparse"
import * as React from "react"
import * as Z from "zod"

const CsvRow = Z.object({
  id: Z.string().optional(),
  image: Z.string(),
  audio: Z.string(),
  dim1: Z.coerce.number(),
  dim2: Z.coerce.number(),
  dim3: Z.coerce.number(),
  reference: Z.boolean(),
  label: Z.string().optional(),
  comments: Z.string().optional().default("..."),
})

type CsvRow = Z.infer<typeof CsvRow>

function parser(value: unknown): CsvRow[] {
  const result = Z.array(CsvRow).safeParse(value)

  if (!result.success) {
    throw new Error(result.error.message)
  }

  return result.data.map((row, index) => ({
    ...row,
    id: row.id ?? (index + 1).toString(),
  }))
}

type MatchedFile = {
  csvData: CsvRow
  imageFile: File
  audioFile: File | null
}

type UnmatchedFile = {
  csvData: CsvRow
  lineNumber: number
}

export type Context = {
  matchedFiles: MatchedFile[]
  unmatchedFiles: UnmatchedFile[]
  setMatchedFiles: React.Dispatch<React.SetStateAction<Context["matchedFiles"]>>
  setUnmatchedFiles: React.Dispatch<
    React.SetStateAction<Context["unmatchedFiles"]>
  >
  parseCSV: (
    file: File,
    allFiles: File[],
  ) => Promise<[MatchedFile[], UnmatchedFile[]]>
  isModalOpen: boolean
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>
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
  parseCSV: (file: File, allFiles: File[]) => {
    throw Error("parseCSV called outside of context provider")
  },
  isModalOpen: false,
  setIsModalOpen: () => {
    throw Error("setIsModalOpen called outside of context provider")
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
  const [isModalOpen, setIsModalOpen] = React.useState(
    defaultContext.isModalOpen,
  )

  return (
    <Context.Provider
      value={{
        matchedFiles,
        unmatchedFiles,
        setMatchedFiles,
        setUnmatchedFiles,
        parseCSV,
        isModalOpen,
        setIsModalOpen,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export const useContext = () => {
  return React.useContext(Context)
}

function matchFiles(
  csvData: CsvRow[],
  allFiles: File[],
): [MatchedFile[], UnmatchedFile[]] {
  const matched: MatchedFile[] = []
  const unmatched: UnmatchedFile[] = []

  csvData.forEach((row, index) => {
    const matchingImageFile = allFiles.find(file =>
      file.webkitRelativePath.endsWith(row.image),
    )
    const matchingAudioFile = allFiles.find(file =>
      file.webkitRelativePath.endsWith(row.audio),
    )

    if (matchingImageFile) {
      matched.push({
        csvData: row,
        imageFile: matchingImageFile,
        audioFile: matchingAudioFile || null,
      })
    } else {
      unmatched.push({ csvData: row, lineNumber: index + 1 })
    }
  })
  return [matched, unmatched]
}

function parseCSV(
  file: File,
  allFiles: File[],
): Promise<[MatchedFile[], UnmatchedFile[]]> {
  return new Promise((resolve, reject) =>
    Papa.parse(file, {
      complete: result => {
        const csvRow = parser(result.data)
        resolve(matchFiles(csvRow, allFiles))
      },
      error: (err, file) => {
        reject(err)
      },
      header: true,
      dynamicTyping: {
        id: false,
        audio: false,
        image: false,
        dim1: true,
        dim2: true,
        dim3: true,
        reference: true,
        label: false,
        comments: false,
      },
      skipEmptyLines: true,
    }),
  )
}
