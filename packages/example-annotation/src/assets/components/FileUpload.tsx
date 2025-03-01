// biome-ignore lint/style/useImportType: <explanation>
import React, { ChangeEvent } from "react"
import * as FileContext from "../contexts/File"

declare module "react" {
  interface InputHTMLAttributes<T> extends React.HTMLAttributes<T> {
    webkitdirectory?: string
  }
}

export default function FileUpload() {
  const files = FileContext.useContext()

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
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
          if (unmatched.length > 0) {
            files.setIsModalOpen(true)
          }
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
    <div className="space-y-2">
      <input type="file" onChange={handleFileChange} webkitdirectory="true" />
    </div>
  )
}
