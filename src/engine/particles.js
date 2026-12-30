import { SHAPES } from './shapes.js'
import { clino, stepClino } from './clino.js'
import { reducedMotion } from './loop.js'

const VERTEX = `
attribute vec4 a, b;          // position + motion group in the current and next shape
attribute vec2 heat;
attribute float seed;
uniform float morph, time, pointPx, aspect, yaw, pitch, scale;
uniform vec2 offset, mouse, frames;
varying float vHeat, vAlpha;
mat2 rot(float r) { float c = cos(r), s = sin(r); return mat2(c, s, -s, c); }
vec3 place(vec4 p) {
  vec3 q = p.xyz;
  if (p.w > 3.5) { q.xz = rot(time * .16) * q.xz; }
  else if (p.w > 2.5) { q.y = -1. + mod(q.y + 1. + time * (.16 + seed * .2), 1.25); }
  else if (p.w > .5) { if (p.w > 1.5) q.xz = rot(frames.y) * q.xz; q.yz = rot(frames.x) * q.yz; }
  return q;
}
void main() {
  float k = clamp(morph * 1.5 - seed * .5, 0., 1.);
  k = k * k * (3. - 2. * k);
  vec3 p = mix(place(a), place(b), k);
  p += k * (1. - k) * 2.2 * vec3(sin(seed * 91. + time), cos(seed * 57. + time * .8), sin(seed * 33. - time));
  p += .006 * vec3(sin(time + seed * 60.), cos(time * 1.1 + seed * 80.), sin(time * .9 + seed * 40.));
  p.xz = rot(yaw) * p.xz;
  p.yz = rot(pitch) * p.yz;
  float z = 4.6 - p.z;
  vec2 c = p.xy * scale * 2.1 / z * vec2(1. / aspect, 1.) + offset;
  vec2 d = (c - mouse) * vec2(aspect, 1.);
  float l = length(d);
  c += d / (l + .001) * vec2(1. / aspect, 1.) * .13 * exp(-l * l * 22.);
  gl_Position = vec4(c, 0., 1.);
  gl_PointSize = pointPx * (1.1 + 1.5 * fract(seed * 7.3)) * 4.2 / z;
  vHeat = mix(heat.x, heat.y, k);
  vAlpha = clamp((6.6 - z) * .38, .1, 1.);
}`

const FRAGMENT = `
precision mediump float;
varying float vHeat, vAlpha;
void main() {
  float o = smoothstep(.5, .12, length(gl_PointCoord - .5)) * vAlpha;
  vec3 c = mix(vec3(.93, .87, .85), vec3(1., .26, .13), smoothstep(.1, .9, vHeat));
  gl_FragColor = vec4(c * o * .78, 1.);
}`

const UNIFORMS = ['morph', 'time', 'pointPx', 'aspect', 'yaw', 'pitch', 'scale', 'offset', 'mouse', 'frames']
const smooth = (x) => x * x * (3 - 2 * x)
const clamp01 = (x) => Math.min(1, Math.max(0, x))

function build(gl, count) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const upload = (data) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    return buffer
  }
  // Shuffled so that drawing only the first part of the buffer still shows whole shapes
  const order = Uint32Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const heats = []
  const positions = SHAPES.map(({ make }) => {
    const xyzg = new Float32Array(count * 4)
    const heat = new Float32Array(count)
    order.forEach((n, i) => {
      const p = make(n / count, n)
      xyzg.set(p.slice(0, 4), i * 4)
      heat[i] = p[4]
    })
    heats.push(heat)
    return upload(xyzg)
  })
  const heatPairs = heats.slice(1).map((next, s) => {
    const pair = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      pair[i * 2] = heats[s][i]
      pair[i * 2 + 1] = next[i]
    }
    return upload(pair)
  })
  const seeds = upload(Float32Array.from({ length: count }, Math.random))

  const attribute = (name, buffer, size) => {
    const location = gl.getAttribLocation(program, name)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
  }
  attribute('seed', seeds, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(12 / 255, 10 / 255, 11 / 255, 1)
  const uniforms = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]))
  return { positions, heatPairs, attribute, uniforms }
}

