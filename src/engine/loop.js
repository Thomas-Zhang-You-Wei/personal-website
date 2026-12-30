export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const INK = '#030914'
export const PAPER = '#f0f8ff'
export const ACCENT = '#82e7ff'
export const RED = '#ff5a3c'
export const TAU = Math.PI * 2

export function disc(x, cx, cy, r, color) {
  x.fillStyle = color
  x.beginPath()
  x.arc(cx, cy, r, 0, TAU)
  x.fill()
}

export function pill(x, left, top, w, h, r, color) {
  x.fillStyle = color
  x.beginPath()
  x.roundRect(left, top, w, h, r)
  x.fill()
}

export const pointIn = (canvas, event) => {
  const box = canvas.getBoundingClientRect()
  return [event.clientX - box.left, event.clientY - box.top]
}

export function startLoop(canvas, step) {
  const x = canvas.getContext('2d')
  const speed = reducedMotion() ? 0.35 : 1
  let running = false
  let raf = 0
  let last = 0
  let w = 0
  let h = 0

  const frame = (now) => {
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000))
    last = now
    if (w && h) step(x, w, h, dt * speed, now / 1000)
    raf = requestAnimationFrame(frame)
  }
  const resize = new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    x.setTransform(dpr, 0, 0, dpr, 0, 0)
    x.lineCap = x.lineJoin = 'round'
  })
  resize.observe(canvas)
  const visible = new IntersectionObserver((entries) => {
    const entry = entries.at(-1)
    if (entry.isIntersecting === running) return
    running = entry.isIntersecting
    cancelAnimationFrame(raf)
    if (running) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  })
  visible.observe(canvas)
  return () => {
    cancelAnimationFrame(raf)
    resize.disconnect()
    visible.disconnect()
  }
}
