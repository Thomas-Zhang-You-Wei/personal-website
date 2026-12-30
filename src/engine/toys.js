import { clino, meanGravity } from './clino.js'
import { INK, PAPER, RED, TAU, disc, pill, pointIn, startLoop } from './loop.js'

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

/* ── Satellite handover ───────────────────────────────────────── */
const SATS = 5
const HISTORY = 120
const GAP = { rach: 1.1, rachless: 0.1 } // seconds without data, exaggerated to be visible

export function createHandover(canvas, onLost) {
  let phase = 0.02
  let active = 2
  let gap = 0
  let manual = 0 // while > 0 the visitor is in charge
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

/* ── Yeast ────────────────────────────────────────────────────── */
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

/* ── Gravity trail of the clinostat ───────────────────────────── */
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

/* ── Enzyme cutting PET ───────────────────────────────────────── */
const UNITS = 8
const LAYERS = [118, 104, 84, 70, 70, 84, 104, 118]

export function createPet(canvas) {
  let falling
  let cuts
  let done
  let pointer = null
  let active = 0 // seconds until the enzyme works by itself again
  const enzyme = [60, 60]
  const reset = () => {
    falling = Array(UNITS).fill(0)
    cuts = Array(UNITS - 1).fill(false)
    done = 0
  }
  reset()
  const follow = (event) => {
    pointer = pointIn(canvas, event)
    active = 3
  }
  canvas.addEventListener('pointermove', follow)
  canvas.addEventListener('pointerdown', follow)

  const ring = (x, cx, cy, r, color) => {
    x.strokeStyle = color
    x.lineWidth = r * 0.36
    x.beginPath()
    for (let k = 0; k < 6; k++) x.lineTo(cx + r * Math.sin((k * TAU) / 6), cy - r * Math.cos((k * TAU) / 6))
    x.closePath()
    x.stroke()
  }
  const tint = (i) => (i % 2 ? RED : PAPER)

  const stop = startLoop(canvas, (x, w, h, dt, t) => {
    active -= dt
    const r = Math.min(21, w / 28)
    const unit = (i) => [r * 2.6 + (i * (w - r * 4)) / UNITS, h * 0.27 + Math.sin(i * 1.25 + t * 1.3) * h * 0.07]
    const bond = (i) => unit(i).map((v, axis) => (v + unit(i + 1)[axis]) / 2)
    const next = cuts.indexOf(false)
    const byHand = active > 0 && pointer
    const goal = byHand ? pointer : next < 0 ? [w * 0.82, h * 0.55] : bond(next)
    enzyme.forEach((v, axis) => { enzyme[axis] = v + (goal[axis] - v) * Math.min(1, dt * (byHand ? 14 : 1.7)) })
    cuts.forEach((cut, i) => {
      const [bx, by] = bond(i)
      if (!cut && Math.hypot(bx - enzyme[0], by - enzyme[1]) < (byHand ? 26 : 9)) cuts[i] = true
    })
    falling.forEach((f, i) => {
      const free = (i === 0 || cuts[i - 1]) && (i === UNITS - 1 || cuts[i])
      if (free && f < 1) falling[i] = Math.min(1, f + dt * 0.75)
    })
    const printed = falling.filter((f) => f >= 1).length
    if (printed === UNITS) done += dt
    if (done > 4) reset()

    x.clearRect(0, 0, w, h)
    const bed = h - 20
    const layer = (h * 0.4) / UNITS
    pill(x, w / 2 - 100, bed, 200, 6, 3, '#5a4c49')
    for (let i = 0; i < printed; i++) pill(x, w / 2 - LAYERS[i] / 2, bed - (i + 1) * layer, LAYERS[i], layer - 2, layer / 2, tint(i))
    const nx = w / 2 + (printed < UNITS ? Math.sin(t * 5) * 34 : 96)
    const ny = bed - (Math.min(UNITS - 1, printed) + 1) * layer - 4
    x.fillStyle = '#a99a96'
    x.beginPath()
    for (const [dx, dy] of [[-12, -24], [12, -24], [12, -11], [3, 0], [-3, 0], [-12, -11]]) x.lineTo(nx + dx, ny + dy)
    x.fill()
    x.strokeStyle = '#a99a96'
    x.lineWidth = 4
    cuts.forEach((cut, i) => {
      if (cut) return
      const [a, b] = [unit(i), unit(i + 1)]
      x.beginPath()
      x.moveTo(a[0] + r * 0.9, a[1])
      x.lineTo(b[0] - r * 0.9, b[1])
      x.stroke()
    })
    falling.forEach((f, i) => {
      if (f >= 1) return
      const [ux, uy] = unit(i)
      const k = f * f
      ring(x, ux + (nx - ux) * k, uy + (ny - 26 - uy) * k, r * (1 - k * 0.7), tint(i))
    })
    const jaw = 0.32 + 0.28 * Math.sin(t * 9)
    x.save()
    x.translate(enzyme[0], enzyme[1] - 6)
    x.fillStyle = '#ffb3a1'
    x.beginPath()
    x.moveTo(0, 6)
    x.arc(0, -13, 25, Math.PI / 2 - jaw, Math.PI / 2 + jaw, true)
    x.closePath()
    x.fill()
    disc(x, -8, -20, 4, INK)
    disc(x, 8, -20, 4, INK)
    x.restore()
  })
  return () => {
    canvas.removeEventListener('pointermove', follow)
    canvas.removeEventListener('pointerdown', follow)
    stop()
  }
}
