import { useEffect, useRef, useState } from 'react'
import profilePhoto from './assets/profile.jpg'
import runspacePhoto from './assets/runspace.jpg'
import spaceCanaryPhoto from './assets/space-canary-hw.jpg'
import podcastPhoto from './assets/runspace-podcast.jpg'
import labPhoto from './assets/lab-astaxanthin.jpg'
import pioreactorPhoto from './assets/pioreactor-hw.jpg'
import pastaShrimpPhoto from './assets/pasta-shrimp.jpg'
import pastaBaconPhoto from './assets/pasta-bacon.jpg'
import { LINKS, T } from './content.jsx'
import { startParticles } from './engine/particles.js'
import { reducedMotion } from './engine/loop.js'
import { GrowthChart } from './components/GrowthChart.jsx'
import { HandoverToy, JournalStage, SwarmToy } from './components/Toys.jsx'

const SECTIONS = ['hero', 'uav', 'award', 'bioreactor', 'clinostat', 'journal', 'handover', 'life', 'about']

const ICONS = {
  github: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" /></svg>,
  email: <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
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
  const canvas = useRef(null)
  const main = useRef(null)
  const t = T[lang]

  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => startParticles(canvas.current, [...main.current.children], setCurrent), [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
    try { localStorage.setItem('lang', lang) } catch { return }
  }, [lang])

  const email = `mailto:${LINKS.email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(t.emailBody)}`
  const still = reducedMotion()

  return (
    <>
      <canvas ref={canvas} className="field" aria-hidden="true" />

      <header className="bar">
        <a href="#hero">Thomas Chang</a>
        <button type="button" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} lang={lang === 'zh' ? 'en' : 'zh-Hant'}>
          {t.switchTo}
        </button>
        <a href="#about" className="cta">{t.contact}</a>
      </header>

      <nav className="rail" aria-label={t.nav}>
        {SECTIONS.map((id, i) => (
          <a key={id} href={`#${id}`} aria-label={t[id].names} title={t[id].names} aria-current={i === current ? 'true' : undefined} />
        ))}
      </nav>

      <main ref={main}>
        <section id="hero">
          <div>
            <h1>Thomas<br />Chang</h1>
            <p className="name" lang="zh-Hant">{t.hero.name}</p>
            <p className="links hero-links">
              <a href={LINKS.github} target="_blank" rel="noreferrer">{ICONS.github}GitHub</a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer">{ICONS.linkedin}LinkedIn</a>
              <a href={email}>{ICONS.email}Email</a>
            </p>
          </div>
        </section>

        <Project id="uav" t={t.uav}><SwarmToy t={t.uav} /></Project>

        <section id="award">
          <div>
            <p className="first" aria-hidden="true">1st</p>
            <h2>{t.award.title}</h2>
            <p>{t.award.body}</p>
            <div className="bento">
              <a className="shot" href={LINKS.runspace} target="_blank" rel="noreferrer">
                <img src={runspacePhoto} alt={t.award.photo} width="1640" height="981" loading="lazy" />
                <span>{t.award.labels[0]}</span>
              </a>
              <figure className="shot tall">
                <img src={spaceCanaryPhoto} alt={t.award.hwPhoto} width="960" height="1280" loading="lazy" />
                <figcaption>{t.award.labels[1]}</figcaption>
              </figure>
              <figure className="shot">
                <img src={podcastPhoto} alt={t.award.podcastPhoto} width="960" height="540" loading="lazy" />
                <figcaption>{t.award.labels[2]}</figcaption>
              </figure>
            </div>
            <p className="links">
              <a href={LINKS.runspace} target="_blank" rel="noreferrer">{t.award.post}</a>
              <a href={LINKS.businessweekly} target="_blank" rel="noreferrer">{t.award.press}</a>
            </p>
          </div>
        </section>

        <Project id="bioreactor" t={t.bioreactor}>
          <div className="duo">
            <figure className="shot">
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
        <Project id="handover" t={t.handover}><HandoverToy t={t.handover} /></Project>
        <Project id="life" t={t.life}>
          <div className="bento life-bento">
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
                <a href={email}>Email</a>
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
    </>
  )
}
