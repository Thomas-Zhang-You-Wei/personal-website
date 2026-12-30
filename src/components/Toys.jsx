import { useEffect, useRef, useState } from 'react'
import { createGravity, createHandover, createSwarm } from '../engine/toys.js'
import { setClinoSpeed } from '../engine/clino.js'
import { reducedMotion } from '../engine/loop.js'

export function SwarmToy({ t }) {
  const canvas = useRef(null)
  const toy = useRef(null)
  const [silence, setSilence] = useState(0)
  const [rotate, setRotate] = useState(false)

  useEffect(() => {
    toy.current = createSwarm(canvas.current, setSilence)
    return () => toy.current.destroy()
  }, [])

  const choose = (value) => {
    setRotate(value)
    toy.current.setRotate(value)
  }

  return (
    <figure className="toy">
      <canvas ref={canvas} role="img" aria-label={t.canvas} className="tall" />
      <figcaption>{t.stat(silence)}</figcaption>
      <div className="controls">
        <div className="segment" role="group" aria-label={t.modeLabel}>
          {[false, true].map((value) => (
            <button key={String(value)} type="button" aria-pressed={rotate === value} onClick={() => choose(value)}>
              {t.modes[Number(value)]}
            </button>
          ))}
        </div>
      </div>
    </figure>
  )
}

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

export function JournalStage({ t, repoUrl }) {
  const video = useRef(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const el = video.current
    if (!el || reducedMotion()) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const toggleSound = () => {
    const el = video.current
    if (!el) return
    if (el.muted) {
      el.muted = false
      el.currentTime = 0
      el.play().catch(() => {})
      setMuted(false)
    } else {
      el.muted = true
      setMuted(true)
    }
  }

  return (
    <div className="journal-stage">
      <div className="stage-media">
        <video
          ref={video}
          src={`${import.meta.env.BASE_URL}journal-demo.mp4`}
          poster={`${import.meta.env.BASE_URL}journal-poster.jpg`}
          aria-label={t.video}
          muted
          loop
          controls
          playsInline
          preload="metadata"
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        />
      </div>
      <div className="stage-copy">
        <p className="tag">{t.tag}</p>
        <h2>{t.title}</h2>
        <p>{t.body}</p>
        <p className="links">
          <a href={repoUrl} target="_blank" rel="noreferrer">{t.repo}</a>
          <button type="button" onClick={toggleSound}>{muted ? t.unmute : t.mute}</button>
        </p>
      </div>
    </div>
  )
}

const MAX_SPEED = 4.2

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
