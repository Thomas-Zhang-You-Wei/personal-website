import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { reducedMotion } from '../engine/loop.js'

const SERIES = [
  {
    id: 'pio01thomas',
    color: '#82e7ff',
    points: [
      [0.00, 1.030], [0.06, 1.036], [0.14, 1.036], [0.20, 1.041], [0.26, 1.035], [0.31, 1.012],
      [0.35, 0.960], [0.39, 0.895], [0.43, 0.805], [0.47, 0.725], [0.51, 0.652], [0.56, 0.652],
      [0.60, 0.725], [0.64, 0.790], [0.68, 0.822], [0.76, 0.816], [0.90, 0.819], [1.10, 0.827],
      [1.35, 0.840], [1.60, 0.852], [1.90, 0.865], [2.25, 0.880], [2.60, 0.895], [3.00, 0.910],
      [3.40, 0.925], [3.85, 0.939], [4.30, 0.951], [4.75, 0.961], [5.20, 0.971], [5.55, 0.979],
      [5.66, 0.982], [5.69, 0.895], [5.72, 0.971], [6.05, 0.976], [6.40, 0.981], [6.62, 0.983],
      [6.65, 0.971], [7.00, 0.974], [7.30, 0.976], [7.50, 0.976],
    ],
  },
  {
    id: 'pio02thomas',
    color: '#2dd4bf',
    points: [
      [0.04, 0.974], [0.09, 0.960], [0.14, 0.928], [0.24, 0.928], [0.29, 0.845], [0.34, 0.745],
      [0.39, 0.620], [0.44, 0.510], [0.49, 0.415], [0.54, 0.332], [0.60, 0.335], [0.65, 0.440],
      [0.70, 0.560], [0.75, 0.652], [0.85, 0.656], [1.05, 0.672], [1.30, 0.692], [1.60, 0.710],
      [1.90, 0.724], [2.16, 0.735], [2.20, 0.762], [2.24, 0.738], [2.60, 0.752], [3.00, 0.768],
      [3.40, 0.779], [3.85, 0.789], [4.30, 0.794], [4.75, 0.799], [5.20, 0.804], [5.66, 0.808],
      [5.70, 0.826], [6.10, 0.825], [6.50, 0.828], [6.96, 0.830], [7.00, 0.868], [7.04, 0.830],
      [7.30, 0.832], [7.50, 0.834],
    ],
  },
]

const MAX_DAY = 7.5
const MIN_OD = 0.28
const MAX_OD = 1.08
const Y_TICKS = [0.4, 0.6, 0.8, 1.0]
const X_TICKS = [0, 2, 4, 6]
const DURATION_MS = 3200
const PAD = { top: 14, right: 14, bottom: 24, left: 38 }
const HEIGHT = 172

function sampleAt(points, day) {
  if (day < points[0][0]) return null
  const last = points[points.length - 1]
  if (day >= last[0]) return last[1]
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i]
    if (day <= x1) {
      const [x0, y0] = points[i - 1]
      const u = x1 === x0 ? 0 : (day - x0) / (x1 - x0)
      return y0 + (y1 - y0) * u
    }
  }
  return last[1]
}

function sliceSeries(points, maxDay) {
  if (maxDay < points[0][0]) return []
  const out = []
  for (let i = 0; i < points.length; i++) {
    if (points[i][0] <= maxDay) out.push(points[i])
    else break
  }
  const last = points[points.length - 1]
  if (maxDay < last[0]) {
    const v = sampleAt(points, maxDay)
    if (v !== null && (!out.length || out[out.length - 1][0] < maxDay)) {
      out.push([maxDay, v])
    }
  }
  return out
}

const easeSweep = (u) => {
  const smooth = u * u * (3 - 2 * u)
  return 0.62 * u + 0.38 * smooth
}

const REPLAY_ICON = (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)

