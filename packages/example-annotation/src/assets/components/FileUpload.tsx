import type * as React from "react"
import * as FileContext from "../contexts/File"

export default function FileUpload() {
  const files = FileContext.useContext()

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files == null) return
    try {
      const folder = FileContext.fromFiles(Array.from(e.target.files))
      files.setDataset(await FileContext.open(folder))
    } catch (err) {
      console.error(err)
      alert(
        `Error: Could not open the folder: ${err instanceof Error ? err.message : String(err)}`,
      )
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
