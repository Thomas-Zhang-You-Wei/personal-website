import { useEffect, useRef, useState } from 'react'
import { createRover, createSwarm } from '../engine/toys.js'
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

export function RoverToy({ t, photo }) {
  const canvas = useRef(null)
  const toy = useRef(null)
  const [maze, setMaze] = useState(false)
  const [readout, setReadout] = useState({ mode: 'line', irL: true, irR: true, cm: 28 })

  useEffect(() => {
    toy.current = createRover(canvas.current, setReadout)
    return () => toy.current.destroy()
  }, [])

  const choose = (value) => {
    setMaze(value)
    toy.current.setMaze(value)
  }

  return (
    <div className="rover-grid">
      <figure className="toy">
        <canvas ref={canvas} role="img" aria-label={t.canvas} />
        <figcaption>
          {readout.mode === 'maze' ? t.statMaze(readout.cm) : t.statLine(readout.irL, readout.irR)}
        </figcaption>
        <div className="controls">
          <div className="segment" role="group" aria-label={t.modeLabel}>
            {[false, true].map((value) => (
              <button key={String(value)} type="button" aria-pressed={maze === value} onClick={() => choose(value)}>
                {t.modes[Number(value)]}
              </button>
            ))}
          </div>
        </div>
      </figure>
      <figure className="shot rover-hw">
        <img src={photo} alt={t.hwPhoto} width="960" height="980" loading="lazy" />
        <figcaption>{t.hwLabel}</figcaption>
      </figure>
    </div>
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
