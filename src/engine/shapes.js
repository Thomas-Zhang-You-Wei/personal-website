export const STILL = 0
export const OUTER = 1
export const INNER = 2
export const BUBBLE = 3
export const ORBIT = 4

const { sin, cos, sqrt, PI, random: R } = Math
const TAU = PI * 2

const box = (w, h, d) => [(R() - 0.5) * w, (R() - 0.5) * h, (R() - 0.5) * d]
const sign = () => (R() < 0.5 ? -1 : 1)

const frame = (size, thickness) => {
  const u = (R() - 0.5) * 2 * size
  const j = () => (R() - 0.5) * thickness
  return R() < 0.5 ? [u, sign() * size + j(), j()] : [sign() * size + j(), u, j()]
}

function planet(f, i) {
  if (f < 0.74) {
    const y = 1 - 2 * R()
    const a = R() * TAU
    const r = sqrt(1 - y * y)
    const n = sin(a * 3 + y * 4) + sin(a * 2 - y * 7) + cos(y * 9 + a)
    return [cos(a) * r, y, sin(a) * r, STILL, n > 0.9 ? 0.75 : 0.12]
  }
  const ring = i % 3
  const radius = 1.38 + ring * 0.19
  const isSat = R() < 0.3
  const a = isSat ? (((R() * 5) | 0) / 5) * TAU + ring + (R() - 0.5) * 0.06 : R() * TAU
  const spread = isSat ? 0.035 : 0.004
  const x = cos(a) * radius
  const y = (R() - 0.5) * spread * 2
  const tilt = [0.45, -0.6, 1.15][ring]
  return [
    x * cos(tilt) - y * sin(tilt),
    x * sin(tilt) + y * cos(tilt),
    sin(a) * radius + (R() - 0.5) * spread,
    ORBIT,
    isSat ? 1 : 0.1,
  ]
}

function rover(f, i) {
  const a = R() * TAU
  const sx = i % 2 ? 1 : -1
  const sz = ((i >> 1) % 2) ? 1 : -1
  let x
  let y
  let z
  let heat = 0.08

  if (f < 0.28) {
    const wx = sx * 0.56
    const wz = sz * 0.44
    const wy = -0.22
    if (R() < 0.6) {
      x = wx + (R() - 0.5) * 0.18
      y = wy + cos(a) * 0.23
      z = wz + sin(a) * 0.23
      heat = 0.08
    } else {
      const r = sqrt(R()) * 0.22
      x = wx + sign() * 0.09
      y = wy + cos(a) * r
      z = wz + sin(a) * r
      heat = r < 0.08 ? 0.9 : 0.14
    }
  } else if (f < 0.52) {
    const edge = R() < 0.55
    if (edge) {
      if (R() < 0.5) {
        x = (R() - 0.5) * 0.86
        z = sign() * 0.64 + (R() - 0.5) * 0.04
      } else {
        x = sign() * 0.43 + (R() - 0.5) * 0.04
        z = (R() - 0.5) * 1.28
      }
      y = -0.1 + (R() - 0.5) * 0.11
      heat = 0.1
    } else {
      x = (R() - 0.5) * 0.82
      y = -0.05 + (R() - 0.5) * 0.04
      z = (R() - 0.5) * 1.22
      heat = 0.06
    }
  } else if (f < 0.68) {
    if (R() < 0.65) {
      x = (R() - 0.5) * 0.5
      y = 0.12 + (R() - 0.5) * 0.05
      z = -0.06 + (R() - 0.5) * 0.66
      heat = Math.abs(x) < 0.12 && Math.abs(z + 0.06) < 0.16 ? 0.92 : 0.16
    } else {
      x = sx * 0.24
      y = -0.04 + R() * 0.16
      z = -0.06 + sz * 0.3
      heat = 0.12
    }
  } else if (f < 0.83) {
    const eyeX = sx * 0.15
    if (R() < 0.72) {
      x = eyeX + cos(a) * 0.105
      y = 0.15 + sin(a) * 0.105
      z = 0.54 + R() * 0.18
      heat = z > 0.68 ? 0.96 : 0.15
    } else {
      x = (R() - 0.5) * 0.52
      y = 0.04 + R() * 0.22
      z = 0.53 + (R() - 0.5) * 0.03
      heat = 0.12
    }
  } else if (f < 0.9) {
    x = sx * 0.18 + (R() - 0.5) * 0.06
    y = -0.22 + (R() - 0.5) * 0.06
    z = 0.62 + (R() - 0.5) * 0.08
    heat = 0.95
  } else {
    const arc = i % 3
    const rad = 0.24 + arc * 0.22
    const theta = (R() - 0.5) * 1.15
    const phi = (R() - 0.5) * 0.55
    x = sin(theta) * rad
    y = 0.15 + sin(phi) * rad * 0.6
    z = 0.74 + cos(theta) * rad * 0.85
    heat = 0.96
  }

  const ty = -0.62
  const x1 = x * cos(ty) + z * sin(ty)
  const z1 = -x * sin(ty) + z * cos(ty)
  return [x1, y, z1, STILL, heat]
}

