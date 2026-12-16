/** a file of the dataset: from the folder the user opened, or a URL */
export type Source = File | string

/** one row of the dataset's CSV file: a point in the cluster */
export type UserSpectrogram = {
  id: string
  dim1: number
  dim2: number
  dim3: number
  /**
   * the image: a File from the opened folder, or a URL. In a row whose
   * image is missing, the CSV's path (see File.Context's unmatchedFiles)
   */
  image: Source
  /** the audio, when the row lists one and it was found */
  audio?: Source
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
