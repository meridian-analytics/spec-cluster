import type * as React from "react"
import * as FileContext from "../contexts/File"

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
          const taxonomy = await files.parseTaxonomy(
            uploadedFiles.find(file => file.name == "config.json"),
            [...matched, ...unmatched],
          )
          files.setTaxonomy(taxonomy)
          files.setMatchedFiles(matched)
          files.setUnmatchedFiles(unmatched)
        } catch (err) {
          console.error(err)
          alert("Error: Could not parse the CSV file or config.json.")
        }
      } else {
        alert(
          "Error: Could not find .csv data file. Please include a CSV file in the folder",
        )
      }
    }
  }

  return (
    <div className="panel">
      <h1>Open a dataset</h1>
      <p className="muted">
        Choose a folder that holds a CSV file and the images and audio it lists.
        A config.json beside the CSV file can name the labels.
      </p>
      <input
        onChange={handleFileChange}
        type="file"
        // React warns about `true`: the attribute is not in its boolean list
        webkitdirectory=""
      />
    </div>
  )
}