function bioreactor(f, i) {
  const a = R() * TAU
  if (f < 0.24) return [cos(a) * 0.62, -1.05 + R() * 1.95, sin(a) * 0.62, STILL, 0.02]
  if (f < 0.33) {
    const r = 0.62 + R() * 0.05
    return [cos(a) * r, [-1.05, 0.9, 0.96][i % 3], sin(a) * r, STILL, 0]
  }
  if (f < 0.45) {
    if (R() < 0.5) return [cos(a) * 0.7, 0.98 + R() * 0.28, sin(a) * 0.7, STILL, 0.05]
    const r = sqrt(R()) * 0.7
    return [cos(a) * r, R() < 0.5 ? 1.26 : 0.98, sin(a) * r, STILL, 0.05]
  }
  if (f < 0.51) return [(i % 2 ? 0.25 : -0.3) + cos(a) * 0.035, 1.2 + R() * 0.55, sin(a) * 0.035, STILL, 0.2]
  const r = sqrt(R()) * 0.57
  if (f < 0.9) {
    const surface = 0.32 - 0.3 * Math.exp(-r * r * 14)
    return [cos(a) * r, -1 + R() ** 0.8 * (surface + 1), sin(a) * r, STILL, 0.75 + R() * 0.25]
  }
  return [cos(a) * r, -1 + R() * 1.3, sin(a) * r, BUBBLE, 0.25]
}

function clinostat(f) {
  if (f < 0.34) return [...frame(1.02, 0.12), OUTER, 0.05]
  if (f < 0.62) return [...frame(0.66, 0.1), INNER, 0.45]
  if (f < 0.76) {
    const p = box(0.34, 0.34, 0.34)
    const face = (R() * 3) | 0
    p[face] = Math.sign(p[face]) * 0.17
    return [...p, INNER, 1]
  }
  const s = sign()
  if (f < 0.86) {
    const a = R() * TAU
    return [s * (1.02 + R() * 0.42), cos(a) * 0.05, sin(a) * 0.05, OUTER, 0.1]
  }
  const t = R()
  if (R() < 0.7) return [s * 1.46 + (R() - 0.5) * 0.08, -1.35 * t, (R() - 0.5) * (0.1 + t * 0.55), STILL, 0]
  return [(R() - 0.5) * 3.1, -1.37 + (R() - 0.5) * 0.08, s * 0.27, STILL, 0]
}

