import * as M from "@mui/material"
import React from "react"
import * as FileContext from "../contexts/File"

export default function Table() {
  const { matchedFiles } = FileContext.useContext()
  const rows = matchedFiles.map(f => f.csvData)
  if (!rows || rows.length === 0) {
    return <p>No data available</p>
  }

  const columnsToDisplay = ["id", "label", "reference", "comments"]
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
      }}
    >
      <M.TableContainer style={{ maxHeight: "270px" }} component={M.Paper}>
        <M.Table stickyHeader>
          <M.TableHead>
            <M.TableRow>
              {columnsToDisplay.map(header => (
                <M.TableCell
                  key={header}
                  sx={{
                    fontWeight: "bold",
                    backgroundColor: "#f0f0f0",
                  }}
                >
                  {header}
                </M.TableCell>
              ))}
            </M.TableRow>
          </M.TableHead>
          <M.TableBody>
            {rows.map((row, index) => (
              <M.TableRow key={row.id ?? index}>
                {columnsToDisplay.map(header => (
                  <M.TableCell key={header}>
                    {typeof row[header] === "boolean"
                      ? row[header].toString()
                      : row[header]}
                  </M.TableCell>
                ))}
              </M.TableRow>
            ))}
          </M.TableBody>
        </M.Table>
      </M.TableContainer>
    </div>
  )
}
