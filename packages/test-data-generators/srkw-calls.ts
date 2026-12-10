/**
 * generate the synthetic dataset in data/srkw-calls, at the repository root: a
 * folder to open in the app, with coordinates.csv, audio/ and images/.
 *
 *   bun packages/test-data-generators/srkw-calls.ts   (from the repository root)
 *
 * requires ffmpeg on the PATH, for the spectrograms.
 *
 * the dataset imitates a catalogue of southern resident killer whale (SRKW)
 * calls: 4 labelled references, one per call type, 40 unknown calls of
 * those types, and 3 junk samples that are not SRKW calls at all. every
 * clip holds a single sound. the calls are synthesized, not recorded:
 * pulsed calls (a pulse repetition rate contour, harmonic sidebands,
 * sometimes an independent high frequency component) shaped after the
 * catalogue spectrograms of each type. see TYPES.
 *
 * the output is deterministic: the same script gives the same files.
 */
import { spawnSync } from "node:child_process"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"

const RATE = 44100
const NYQUIST = RATE / 2
/** length of every clip */
const SECONDS = 2.5
const LENGTH = Math.round(RATE * SECONDS)
const OUT = resolve(import.meta.dir, "../../data/srkw-calls")

/** a contour: values at points of normalized time, 0 to 1 */
type Contour = [u: number, value: number][]

type CallType = {
  label: string
  /** the reference's comment in the CSV */
  comments: string
  seconds: number
  /** how long the call takes to swell in and to die away, in seconds */
  attack: number
  release: number
  /** pulse repetition rate, in hertz: the spacing of the harmonics */
  rate: Contour
  /** loudness through the call, 0 to 1 */
  level: Contour
  /** where the energy sits: centre in hertz, width in octaves, gain */
  formants: [hz: number, octaves: number, gain: number][]
  /** an independent high frequency component over part of the call */
  high?: { from: number; to: number; hz: Contour; gain: number }
  /** how many unknown samples to make */
  unknowns: number
  /** centre of the type's cluster */
  centre: [number, number, number]
}

/**
 * the contours follow the spectrograms of the Orcasound SRKW call catalogue
 * (orcasound.net/data/product/SRKW/call-catalog) and of Ford (1989), read
 * off by eye: close in shape, duration and pitch, not measured
 */
const TYPES: CallType[] = [
  {
    // parts 1 to 3 of Ford's S1: a long level tone near 1.1 kHz that lifts
    // a little, then falls quickly to half the pitch and steps down again
    label: "S1",
    comments: "long level tone, then a quick fall to a short low tail",
    seconds: 0.8,
    attack: 0.07,
    release: 0.14,
    rate: [
      [0, 1060],
      [0.1, 1095],
      [0.45, 1110],
      [0.6, 1160],
      [0.65, 1120],
      [0.71, 660],
      [0.82, 600],
      [0.87, 490],
      [1, 455],
    ],
    level: [
      [0, 0.85],
      [0.15, 1],
      [0.64, 1],
      [0.74, 0.8],
      [1, 0.6],
    ],
    formants: [
      [3900, 0.55, 1],
      [1250, 0.4, 0.3],
    ],
    unknowns: 13,
    centre: [7.4, 6.6, -3.4],
  },
  {
    // the goose honk: a short buzz, then a dense stack of harmonics on a
    // low pulse rate that arches gently
    label: "S4",
    comments: "goose honk: a short buzz, then a dense low honk",
    seconds: 0.72,
    attack: 0.04,
    release: 0.11,
    rate: [
      [0, 115],
      [0.1, 130],
      [0.17, 205],
      [0.45, 238],
      [0.8, 232],
      [1, 204],
    ],
    level: [
      [0, 0.5],
      [0.1, 0.55],
      [0.2, 1],
      [0.88, 1],
      [1, 0.7],
    ],
    formants: [
      [1150, 0.8, 1],
      [3200, 0.6, 0.22],
      [5600, 0.4, 0.07],
    ],
    unknowns: 10,
    centre: [-6.4, -8.2, 1.2],
  },
  {
    // the kitten mew: near 1.25 kHz, a small rise to a hump, then a slow
    // fall
    label: "S16",
    comments: "kitten mew: a small rise, then a slow fall",
    seconds: 0.7,
    attack: 0.11,
    release: 0.2,
    rate: [
      [0, 1170],
      [0.15, 1225],
      [0.3, 1245],
      [0.42, 1295],
      [0.52, 1265],
      [0.7, 1175],
      [0.86, 1115],
      [1, 1085],
    ],
    level: [
      [0, 0.8],
      [0.4, 1],
      [0.75, 0.9],
      [1, 0.6],
    ],
    formants: [
      [4100, 0.5, 1],
      [1300, 0.4, 0.28],
    ],
    unknowns: 9,
    centre: [3.2, -7.6, -6.8],
  },
  {
    // a level whistle near 5 kHz starts alone; the pulsed part joins near
    // 1 kHz, creeps up, and both curl steeply upward at the end
    label: "S19",
    comments: "level whistle, then a low part that curls steeply up",
    seconds: 0.9,
    attack: 0.08,
    release: 0.07,
    rate: [
      [0, 940],
      [0.4, 955],
      [0.6, 1040],
      [0.78, 1190],
      [0.88, 1420],
      [0.95, 1780],
      [1, 2150],
    ],
    level: [
      [0, 0],
      [0.34, 0],
      [0.5, 0.8],
      [0.9, 1],
      [1, 0.85],
    ],
    formants: [[3300, 0.75, 1]],
    high: {
      from: 0,
      to: 1,
      hz: [
        [0, 4850],
        [0.07, 5150],
        [0.5, 5250],
        [0.84, 5360],
        [0.93, 6100],
        [1, 7700],
      ],
      gain: 0.45,
    },
    unknowns: 8,
    centre: [-4.6, 8.4, 5.2],
  },
]