const FONT = {
  R: [[[0, 0], [0, 1]], [[0, 1], [0.7, 1]], [[0.7, 1], [0.95, 0.82]], [[0.95, 0.82], [0.95, 0.65]], [[0.95, 0.65], [0.7, 0.52]], [[0.7, 0.52], [0, 0.52]], [[0.48, 0.52], [1, 0]]],
  U: [[[0, 1], [0, 0.22]], [[0, 0.22], [0.25, 0]], [[0.25, 0], [0.75, 0]], [[0.75, 0], [1, 0.22]], [[1, 0.22], [1, 1]]],
  N: [[[0, 0], [0, 1]], [[0, 1], [1, 0]], [[1, 0], [1, 1]]],
  S: [[[0.95, 0.86], [0.72, 1]], [[0.72, 1], [0.24, 1]], [[0.24, 1], [0.05, 0.82]], [[0.05, 0.82], [0.05, 0.64]], [[0.05, 0.64], [0.95, 0.36]], [[0.95, 0.36], [0.95, 0.16]], [[0.95, 0.16], [0.72, 0]], [[0.72, 0], [0.24, 0]], [[0.24, 0], [0.05, 0.14]]],
  P: [[[0, 0], [0, 1]], [[0, 1], [0.72, 1]], [[0.72, 1], [0.96, 0.82]], [[0.96, 0.82], [0.96, 0.62]], [[0.96, 0.62], [0.72, 0.48]], [[0.72, 0.48], [0, 0.48]]],
  A: [[[0, 0], [0.5, 1]], [[0.5, 1], [1, 0]], [[0.22, 0.36], [0.78, 0.36]]],
  C: [[[0.95, 0.84], [0.7, 1]], [[0.7, 1], [0.28, 1]], [[0.28, 1], [0.05, 0.78]], [[0.05, 0.78], [0.05, 0.22]], [[0.05, 0.22], [0.28, 0]], [[0.28, 0], [0.7, 0]], [[0.7, 0], [0.95, 0.16]]],
  E: [[[0.95, 1], [0.05, 1]], [[0.05, 1], [0.05, 0]], [[0.05, 0], [0.95, 0]], [[0.05, 0.52], [0.78, 0.52]]],
  2: [[[0.06, 0.82], [0.28, 1]], [[0.28, 1], [0.75, 1]], [[0.75, 1], [0.95, 0.8]], [[0.95, 0.8], [0.95, 0.62]], [[0.95, 0.62], [0.05, 0]], [[0.05, 0], [0.98, 0]]],
  0: [[[0.25, 1], [0.75, 1]], [[0.75, 1], [0.95, 0.78]], [[0.95, 0.78], [0.95, 0.22]], [[0.95, 0.22], [0.75, 0]], [[0.75, 0], [0.25, 0]], [[0.25, 0], [0.05, 0.22]], [[0.05, 0.22], [0.05, 0.78]], [[0.05, 0.78], [0.25, 1]]],
  5: [[[0.95, 1], [0.1, 1]], [[0.1, 1], [0.08, 0.56]], [[0.08, 0.56], [0.72, 0.56]], [[0.72, 0.56], [0.95, 0.38]], [[0.95, 0.38], [0.95, 0.16]], [[0.95, 0.16], [0.72, 0]], [[0.72, 0], [0.24, 0]], [[0.24, 0], [0.05, 0.14]]],
}

function buildTextSegments(text, halfArc, yBase, height) {
  const step = 1.32
  const span = (text.length - 1) * step + 1
  const out = []
  let total = 0
  for (let c = 0; c < text.length; c++) {
    const strokes = FONT[text[c]]
    if (!strokes) continue
    for (const [[x0, y0], [x1, y1]] of strokes) {
      const u0 = ((c * step + x0) / span) * 2 - 1
      const u1 = ((c * step + x1) / span) * 2 - 1
      const len = Math.hypot((u1 - u0) * halfArc, (y1 - y0) * height)
      total += len
      out.push([u0 * halfArc, yBase + y0 * height, u1 * halfArc, yBase + y1 * height, total])
    }
  }
  return { segs: out, total }
}

const TROPHY_WORD = buildTextSegments('RUNSPACE', 0.96, 0.56, 0.22)
const TROPHY_YEAR = buildTextSegments('2025', 0.55, 0.26, 0.2)

