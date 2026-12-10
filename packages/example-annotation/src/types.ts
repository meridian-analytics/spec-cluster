import type { Spectrogram } from "spec-cluster"

export type UserProperties = {
  lineNumber: number
  image: string
  audio: string
  reference: boolean
  comments: string
}

export type UserSpectrogram = Spectrogram<UserProperties>
