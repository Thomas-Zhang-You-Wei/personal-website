export const clino = { outer: 0.5, inner: 0.3, outerSpeed: 1.9, innerSpeed: 3 }

export function stepClino(dt) {
  if (dt <= 0) return
  clino.outer += clino.outerSpeed * dt
  clino.inner += clino.innerSpeed * dt
}