function sampleArcText(textData, radAtY) {
  const target = R() * textData.total
  let seg = textData.segs[textData.segs.length - 1]
  for (const s of textData.segs) {
    if (target <= s[4]) { seg = s; break }
  }
  const t = R()
  const ang = seg[0] + (seg[2] - seg[0]) * t + (R() - 0.5) * 0.022
  const y = seg[1] + (seg[3] - seg[1]) * t + (R() - 0.5) * 0.014
  const r = radAtY(y) + 0.032
  return [sin(ang) * r, y, cos(ang) * r, STILL, 1]
}

function trophy(f, i) {
  const cupRadius = (y) => 0.16 + 0.5 * Math.max(0, (y + 0.05) / 1.15) ** 0.42
  if (f < 0.14) return sampleArcText(TROPHY_WORD, cupRadius)
  if (f < 0.21) return sampleArcText(TROPHY_YEAR, cupRadius)

  const a = R() * TAU
  if (f >= 0.72 && f < 0.84) {
    const side = i % 2 ? 1 : -1
    const b = -1.35 + R() * 2.75
    const q = 0.33 + cos(a) * 0.045
    return [side * (0.6 + cos(b) * q), 0.66 + sin(b) * q, sin(a) * 0.045, STILL, 0.26]
  }
  if (f >= 0.84) {
    if (R() < 0.4) {
      const r = 0.46 * sqrt(R())
      return [cos(a) * r, R() < 0.5 ? -0.51 : -0.95, sin(a) * r, STILL, 0.05]
    }
    return [cos(a) * 0.46, -0.51 - R() * 0.44, sin(a) * 0.46, STILL, 0.05]
  }
  let y
  let r
  if (f < 0.58) {
    const t = R()
    y = -0.05 + t * 1.15
    r = 0.16 + 0.5 * t ** 0.42
  } else if (f < 0.65) {
    y = 1.1 + (R() - 0.5) * 0.04
    r = 0.66 + (R() - 0.5) * 0.05
  } else {
    y = -0.45 + R() * 0.4
    r = 0.07 + 0.12 * Math.abs(y + 0.25)
  }
  const frontBand = y > 0.18 && y < 0.88 && sin(a) > 0.15
  return [cos(a) * r, y, sin(a) * r, STILL, f >= 0.58 && f < 0.65 ? 0.62 : frontBand ? 0.06 : 0.24]
}

