import { useEffect, useRef, useState } from 'react'

const files = import.meta.glob('../data/od-run.json', { eager: true, import: 'default' })
const run = Object.values(files)[0]

const COLORS = ['#82e7ff', '#3987e5']
const HEIGHT = 230
const PAD = { top: 26, right: 12, bottom: 30, left: 34 }
const MAX_OD = 2.2
const HOURS = [0, 6, 12, 18, 24]
const LEVELS = [0, 0.5, 1, 1.5, 2]

export function GrowthChart({ t, fallback }) {
  return run ? <Chart t={t} /> : fallback
}

function Chart({ t }) {
  const box = useRef(null)
  const [width, setWidth] = useState(440)
  const [at, setAt] = useState(null)
  const { units, stepHours } = run
  const last = units[0].length - 1

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    resize.observe(box.current)
    return () => resize.disconnect()
  }, [])

  const hour = (i) => (i + 0.5) * stepHours
  const x = (h) => PAD.left + (h / 24) * (width - PAD.left - PAD.right)
  const y = (od) => HEIGHT - PAD.bottom - (od / MAX_OD) * (HEIGHT - PAD.top - PAD.bottom)
  const line = (od) => od.map((v, i) => `${i ? 'L' : 'M'}${x(hour(i)).toFixed(1)} ${y(v).toFixed(1)}`).join('')

  const point = (event) => {
    const left = event.clientX - box.current.getBoundingClientRect().left
    const h = ((left - PAD.left) / (width - PAD.left - PAD.right)) * 24
    setAt(Math.max(0, Math.min(last, Math.round(h / stepHours - 0.5))))
  }
  const step = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!move) return
    event.preventDefault()
    setAt(Math.max(0, Math.min(last, (at ?? -1) + move)))
  }

  return (
    <figure className="toy chart">
      <figcaption className="legend">
        <b>{t.chartTitle}</b>
        {units.map((_, k) => <span key={COLORS[k]}><i style={{ background: COLORS[k] }} />{t.units[k]}</span>)}
      </figcaption>
      <div className="plot" ref={box}>
        <svg width={width} height={HEIGHT} role="img" aria-label={t.chartLabel} tabIndex="0"
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)}
          onKeyDown={step} onBlur={() => setAt(null)}>
          <text x="0" y="12">{t.axisOd}</text>
          {LEVELS.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} />
              <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end">{v}</text>
            </g>
          ))}
          {HOURS.map((h) => (
            <text key={h} x={x(h)} y={HEIGHT - 8} textAnchor={h === 24 ? 'end' : 'middle'}>{h}{h === 24 ? ` ${t.axisHour}` : ''}</text>
          ))}
          {at !== null && <line className="cross" x1={x(hour(at))} x2={x(hour(at))} y1={PAD.top} y2={HEIGHT - PAD.bottom} />}
          {units.map((od, k) => <path key={COLORS[k]} d={line(od)} stroke={COLORS[k]} />)}
          {at !== null && units.map((od, k) => <circle key={COLORS[k]} cx={x(hour(at))} cy={y(od[at])} r="5" fill={COLORS[k]} />)}
        </svg>
        {at !== null && (
          <div className="tip" role="status" style={x(hour(at)) > width * 0.6 ? { left: PAD.left + 8 } : { right: PAD.right }}>
            {t.at(hour(at))}
            {units.map((od, k) => <span key={COLORS[k]}><i style={{ background: COLORS[k] }} /><b>{od[at].toFixed(2)}</b> {t.units[k]}</span>)}
          </div>
        )}
      </div>
      <figcaption>{t.source(run.readings, run.totalHours)}</figcaption>
      <details>
        <summary>{t.table}</summary>
        <table>
          <thead><tr><th>{t.axisHour}</th>{t.units.map((name) => <th key={name}>{name}</th>)}</tr></thead>
          <tbody>
            {units[0].map((_, i) => (i % 4 === 0) && (
              <tr key={hour(i)}><td>{hour(i)}</td>{units.map((od, k) => <td key={COLORS[k]}>{od[i].toFixed(2)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
