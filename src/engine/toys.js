import { clino, meanGravity } from './clino.js'
import { INK, PAPER, RED, TAU, disc, pill, pointIn, startLoop } from './loop.js'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

const SATS = 5
const HISTORY = 120
const GAP = { rach: 1.1, rachless: 0.1 }

export function createHandover(canvas, onLost) {
  let phase = 0.02
  let active = 2
  let gap = 0
  let manual = 0
  let rachless = true
  let lost = 0
  let shown = -1
  let flash = 0
  let clock = 0
  const history = Array(HISTORY).fill(0.9)

  const along = (i) => (((i / SATS + phase) % 1) + 1) % 1
  const signal = (u) => Math.max(0, 1 - Math.abs(u - 0.5) / 0.27)
  const handOver = () => {
    let best = -1
    let strongest = 0.05
    for (let i = 0; i < SATS; i++) {
      const u = along(i)
      if (i !== active && u < 0.56 && signal(u) > strongest) {
        strongest = signal(u)
        best = i
      }
    }
    if (best < 0) return
    active = best
    gap = rachless ? GAP.rachless : GAP.rach
    flash = 1
  }
  const byHand = () => {
    manual = 9
    handOver()
  }
  canvas.addEventListener('click', byHand)

  const drawSat = (x, size, px, py, tilt, on) => {
    x.save()
    x.translate(px, py)
    x.rotate(tilt)
    x.scale(size, size)
    x.fillStyle = on ? RED : '#8d807c'
    for (const s of [-1, 1]) for (const k of [-15, 0, 15]) x.fillRect(s * 40 + k - 6.5, -13, 13, 26)
    x.fillRect(-20, -2, 40, 4)
    pill(x, -14, -18, 28, 36, 5, on ? PAPER : '#cfc4c0')
    x.restore()
  }

  const stop = startLoop(canvas, (x, w, h, dt) => {
    phase += dt * 0.036
    manual -= dt
    gap = Math.max(0, gap - dt)
    flash = Math.max(0, flash - dt * 1.6)
    const strength = signal(along(active))
    if (manual <= 0 && (strength === 0 || (strength < 0.38 && along(active) > 0.5))) handOver()
    const rate = gap > 0 ? 0 : signal(along(active))
    if (rate < 0.03) lost += dt
    const rounded = Math.round(lost * 10) / 10
    if (rounded !== shown) onLost((shown = rounded))
    clock += dt
    if (clock > 0.06) {
      clock = 0
      history.push(rate)
      history.shift()
    }

    const ground = h - 84
    const at = (i) => {
      const angle = (along(i) - 0.5) * 1.9
      return [w / 2 + Math.sin(angle) * w * 0.66, ground - Math.cos(angle) * (ground - 38), angle * 0.6]
    }
    x.clearRect(0, 0, w, h)
    const R = w * 1.3
    disc(x, w / 2, ground + R, R, '#2a2021')
    const px = w / 2
    const [sx, sy] = at(active)
    if (rate > 0) {
      x.fillStyle = `rgba(255,90,60,${0.15 + 0.5 * rate})`
      x.beginPath()
      x.moveTo(sx - 4, sy + 10)
      x.lineTo(px + 26, ground - 20)
      x.lineTo(px - 26, ground - 20)
      x.lineTo(sx + 4, sy + 10)
      x.fill()
    } else {
      x.strokeStyle = PAPER
      x.lineWidth = 3
      x.setLineDash([3, 10])
      x.beginPath()
      x.moveTo(sx, sy + 18)
      x.lineTo(px, ground - 50)
      x.stroke()
      x.setLineDash([])
    }
    if (flash > 0) {
      x.strokeStyle = `rgba(246,239,236,${flash})`
      x.lineWidth = 3
      x.beginPath()
      x.arc(sx, sy, 32 + (1 - flash) * 36, 0, TAU)
      x.stroke()
    }
    for (let i = 0; i < SATS; i++) drawSat(x, Math.min(0.78, w / 580), ...at(i), i === active)

    pill(x, px - 18, ground - 44, 36, 60, 8, PAPER)
    pill(x, px - 14, ground - 39, 28, 48, 4, INK)
    for (let i = 0; i < 4; i++) {
      x.fillStyle = rate > i * 0.24 ? RED : '#5a4c49'
      x.fillRect(px - 11 + i * 5.8, ground + 2 - i * 6, 4, 5 + i * 6)
    }
    const bar = (w - 32) / HISTORY
    x.fillStyle = PAPER
    history.forEach((v, i) => x.fillRect(16 + i * bar, h - 12 - v * 42, Math.max(1, bar - 1), Math.max(1.5, v * 42)))
  })

  return {
    handOver: byHand,
    setRachless: (value) => { rachless = value },
    destroy: () => {
      canvas.removeEventListener('click', byHand)
      stop()
    },
  }
}

const MAX_CELLS = 120

