import { INK, PAPER, ACCENT, RED, TAU, disc, pill, pointIn, startLoop } from './loop.js'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const MAZE_WALLS = [
  [0.06, 0.08, 0.94, 0.08],
  [0.94, 0.08, 0.94, 0.92],
  [0.94, 0.92, 0.06, 0.92],
  [0.06, 0.92, 0.06, 0.08],
  [0.06, 0.5, 0.36, 0.5],
  [0.36, 0.28, 0.36, 0.72],
  [0.36, 0.28, 0.7, 0.28],
  [0.54, 0.5, 0.94, 0.5],
  [0.54, 0.5, 0.54, 0.72],
  [0.54, 0.72, 0.76, 0.72],
]

const MAZE_PATH = [
  [0.2, 0.28],
  [0.2, 0.18],
  [0.82, 0.18],
  [0.82, 0.39],
  [0.45, 0.39],
  [0.45, 0.82],
  [0.85, 0.82],
  [0.85, 0.61],
  [0.64, 0.61],
  [0.64, 0.82],
  [0.2, 0.82],
  [0.2, 0.66],
]

function rayHit(ox, oy, dx, dy, walls) {
  let best = 1e6
  for (const [x1, y1, x2, y2] of walls) {
    const sx = x2 - x1
    const sy = y2 - y1
    const den = dx * sy - dy * sx
    if (Math.abs(den) < 1e-6) continue
    const qx = x1 - ox
    const qy = y1 - oy
    const t = (qx * sy - qy * sx) / den
    const u = (qx * dy - qy * dx) / den
    if (t > 0 && u >= 0 && u <= 1 && t < best) best = t
  }
  return best
}

function drawRoverBody(x, px, py, heading, irL, irR) {
  x.save()
  x.translate(px, py)
  x.rotate(heading)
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

export function createRover(canvas, onReadout) {
  let maze = false
  let tLine = 0
  let err = 0
  let vErr = 0
  let seg = 0
  let segT = 0
  let heading = 0
  let lastKey = ''

  const onClick = () => {
    if (maze) {
      seg = 0
      segT = 0
    } else {
      err += (Math.random() < 0.5 ? -1 : 1) * 16
    }
  }
  canvas.addEventListener('click', onClick)

  const trackAt = (t, w, h) => {
    const cx = w * 0.5
    const cy = h * 0.5
    const rx = w * 0.37
    const ry = h * 0.34
    const x = cx + rx * Math.cos(t) + rx * 0.14 * Math.cos(t * 3)
    const y = cy + ry * Math.sin(t) - ry * 0.08 * Math.sin(t * 2)
    return [x, y]
  }

  const stop = startLoop(canvas, (x, w, h, dt) => {
    x.clearRect(0, 0, w, h)

    if (!maze) {
      tLine = (tLine + dt * 0.72) % TAU
      vErr += (-err * 28 - vErr * 6.5) * dt
      err = clamp(err + vErr * dt, -22, 22)

      x.strokeStyle = '#102641'
      x.lineWidth = 22
      x.beginPath()
      for (let i = 0; i <= 120; i++) {
        const [tx, ty] = trackAt((i / 120) * TAU, w, h)
        if (i === 0) x.moveTo(tx, ty)
        else x.lineTo(tx, ty)
      }
      x.closePath()
      x.stroke()

      x.strokeStyle = 'rgba(177,225,255,.52)'
      x.lineWidth = 2.5
      x.stroke()

      const [bx, by] = trackAt(tLine, w, h)
      const [nx, ny] = trackAt(tLine + 0.02, w, h)
      const tan = Math.atan2(ny - by, nx - bx)
      const px = bx - Math.sin(tan) * err
      const py = by + Math.cos(tan) * err
      const steer = tan - err * 0.022
      const irL = err > -5
      const irR = err < 5

      if (irL || irR) {
        x.strokeStyle = 'rgba(103,204,255,.45)'
        x.lineWidth = 1.6
        x.beginPath()
        x.moveTo(px, py)
        x.lineTo(bx, by)
        x.stroke()
      }
      drawRoverBody(x, px, py, steer, irL, irR)

      const key = `L:${Number(irL)}${Number(irR)}`
      if (key !== lastKey) {
        lastKey = key
        onReadout({ mode: 'line', irL, irR })
      }
      return
    }

    const walls = MAZE_WALLS.map(([x1, y1, x2, y2]) => [x1 * w, y1 * h, x2 * w, y2 * h])
    x.strokeStyle = 'rgba(177,225,255,.34)'
    x.lineWidth = 3
    x.beginPath()
    for (const [x1, y1, x2, y2] of walls) {
      x.moveTo(x1, y1)
      x.lineTo(x2, y2)
    }
    x.stroke()

    const pts = MAZE_PATH.map(([px, py]) => [px * w, py * h])
    const a = pts[seg]
    const b = pts[(seg + 1) % pts.length]
    const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    segT += (dt * Math.min(w, h) * 0.34) / segLen
    if (segT >= 1) {
      segT -= 1
      seg = (seg + 1) % pts.length
    }
    const p0 = pts[seg]
    const p1 = pts[(seg + 1) % pts.length]
    const rx = p0[0] + (p1[0] - p0[0]) * segT
    const ry = p0[1] + (p1[1] - p0[1]) * segT
    const targetAng = Math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    let diff = targetAng - heading
    while (diff > Math.PI) diff -= TAU
    while (diff < -Math.PI) diff += TAU
    heading += diff * Math.min(1, dt * 10)

    const rays = [-0.36, 0, 0.36]
    let frontDist = 0
    rays.forEach((off, idx) => {
      const ang = heading + off
      const dx = Math.cos(ang)
      const dy = Math.sin(ang)
      const d = Math.min(w * 0.55, rayHit(rx, ry, dx, dy, walls))
      if (idx === 1) frontDist = d
      const hx = rx + dx * d
      const hy = ry + dy * d
      x.strokeStyle = idx === 1 ? 'rgba(103,204,255,.82)' : 'rgba(103,204,255,.28)'
      x.lineWidth = idx === 1 ? 2 : 1.2
      x.beginPath()
      x.moveTo(rx, ry)
      x.lineTo(hx, hy)
      x.stroke()
      disc(x, hx, hy, idx === 1 ? 3.5 : 2.2, ACCENT)
    })

    x.strokeStyle = 'rgba(103,204,255,.3)'
    x.lineWidth = 1.2
    for (const r of [24, 42]) {
      if (r < frontDist) {
        x.beginPath()
        x.arc(rx, ry, r, heading - 0.38, heading + 0.38)
        x.stroke()
      }
    }

    drawRoverBody(x, rx, ry, heading, true, true)
    const cm = Math.max(6, Math.round((frontDist / Math.max(w, 1)) * 120))
    const key = `M:${cm}`
    if (key !== lastKey) {
      lastKey = key
      onReadout({ mode: 'maze', cm })
    }
  })

  return {
    setMaze: (value) => {
      maze = value
      lastKey = ''
    },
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
