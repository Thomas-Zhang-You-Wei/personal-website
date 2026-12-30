// Shared state of the clinostat: the sliders set the speeds, the particle field
// turns with the angles, and the gravity toy reads the result.
export const clino = { outer: 0.5, inner: 0.3, outerSpeed: 1.9, innerSpeed: 3, sum: [0, 0, 0], samples: 0, trail: [] }

const STEPS = 6
const TRAIL = 1100

export function setClinoSpeed(outerSpeed, innerSpeed) {
  Object.assign(clino, { outerSpeed, innerSpeed, sum: [0, 0, 0], samples: 0, trail: [] })
}

export function stepClino(dt) {
  if (dt <= 0) return
  for (let k = 0; k < STEPS; k++) {
    clino.outer += (clino.outerSpeed * dt) / STEPS
    clino.inner += (clino.innerSpeed * dt) / STEPS
    // Direction of gravity as seen from the sample
    const g = [
      Math.sin(clino.outer) * Math.sin(clino.inner),
      -Math.cos(clino.outer),
      Math.sin(clino.outer) * Math.cos(clino.inner),
    ]
    g.forEach((v, axis) => { clino.sum[axis] += v })
    clino.samples++
    if (k % 2 === 0) clino.trail.push(g)
  }
  if (clino.trail.length > TRAIL) clino.trail.splice(0, clino.trail.length - TRAIL)
}

export const meanGravity = () => (clino.samples ? Math.hypot(...clino.sum) / clino.samples : 1)
