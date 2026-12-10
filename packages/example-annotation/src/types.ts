/** one row of the dataset's CSV file: a point in the cluster */
export type UserSpectrogram = {
  id: string
  dim1: number
  dim2: number
  dim3: number
  /** the file from the opened folder, or the CSV's path when it is missing */
  image: File | string
  audio?: File | string
  label?: string
  properties: UserProperties
}

export type UserProperties = {
  lineNumber: number
  image: string
  audio: string
  reference: boolean
  comments: string
}
