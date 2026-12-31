import { INK, PAPER, ACCENT, RED, TAU, disc, pill, pointIn, startLoop } from './loop.js'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

function drawRoverBody(x, px, py, heading, irL, irR, s = 1) {
  x.save()
  x.translate(px, py)
  x.rotate(heading)
  x.scale(s, s)
  x.fillStyle = '#385980'
  for (const sy of [-12, 7]) {
    x.fillRect(-11, sy, 9, 5)
    x.fillRect(3, sy, 9, 5)
  }
  pill(x, -14, -9, 28, 18, 5, PAPER)
  pill(x, -9, -6, 15, 12, 3, INK)
  disc(x, 12, -4.5, 2.6, irL ? ACCENT : '#7090b2')
  disc(x, 12, 4.5, 2.6, irR ? ACCENT : '#7090b2')
  x.restore()
}

function buildLineTrack() {
  const PI = Math.PI
  const line = (x0, y0, x1, y1, n = 16) =>
    Array.from({ length: n }, (_, k) => [x0 + ((x1 - x0) * (k + 1)) / n, y0 + ((y1 - y0) * (k + 1)) / n])
  const arc = (cx, cy, r, a0, a1, n = 22) =>
    Array.from({ length: n }, (_, k) => {
      const a = a0 + ((a1 - a0) * (k + 1)) / n
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    })
  const cubic = (p0, p1, p2, p3, n = 22) =>
    Array.from({ length: n }, (_, k) => {
      const t = (k + 1) / n
      const m = 1 - t
      return [
        m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
        m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
      ]
    })

  // Real course from the video: start -> right hairpins -> middle loops -> wavy S-curves -> left '+' & loops -> teardrop turnaround
  const out = [
    [0.44, 0.11],
    ...line(0.44, 0.11, 0.99, 0.11, 22),
    ...arc(0.99, 0.18, 0.07, -PI / 2, 0, 14),
    ...line(1.06, 0.18, 1.06, 0.86, 26),
    ...arc(1.12, 0.86, 0.06, PI, 0, 20),
    ...line(1.18, 0.86, 1.18, 0.15, 26),
    ...arc(1.24, 0.15, 0.06, PI, 2 * PI, 20),
    ...line(1.30, 0.15, 1.30, 0.53, 18),
    ...arc(1.24, 0.53, 0.06, 0, PI / 2, 14),
    ...line(1.24, 0.59, 0.56, 0.59, 26),
    ...arc(0.56, 0.655, 0.065, -PI / 2, -1.5 * PI, 20),
    ...line(0.56, 0.72, 0.58, 0.72, 4),
    ...arc(0.58, 0.77, 0.05, -PI / 2, 0, 14),
    ...line(0.63, 0.77, 0.63, 0.86, 8),
    ...arc(0.695, 0.86, 0.065, PI, 0, 20),
    ...line(0.76, 0.86, 0.76, 0.77, 8),
    ...arc(0.81, 0.77, 0.05, PI, 1.5 * PI, 14),
    ...line(0.81, 0.72, 0.84, 0.72, 4),
    ...arc(0.84, 0.66, 0.06, PI / 2, 0, 14),
    ...line(0.90, 0.66, 0.90, 0.27, 20),
    ...arc(0.82, 0.27, 0.08, 0, -PI, 20),
    ...arc(0.70, 0.27, 0.04, 0, PI / 2, 12),
    ...line(0.70, 0.31, 0.655, 0.31, 5),
    ...arc(0.655, 0.354, 0.044, -PI / 2, -1.5 * PI, 20),
    ...line(0.655, 0.398, 0.668, 0.398, 3),
    ...arc(0.668, 0.443, 0.045, -PI / 2, PI / 2, 20),
    ...cubic([0.668, 0.488], [0.565, 0.488], [0.565, 0.525], [0.46, 0.525], 20),
    ...line(0.46, 0.525, 0.17, 0.525, 16),
    ...arc(0.17, 0.595, 0.07, -PI / 2, -1.5 * PI, 20),
    ...arc(0.17, 0.715, 0.05, -PI / 2, 0, 14),
    ...line(0.22, 0.715, 0.22, 0.86, 10),
    ...arc(0.28, 0.86, 0.06, PI, 0, 20),
    ...line(0.34, 0.86, 0.34, 0.38, 22),
    ...arc(0.28, 0.38, 0.06, 0, -PI / 2, 14),
    ...line(0.28, 0.32, 0.15, 0.32, 10),
    ...arc(0.15, 0.235, 0.085, PI / 2, 1.5 * PI, 20),
    ...line(0.15, 0.15, 0.23, 0.15, 8),
  ]

  const teardrop = [
    ...cubic([0.23, 0.15], [0.275, 0.15], [0.285, 0.095], [0.325, 0.095], 16),
    ...arc(0.325, 0.15, 0.055, -PI / 2, PI / 2, 20),
    ...cubic([0.325, 0.205], [0.285, 0.205], [0.275, 0.15], [0.23, 0.15], 16),
  ]

  const drawPts = [...out, ...teardrop]
  const back = out.slice(0, -1).reverse()
  const lapPts = [...drawPts, ...back]

  const cum = [0]
  for (let i = 1; i < lapPts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(lapPts[i][0] - lapPts[i - 1][0], lapPts[i][1] - lapPts[i - 1][1]))
  }
  const totalLen = cum[cum.length - 1]

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const [px, py] of drawPts) {
    if (px < minX) minX = px
    if (px > maxX) maxX = px
    if (py < minY) minY = py
    if (py > maxY) maxY = py
  }

  const sampleAt = (dist) => {
    const s = clamp(dist, 0, totalLen)
    let lo = 0
    let hi = cum.length - 1
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1
      if (cum[mid] <= s) lo = mid
      else hi = mid
    }
    const span = cum[hi] - cum[lo] || 1
    const f = (s - cum[lo]) / span
    const a = lapPts[lo]
    const b = lapPts[hi]
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }

  return {
    drawPts,
    totalLen,
    bounds: { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY },
    start: [0.44, 0.11],
    sampleAt,
  }
}