export function GrowthChart({ t }) {
  const cardRef = useRef(null)
  const plotRef = useRef(null)
  const rafRef = useRef(0)
  const playedRef = useRef(false)
  const uid = useId().replace(/:/g, '')

  const [width, setWidth] = useState(480)
  const [progress, setProgress] = useState(() => (reducedMotion() ? 1 : 0))
  const [inspectDay, setInspectDay] = useState(null)

  const startSweep = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    if (reducedMotion()) {
      setProgress(1)
      return
    }
    setProgress(0)
    const t0 = performance.now()
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / DURATION_MS)
      setProgress(easeSweep(u))
      if (u < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    const el = plotRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = cardRef.current
    if (!el || reducedMotion()) return
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25 && !playedRef.current) {
          playedRef.current = true
          startSweep()
        } else if (!entry.isIntersecting) {
          playedRef.current = false
          cancelAnimationFrame(rafRef.current)
          setProgress(0)
          setInspectDay(null)
        }
      },
      { threshold: [0, 0.25] },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(rafRef.current)
    }
  }, [startSweep])

  const plotW = Math.max(120, width - PAD.left - PAD.right)
  const plotH = HEIGHT - PAD.top - PAD.bottom
  const xOf = (d) => PAD.left + (d / MAX_DAY) * plotW
  const yOf = (v) => PAD.top + ((MAX_OD - v) / (MAX_OD - MIN_OD)) * plotH
  const baseY = HEIGHT - PAD.bottom

  const curDay = progress * MAX_DAY
  const activeDay = inspectDay !== null ? Math.min(inspectDay, curDay) : curDay

  const buildPath = (pts) =>
    pts.map(([d, v], i) => `${i ? 'L' : 'M'}${xOf(d).toFixed(1)} ${yOf(v).toFixed(1)}`).join('')

  const buildArea = (pts) => {
    if (pts.length < 2) return ''
    const first = pts[0]
    const last = pts[pts.length - 1]
    return `${buildPath(pts)}L${xOf(last[0]).toFixed(1)} ${baseY.toFixed(1)}L${xOf(first[0]).toFixed(1)} ${baseY.toFixed(1)}Z`
  }

  const handlePointer = (event) => {
    if (progress <= 0.02) return
    const rect = plotRef.current.getBoundingClientRect()
    const rel = (event.clientX - rect.left - PAD.left) / plotW
    const d = Math.max(0, Math.min(curDay, rel * MAX_DAY))
    setInspectDay(d)
  }

  const handleKey = (event) => {
    const delta = { ArrowLeft: -0.25, ArrowRight: 0.25 }[event.key]
    if (!delta) return
    event.preventDefault()
    const base = inspectDay ?? curDay
    setInspectDay(Math.max(0, Math.min(curDay, base + delta)))
  }

  const readouts = SERIES.map((s) => ({
    ...s,
    value: sampleAt(s.points, activeDay),
    sliced: sliceSeries(s.points, curDay),
  }))

  const activeX = xOf(activeDay)
  const isDrawing = progress > 0 && progress < 1

  return (
    <figure className="toy od-monitor" ref={cardRef}>
      <div className="od-head">
        <span className="od-title">{t.chartTitle}</span>
        <div className="od-channels">
          {readouts.map((s) => (
            <span key={s.id} className="od-chan">
              <i style={{ background: s.color }} />
              <span>{s.id}</span>
              <b>{s.value !== null ? s.value.toFixed(2) : '—'}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="od-plot" ref={plotRef}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={t.chartLabel}
          tabIndex="0"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setInspectDay(null)}
          onKeyDown={handleKey}
          onBlur={() => setInspectDay(null)}
        >
          <defs>
            {SERIES.map((s) => (
              <linearGradient key={s.id} id={`${uid}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          <text x={PAD.left - 4} y="10" textAnchor="start" className="od-axis-unit">{t.axisOd}</text>

          {Y_TICKS.map((v) => (
            <g key={v}>
              <line
                className="od-grid"
                x1={PAD.left}
                x2={width - PAD.right}
                y1={yOf(v)}
                y2={yOf(v)}
              />
              <text x={PAD.left - 7} y={yOf(v) + 4} textAnchor="end">{v.toFixed(2)}</text>
            </g>
          ))}

          <line className="od-baseline" x1={PAD.left} x2={width - PAD.right} y1={baseY} y2={baseY} />

          {X_TICKS.map((d) => (
            <text key={d} x={xOf(d)} y={HEIGHT - 6} textAnchor="middle">
              {d === 0 ? '0d' : `D${d}`}
            </text>
          ))}
          <text x={width - PAD.right} y={HEIGHT - 6} textAnchor="end" className="od-axis-unit">{t.axisTime}</text>

          {readouts.map((s) => (
            <g key={s.id}>
              {s.sliced.length >= 2 && (
                <path className="od-area" d={buildArea(s.sliced)} fill={`url(#${uid}-${s.id})`} />
              )}
              {s.sliced.length >= 2 && (
                <path className="od-line" d={buildPath(s.sliced)} stroke={s.color} />
              )}
            </g>
          ))}

          {inspectDay !== null && (
            <line className="od-cross" x1={activeX} x2={activeX} y1={PAD.top} y2={baseY} />
          )}

          {readouts.map((s) => {
            const tip = s.sliced[s.sliced.length - 1]
            const dotDay = inspectDay !== null ? activeDay : tip?.[0]
            const dotVal = inspectDay !== null ? s.value : tip?.[1]
            if (dotDay == null || dotVal == null) return null
            const cx = xOf(dotDay)
            const cy = yOf(dotVal)
            return (
              <g key={`${s.id}-dot`}>
                {inspectDay === null && (
                  <circle
                    className={isDrawing ? 'od-pulse fast' : 'od-pulse'}
                    cx={cx}
                    cy={cy}
                    r="6"
                    fill={s.color}
                  />
                )}
                <circle className="od-dot" cx={cx} cy={cy} r={inspectDay !== null ? '4.2' : '3.4'} fill={s.color} />
              </g>
            )
          })}
        </svg>
      </div>

      <figcaption className="od-foot">
        <span className="od-status">
          <span className="od-live-dot" aria-hidden="true" />
          <span lang="en">{t.monitorLabel}</span>
          <span className="od-elapsed">
            · {activeDay.toFixed(1)}{t.dayUnit}
          </span>
        </span>
        <button
          type="button"
          className="od-replay"
          onClick={() => {
            setInspectDay(null)
            playedRef.current = true
            startSweep()
          }}
          aria-label={t.replay}
        >
          {REPLAY_ICON}
          <span>{t.replay}</span>
        </button>
      </figcaption>
    </figure>
  )
}
