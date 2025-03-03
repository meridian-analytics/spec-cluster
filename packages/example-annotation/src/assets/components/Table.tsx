import * as M from "@mui/material"
import type { UserSpectrogram } from "../../types"
import * as FileContext from "../contexts/File"

type TableProps = {
  sx?: M.TableProps["sx"]
}

export default function Table(props: TableProps) {
  const { matchedFiles } = FileContext.useContext()
  return (
    <M.TableContainer
      sx={{ maxHeight: "100%", ...props.sx }}
      component={M.Paper}
    >
      <M.Table stickyHeader>
        <M.TableHead>
          <M.TableRow>
            <TableHeader children="ID" />
            <TableHeader children="Label" />
            <TableHeader children="Reference" />
            <TableHeader children="Comments" />
          </M.TableRow>
        </M.TableHead>
        <M.TableBody>
          {matchedFiles.map(spec => (
            <TableRow key={spec.id} spectrogram={spec} />
          ))}
        </M.TableBody>
      </M.Table>
    </M.TableContainer>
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

function TableRow(props: { spectrogram: UserSpectrogram }) {
  return (
    <M.TableRow>
      <M.TableCell>{props.spectrogram.id}</M.TableCell>
      <M.TableCell>{props.spectrogram.label || "unlabeled"}</M.TableCell>
      <M.TableCell>
        {props.spectrogram.properties?.reference ? "Yes" : "No"}
      </M.TableCell>
      <M.TableCell>
        {props.spectrogram.properties?.comments || "..."}
      </M.TableCell>
    </M.TableRow>
  )
}
