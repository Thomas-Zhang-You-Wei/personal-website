import { useEffect, useRef } from 'react'
import heroPortrait from '../assets/hero-portrait.jpg'
import podcastPhoto from '../assets/runspace-podcast.jpg'
import spaceCanaryPhoto from '../assets/space-canary-hw.jpg'
import runspacePhoto from '../assets/runspace.jpg'
import pastaShrimpPhoto from '../assets/pasta-shrimp.jpg'
import roverPhoto from '../assets/rover-hw.jpg'
import labPhoto from '../assets/lab-astaxanthin.jpg'
import { RAIL } from '../content.jsx'
import { reducedMotion } from '../engine/loop.js'

const CARDS = [
  { key: 'canary', id: 'award', img: spaceCanaryPhoto, label: 'Space Canary', tilt: '5deg', pos: '50% 48%' },
  { key: 'runspace', id: 'award', img: runspacePhoto, label: 'RunSpace', tilt: '-3.5deg', pos: '50% 40%' },
  { key: 'life', id: 'life', img: pastaShrimpPhoto, label: RAIL.life, tilt: '6deg', pos: '50% 50%' },
  { key: 'rover', id: 'rover', img: roverPhoto, label: RAIL.rover, tilt: '-6deg', pos: '50% 52%' },
  { key: 'lab', id: 'bioreactor', img: labPhoto, label: RAIL.bioreactor, tilt: '-3.5deg', pos: '50% 62%' },
  { key: 'podcast', id: 'award', img: podcastPhoto, label: 'Podcast', tilt: '4.5deg', pos: '50% 45%' },
]

export function HeroOrbit({ t }) {
  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const coreRef = useRef(null)
  const ringRef = useRef(null)
  const itemsRef = useRef([])
  const pausedRef = useRef(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const stage = stageRef.current
    const core = coreRef.current
    const ring = ringRef.current
    if (!wrap || !stage || !core || !ring) return

    const still = reducedMotion()
    let angle = -Math.PI / 3
    let cx = 0
    let cy = 0
    let rx = 0
    let ry = 0
    let raf = 0
    let last = performance.now()
    let active = true
    let wasHidden = false

    const layout = () => {
      const w = innerWidth
      const h = innerHeight
      const narrow = w < 860
      cx = (0.5 + (narrow ? 0 : 0.44) * 0.5) * w
      cy = (0.5 - (narrow ? 0.4 : 0.08) * 0.5) * h
      const uScale = 1.2 * (narrow ? Math.min(0.62, (w / h) * 1.15) : 0.9 * Math.min(1, w / h / 1.45))
      const sphereR = (uScale * 2.1 / 4.6) * (h / 2)
      const coreD = sphereR * (narrow ? 1.42 : 1.48)
      const base = narrow
        ? Math.min(sphereR * 1.38, cx - 44, w - 54 - cx, cy - 92)
        : Math.min(sphereR * 1.42, cx - 645, w - 165 - cx, cy - 112, h - 82 - cy)
      const r = Math.max(narrow ? 118 : 190, base)
      rx = r * (narrow ? 1.04 : 1.05)
      ry = r * (narrow ? 1.02 : 1.08)

      stage.style.left = `${cx.toFixed(1)}px`
      stage.style.top = `${cy.toFixed(1)}px`
      core.style.width = `${coreD.toFixed(1)}px`
      core.style.height = `${coreD.toFixed(1)}px`
      ring.style.width = `${(rx * 2.04).toFixed(1)}px`
      ring.style.height = `${(ry * 2.04).toFixed(1)}px`
    }

    const place = () => {
      const step = (Math.PI * 2) / CARDS.length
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
      const visible = p < 0.98
      if (!visible && wasHidden) return
      wasHidden = !visible
      const fade = (1 - p) ** 1.45
      const zoom = 1 + p * 0.42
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
        angle += dt * 0.036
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
        <svg ref={ringRef} className="orbit-ring" viewBox="-110 -110 220 220" aria-hidden="true">
          <circle cx="0" cy="0" r="98" fill="none" stroke="rgba(188, 226, 255, 0.14)" strokeWidth="0.65" strokeDasharray="2 5" />
          <ellipse cx="0" cy="0" rx="104" ry="74" transform="rotate(-18)" fill="none" stroke="rgba(130, 231, 255, 0.12)" strokeWidth="0.55" />
          <ellipse cx="0" cy="0" rx="104" ry="70" transform="rotate(24)" fill="none" stroke="rgba(188, 226, 255, 0.09)" strokeWidth="0.5" />
        </svg>
        <div ref={coreRef} className="orbit-core">
          <img src={heroPortrait} alt={t.about.photo} width="776" height="960" />
        </div>
        {CARDS.map((card, idx) => (
          <a
            key={card.key}
            ref={(el) => { itemsRef.current[idx] = el }}
            className="orbit-node"
            href={`#${card.id}`}
            style={{ '--tilt': card.tilt }}
            aria-label={`${card.label}: ${t[card.id].names}`}
            title={t[card.id].names}
            onPointerEnter={pause}
            onPointerLeave={resume}
            onFocus={pause}
            onBlur={resume}
          >
            <span className="orbit-thumb">
              <img src={card.img} alt="" style={{ objectPosition: card.pos }} loading="eager" />
            </span>
            <span className="orbit-lbl" lang="en" aria-hidden="true">{card.label}</span>
          </a>
        ))}
      </div>
    </nav>
  )
}
