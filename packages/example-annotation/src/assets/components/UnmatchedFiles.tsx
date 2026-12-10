import * as M from "@mui/material"
import React from "react"
import * as FileContext from "../contexts/File"

export default function UnmatchedFiles() {
  const { unmatchedFiles, setUnmatchedFiles } = FileContext.useContext()
  const isModalOpen = unmatchedFiles.length > 0
  const onClose = () => setUnmatchedFiles([])
  return (
    <M.Dialog open={isModalOpen} onClose={onClose}>
      <M.DialogTitle sx={{ color: "red" }}>Unmatched Files</M.DialogTitle>
      <M.DialogContent>
        <p>The following files were not found in the uploaded folder:</p>
        <M.TableContainer component={M.Paper}>
          <M.Table>
            <M.TableHead>
              <M.TableRow>
                <TableHeader children="LineNo" />
                <TableHeader children="Image" />
                <TableHeader children="Audio" />
              </M.TableRow>
            </M.TableHead>
            <M.TableBody>
              {unmatchedFiles.map(spec => (
                <M.TableRow key={spec.id}>
                  <M.TableCell>
                    {spec.properties?.lineNumber ?? spec.id}
                  </M.TableCell>
                  <M.TableCell>
                    {spec.properties?.image || "missing_image"}
                  </M.TableCell>
                  <M.TableCell>
                    {spec.properties?.audio || "missing_audio"}
                  </M.TableCell>
                </M.TableRow>
              ))}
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

function TableHeader(props: { children: string }) {
  return (
    <M.TableCell
      sx={{
        fontWeight: "bold",
        backgroundColor: "#f0f0f0",
      }}
    >
      {props.children}
    </M.TableCell>
  )
}
