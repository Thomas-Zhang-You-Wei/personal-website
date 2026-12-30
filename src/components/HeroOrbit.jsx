import { useEffect, useRef } from 'react'
import { RAIL } from '../content.jsx'
import { reducedMotion } from '../engine/loop.js'

const CHAPTERS = ['uav', 'award', 'bioreactor', 'clinostat', 'journal', 'rover', 'life']

const GLYPHS = {
  uav: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m7.5 7.5 9 9m0-9-9 9" />
      <circle cx="6" cy="6" r="2.7" />
      <circle cx="18" cy="6" r="2.7" />
      <circle cx="6" cy="18" r="2.7" />
      <circle cx="18" cy="18" r="2.7" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  award: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.5 5h9v5.2a4.5 4.5 0 0 1-9 0V5Z" />
      <path d="M7.5 6.8H5a2.3 2.3 0 0 0 0 4.6h2.5M16.5 6.8H19a2.3 2.3 0 0 1 0 4.6h-2.5" />
      <path d="M12 14.7V18.5M8.5 19h7" />
    </svg>
  ),
  bioreactor: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 3.5v3M14.5 3.5v3M7 6.5h10v2.3H7z" />
      <path d="M8 8.8h8v9.4a2.2 2.2 0 0 1-2.2 2.3h-3.6A2.2 2.2 0 0 1 8 18.2V8.8Z" />
      <path d="M8 14.3c1.6-.9 3.2.9 4.8 0 1.1-.6 2.1-.4 3.2.2" />
    </svg>
  ),
  clinostat: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(14 12 12)" />
      <rect x="7.8" y="7.8" width="8.4" height="8.4" rx="1.4" transform="rotate(-18 12 12)" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  ),
  journal: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="12" r="4.2" />
      <circle cx="16" cy="12" r="4.2" />
      <path d="M10.4 8.6a4.2 4.2 0 0 1 3.2 0M13.6 15.4a4.2 4.2 0 0 1-3.2 0" />
    </svg>
  ),
  rover: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="7.5" width="12" height="11" rx="2.5" />
      <path d="M4 10v3.5M4 15.5V18M20 10v3.5M20 15.5V18" />
      <circle cx="9.6" cy="10.8" r="1.1" />
      <circle cx="14.4" cy="10.8" r="1.1" />
      <path d="M9.5 4.8a4.2 4.2 0 0 1 5 0" />
    </svg>
  ),
  life: (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform="rotate(-32 12 12)">
        <path d="M8.5 12h7" />
        <rect x="6" y="7.8" width="2.4" height="8.4" rx=".8" />
        <rect x="3.5" y="9.2" width="2.1" height="5.6" rx=".7" />
        <rect x="15.6" y="7.8" width="2.4" height="8.4" rx=".8" />
        <rect x="18.4" y="9.2" width="2.1" height="5.6" rx=".7" />
      </g>
    </svg>
  ),
}

export function HeroOrbit({ t }) {
  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const ringRef = useRef(null)
  const itemsRef = useRef([])
  const pausedRef = useRef(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const stage = stageRef.current
    const ring = ringRef.current
    if (!wrap || !stage || !ring) return

    const still = reducedMotion()
    let angle = -Math.PI / 2 + 0.14
    let cx = 0
    let cy = 0
    let rx = 0
    let ry = 0
    let raf = 0
    let last = performance.now()
    let active = true

    const layout = () => {
      const w = innerWidth
      const h = innerHeight
      const narrow = w < 860
      cx = (0.5 + (narrow ? 0 : 0.44) * 0.5) * w
      cy = (0.5 - (narrow ? 0.4 : 0.08) * 0.5) * h
      const uScale = 1.2 * (narrow ? Math.min(0.62, (w / h) * 1.15) : 0.9 * Math.min(1, w / h / 1.45))
      const sphereR = (uScale * 2.1 / 4.6) * (h / 2)
      const base = narrow
        ? Math.min(sphereR * 1.26, cx - 32, w - 42 - cx, cy - 88)
        : Math.min(sphereR * 1.34, cx - 610, w - 142 - cx, cy - 114, h - 76 - cy)
      const r = Math.max(narrow ? 112 : 172, base)
      rx = r
      ry = r

      stage.style.left = `${cx.toFixed(1)}px`
      stage.style.top = `${cy.toFixed(1)}px`
      ring.style.width = `${(rx * 2).toFixed(1)}px`
      ring.style.height = `${(ry * 2).toFixed(1)}px`
    }

    const place = () => {
      const step = (Math.PI * 2) / CHAPTERS.length
      itemsRef.current.forEach((el, idx) => {
        if (!el) return
        const a = angle + idx * step
        const x = Math.cos(a) * rx
        const y = Math.sin(a) * ry
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
      })
    }

    const syncScroll = () => {
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.48)))
      const fade = (1 - p) ** 1.45
      const zoom = 1 + p * 0.42
      const visible = p < 0.98
      wrap.style.opacity = visible ? fade.toFixed(3) : '0'
      wrap.style.visibility = visible ? 'visible' : 'hidden'
      wrap.dataset.interactive = p < 0.35 ? '1' : '0'
      stage.style.transform = `scale(${zoom.toFixed(3)})`

      const shouldRun = visible && !still
      if (shouldRun && !active) {
        active = true
        last = performance.now()
        raf = requestAnimationFrame(tick)
      } else if (!shouldRun && active) {
        active = false
        cancelAnimationFrame(raf)
      }
    }

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      if (!pausedRef.current) {
        angle += dt * 0.045
        place()
      }
      if (active) raf = requestAnimationFrame(tick)
    }

    const onResize = () => {
      layout()
      place()
      syncScroll()
    }

    layout()
    place()
    active = false
    syncScroll()

    addEventListener('resize', onResize)
    addEventListener('scroll', syncScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', onResize)
      removeEventListener('scroll', syncScroll)
    }
  }, [])

  const pause = () => { pausedRef.current = true }
  const resume = () => { pausedRef.current = false }

  return (
    <nav ref={wrapRef} className="hero-orbit" aria-label={t.orbitLabel} data-interactive="1">
      <div ref={stageRef} className="orbit-stage">
        <svg ref={ringRef} className="orbit-ring" viewBox="-100 -100 200 200" aria-hidden="true">
          <circle cx="0" cy="0" r="99" fill="none" stroke="rgba(210, 237, 255, 0.14)" strokeWidth="0.7" strokeDasharray="2.5 5.5" />
          <circle cx="0" cy="0" r="91" fill="none" stroke="rgba(103, 204, 255, 0.12)" strokeWidth="0.5" />
        </svg>
        {CHAPTERS.map((id, idx) => (
          <a
            key={id}
            ref={(el) => { itemsRef.current[idx] = el }}
            className="orbit-node"
            href={`#${id}`}
            aria-label={t[id].names}
            title={t[id].names}
            onPointerEnter={pause}
            onPointerLeave={resume}
            onFocus={pause}
            onBlur={resume}
          >
            <span className="orbit-icon">{GLYPHS[id]}</span>
            <span className="orbit-lbl" lang="en" aria-hidden="true">{RAIL[id]}</span>
          </a>
        ))}
      </div>
    </nav>
  )
}
