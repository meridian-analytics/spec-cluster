/**
 * generate data/spectrogram_plots, at the repository root: a spectrogram
 * picture, <id>.png, for each point of data/small.json, for the Spec
 * Visualization example.
 *
 *   bun run generate:spectrograms   (from the repository root; after small)
 *
 * requires ffmpeg on the PATH.
 *
 * the sounds are synthesized, one kind per ocean, so the clusters look
 * different: whistles in the Mediterranean, pulsed calls in the Pacific,
 * low moans in the Atlantic, each over a little sea noise. they are only
 * pictures for the example, not a model of any recording.
 *
 * the output is deterministic: the same script gives the same files.
 */
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import {
  at,
  type Contour,
  gauss,
  RATE,
  type Random,
  rng,
  spectrogram,
  wav,
} from "./lib"

const SMALL = resolve(import.meta.dir, "../../data/small.json")
const OUT = resolve(import.meta.dir, "../../data/spectrogram_plots")
const SECONDS = 2.5
const LENGTH = Math.round(RATE * SECONDS)

type Row = { id: string; properties: { flocation: string } }

/** a seed from an id, so each picture is the same however many there are */
function seed(id: string) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

/** a contour of n points between low and high, wandering at random */
function wander(random: Random, n: number, low: number, high: number): Contour {
  return Array.from({ length: n }, (_, i) => [
    i / (n - 1),
    low + (high - low) * random(),
  ])
}

/** a raised cosine swell and fade over a sound of n samples */
function envelope(i: number, n: number) {
  const edge = Math.min(n / 4, 0.08 * RATE)
  return Math.min(1, i / edge, (n - 1 - i) / edge)
}

/**
 * adds a sound to the clip, from start for n samples: harmonics of a
 * frequency contour, each harmonic h at gains[h - 1]
 */
function tone(
  clip: Float32Array,
  start: number,
  n: number,
  hz: Contour,
  gains: number[],
) {
  let phase = 0
  for (let i = 0; i < n && start + i < clip.length; i++) {
    const f = at(hz, i / n)
    phase += (2 * Math.PI * f) / RATE
    let s = 0
    gains.forEach((g, k) => {
      if (f * (k + 1) < RATE / 2) s += g * Math.sin((k + 1) * phase)
    })
    clip[start + i] = (clip[start + i] ?? 0) + s * envelope(i, n)
  }
}

/** one to three whistles: thin rising and falling tones, high up */
function whistles(random: Random) {
  const clip = new Float32Array(LENGTH)
  const count = 1 + Math.floor(random() * 3)
  for (let w = 0; w < count; w++) {
    const n = Math.round(RATE * (0.4 + 0.6 * random()))
    const start = Math.floor(random() * (LENGTH - n))
    tone(clip, start, n, wander(random, 4, 5000, 15000), [0.25, 0.06])
  }
  return clip
}

/** a pulsed call: a stack of harmonics on a slowly bending contour */
function pulsed(random: Random) {
  const clip = new Float32Array(LENGTH)
  const n = Math.round(RATE * (1 + 0.8 * random()))
  const start = Math.floor(random() * (LENGTH - n))
  const gains = Array.from({ length: 12 }, (_, k) => 0.12 / (1 + k * 0.4))
  tone(clip, start, n, wander(random, 5, 500, 1400), gains)
  return clip
}

/** two or three low moans, each a short upsweep with a few harmonics */
function moans(random: Random) {
  const clip = new Float32Array(LENGTH)
  const count = 2 + Math.floor(random() * 2)
  for (let m = 0; m < count; m++) {
    const n = Math.round(RATE * (0.35 + 0.35 * random()))
    const start = Math.floor(((m + random() * 0.5) / count) * (LENGTH - n))
    const from = 150 + 250 * random()
    const hz: Contour = [
      [0, from],
      [0.7, from * (2 + random())],
      [1, from * 1.6],
    ]
    tone(clip, start, n, hz, [0.3, 0.15, 0.08, 0.04])
  }
  return clip
}

/** sea noise: white noise through a gentle low-pass */
function sea(clip: Float32Array, random: Random) {
  let low = 0
  for (let i = 0; i < clip.length; i++) {
    low += 0.2 * (gauss(random) - low)
    clip[i] = (clip[i] ?? 0) + 0.02 * low
  }
}

const SOUNDS: Record<string, (random: Random) => Float32Array> = {
  "atlantic-ocean": moans,
  mediterranean: whistles,
  pacific: pulsed,
}

let rows: Row[]
try {
  rows = JSON.parse(readFileSync(SMALL, "utf8"))
} catch {
  throw Error(`${SMALL} is missing: run bun run generate:small first`)
}

rmSync(OUT, { force: true, recursive: true })
mkdirSync(OUT, { recursive: true })
const scratch = mkdtempSync(join(tmpdir(), "spectrograms-"))
try {
  for (const row of rows) {
    const sound = SOUNDS[row.properties.flocation]
    if (sound == null)
      throw Error(`${row.id}: no sound for ${row.properties.flocation}`)
    const random = rng(seed(row.id))
    const clip = sound(random)
    sea(clip, random)
    const input = join(scratch, `${row.id}.wav`)
    writeFileSync(input, wav(clip))
    spectrogram(input, join(OUT, `${row.id}.png`))
  }
} finally {
  rmSync(scratch, { force: true, recursive: true })
}
console.log(`wrote ${rows.length} spectrograms to ${OUT}`)
