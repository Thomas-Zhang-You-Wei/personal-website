import { useEffect, useRef, useState } from 'react'
import { createGravity, createHandover, createPet, createYeast } from '../engine/toys.js'
import { setClinoSpeed } from '../engine/clino.js'

export function HandoverToy({ t }) {
  const canvas = useRef(null)
  const toy = useRef(null)
  const [lost, setLost] = useState(0)
  const [rachless, setRachless] = useState(true)

  useEffect(() => {
    toy.current = createHandover(canvas.current, setLost)
    return () => toy.current.destroy()
  }, [])

  const choose = (value) => {
    setRachless(value)
    toy.current.setRachless(value)
  }

  return (
    <figure className="toy">
      <canvas ref={canvas} role="img" aria-label={t.canvas} />
      <figcaption>{t.lost(lost.toFixed(1))}</figcaption>
      <div className="controls">
        <button type="button" onClick={() => toy.current.handOver()}>{t.action}</button>
        <div className="segment" role="group" aria-label={t.modeLabel}>
          {[false, true].map((value) => (
            <button key={String(value)} type="button" aria-pressed={rachless === value} onClick={() => choose(value)}>
              {t.modes[Number(value)]}
            </button>
          ))}
        </div>
      </div>
    </figure>
  )
}

export function YeastToy({ t }) {
  const canvas = useRef(null)
  const toy = useRef(null)
  const [stat, setStat] = useState({ count: 16, red: 40 })

  useEffect(() => {
    toy.current = createYeast(canvas.current, setStat)
    return () => toy.current.destroy()
  }, [])

  return (
    <figure className="toy">
      <canvas ref={canvas} role="img" aria-label={t.canvas} className="short" />
      <div className="controls spread">
        <figcaption>{t.stat(stat.count, stat.red)}</figcaption>
        <button type="button" onClick={() => toy.current.reset()}>{t.action}</button>
      </div>
    </figure>
  )
}

export function PetToy({ t }) {
  const canvas = useRef(null)
  useEffect(() => createPet(canvas.current), [])
  return (
    <figure className="toy">
      <canvas ref={canvas} role="img" aria-label={t.canvas} />
      <figcaption>{t.hint}</figcaption>
    </figure>
  )
}

const MAX_SPEED = 4.2 // radians per second at the end of the slider

export function ClinostatToy({ t }) {
  const canvas = useRef(null)
  const [mean, setMean] = useState('1.00')
  const [speed, setSpeed] = useState({ outer: 46, inner: 71 })

  useEffect(() => createGravity(canvas.current, setMean), [])
  useEffect(() => {
    setClinoSpeed((speed.outer / 100) * MAX_SPEED, (speed.inner / 100) * MAX_SPEED)
  }, [speed])

  return (
    <figure className="toy gravity">
      <canvas ref={canvas} role="img" aria-label={t.canvas} />
      <p><output>{mean}<small> g</small></output>{t.mean}</p>
      <div className="sliders">
        {['outer', 'inner'].map((axis) => (
          <label key={axis}>
            {t[axis]}
            <input type="range" min="0" max="100" value={speed[axis]}
              onChange={(e) => setSpeed({ ...speed, [axis]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <figcaption>{t.hint}</figcaption>
    </figure>
  )
}
