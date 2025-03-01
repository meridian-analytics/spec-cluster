import React from "react"
import Cluster from "./assets/components/Cluster"
import ModalDisplay from "./assets/components/ModalDisplay"
import Table from "./assets/components/Table"
import FileUpload from "./assets/components/fileupload"
import { Provider } from "./assets/contexts/File"

function App() {
  return (
    <div>
      <Provider>
        <FileUpload />
        <ModalDisplay />
        <Table />
        <Cluster />
      </Provider>
    </div>
  )
}

export default App