export function createYeast(canvas, onStat) {
  let cells = []
  let w = 0
  let h = 0
  let key = ''
  const add = (x, y, r, red) => cells.push({ x, y, r, full: 11 + Math.random() * 7, red, bud: 1 + Math.random() * 2.5, angle: Math.random() * TAU })
  const seed = () => {
    cells = []
    for (let i = 0; i < 16; i++) add(w * (0.25 + Math.random() * 0.5), h * (0.25 + Math.random() * 0.5), 9, Math.random() * 0.8)
  }
  const drop = (event) => {
    const [x, y] = pointIn(canvas, event)
    for (let i = 0; i < 4 && cells.length < MAX_CELLS; i++) add(x + i * 5 - 7, y + (i % 2) * 8, 5, 0)
  }
  canvas.addEventListener('click', drop)

  const stop = startLoop(canvas, (x, width, height, dt, t) => {
    const first = !w
    w = width
    h = height
    if (first) seed()
    for (const c of [...cells]) {
      c.r += (c.full - c.r) * dt * 0.8
      c.red = Math.min(1, c.red + dt * 0.07)
      c.bud -= dt
      if (c.bud < 0 && cells.length < MAX_CELLS) {
        c.bud = 3 + Math.random() * 4
        c.angle += 2.4
        add(c.x + Math.cos(c.angle) * c.r, c.y + Math.sin(c.angle) * c.r, 2.5, c.red * 0.35)
      }
    }
    cells.forEach((p, i) => {
      p.x += Math.sin(t * 0.7 + i) * dt * 7
      p.y += Math.cos(t * 0.6 + i * 1.7) * dt * 7
      for (let j = i + 1; j < cells.length; j++) {
        const q = cells[j]
        const dx = q.x - p.x
        const dy = q.y - p.y
        const d = Math.hypot(dx, dy) || 1
        const overlap = (p.r + q.r) * 0.96 - d
        if (overlap <= 0) continue
        const f = (overlap * 0.25) / d
        p.x -= dx * f
        p.y -= dy * f
        q.x += dx * f
        q.y += dy * f
      }
      p.x = clamp(p.x, p.r, w - p.r)
      p.y = clamp(p.y, p.r, h - p.r)
    })
    x.clearRect(0, 0, w, h)
    for (const c of cells) {
      disc(x, c.x, c.y, c.r, `rgb(${250 - c.red * 5},${225 - c.red * 155},${215 - c.red * 170})`)
      disc(x, c.x + c.r * 0.2, c.y + c.r * 0.2, c.r * 0.42, `rgba(110,10,0,${0.14 + c.red * 0.4})`)
    }
    const red = Math.round((cells.reduce((sum, c) => sum + c.red, 0) / cells.length) * 100)
    if (key !== `${cells.length}/${red}`) {
      key = `${cells.length}/${red}`
      onStat({ count: cells.length, red })
    }
  })
  return {
    reset: seed,
    destroy: () => {
      canvas.removeEventListener('click', drop)
      stop()
    },
  }
}

export function createGravity(canvas, onMean) {
  let shown = ''
  let wait = 0
  return startLoop(canvas, (x, w, h, dt) => {
    const r = Math.min(w, h) / 2 - 10
    const spot = (g) => [w / 2 + (g[0] * 0.9 + g[2] * 0.43) * r, h / 2 - g[1] * r, g[2] * 0.9 - g[0] * 0.43]
    x.clearRect(0, 0, w, h)
    disc(x, w / 2, h / 2, r, '#2a2021')
    for (const g of clino.trail) {
      const [px, py, z] = spot(g)
      x.fillStyle = z > 0 ? PAPER : 'rgba(246,239,236,.28)'
      x.fillRect(px - 1, py - 1, 2, 2)
    }
    const now = clino.trail.at(-1)
    if (now) disc(x, ...spot(now).slice(0, 2), 7, RED)
    wait += dt
    const text = meanGravity().toFixed(2)
    if (wait > 0.12 && text !== shown) {
      wait = 0
      onMean((shown = text))
    }
  })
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
      x.strokeStyle = silent ? RED : 'rgba(246,239,236,.09)'
      x.lineWidth = silent ? 3 : 1
      x.beginPath()
      x.moveTo(drones[i].x, drones[i].y)
      x.lineTo(drones[j].x, drones[j].y)
      x.stroke()
    })
    const now = Math.floor(clock * SLOTS)
    drones.forEach((d, i) => {
      const talking = slotOf(i) === now
      x.strokeStyle = talking ? PAPER : '#8d807c'
      x.lineWidth = 1.6
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          x.beginPath()
          x.arc(d.x + sx * size * 0.8, d.y + sy * size * 0.8, size * 0.5, 0, TAU)
          x.stroke()
        }
      }
      disc(x, d.x, d.y, size * 0.72, talking ? PAPER : '#5a4c49')
      x.fillStyle = talking ? INK : PAPER
      x.font = `700 ${size * 0.9}px sans-serif`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText(i + 1, d.x, d.y)
    })

    const cell = w / SLOTS
    for (let s = 0; s < SLOTS; s++) {
      pill(x, s * cell + 2, h - 46, cell - 4, 44, 8, s === now ? '#4a3a38' : '#2a2021')
      const here = drones.map((_, i) => i).filter((i) => slotOf(i) === s)
      here.forEach((i, k) => {
        const cx = s * cell + cell / 2 + (k - (here.length - 1) / 2) * Math.min(22, cell * 0.44)
        const silent = here.some((j) => missed[Math.min(i, j)][Math.max(i, j)] >= LONG)
        disc(x, cx, h - 24, Math.min(10, cell * 0.2), silent ? RED : '#cfc4c0')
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