const DRONES = Array.from({ length: 15 }, (_, i) => {
  const a = i * 2.4
  const r = 0.36 * sqrt(i)
  return [cos(a) * r, sin(i * 1.9) * 0.62, sin(a) * r * 0.8]
})
const LINKS = DRONES.flatMap((p, i) =>
  DRONES.slice(i + 1).filter((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.85).map((q) => [p, q]))

function swarm(f, i) {
  if (f < 0.2) {
    const k = i % LINKS.length
    const [p, q] = LINKS[k]
    const t = R()
    return [...p.map((v, axis) => v + (q[axis] - v) * t), STILL, k % 5 === 0 ? 1 : 0.15]
  }
  const [x, y, z] = DRONES[i % DRONES.length]
  const sx = sign()
  const sz = sign()
  if (f < 0.72) {
    const a = R() * TAU
    const r = 0.095 * (R() < 0.6 ? 1 : sqrt(R()))
    return [x + sx * 0.14 + cos(a) * r, y + 0.03 + (R() - 0.5) * 0.012, z + sz * 0.14 + sin(a) * r, STILL, 0.1]
  }
  if (f < 0.84) {
    const t = R() * 0.14
    return [x + sx * t, y, z + sz * t, STILL, 0.1]
  }
  const p = box(0.12, 0.06, 0.12)
  return [x + p[0], y + p[1], z + p[2], STILL, 0.95]
}

function journal(f, i) {
  const a = R() * TAU
  if (f < 0.65) {
    const r = 1.08 + (R() ** 1.4) * 0.65
    const y = (R() - 0.5) * 2.5
    return [cos(a) * r, y, sin(a) * r * 0.75, ORBIT, i % 3 === 0 ? 0.92 : 0.12]
  }
  const ring = i % 2
  const r = 1.38 + ring * 0.28 + (R() - 0.5) * 0.12
  const tilt = ring ? 0.55 : -0.55
  const x = cos(a) * r
  const y = (R() - 0.5) * 0.12
  return [
    x * cos(tilt) - y * sin(tilt),
    x * sin(tilt) + y * cos(tilt),
    sin(a) * r,
    ORBIT,
    ring ? 0.95 : 0.15,
  ]
}

function life(f, i) {
  const a = R() * TAU
  const side = i % 2 ? 1 : -1
  let x
  let r
  let heat = 0.08

  if (f < 0.18) {
    x = (R() - 0.5) * 1.12
    r = 0.105 + 0.012 * cos((x / 0.56) * PI * 0.5)
    heat = Math.abs(x) < 0.34 ? 0.22 : 0.06
  } else if (f < 0.26) {
    x = side * (0.47 + R() * 0.1)
    r = R() < 0.65 ? 0.175 : 0.11 + R() * 0.065
    heat = 0.95
  } else if (f < 0.66) {
    const t = R()
    if (R() < 0.56) {
      x = side * (0.58 + t * 0.3)
      const edge = t < 0.12 || t > 0.88
      r = edge ? 0.585 : 0.62
      heat = Math.abs(t - 0.5) < 0.12 ? 0.95 : 0.08
    } else {
      x = side * (R() < 0.5 ? 0.58 : 0.88)
      r = 0.16 + (R() < 0.35 ? 1 : sqrt(R())) * 0.45
      heat = Math.abs(r - 0.42) < 0.045 ? 0.88 : 0.12
    }
  } else if (f < 0.93) {
    const t = R()
    if (R() < 0.56) {
      x = side * (0.92 + t * 0.22)
      const edge = t < 0.14 || t > 0.86
      r = edge ? 0.43 : 0.46
      heat = Math.abs(t - 0.5) < 0.14 ? 0.92 : 0.08
    } else {
      x = side * (R() < 0.5 ? 0.92 : 1.14)
      r = 0.14 + (R() < 0.35 ? 1 : sqrt(R())) * 0.31
      heat = 0.14
    }
  } else {
    x = side * (1.14 + R() * 0.09)
    r = R() < 0.6 ? 0.16 : sqrt(R()) * 0.16
    heat = 0.95
  }

  const y0 = cos(a) * r
  const z0 = sin(a) * r
  const tz = 0.48
  const ty = -0.32
  const x1 = x * cos(tz) - y0 * sin(tz)
  const y1 = x * sin(tz) + y0 * cos(tz)
  const x2 = x1 * cos(ty) + z0 * sin(ty)
  const z2 = -x1 * sin(ty) + z0 * cos(ty)
  return [x2, y1, z2, STILL, heat]
}

function dust() {
  const a = R() * TAU
  const r = 0.5 + sqrt(R()) * 3.2
  return [cos(a) * r, -0.75 + (R() - 0.5) * 0.5 * (1 + sin(a * 2 + r * 2)), sin(a) * r, ORBIT, R() < 0.12 ? 0.9 : 0.05]
}

export const SHAPES = [
  { make: planet, x: 0.44, scale: 1.2 },
  { make: swarm, x: 0.54, scale: 0.92 },
  { make: trophy, x: -0.56, scale: 0.9 },
  { make: bioreactor, x: 0.55, scale: 0.94 },
  { make: clinostat, x: -0.55, scale: 0.86 },
  { make: journal, x: -0.43, scale: 1.06 },
  { make: rover, x: 0.55, scale: 0.94 },
  { make: life, x: -0.52, scale: 0.96 },
  { make: dust, x: 0.28, scale: 1.05 },
]

export const CLINOSTAT = SHAPES.findIndex(({ make }) => make === clinostat)
