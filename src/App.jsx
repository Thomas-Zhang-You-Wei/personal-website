import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import profilePhoto from './assets/profile.jpg'
import runspacePhoto from './assets/runspace.jpg'
import runspaceSoloPhoto from './assets/runspace-solo.jpg'
import spaceCanaryPhoto from './assets/space-canary-hw.jpg'
import podcastPhoto from './assets/runspace-podcast.jpg'
import labPhoto from './assets/lab-astaxanthin.jpg'
import pioreactorPhoto from './assets/pioreactor-hw.jpg'
import pastaShrimpPhoto from './assets/pasta-shrimp.jpg'
import pastaBaconPhoto from './assets/pasta-bacon.jpg'
import roverPhoto from './assets/rover-hw.jpg'
import { LINKS, RAIL, T } from './content.jsx'
import { startParticles } from './engine/particles.js'
import { reducedMotion } from './engine/loop.js'
import { CommandPalette } from './components/CommandPalette.jsx'
import { GrowthChart } from './components/GrowthChart.jsx'
import { HeroOrbit } from './components/HeroOrbit.jsx'
import { JournalStage, RoverToy, SwarmToy } from './components/Toys.jsx'

const SECTIONS = ['hero', 'uav', 'award', 'bioreactor', 'clinostat', 'journal', 'rover', 'life', 'about']
const MAGNET = '.cta, .links a, .links button'
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)

function fallbackCopy(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
  document.body.append(area)
  area.select()
  try { document.execCommand('copy') } catch { /* ignore */ }
  area.remove()
}

const ICONS = {
  github: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" /></svg>,
  email: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  search: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
}

const savedLang = () => {
  try {
    return localStorage.getItem('lang')
  } catch {
    return null
  }
}

