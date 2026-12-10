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

/**
 * the labels a point can be given: from the dataset's config.json, or
 * else the labels its CSV already uses
 */
export type Taxonomy = {
  /** what a label is called in this dataset, e.g. "Call" */
  name: string
  options: LabelOption[]
}

export type LabelOption = {
  /** the label itself: what the CSV holds */
  value: string
  /** shown in the menu instead of the value */
  name?: string
  /** a heading in the menu, for this option and the others that share it */
  group?: string
  /** the colour of the points with this label */
  color?: string
}

export type UserProperties = {
  lineNumber: number
  image: string
  audio: string
  reference: boolean
  comments: string
}
