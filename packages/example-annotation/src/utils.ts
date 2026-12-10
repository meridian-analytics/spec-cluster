export function readArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener("load", function () {
      resolve(this.result as ArrayBuffer)
    })
    reader.addEventListener("error", function () {
      reject(this.error)
    })
    reader.readAsArrayBuffer(file)
  })
}

export function readDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener("load", function () {
      resolve(this.result as string)
    })
    reader.addEventListener("error", function () {
      reject(this.error)
    })
    reader.readAsDataURL(file)
  })
}

export function decodeAudioData(buffer: ArrayBuffer): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    new AudioContext().decodeAudioData(buffer, resolve, reject)
  })
}