const initialLang = () => {
  const saved = savedLang()
  if (saved === 'en' || saved === 'zh') return saved
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

function Project({ id, t, children }) {
  return (
    <section id={id}>
      <div>
        <p className="tag">{t.tag}</p>
        <h2>{t.title}</h2>
        {t.body && <p>{t.body}</p>}
        {children}
      </div>
    </section>
  )
}

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [current, setCurrent] = useState(0)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [cmdSel, setCmdSel] = useState(0)
  const [toast, setToast] = useState({ msg: '', open: false })
  const canvas = useRef(null)
  const main = useRef(null)
  const toastTimer = useRef(0)
  const t = T[lang]

  const email = `mailto:${LINKS.email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(t.emailBody)}`

  const showToast = useCallback((msg) => {
    setToast({ msg, open: true })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, open: false }))
    }, 2400)
  }, [])

  const copyEmail = useCallback(() => {
    const done = () => showToast(t.emailCopied)
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(LINKS.email).then(done, () => { fallbackCopy(LINKS.email); done() })
    } else {
      fallbackCopy(LINKS.email)
      done()
    }
  }, [showToast, t.emailCopied])

  const openCmd = useCallback(() => {
    setCmdQuery('')
    setCmdSel(0)
    setCmdOpen(true)
  }, [])

  const closeCmd = useCallback(() => setCmdOpen(false), [])

  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => startParticles(canvas.current, [...main.current.children], setCurrent), [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    let active = null
    const clear = () => {
      if (active) active.style.transform = ''
      active = null
    }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || reducedMotion()) return clear()
      const el = e.target.closest?.(MAGNET)
      if (el !== active) clear()
      if (!el) return
      active = el
      const r = el.getBoundingClientRect()
      const dx = Math.max(-8, Math.min(8, (e.clientX - (r.left + r.width / 2)) * 0.14))
      const dy = Math.max(-5, Math.min(5, (e.clientY - (r.top + r.height / 2)) * 0.22))
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', clear)
    addEventListener('blur', clear)
    addEventListener('scroll', clear, { passive: true })
    return () => {
      clear()
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', clear)
      removeEventListener('blur', clear)
      removeEventListener('scroll', clear)
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => {
          if (!prev) {
            setCmdQuery('')
            setCmdSel(0)
          }
          return !prev
        })
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
    try { localStorage.setItem('lang', lang) } catch { return }
  }, [lang])

  const actions = useMemo(() => {
    const openUrl = (url) => window.open(url, '_blank', 'noopener,noreferrer')
    const sectionItems = SECTIONS.map((id, i) => ({
      id: `sec-${id}`,
      label: t.cmd.jumpTo(t[id].names),
      hint: t.cmd.sectionHint(i + 1),
      keywords: `${id} ${RAIL[id]} ${T.en[id].names} ${T.zh[id].names}`,
      run: () => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' }),
    }))
    return [
      ...sectionItems,
      {
        id: 'act-lang',
        label: t.cmd.switchLang,
        hint: 'LANG',
        keywords: 'language lang en zh english chinese 語言 中文 英文',
        run: () => setLang((prev) => (prev === 'zh' ? 'en' : 'zh')),
      },
      {
        id: 'act-copy-email',
        label: t.cmd.copyEmail,
        hint: 'COPY',
        keywords: 'email mail copy 複製 信箱 aaathomas920411@gmail.com',
        run: copyEmail,
      },
      {
        id: 'act-mailto',
        label: t.cmd.openMail,
        hint: 'MAIL',
        keywords: 'mailto email mail app 寄信 寫信',
        run: () => { location.href = email },
      },
      {
        id: 'ext-github',
        label: t.cmd.openExternal('GitHub'),
        hint: 'LINK',
        keywords: 'github profile code repo',
        run: () => openUrl(LINKS.github),
      },
      {
        id: 'ext-linkedin',
        label: t.cmd.openExternal('LinkedIn'),
        hint: 'LINK',
        keywords: 'linkedin career work experience',
        run: () => openUrl(LINKS.linkedin),
      },
      {
        id: 'ext-clinostat',
        label: t.cmd.openExternal('3D-Clinostat'),
        hint: 'REPO',
        keywords: 'clinostat microgravity hardware 微重力',
        run: () => openUrl(LINKS.clinostat),
      },
      {
        id: 'ext-journal',
        label: t.cmd.openExternal('claude-codex-journal'),
        hint: 'REPO',
        keywords: 'claude codex journal agent skill 多 agent',
        run: () => openUrl(LINKS.journal),
      },
    ]
  }, [copyEmail, email, t])

  const still = reducedMotion()

  return (
    <>
      <canvas ref={canvas} className="field" aria-hidden="true" />

      <header className="bar">
        <a href="#hero">
          <img src={`${import.meta.env.BASE_URL}tc.svg`} width="26" height="20" alt="" />
          Thomas Chang
        </a>
        <button
          type="button"
          className="cmd-trigger"
          onClick={openCmd}
          aria-label={t.cmd.open}
          aria-keyshortcuts={IS_MAC ? 'Meta+K' : 'Control+K'}
        >
          {ICONS.search}
          <span className="cmd-text">{t.cmd.trigger}</span>
          <kbd>{IS_MAC ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <button type="button" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} lang={lang === 'zh' ? 'en' : 'zh-Hant'}>
          {t.switchTo}
        </button>
        <a href="#about" className="cta">{t.contact}</a>
      </header>

      <nav className="rail" aria-label={t.nav}>
        {SECTIONS.map((id, i) => (
          <a key={id} href={`#${id}`} aria-label={t[id].names} title={t[id].names} aria-current={i === current ? 'true' : undefined}>
            <span className="lbl" lang="en" aria-hidden="true">{RAIL[id]}</span>
            <span className="dot" aria-hidden="true" />
          </a>
        ))}
      </nav>

      <HeroOrbit t={t} />

      <main ref={main}>
        <section id="hero">
          <div>
            <h1>Thomas<br /><span>Chang</span></h1>
            <p className="name" lang="zh-Hant">{t.hero.name}</p>
            <p className="links hero-links">
              <a href={LINKS.github} target="_blank" rel="noreferrer">{ICONS.github}GitHub</a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">{ICONS.linkedin}LinkedIn</a>
              <button type="button" onClick={copyEmail} title={t.copyEmailHint}>{ICONS.email}Email</button>
            </p>
          </div>
        </section>

        <Project id="uav" t={t.uav}><SwarmToy t={t.uav} /></Project>

        <section id="award">
          <div>
            <p className="first" aria-hidden="true">1st</p>
            <h2>{t.award.title}</h2>
            <p>{t.award.body}</p>
            <div className="bento award-bento">
              <a className="shot tall solo" href={LINKS.runspace} target="_blank" rel="noreferrer">
                <img src={runspaceSoloPhoto} alt={t.award.soloPhoto} width="960" height="1069" loading="lazy" />
                <span>{t.award.labels[0]}</span>
              </a>
              <figure className="shot wide">
                <img src={runspacePhoto} alt={t.award.photo} width="1640" height="981" loading="lazy" />
                <figcaption>{t.award.labels[1]}</figcaption>
              </figure>
              <figure className="shot">
                <img src={spaceCanaryPhoto} alt={t.award.hwPhoto} width="960" height="1280" loading="lazy" />
                <figcaption>{t.award.labels[2]}</figcaption>
              </figure>
              <figure className="shot">
                <img src={podcastPhoto} alt={t.award.podcastPhoto} width="960" height="540" loading="lazy" />
                <figcaption>{t.award.labels[3]}</figcaption>
              </figure>
            </div>
            <p className="links">
              <a href={LINKS.runspace} target="_blank" rel="noreferrer">{t.award.post}</a>
              <a href={LINKS.businessweekly} target="_blank" rel="noreferrer">{t.award.press}</a>
            </p>
          </div>
        </section>

        <Project id="bioreactor" t={t.bioreactor}>
          <div className="bento vid-bento">
            <figure className="shot tall">
              <video
                src={`${import.meta.env.BASE_URL}pioreactor.mp4`}
                aria-label={t.bioreactor.video}
                autoPlay={!still} controls={still} loop muted playsInline
              />
              <figcaption>{t.bioreactor.videoLabel}</figcaption>
            </figure>
            <figure className="shot lab">
              <img src={labPhoto} alt={t.bioreactor.labPhoto} width="960" height="1280" loading="lazy" />
            </figure>
            <figure className="shot hw">
              <img src={pioreactorPhoto} alt={t.bioreactor.hwPhoto} width="960" height="1280" loading="lazy" />
              <figcaption>{t.bioreactor.hwLabel}</figcaption>
            </figure>
          </div>
          <GrowthChart t={t.bioreactor} fallback={null} />
          <p className="links"><a href={LINKS.pioreactor} target="_blank" rel="noreferrer">{t.bioreactor.link}</a></p>
        </Project>
        <Project id="clinostat" t={t.clinostat}>
          <div className="duo vids">
            <figure className="shot">
              <video
                src={`${import.meta.env.BASE_URL}clinostat-build.mp4`}
                aria-label={t.clinostat.videos[0]}
                autoPlay={!still} controls={still} loop muted playsInline
              />
              <figcaption>{t.clinostat.clips[0]}</figcaption>
            </figure>
            <figure className="shot">
              <video
                src={`${import.meta.env.BASE_URL}clinostat.mp4`}
                aria-label={t.clinostat.videos[1]}
                autoPlay={!still} controls={still} loop muted playsInline
              />
              <figcaption>{t.clinostat.clips[1]}</figcaption>
            </figure>
          </div>
          <p className="links"><a href={LINKS.clinostat} target="_blank" rel="noreferrer">{t.clinostat.repo}</a></p>
        </Project>
        <section id="journal">
          <JournalStage t={t.journal} repoUrl={LINKS.journal} />
        </section>
        <Project id="rover" t={t.rover}><RoverToy t={t.rover} photo={roverPhoto} /></Project>
        <Project id="life" t={t.life}>
          <div className="bento vid-bento">
            <figure className="shot tall">
              <video
                src={`${import.meta.env.BASE_URL}gym.mp4`}
                aria-label={t.life.gymVideo}
                autoPlay={!still} controls={still} loop muted playsInline
              />
              <figcaption>{t.life.labels[0]}</figcaption>
            </figure>
            <figure className="shot">
              <img src={pastaShrimpPhoto} alt={t.life.shrimpPhoto} width="800" height="769" loading="lazy" />
              <figcaption>{t.life.labels[1]}</figcaption>
            </figure>
            <figure className="shot">
              <img src={pastaBaconPhoto} alt={t.life.baconPhoto} width="800" height="778" loading="lazy" />
            </figure>
          </div>
        </Project>

        <section id="about">
          <div className="about-grid">
            <div className="about-main">
              <div className="head">
                <img className="portrait" src={profilePhoto} alt={t.about.photo} width="400" height="500" loading="lazy" />
                <h2>{t.about.title}</h2>
              </div>
              <p className="links">
                <button type="button" onClick={copyEmail} title={t.copyEmailHint}>Email</button>
                <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
              </p>
              <dl>
                {t.about.skills.map(([label, detail]) => (
                  <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
                ))}
              </dl>
              <p>{t.about.interests}</p>
            </div>
            <blockquote className="motto" lang="en">
              <span>Build first,</span>
              <em>figure it out<br />along the way.</em>
            </blockquote>
          </div>
        </section>
      </main>

      <CommandPalette
        open={cmdOpen}
        onClose={closeCmd}
        query={cmdQuery}
        setQuery={setCmdQuery}
        sel={cmdSel}
        setSel={setCmdSel}
        actions={actions}
        t={t.cmd}
      />

      <div className={`toast${toast.open ? ' show' : ''}`} role="status" aria-live="polite">
        {toast.msg}
      </div>
    </>
  )
}