const LINE_TRACK = buildLineTrack()

export function createRover(canvas, onReadout) {
  let dist = 0
  let pauseT = 0
  let err = 0
  let vErr = 0
  let lastKey = ''

  const onClick = () => {
    err += (Math.random() < 0.5 ? -1 : 1) * 12
  }
  canvas.addEventListener('click', onClick)

  const stop = startLoop(canvas, (x, w, h, dt) => {
    x.clearRect(0, 0, w, h)

    const { drawPts, totalLen, bounds, start, sampleAt } = LINE_TRACK
    const padX = Math.max(16, w * 0.055)
    const padY = Math.max(14, h * 0.075)
    const scale = Math.min((w - padX * 2) / bounds.w, (h - padY * 2) / bounds.h)
    const ox = (w - bounds.w * scale) * 0.5 - bounds.minX * scale
    const oy = (h - bounds.h * scale) * 0.5 - bounds.minY * scale
    const toX = (u) => ox + u * scale
    const toY = (v) => oy + v * scale

    const speed = totalLen / 26
    if (pauseT > 0) {
      pauseT = Math.max(0, pauseT - dt)
    } else {
      dist += dt * speed
      if (dist >= totalLen) {
        dist = 0
        pauseT = 0.45
      }
    }

    vErr += (-err * 30 - vErr * 6.8) * dt
    err = clamp(err + vErr * dt, -16, 16)

    const roadW = clamp(scale * 0.056, 9, 15)
    x.beginPath()
    drawPts.forEach(([u, v], idx) => {
      if (idx === 0) x.moveTo(toX(u), toY(v))
      else x.lineTo(toX(u), toY(v))
    })
    x.strokeStyle = '#102641'
    x.lineWidth = roadW
    x.stroke()

    x.strokeStyle = 'rgba(177,225,255,.52)'
    x.lineWidth = 2.1
    x.stroke()

    const sx = toX(start[0])
    const sy = toY(start[1])
    const barH = clamp(scale * 0.032, 5, 8)
    x.strokeStyle = ACCENT
    x.lineWidth = 2.4
    x.beginPath()
    x.moveTo(sx, sy - barH)
    x.lineTo(sx, sy + barH)
    x.stroke()
    x.fillStyle = 'rgba(130,231,255,.78)'
    x.font = `600 ${clamp(scale * 0.042, 9, 11.5)}px ui-monospace, SFMono-Regular, Menlo, monospace`
    x.textAlign = 'left'
    x.textBaseline = 'top'
    x.fillText('start', sx - 2, sy + barH + 3)

    const trailLen = Math.min(dist, totalLen * 0.065)
    if (trailLen > 0.02) {
      const steps = 22
      x.lineWidth = 3
      for (let k = 0; k < steps; k++) {
        const s0 = dist - trailLen * (1 - k / steps)
        const s1 = dist - trailLen * (1 - (k + 1) / steps)
        const [u0, v0] = sampleAt(s0)
        const [u1, v1] = sampleAt(s1)
        x.strokeStyle = `rgba(130,231,255,${((k + 1) / steps) * 0.55})`
        x.beginPath()
        x.moveTo(toX(u0), toY(v0))
        x.lineTo(toX(u1), toY(v1))
        x.stroke()
      }
    }

    const eps = 0.02
    const [bu, bv] = sampleAt(dist)
    const [pu, pv] = sampleAt(Math.max(0, dist - eps))
    const [nu, nv] = sampleAt(Math.min(totalLen, dist + eps))
    const bx = toX(bu)
    const by = toY(bv)
    let tan = Math.atan2(nv - pv, nu - pu)
    if (pauseT > 0) {
      const k = 1 - pauseT / 0.45
      tan = Math.PI * (1 - k * k * (3 - 2 * k))
    }

    const [fu, fv] = sampleAt(Math.min(totalLen, dist + 0.06))
    let curv = Math.atan2(fv - bv, fu - bu) - tan
    while (curv > Math.PI) curv -= TAU
    while (curv < -Math.PI) curv += TAU
    const sensorBias = err + curv * 6.5

    const px = bx - Math.sin(tan) * err
    const py = by + Math.cos(tan) * err
    const steer = tan - err * 0.024
    const irL = sensorBias > -3.5
    const irR = sensorBias < 3.5

    if (Math.abs(err) > 1.2) {
      x.strokeStyle = 'rgba(103,204,255,.48)'
      x.lineWidth = 1.5
      x.beginPath()
      x.moveTo(px, py)
      x.lineTo(bx, by)
      x.stroke()
    }
    const roverScale = clamp(scale / 310, 0.56, 0.78)
    drawRoverBody(x, px, py, steer, irL, irR, roverScale)

    const key = `L:${Number(irL)}${Number(irR)}`
    if (key !== lastKey) {
      lastKey = key
      onReadout({ irL, irR })
    }
  })

  return {
    destroy: () => {
      canvas.removeEventListener('click', onClick)
      stop()
    },
  }
}

