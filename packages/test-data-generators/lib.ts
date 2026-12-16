/**
 * what the generators share: deterministic noise, smooth contours, and the
 * WAV and spectrogram files. Not a script: the generators import it
 */
import { spawnSync } from "node:child_process"

export const RATE = 44100
export const NYQUIST = RATE / 2

/** a contour: values at points of normalized time, 0 to 1 */
export type Contour = [u: number, value: number][]

/** deterministic noise, so regenerating gives identical files */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Random = ReturnType<typeof rng>

/** standard normal, clamped to 2.5 deviations */
export function gauss(random: Random) {
  const z =
    Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  return Math.max(-2.5, Math.min(2.5, z))
}

/**
 * a contour at normalized time u: a smooth curve through its points, a
 * monotone cubic, so it rolls from one point to the next without corners
 * and without overshooting
 */
export function at(contour: Contour, u: number) {
  const last = contour.length - 1
  const point = (k: number) => contour[Math.max(0, Math.min(last, k))] ?? [0, 0]
  if (u <= point(0)[0]) return point(0)[1]
  if (u >= point(last)[0]) return point(last)[1]
  let k = 0
  while (u > point(k + 1)[0]) k++
  /** slope of the straight line from point j to the next */
  const chord = (j: number) => {
    const [u0, v0] = point(j)
    const [u1, v1] = point(j + 1)
    return (v1 - v0) / (u1 - u0)
  }
  /** slope of the curve at point j: level at a peak or a trough */
  const slope = (j: number) => {
    if (j == 0) return chord(0)
    if (j == last) return chord(last - 1)
    const a = chord(j - 1)
    const b = chord(j)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const [u0, v0] = point(k)
  const [u1, v1] = point(k + 1)
  const h = u1 - u0
  const w = (u - u0) / h
  return (
    (2 * w ** 3 - 3 * w ** 2 + 1) * v0 +
    (w ** 3 - 2 * w ** 2 + w) * h * slope(k) +
    (-2 * w ** 3 + 3 * w ** 2) * v1 +
    (w ** 3 - w ** 2) * h * slope(k + 1)
  )
}

/** 16 bit mono PCM WAV, with the file's edges faded */
export function wav(x: Float32Array) {
  const edge = Math.round(0.01 * RATE)
  const data = Buffer.alloc(44 + x.length * 2)
  data.write("RIFF", 0)
  data.writeUInt32LE(36 + x.length * 2, 4)
  data.write("WAVEfmt ", 8)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20) // PCM
  data.writeUInt16LE(1, 22) // mono
  data.writeUInt32LE(RATE, 24)
  data.writeUInt32LE(RATE * 2, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write("data", 36)
  data.writeUInt32LE(x.length * 2, 40)
  x.forEach((value, i) => {
    const g = Math.min(1, i / edge, (x.length - 1 - i) / edge)
    const s = Math.max(-1, Math.min(1, value * g))
    data.writeInt16LE(Math.round(s * 32767), 44 + i * 2)
  })
  return data
}

const PALETTE =
  "split[a][b];[a]palettegen=max_colors=64:reserve_transparent=0[p];[b][p]paletteuse=dither=none"

/** the spectrogram of a WAV file: 0 Hz at the bottom, Nyquist at the top */
export function spectrogram(input: string, output: string) {
  const run = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-y",
      "-loglevel",
      "error",
      "-i",
      input,
      "-lavfi",
      // 64 colours, undithered: a third of the size of a true colour PNG,
      // and the colour map is a single ramp, so nothing visible is lost
      `showspectrumpic=s=496x369:legend=0:color=magma:scale=log:drange=85,${PALETTE}`,
      "-frames:v",
      "1",
      output,
    ],
    { stdio: "inherit" },
  )
  if (run.status != 0) throw Error(`ffmpeg failed: ${input}`)
}