// Draws the particle field and morphs it as the given sections scroll by.
// Calls onSection(index) when another section becomes current. Returns a cleanup function.
export function startParticles(canvas, sections, onSection) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  const still = reducedMotion()
  const phone = Math.min(innerWidth, innerHeight) < 600
  const count = phone ? 11000 : 22000
  let scene = gl && build(gl, count)
  let quality = 1 // drops once or twice if the device can't keep up
  let width = 0
  let height = 0
  let dpr = 1
  let holds = [] // per section: the scroll range in which its shape is fully formed
  let current = -1
  let position = null
  let last = 0
  let time = 0
  let raf = 0
  let slow = 0
  const pointer = { x: 9, y: 9, on: false }
  const eased = { x: 9, y: 9 }

  const measure = () => {
    width = innerWidth
    height = innerHeight
    // On phones the text scrolls past the shape, so it holds for the whole section
    const share = width < 860 ? 1 : 0.35
    holds = sections.map((s) => {
      const slack = Math.max(0, s.offsetHeight - height) / 2
      const centre = s.offsetTop + slack
      return [centre - slack * share, centre + slack * share]
    })
    dpr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2) * (quality < 1 ? 0.75 : 1)
    const w = Math.round(width * dpr)
    const h = Math.round(height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl?.viewport(0, 0, w, h)
    }
  }

  const progress = () => {
    let i = 0
    while (i < holds.length - 2 && scrollY >= holds[i + 1][0]) i++
    const from = holds[i][1]
    return i + clamp01((scrollY - from) / (holds[i + 1][0] - from))
  }

  const watchSpeed = (dt) => {
    if (dt > 0.2) return // a tab switch, not a slow device
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 45 && quality > 0.4) {
      quality *= 0.62
      slow = 0
      measure()
    }
  }

  const draw = (now) => {
    raf = requestAnimationFrame(draw)
    const raw = (now - last) / 1000
    const dt = Math.max(0, Math.min(0.05, raw))
    last = now
    const target = progress()
    if (Math.round(target) !== current) {
      current = Math.round(target)
      onSection(current)
    }
    if (!scene) return
    watchSpeed(raw)
    if (!still) time += dt
    if (Math.abs(target - 4) < 1) stepClino(dt)

    position = position === null || still ? target : position + (target - position) * (1 - Math.exp(-dt * 6))
    const i = Math.min(SHAPES.length - 2, Math.floor(position))
    const morph = clamp01((position - i - 0.1) / 0.8)
    const e = smooth(morph)
    const blend = (key) => SHAPES[i][key] + (SHAPES[i + 1][key] - SHAPES[i][key]) * e

    if (pointer.on && eased.x > 5) Object.assign(eased, { x: pointer.x, y: pointer.y })
    const goal = pointer.on ? pointer : { x: 9, y: 9 }
    eased.x += (goal.x - eased.x) * 0.12
    eased.y += (goal.y - eased.y) * 0.12
    const lookX = pointer.on ? eased.x : 0
    const lookY = pointer.on ? eased.y : 0

    const { positions, heatPairs, attribute, uniforms: u } = scene
    const narrow = width < 860
    attribute('a', positions[i], 4)
    attribute('b', positions[i + 1], 4)
    attribute('heat', heatPairs[i], 2)
    gl.uniform1f(u.morph, morph)
    gl.uniform1f(u.time, time)
    gl.uniform1f(u.pointPx, dpr * (narrow ? 1 : 1.15) * Math.max(0.8, height / 900))
    gl.uniform1f(u.aspect, width / height)
    gl.uniform1f(u.yaw, Math.sin(time * 0.22) * 0.45 + lookX * 0.35)
    gl.uniform1f(u.pitch, 0.2 - lookY * 0.2)
    gl.uniform1f(u.scale, blend('scale') * (narrow ? Math.min(0.62, (width / height) * 1.15) : 0.9 * Math.min(1, width / height / 1.45)))
    gl.uniform2f(u.offset, narrow ? 0 : blend('x'), narrow ? 0.4 : position < 1 ? 0.08 * (1 - e) : 0)
    gl.uniform2f(u.mouse, eased.x, eased.y)
    gl.uniform2f(u.frames, clino.outer, clino.inner)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS, 0, Math.floor(count * quality))
  }

  const onMove = (event) => {
    if (event.pointerType !== 'mouse') return
    pointer.on = true
    pointer.x = (event.clientX / width) * 2 - 1
    pointer.y = 1 - (event.clientY / height) * 2
  }
  const onLeave = () => { pointer.on = false }
  const onLost = (event) => { event.preventDefault(); scene = null }
  const onRestored = () => { scene = build(gl, count); gl.viewport(0, 0, canvas.width, canvas.height) }

  measure()
  const resize = new ResizeObserver(measure)
  resize.observe(document.documentElement)
  sections.forEach((s) => resize.observe(s))
  addEventListener('resize', measure)
  addEventListener('pointermove', onMove)
  document.documentElement.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  raf = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(raf)
    resize.disconnect()
    removeEventListener('resize', measure)
    removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
  }
}