const DRONES = 14
const SLOTS = 7
const CYCLE = 0.8
const LONG = 3

export function createSwarm(canvas, onSilence) {
  let drones = null
  let rotate = false
  let cycle = 0
  let clock = 0
  let shown = 0
  let pointer = null
  let led = 0
  const missed = Array.from({ length: DRONES }, () => Array(DRONES).fill(0))
  const slotOf = (i) => (i + (rotate ? (Math.floor(i / SLOTS) + 1) * cycle : 0)) % SLOTS
  const follow = (event) => {
    pointer = pointIn(canvas, event)
    led = 2.5
  }
  canvas.addEventListener('pointermove', follow)
  canvas.addEventListener('pointerdown', follow)

  const eachNeighbour = (range, visit) => {
    for (let i = 0; i < DRONES; i++) {
      for (let j = i + 1; j < DRONES; j++) {
        const near = Math.hypot(drones[i].x - drones[j].x, drones[i].y - drones[j].y) < range
        visit(i, j, near)
      }
    }
  }

  const stop = startLoop(canvas, (x, w, h, dt, t) => {
    const sky = h - 62
    const size = Math.min(11, w / 36)
    const range = w * 0.4
    drones ??= Array.from({ length: DRONES }, (_, i) => ({
      x: w * (0.3 + 0.4 * ((i * 0.618) % 1)), y: sky * (0.25 + 0.5 * ((i * 0.38) % 1)), vx: 0, vy: 0,
    }))
    led -= dt
    const goal = led > 0 && pointer
      ? pointer
      : [w * (0.5 + 0.24 * Math.sin(t * 0.5)), sky * (0.5 + 0.18 * Math.sin(t * 0.83))]
    drones.forEach((d, i) => {
      let ax = (goal[0] - d.x) * 1.6
      let ay = (goal[1] - d.y) * 1.6
      drones.forEach((o, j) => {
        if (i === j) return
        const dx = d.x - o.x
        const dy = d.y - o.y
        const gap = Math.hypot(dx, dy) || 1
        const push = Math.max(0, size * 5.4 - gap) * 26
        ax += (dx / gap) * push
        ay += (dy / gap) * push
      })
      d.vx = (d.vx + ax * dt) * Math.exp(-dt * 2.2)
      d.vy = (d.vy + ay * dt) * Math.exp(-dt * 2.2)
      d.x = clamp(d.x + d.vx * dt, size * 2, w - size * 2)
      d.y = clamp(d.y + d.vy * dt, size * 2, sky - size * 2)
    })

    clock += dt / CYCLE
    if (clock >= 1) {
      clock %= 1
      let worst = 0
      eachNeighbour(range, (i, j, near) => {
        missed[i][j] = near && slotOf(i) === slotOf(j) ? missed[i][j] + 1 : 0
        worst = Math.max(worst, missed[i][j])
      })
      cycle++
      if (worst !== shown) onSilence((shown = worst))
    }

    x.clearRect(0, 0, w, h)
    eachNeighbour(range, (i, j, near) => {
      if (!near) return
      const silent = missed[i][j] >= LONG
      x.strokeStyle = silent ? RED : 'rgba(177,225,255,.09)'
      x.lineWidth = silent ? 3 : 1
      x.beginPath()
      x.moveTo(drones[i].x, drones[i].y)
      x.lineTo(drones[j].x, drones[j].y)
      x.stroke()
    })
    const now = Math.floor(clock * SLOTS)
    drones.forEach((d, i) => {
      const talking = slotOf(i) === now
      x.strokeStyle = talking ? PAPER : '#7090b2'
      x.lineWidth = 1.6
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          x.beginPath()
          x.arc(d.x + sx * size * 0.8, d.y + sy * size * 0.8, size * 0.5, 0, TAU)
          x.stroke()
        }
      }
      disc(x, d.x, d.y, size * 0.72, talking ? PAPER : '#3c6386')
      x.fillStyle = talking ? INK : PAPER
      x.font = `700 ${size * 0.9}px sans-serif`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText(i + 1, d.x, d.y)
    })

    const cell = w / SLOTS
    for (let s = 0; s < SLOTS; s++) {
      pill(x, s * cell + 2, h - 46, cell - 4, 44, 8, s === now ? '#275985' : '#102641')
      const here = drones.map((_, i) => i).filter((i) => slotOf(i) === s)
      here.forEach((i, k) => {
        const cx = s * cell + cell / 2 + (k - (here.length - 1) / 2) * Math.min(22, cell * 0.44)
        const silent = here.some((j) => missed[Math.min(i, j)][Math.max(i, j)] >= LONG)
        disc(x, cx, h - 24, Math.min(10, cell * 0.2), silent ? RED : '#c1e8ff')
        x.fillStyle = INK
        x.font = `700 ${Math.min(11, cell * 0.22)}px sans-serif`
        x.fillText(i + 1, cx, h - 23.5)
      })
    }
  })

  return {
    setRotate: (value) => { rotate = value },
    destroy: () => {
      canvas.removeEventListener('pointermove', follow)
      canvas.removeEventListener('pointerdown', follow)
      stop()
    },
  }
}
