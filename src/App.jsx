import { useEffect, useRef, useState } from 'react'
import profilePhoto from './assets/profile.jpg'
import runspacePhoto from './assets/runspace.jpg'
import { LINKS, T } from './content.jsx'
import { startParticles } from './engine/particles.js'
import { reducedMotion } from './engine/loop.js'
import { GrowthChart } from './components/GrowthChart.jsx'
import { ClinostatToy, HandoverToy, JournalToy, PetToy, SwarmToy, YeastToy } from './components/Toys.jsx'

const SECTIONS = ['hero', 'uav', 'award', 'bioreactor', 'journal', 'clinostat', 'pet', 'handover', 'about']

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
        <p>{t.body}</p>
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
            <p className="intro">{t.hero.intro}</p>
          </div>
        </section>

        <Project id="uav" t={t.uav}><SwarmToy t={t.uav} /></Project>

        <section id="award">
          <div>
            <p className="first" aria-hidden="true">1st</p>
            <h2>{t.award.title}</h2>
            <p>{t.award.body}</p>
            <a href={LINKS.runspace} target="_blank" rel="noreferrer">
              <img src={runspacePhoto} alt={t.award.photo} width="1640" height="981" loading="lazy" />
            </a>
          </div>
        </section>

        <Project id="bioreactor" t={t.bioreactor}>
          <GrowthChart t={t.bioreactor} fallback={<YeastToy t={t.bioreactor} />} />
        </Project>
        <Project id="journal" t={t.journal}>
          <JournalToy t={t.journal} />
          <p className="links"><a href={LINKS.journal} target="_blank" rel="noreferrer">{t.journal.repo}</a></p>
        </Project>
        <Project id="clinostat" t={t.clinostat}>
          <div className="pair">
            <ClinostatToy t={t.clinostat} />
            <video src={`${import.meta.env.BASE_URL}clinostat.mp4`} aria-label={t.clinostat.video}
              autoPlay={!still} controls={still} loop muted playsInline />
          </div>
        </Project>
        <Project id="pet" t={t.pet}><PetToy t={t.pet} /></Project>
        <Project id="handover" t={t.handover}><HandoverToy t={t.handover} /></Project>

        <section id="about">
          <div>
            <div className="head">
              <img className="portrait" src={profilePhoto} alt={t.about.photo} width="400" height="529" loading="lazy" />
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
            <footer><q>Fake it, until you make it.</q><br />{t.about.note}</footer>
          </div>
        </section>
      </main>
    </>
  )
}
