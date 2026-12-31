import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRover, createSwarm } from '../engine/toys.js'
import { reducedMotion } from '../engine/loop.js'

const EXPAND_ICON = (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
)

const CLOSE_ICON = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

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

function usePlayInView(ref, enabled, threshold = 0.25) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, enabled, threshold])
}

export function AutoVideo({ src, label }) {
  const ref = useRef(null)
  const still = reducedMotion()
  usePlayInView(ref, !still, 0.25)

  return (
    <video
      ref={ref}
      src={src}
      aria-label={label}
      controls={still}
      loop
      muted
      playsInline
      preload="metadata"
    />
  )
}

export function RoverToy({ t, photo }) {
  const canvas = useRef(null)
  const toy = useRef(null)
  const inlineVid = useRef(null)
  const modalVid = useRef(null)
  const closeBtn = useRef(null)
  const lastFocus = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [readout, setReadout] = useState({ irL: true, irR: true })
  const still = reducedMotion()
  const videoSrc = `${import.meta.env.BASE_URL}rover-demo.mp4`
  const posterSrc = `${import.meta.env.BASE_URL}rover-poster.jpg`

  useEffect(() => {
    toy.current = createRover(canvas.current, setReadout)
    return () => toy.current.destroy()
  }, [])

  usePlayInView(inlineVid, !still && !expanded, 0.25)

  useEffect(() => {
    if (!expanded) return
    lastFocus.current = document.activeElement
    const prev = inlineVid.current
    const full = modalVid.current
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (prev) prev.pause()
    if (full) {
      if (prev && Number.isFinite(prev.currentTime)) full.currentTime = prev.currentTime
      full.play().catch(() => {
        full.muted = true
        full.play().catch(() => {})
      })
    }
    const raf = requestAnimationFrame(() => closeBtn.current?.focus())
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setExpanded(false)
      } else if (e.key === 'Tab' && closeBtn.current && full) {
        if (document.activeElement === closeBtn.current && e.shiftKey) {
          e.preventDefault()
          full.focus()
        } else if (document.activeElement === full && !e.shiftKey) {
          e.preventDefault()
          closeBtn.current.focus()
        }
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (prev && full && Number.isFinite(full.currentTime)) prev.currentTime = full.currentTime
      if (lastFocus.current instanceof HTMLElement) {
        lastFocus.current.focus()
        lastFocus.current = null
      }
    }
  }, [expanded])

  return (
    <>
      <div className="rover-grid">
        <figure className="toy">
          <canvas ref={canvas} role="img" aria-label={t.canvas} />
          <figcaption>{t.statLine(readout.irL, readout.irR)}</figcaption>
        </figure>
        <figure className="shot rover-video">
          <video
            ref={inlineVid}
            src={videoSrc}
            poster={posterSrc}
            aria-label={t.video}
            muted
            loop
            controls={still}
            playsInline
            preload="metadata"
            onClick={() => setExpanded(true)}
          />
          <button
            type="button"
            className="vid-expand"
            onClick={() => setExpanded(true)}
            aria-label={t.expand}
          >
            {EXPAND_ICON}
            {t.expand}
          </button>
        </figure>
        <figure className="shot rover-hw">
          <img src={photo} alt={t.hwPhoto} width="960" height="980" loading="lazy" />
          <figcaption>{t.hwLabel}</figcaption>
        </figure>
      </div>

      {expanded && createPortal(
        <div
          className="vid-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.video}
          onClick={(e) => { if (e.target === e.currentTarget) setExpanded(false) }}
        >
          <div className="vid-lightbox-box">
            <button
              ref={closeBtn}
              type="button"
              className="vid-lightbox-close"
              onClick={() => setExpanded(false)}
              aria-label={t.closeVideo}
            >
              {CLOSE_ICON}
            </button>
            <video
              ref={modalVid}
              src={videoSrc}
              poster={posterSrc}
              aria-label={t.video}
              controls
              loop
              playsInline
            />
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

export function JournalStage({ t, repoUrl }) {
  const video = useRef(null)
  const [muted, setMuted] = useState(true)

  usePlayInView(video, !reducedMotion(), 0.35)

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
        {t.tag && <p className="tag">{t.tag}</p>}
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
