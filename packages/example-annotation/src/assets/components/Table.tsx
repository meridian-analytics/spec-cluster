import * as M from "@mui/material"
import { UserData } from "spec-cluster"
import type { UserProperties, UserSpectrogram } from "../../types"

type TableProps = {
  sx?: M.TableProps["sx"]
}

export default function Table(props: TableProps) {
  const userData = UserData.useContext<UserProperties>()
  return (
    <M.TableContainer
      sx={{ maxHeight: "100%", ...props.sx }}
      component={M.Paper}
    >
      <M.Table stickyHeader size="small">
        <M.TableHead>
          <M.TableRow>
            <TableHeader children="ID" />
            <TableHeader children="Reference" />
            <TableHeader children="Label" />
            <TableHeader children="Comments" />
          </M.TableRow>
        </M.TableHead>
        <M.TableBody>
          {Array.from(userData.spectrograms.values(), spec => (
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
  const userData = UserData.useContext<UserProperties>()
  console.log("label", props.spectrogram.label)
  return (
    <M.TableRow>
      <M.TableCell>{props.spectrogram.id}</M.TableCell>
      <M.TableCell>
        <M.Checkbox checked={props.spectrogram.properties.reference} disabled />
      </M.TableCell>
      <M.TableCell>
        <M.Select
          displayEmpty
          size="small"
          value={props.spectrogram.label}
          onChange={e =>
            userData.updateSpectrogram(props.spectrogram.id, spec => ({
              ...spec,
              label: e.target.value,
            }))
          }
        >
          <M.MenuItem value="">
            <em>Unlabeled</em>
          </M.MenuItem>
          <M.MenuItem value="thing">Thing</M.MenuItem>
          <M.MenuItem value="stuff">Stuff</M.MenuItem>
          <M.MenuItem value="object">Object</M.MenuItem>
        </M.Select>
      </M.TableCell>
      <M.TableCell>
        <M.TextField
          placeholder="comment"
          size="small"
          value={props.spectrogram.properties.comments}
          onChange={e =>
            userData.updateSpectrogramProperties(
              props.spectrogram.id,
              props => ({
                ...props,
                comments: e.target.value,
              }),
            )
          }
        />
      </M.TableCell>
    </M.TableRow>
  )
}
