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

function handover(f, i) {
  const k = i % 3
  const satX = [-1.05, 0, 1.05][k]
  const satY = [0.92, 1.16, 0.92][k]
  if (f < 0.4) {
    const x = (R() - 0.5) * 3.3
    const z = (R() - 0.5) * 1.7
    return [x, -0.75 - x * x * 0.13 - z * z * 0.13 + (R() < 0.12 ? R() * 0.09 : 0), z, STILL, 0.05]
  }
  if (f < 0.63) {
    let p = box(0.17, 0.2, 0.17)
    if (R() > 0.35) {
      p = box(0.34, 0.015, 0.2)
      p[0] = Math.round((p[0] + sign() * 0.32) * 26) / 26
    }
    return [satX + p[0], satY + p[1], p[2], STILL, k === 1 ? 0.95 : 0.15]
  }
  if (k === 1 || R() < 0.42) {
    const t = R() ** 0.6
    const a = R() * TAU
    const r = 0.42 * t * (R() < 0.7 ? 1 : R())
    const groundX = k === 1 ? 0.1 : satX * 0.9
    return [satX + (groundX - satX) * t + cos(a) * r, satY - 0.1 + (-0.78 - satY) * t, sin(a) * r, STILL, k === 1 ? 1 : 0]
  }
  return [0.1 + (R() - 0.5) * 0.09, -0.72 + R() * 0.17, (R() - 0.5) * 0.03, STILL, 1]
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

function scaffold(f, i) {
  const u = (R() - 0.5) * 3.2
  const a = u * 5.2
  if (f < 0.66) {
    const w = (R() - 0.5) * 0.34
    return [cos(a) * 0.52, u + w * 0.8, sin(a) * 0.52, STILL, 0.7 + w * 1.4]
  }
  if (f < 0.84) {
    const k = Math.round(u * 7) / 7
    const s = R()
    const r = 0.52 + s * 0.42
    return [cos(k * 5.2) * r, k + (R() - 0.5) * 0.03, sin(k * 5.2) * r, STILL, s > 0.84 ? 1 : 0.1]
  }
  const k = i % 22
  const h = (TAU / 6) * ((R() * 6) | 0)
  const e = R()
  const hx = 0.075 * (cos(h) * (1 - e) + cos(h + TAU / 6) * e)
  const hy = 0.075 * (sin(h) * (1 - e) + sin(h + TAU / 6) * e)
  return [cos(k * 0.61) * 1.15 + hx, (k / 22 - 0.5) * 2.9 + hy, sin(k * 0.61) * 1.15, STILL, 0]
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

function trophy(f, i) {
  const a = R() * TAU
  if (f >= 0.68 && f < 0.82) {
    const side = i % 2 ? 1 : -1
    const b = -1.35 + R() * 2.75
    const q = 0.33 + cos(a) * 0.045
    return [side * (0.6 + cos(b) * q), 0.66 + sin(b) * q, sin(a) * 0.045, STILL, 0.35]
  }
  if (f >= 0.82) {
    if (R() < 0.4) {
      const r = 0.46 * sqrt(R())
      return [cos(a) * r, R() < 0.5 ? -0.51 : -0.95, sin(a) * r, STILL, 0.05]
    }
    return [cos(a) * 0.46, -0.51 - R() * 0.44, sin(a) * 0.46, STILL, 0.05]
  }
  let y
  let r
  if (f < 0.52) {
    const t = R()
    y = -0.05 + t * 1.15
    r = 0.16 + 0.5 * t ** 0.42
  } else if (f < 0.6) {
    y = 1.1 + (R() - 0.5) * 0.04
    r = 0.66 + (R() - 0.5) * 0.05
  } else {
    y = -0.45 + R() * 0.4
    r = 0.07 + 0.12 * Math.abs(y + 0.25)
  }
  return [cos(a) * r, y, sin(a) * r, STILL, y > 0.2 && y < 0.75 && sin(a) > 0.75 ? 1 : 0.45]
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
  if (f < 0.44) {
    const side = i % 2 ? 1 : -1
    const y = 1 - 2 * R()
    const a = R() * TAU
    const r = sqrt(1 - y * y) * 0.42
    return [side * 1.12 + cos(a) * r, 0.5 + y * 0.42, sin(a) * r, STILL, side > 0 ? 0.95 : 0.05]
  }
  if (f < 0.84) {
    const page = i % 7
    const edge = R() < 0.45
    const u = edge ? sign() * 0.5 : R() - 0.5
    const w = R() - 0.5
    const line = Math.round(w * 9) / 9
    return [u * 0.95, -0.95 + page * 0.2, (edge ? w : line) * 0.75, STILL, page === 6 ? 0.9 : 0.12]
  }
  const side = i % 2 ? 1 : -1
  const t = R()
  return [side * (1.12 - 0.85 * t), 0.35 + sin(t * PI) * 0.35 - t * 0.05, (R() - 0.5) * 0.05, STILL, side > 0 ? 0.8 : 0.1]
}

function dust() {
  const a = R() * TAU
  const r = 0.5 + sqrt(R()) * 3.2
  return [cos(a) * r, -0.75 + (R() - 0.5) * 0.5 * (1 + sin(a * 2 + r * 2)), sin(a) * r, ORBIT, R() < 0.12 ? 0.9 : 0.05]
}

export const SHAPES = [
  { make: planet, x: 0.42, scale: 1.25 },
  { make: swarm, x: 0.42, scale: 1.08 },
  { make: trophy, x: -0.44, scale: 1.08 },
  { make: bioreactor, x: 0.42, scale: 1.12 },
  { make: journal, x: -0.44, scale: 0.98 },
  { make: clinostat, x: 0.42, scale: 0.98 },
  { make: scaffold, x: -0.44, scale: 0.95 },
  { make: handover, x: 0.42, scale: 0.98 },
  { make: dust, x: -0.3, scale: 1.1 },
]

export const CLINOSTAT = SHAPES.findIndex(({ make }) => make === clinostat)
