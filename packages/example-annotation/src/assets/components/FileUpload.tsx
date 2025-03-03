import type * as React from "react"
import * as FileContext from "../contexts/File"

declare module "react" {
  interface InputHTMLAttributes<T> extends React.HTMLAttributes<T> {
    webkitdirectory?: string
  }
}

export default function FileUpload() {
  const files = FileContext.useContext()

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      const uploadedFiles = Array.from(e.target.files)
      const csvFile = uploadedFiles.find(file =>
        file.name.toLowerCase().endsWith(".csv"),
      )
      if (csvFile) {
        try {
          const [matched, unmatched] = await files.parseCSV(
            csvFile,
            uploadedFiles,
          )
          files.setMatchedFiles(matched)
          files.setUnmatchedFiles(unmatched)
        } catch (err) {
          console.error(err)
          alert("Error: Could not parse CSV file.")
        }
      } else {
        alert(
          "Error: Could not find .csv data file. Please include a CSV file in the folder",
        )
      }
    }
  }

  return (
    <input type="file" onChange={handleFileChange} webkitdirectory="true" />
  )
}
