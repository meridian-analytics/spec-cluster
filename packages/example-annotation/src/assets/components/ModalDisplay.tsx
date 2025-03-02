import * as M from "@mui/material"
import React from "react"
import * as FileContext from "../contexts/File"

export default function UnmatchedFilesModal() {
  const { unmatchedFiles, setUnmatchedFiles } = FileContext.useContext()
  const isModalOpen = unmatchedFiles.length > 0
  const onClose = () => setUnmatchedFiles([])
  const columnsToDisplay = ["id", "image", "audio"]
  return (
    <M.Dialog open={isModalOpen} onClose={onClose}>
      <M.DialogTitle sx={{ color: "red" }}>Unmatched Files</M.DialogTitle>
      <M.DialogContent>
        <p>The following files were not found in the uploaded folder:</p>
        <M.TableContainer component={M.Paper}>
          <M.Table>
            <M.TableHead>
              <M.TableRow>
                {columnsToDisplay.map(header => (
                  <M.TableCell key={header}>{header}</M.TableCell>
                ))}
              </M.TableRow>
            </M.TableHead>
            <M.TableBody>
              {unmatchedFiles.map(file => {
                const { id, image, audio } = file.csvData
                return (
                  <M.TableRow key={id}>
                    <M.TableCell>{id}</M.TableCell>
                    <M.TableCell>{image || "missing_image"}</M.TableCell>
                    <M.TableCell>{audio || "missing_audio"}</M.TableCell>
                  </M.TableRow>
                )
              })}
            </M.TableBody>
          </M.Table>
        </M.TableContainer>
      </M.DialogContent>
      <M.DialogActions>
        <M.Button onClick={onClose} color="primary">
          Close
        </M.Button>
      </M.DialogActions>
    </M.Dialog>
  )
}