/** deterministic noise, so regenerating gives identical files */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Random = ReturnType<typeof rng>

/** standard normal, clamped to 2.5 deviations */
function gauss(random: Random) {
  const z =
    Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  return Math.max(-2.5, Math.min(2.5, z))
}

/**
 * a contour at normalized time u: a smooth curve through its points, a
 * monotone cubic, so it rolls from one point to the next without corners
 * and without overshooting
 */
function at(contour: Contour, u: number) {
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

/** raised cosine fades at both ends of a sound of n samples */
function fade(i: number, n: number, attack: number, release: number) {
  const a = Math.min(1, i / (attack * RATE))
  const r = Math.min(1, (n - 1 - i) / (release * RATE))
  return (
    (0.5 - 0.5 * Math.cos(Math.PI * a)) * (0.5 - 0.5 * Math.cos(Math.PI * r))
  )
}

/** how one sample of a call type differs from the type's ideal */
type Variation = {
  /** multiplies every frequency of the pulse rate contour */
  pitch: number
  /** multiplies the duration */
  stretch: number
  /** multiplies the formant frequencies: the size of the animal, roughly */
  formant: number
  /** how far below a full level call, in decibels */
  quiet: number
  /** background noise, 1 is typical */
  noise: number
  /** an echo off the surface: delay in seconds and gain, or none */
  echo?: [seconds: number, gain: number]
  /** how much of the call rings on after it: reverberation, 0 to 1 */
  tail: number
  /** bends the contour: a shift for each of its points */
  bend: number[]
}

/** one pulsed call, alone and at full level: peak near 1 */
function call(type: CallType, v: Variation, random: Random) {
  const n = Math.round(type.seconds * v.stretch * RATE)
  const x = new Float32Array(n)
  // spectral envelope, tabulated every 10 Hz
  const envelope = Float32Array.from({ length: NYQUIST / 10 + 1 }, (_, i) => {
    const hz = Math.max(i * 10, 1)
    let e = 0.004
    for (const [centre, octaves, gain] of type.formants) {
      const d = Math.log2(hz / (centre * v.formant)) / octaves
      e += gain * Math.exp(-0.5 * d * d)
    }
    // the harmonics die away above 7 kHz, and stop short of Nyquist
    const roll = 1 / (1 + (hz / 7000) ** 3)
    return e * roll * Math.min(1, (NYQUIST * 0.95 - hz) / 3000)
  })
  // the same envelope when the call is faint: only the low harmonics. the
  // call swells in from these and dies away to them, as a voice does
  const dark = envelope.map((e, i) => e * Math.exp((-i * 10) / 1800))
  const rate: Contour = type.rate.map(([u, hz], k) => [
    u,
    hz * v.pitch * (1 + (v.bend[k] ?? 0)),
  ])
  // a slow wobble of about half a percent, so the lines are not ruler straight
  const wobble = [
    3 + random() * 4,
    random() * 6.28,
    7 + random() * 6,
    random() * 6.28,
  ]
  let smooth = at(rate, 0)
  let phase = 0
  let highPhase = 0
  const high = type.high
  for (let i = 0; i < n; i++) {
    const u = i / n
    const t = i / RATE
    // soften what is left of the fastest turns: a one pole filter, 4 ms
    smooth += (at(rate, u) - smooth) * (1 / (0.004 * RATE))
    const hz =
      smooth *
      (1 +
        0.004 *
          Math.sin(2 * Math.PI * (wobble[0] ?? 0) * t + (wobble[1] ?? 0)) +
        0.002 * Math.sin(2 * Math.PI * (wobble[2] ?? 0) * t + (wobble[3] ?? 0)))
    phase += (2 * Math.PI * hz) / RATE
    // a pulse train: every harmonic of the pulse rate, in phase, shaped by
    // the envelope
    const swell = fade(i, n, type.attack * v.stretch, type.release * v.stretch)
    const level = Math.max(0, at(type.level, u))
    const bright = swell * Math.min(1, level)
    let sum = 0
    let power = 0
    for (let k = 1; k * hz < NYQUIST * 0.95; k++) {
      const j = Math.round((k * hz) / 10)
      const e = (dark[j] ?? 0) + bright * ((envelope[j] ?? 0) - (dark[j] ?? 0))
      sum += e * Math.sin(k * phase)
      power += e * e
    }
    let value = (level * sum) / Math.sqrt(power) / 2.2
    if (high && u >= high.from && u <= high.to) {
      const span = high.to - high.from
      const w = (u - high.from) / span
      const highHz = at(high.hz, w) * v.pitch ** 0.5
      highPhase += (2 * Math.PI * highHz) / RATE
      const m = Math.round(span * n)
      const g = high.gain * fade(Math.round(w * m), m, 0.09, 0.05)
      value += g * (Math.sin(highPhase) + 0.06 * Math.sin(2 * highPhase))
    }
    x[i] = value * swell
  }
  return x
}

/**
 * the call with what rings on after it: a dozen faint, late copies that
 * die away over a quarter of a second, so the call ends in a tail instead
 * of stopping
 */
function ring(sound: Float32Array, wet: number, random: Random) {
  const x = new Float32Array(sound.length + Math.round(0.3 * RATE))
  x.set(sound)
  for (let k = 0; k < 12; k++) {
    const seconds = 0.012 + 0.26 * random() ** 1.5
    const delay = Math.round(seconds * RATE)
    const gain =
      wet * 0.45 * Math.exp(-seconds / 0.07) * (random() < 0.5 ? -1 : 1)
    for (let i = 0; i < sound.length; i++) {
      x[delay + i] = (x[delay + i] ?? 0) + gain * (sound[i] ?? 0)
    }
  }
  return x
}

/**
 * the sea: pink noise, with a rumble below 200 Hz, scaled to a root mean
 * square of `rms`
 */
function sea(random: Random, rms: number) {
  const x = new Float32Array(LENGTH)
  // Paul Kellet's pink noise filter
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let low = 0
  let power = 0
  for (let i = 0; i < LENGTH; i++) {
    const white = random() * 2 - 1
    b0 = 0.99765 * b0 + white * 0.099046
    b1 = 0.963 * b1 + white * 0.2965164
    b2 = 0.57 * b2 + white * 1.0526913
    low += (white - low) * 0.02
    const value = b0 + b1 + b2 + white * 0.1848 + 14 * low
    x[i] = value
    power += value * value
  }
  const gain = rms / Math.sqrt(power / LENGTH)
  for (let i = 0; i < LENGTH; i++) x[i] = (x[i] ?? 0) * gain
  return x
}

/** add `sound` into `clip` from `start` seconds, with an optional echo */
function place(
  clip: Float32Array,
  sound: Float32Array,
  start: number,
  gain: number,
  echo?: [seconds: number, gain: number],
) {
  const offset = Math.round(start * RATE)
  const delay = echo ? Math.round(echo[0] * RATE) : 0
  for (let i = 0; i < sound.length; i++) {
    const value = gain * (sound[i] ?? 0)
    if (offset + i < clip.length)
      clip[offset + i] = (clip[offset + i] ?? 0) + value
    if (echo && offset + delay + i < clip.length) {
      clip[offset + delay + i] =
        (clip[offset + delay + i] ?? 0) + echo[1] * value
    }
  }
}

/** a clip holding one call of the type, somewhere in the sea */
function callClip(type: CallType, v: Variation, random: Random) {
  const clip = sea(random, 0.012 * v.noise)
  const sound = ring(call(type, v, random), v.tail, random)
  const room = SECONDS - sound.length / RATE - 0.4
  place(clip, sound, 0.2 + random() * room, 0.6 * 10 ** (-v.quiet / 20), v.echo)
  return clip
}

/**
 * junk: a dolphin whistle. a pure tone that climbs from 7 to 15 kHz in
 * loops, far above any pulsed call, with a faint second harmonic and a few
 * echolocation clicks
 */
function dolphin(random: Random) {
  const clip = sea(random, 0.009)
  const n = Math.round(0.95 * RATE)
  const sound = new Float32Array(n)
  let phase = 0
  for (let i = 0; i < n; i++) {
    const u = i / n
    const hz = 7200 + 7200 * u ** 0.8 + 1500 * Math.sin(2 * Math.PI * 3.5 * u)
    phase += (2 * Math.PI * hz) / RATE
    const second = 2 * hz < NYQUIST * 0.9 ? 0.12 * Math.sin(2 * phase) : 0
    sound[i] =
      (Math.sin(phase) + second) *
      fade(i, n, 0.05, 0.08) *
      (0.7 + 0.3 * Math.sin(Math.PI * u))
  }
  place(clip, sound, 0.7, 0.4)
  // clicks: 0.3 ms of noise each, speeding up
  let t = 0.15
  for (let gap = 0.06; t < 0.62; gap *= 0.93) {
    const width = Math.round(0.0003 * RATE)
    const click = Float32Array.from(
      { length: width },
      (_, i) => (random() * 2 - 1) * Math.sin((Math.PI * i) / width),
    )
    place(clip, click, t, 0.35)
    t += gap
  }
  return clip
}

/**
 * junk: a passing vessel. engine lines every 43 Hz and broadband
 * cavitation that throbs at the blade rate, through the whole clip
 */
function vessel(random: Random) {
  const clip = sea(random, 0.02)
  const phases = Array.from({ length: 14 }, () => random() * 6.28)
  let low = 0
  let lower = 0
  for (let i = 0; i < LENGTH; i++) {
    const t = i / RATE
    let lines = 0
    phases.forEach((p, k) => {
      lines += Math.sin(2 * Math.PI * 43 * (k + 1) * t + p) / (k + 1) ** 0.7
    })
    // cavitation: noise below about 2.5 kHz, louder on each blade pass
    const white = random() * 2 - 1
    low += (white - low) * 0.3
    lower += (low - lower) * 0.3
    const throb = 0.55 + 0.45 * Math.sin(2 * Math.PI * 8.6 * t) ** 2
    const swell = 0.6 + 0.4 * Math.sin((Math.PI * t) / SECONDS)
    clip[i] = (clip[i] ?? 0) + swell * (0.035 * lines + 0.5 * throb * lower)
  }
  return clip
}

/**
 * junk: crackle. dozens of sharp broadband snaps at random times, like
 * snapping shrimp or a chain on the hydrophone: no pitch and no contour
 */
function crackle(random: Random) {
  const clip = sea(random, 0.014)
  for (let k = 0; k < 70; k++) {
    const n = Math.round((0.002 + random() * 0.006) * RATE)
    const ring = 2500 + random() * 9000
    const snap = Float32Array.from(
      { length: n },
      (_, i) =>
        Math.exp((-5 * i) / n) *
        (0.6 * (random() * 2 - 1) +
          0.4 * Math.sin((2 * Math.PI * ring * i) / RATE)),
    )
    place(
      clip,
      snap,
      0.05 + random() * (SECONDS - 0.1),
      0.08 + 0.6 * random() ** 3,
    )
  }
  return clip
}

/** 16 bit mono PCM WAV, with the file's edges faded */
function wav(x: Float32Array) {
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
function spectrogram(input: string, output: string) {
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

/** a CSV field, quoted when it needs to be */
function quote(field: string | number | boolean) {
  const text = String(field)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** a sample before it has a file name */
type Sample = {
  /** what it really is: the answer key */
  truth: string
  /** the label an annotator should give it */
  answer: string
  clip: Float32Array
  position: [number, number, number]
  reference: boolean
  label: string
  comments: string
}

const random = rng(20261210)
const samples: Sample[] = []

for (const [index, type] of TYPES.entries()) {
  // the reference: the type's ideal, loud and clean, at the cluster's heart
  samples.push({
    truth: `${type.label} (reference)`,
    answer: type.label,
    clip: callClip(
      type,
      {
        pitch: 1,
        stretch: 1,
        formant: 1,
        quiet: 0,
        noise: 0.5,
        tail: 0.35,
        bend: [],
      },
      rng(100 + index),
    ),
    position: [
      type.centre[0] + 0.25 * gauss(random),
      type.centre[1] + 0.25 * gauss(random),
      type.centre[2] + 0.25 * gauss(random),
    ],
    reference: true,
    label: type.label,
    comments: type.comments,
  })
  // how the cluster spreads: each way a call varies moves it along its own
  // direction, so neighbours in the cluster sound alike
  const axes = Array.from({ length: 3 }, () => [
    gauss(random),
    gauss(random),
    gauss(random),
  ])
  for (let k = 0; k < type.unknowns; k++) {
    const z = [gauss(random), gauss(random), gauss(random)]
    const quiet = 18 * random() ** 1.3
    const v: Variation = {
      pitch: Math.exp(0.035 * (z[0] ?? 0)),
      stretch: Math.exp(0.07 * (z[1] ?? 0)),
      formant: Math.exp(0.06 * (z[2] ?? 0)),
      quiet,
      noise: 0.6 + 1.1 * random(),
      echo:
        random() < 0.4
          ? [0.012 + 0.03 * random(), 0.2 + 0.3 * random()]
          : undefined,
      tail: 0.25 + 0.75 * random(),
      bend: type.rate.map(() => 0.02 * gauss(random)),
    }
    // faint calls are harder to place: they drift toward the middle
    const pull = 1 - 0.4 * (quiet / 18) ** 2
    const position = type.centre.map((c, d) => {
      let p = c + 0.4 * gauss(random)
      axes.forEach((axis, a) => {
        p += 0.75 * (axis[d] ?? 0) * (z[a] ?? 0)
      })
      return p * pull
    }) as Sample["position"]
    samples.push({
      truth: type.label,
      answer: type.label,
      clip: callClip(type, v, random),
      position,
      reference: false,
      label: "",
      comments: "",
    })
  }
}

// junk: far from every cluster and from each other
const junk: [
  string,
  string,
  (random: Random) => Float32Array,
  Sample["position"],
][] = [
  [
    "junk: dolphin whistle and clicks",
    "other species",
    dolphin,
    [11.6, -11.2, 9.4],
  ],
  ["junk: vessel noise", "noise", vessel, [-12.4, 1.8, -10.6]],
  ["junk: crackle (snaps)", "noise", crackle, [1.2, 13.4, -11.8]],
]
for (const [truth, answer, make, position] of junk) {
  samples.push({
    truth,
    answer,
    clip: make(random),
    position,
    reference: false,
    label: "",
    comments: "",
  })
}

// shuffle, so neither the order nor the file names give the types away
for (let i = samples.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1))
  const a = samples[i]
  const b = samples[j]
  if (a && b) {
    samples[i] = b
    samples[j] = a
  }
}

rmSync(join(OUT, "audio"), { recursive: true, force: true })
rmSync(join(OUT, "images"), { recursive: true, force: true })
mkdirSync(join(OUT, "audio"), { recursive: true })
mkdirSync(join(OUT, "images"), { recursive: true })

const rows = ["image,audio,dim1,dim2,dim3,reference,label,comments"]
const key = ["| Row | File | What it is | Call |", "| --- | --- | --- | --- |"]
let unknown = 0
for (const [index, sample] of samples.entries()) {
  const name = sample.reference
    ? `R_${sample.label}`
    : `U_${String(++unknown).padStart(3, "0")}`
  const audio = `audio/${name}.wav`
  const image = `images/${name}.png`
  writeFileSync(join(OUT, audio), wav(sample.clip))
  spectrogram(join(OUT, audio), join(OUT, image))
  const [dim1, dim2, dim3] = sample.position.map(p => Number(p.toPrecision(7)))
  rows.push(
    [
      image,
      audio,
      dim1,
      dim2,
      dim3,
      sample.reference,
      sample.label,
      sample.comments,
    ]
      .map(quote)
      .join(","),
  )
  key.push(`| ${index + 1} | ${name} | ${sample.truth} | ${sample.answer} |`)
}
writeFileSync(join(OUT, "coordinates.csv"), `${rows.join("\n")}\n`)

// the taxonomy: what the app calls a label here, the labels to choose
// from, and the colour of each one's points
const SRKW = "SRKW calls"
const OTHER = "Not an SRKW call"
const config = {
  label: {
    name: "Call",
    options: [
      {
        value: "S1",
        name: "S1 · common in J pod",
        group: SRKW,
        color: "#ec4899",
      },
      { value: "S4", name: "S4 · goose honk", group: SRKW, color: "#22c55e" },
      {
        value: "S16",
        name: "S16 · kitten mew, common in K pod",
        group: SRKW,
        color: "#a855f7",
      },
      { value: "S19", name: "S19 · L pod only", group: SRKW, color: "#ef4444" },
      {
        value: "other call",
        name: "Other call type",
        group: SRKW,
        color: "#14b8a6",
      },
      {
        value: "other species",
        name: "Other species",
        group: OTHER,
        color: "#a16207",
      },
      { value: "noise", name: "Noise", group: OTHER, color: "#9ca3af" },
    ],
  },
}
writeFileSync(join(OUT, "config.json"), `${JSON.stringify(config, null, 2)}\n`)

const counts = TYPES.map(t => `${t.unknowns} ${t.label}`).join(", ")
writeFileSync(
  join(OUT, "README.md"),
  `# Synthetic SRKW call dataset

A dataset to open in \`example-annotation\`: choose this folder in the app.

Everything here is synthetic, made by
\`packages/test-data-generators/srkw-calls.ts\`. The calls
imitate four southern resident killer whale (SRKW) call types. Their
contours follow the spectrograms of the [Orcasound call
catalogue](https://www.orcasound.net/data/product/SRKW/call-catalog/srkw-orca-call-catalog.html)
and of Ford (1989), read off by eye: close in shape, duration and pitch, but
not measured, and not recordings. Do not use this as reference material.

- \`coordinates.csv\`: one row per sample, with its place in the cluster
- \`config.json\`: the labels to choose from, here the call types, and the
  colour of each one's points
- \`audio/\`: ${SECONDS} s clips, ${RATE / 1000} kHz mono WAV, one sound each
- \`images/\`: the spectrogram of each clip, 0 Hz at the bottom to
  ${NYQUIST / 1000} kHz at the top

There are ${TYPES.length} labelled references (\`R_*\`), one per call type, and
${unknown} unlabelled samples (\`U_*\`): ${counts}, and ${junk.length} junk samples that are not
SRKW calls. Fainter calls sit closer to the middle of the cluster, between
the types.

To regenerate, from the repository root (requires ffmpeg):

    bun packages/test-data-generators/srkw-calls.ts

## Answer key

Rows are numbered as the app numbers them: the first row after the header
is 1. Call is the label to give the row.

${key.join("\n")}
`,
)
console.log(`${samples.length} samples in ${OUT}`)
