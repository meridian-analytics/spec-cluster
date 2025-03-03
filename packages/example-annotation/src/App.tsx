import React from "react"
import Cluster from "./assets/components/Cluster"
import UnmatchedFiles from "./assets/components/UnmatchedFiles"
import Table from "./assets/components/Table"
import FileUpload from "./assets/components/FileUpload"
import { Provider } from "./assets/contexts/File"

function App() {
  return (
    <div>
      <Provider>
        <FileUpload />
        <UnmatchedFiles />
        <Table />
        <Cluster />
      </Provider>
    </div>
  )
}

export default App
