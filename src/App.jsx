import { useState, useEffect, useRef } from 'react'
import { Circuitry, Flask, Network, Handshake, Trophy, Broadcast, Dna, Rocket, Robot, FolderOpen, X, SignIn, UserPlus, SignOut, ChatText } from '@phosphor-icons/react'
import profilePhoto from './assets/profile.jpg'
import runspaceImg from './assets/runspace.jpg'
import { T } from './content.jsx'

// GitHub Pages only serves static files, so login and the guestbook are hidden there.
// They stay on for `npm run dev` and `npm run build:server`, which have the backend.
const HAS_BACKEND = import.meta.env.MODE !== 'production'
const TAB_IDS = ['about', 'projects', 'achievements', 'experiments', ...(HAS_BACKEND ? ['guestbook'] : [])]

const tabFromHash = () => Math.max(0, TAB_IDS.indexOf(window.location.hash.slice(1)))
const initialLang = () => {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'zh') return saved
  } catch { /* storage unavailable */ }
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}


/* ── Shared components ─────────────────────────────────────────── */
const Rule = () => <div style={{ height: '1px', background: '#d6cfc4' }} />

const Tag = ({ children }) => (
  <span className="text-[11px] font-medium tracking-widest uppercase px-2 py-0.5 border border-[#d6cfc4] text-[#78716c] whitespace-nowrap">
    {children}
  </span>
)

function Avatar({ user, size = 10 }) {
  const cls = `w-${size} h-${size} rounded-full object-cover border border-[#d6cfc4] flex-shrink-0`
  if (user?.avatar_filename) {
    return <img src={`/uploads/${user.avatar_filename}`} alt={user.username} className={cls} />
  }
  return (
    <div className={`${cls} bg-[#e8e2da] flex items-center justify-center`}>
      <span className="text-sm font-medium text-[#78716c] select-none">
        {(user?.username?.[0] ?? '?').toUpperCase()}
      </span>
    </div>
  )
}

const iconList = [Circuitry, Flask, Network, Handshake]
const interestIcons = [Broadcast, Dna, Rocket, Robot]

/* ── Auth Modal ────────────────────────────────────────────────── */
function AuthModal({ mode, setMode, onClose, onSuccess, lang }) {
  const t = T[lang].auth
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        const r = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
          credentials: 'include',
        })
        const data = await r.json()
        if (!r.ok) { setError(data.detail || t.loginTitle + ' failed'); return }
        onSuccess(data)
      } else {
        const fd = new FormData()
        fd.append('username', username)
        fd.append('password', password)
        if (avatarFile) fd.append('avatar', avatarFile)
        const r = await fetch('/api/register', { method: 'POST', body: fd, credentials: 'include' })
        const data = await r.json()
        if (!r.ok) { setError(data.detail || t.registerTitle + ' failed'); return }
        // Auto-login after register
        const lr = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
          credentials: 'include',
        })
        const ldata = await lr.json()
        if (!lr.ok) { setError(ldata.detail || 'Login failed'); return }
        onSuccess(ldata)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1917]/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-[#f7f3ed] border border-[#d6cfc4] w-full max-w-sm mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d6cfc4]">
          <h2 className="text-base font-semibold text-[#1c1917]" style={{ fontFamily: 'var(--font-serif)' }}>
            {mode === 'login' ? t.loginTitle : t.registerTitle}
          </h2>
          <button onClick={onClose} aria-label={t.close} className="text-[#78716c] hover:text-[#1c1917] transition-colors p-1">
            <X size={16} />
          </button>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#78716c] block mb-1.5">
              {t.usernameLabel}
            </label>
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              required minLength={3} maxLength={50} autoComplete="username"
              className="w-full border border-[#d6cfc4] bg-white px-3 py-2 text-sm text-[#1c1917]
                         focus:outline-none focus:border-[#9a3412] transition-colors"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#78716c] block mb-1.5">
              {t.passwordLabel}
            </label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              required minLength={6} maxLength={100} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full border border-[#d6cfc4] bg-white px-3 py-2 text-sm text-[#1c1917]
                         focus:outline-none focus:border-[#9a3412] transition-colors"
            />
          </div>
          {mode === 'register' && (
            <div>
              <label className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#78716c] block mb-1.5">
                {t.avatarLabel} <span className="normal-case tracking-normal text-[#78716c]">({t.optional})</span>
              </label>
              <input
                type="file" accept=".jpg,.jpeg,.png"
                onChange={e => setAvatarFile(e.target.files[0] ?? null)}
                className="w-full text-sm text-[#78716c]
                           file:mr-3 file:py-1.5 file:px-3 file:border file:border-[#d6cfc4]
                           file:text-xs file:text-[#78716c] file:bg-white file:cursor-pointer
                           hover:file:bg-[#faf8f4] file:transition-colors"
              />
            </div>
          )}
          {error && (
            <p className="text-xs text-[#9a3412] bg-[#9a3412]/5 border border-[#9a3412]/20 px-3 py-2">
              {error}
            </p>
          )}
          <button
            type="submit" disabled={loading}
            className="w-full py-2.5 text-xs font-medium tracking-widest uppercase
                       border border-[#9a3412] text-[#9a3412]
                       hover:bg-[#9a3412] hover:text-white transition-colors
                       disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? t.loading : (mode === 'login' ? t.loginTitle : t.registerTitle)}
          </button>
          <p className="text-xs text-center text-[#78716c]">
            {mode === 'login' ? t.noAccount : t.hasAccount}{' '}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
              className="text-[#9a3412] hover:underline"
            >
              {mode === 'login' ? t.registerTitle : t.loginTitle}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

/* ── About ──────────────────────────────────────────────────────── */
function AboutTab({ lang }) {
  const t = T[lang]
  return (
    <div className="animate-tab space-y-10">
      <div className="border border-[#d6cfc4] bg-white p-6 sm:p-8 space-y-4 text-[15px] leading-[1.8] text-[#44403c]">
        {t.about.bio.map((para, i) => <p key={i}>{para}</p>)}
      </div>

      <div>
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#78716c] mb-4">{t.about.sectionSkills}</p>
        <div className="grid grid-cols-1 gap-px bg-[#d6cfc4] border border-[#d6cfc4] stagger sm:grid-cols-2">
          {t.skills.map(({ label, desc }, i) => {
            const Icon = iconList[i]
            return (
              <div key={label}
                className="animate-fade-up bg-white p-5 flex items-start gap-4
                           hover:bg-[#faf8f4] transition-colors duration-200 group">
                <div className="w-9 h-9 border border-[#d6cfc4] flex items-center justify-center
                                text-[#9a3412] group-hover:border-[#9a3412] transition-colors flex-shrink-0">
                  <Icon size={20} weight="duotone" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1c1917] mb-0.5">{label}</p>
                  <p className="text-xs text-[#78716c] leading-relaxed">{desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#78716c] mb-4">{t.about.sectionInterests}</p>
        <div className="grid grid-cols-2 gap-px bg-[#d6cfc4] border border-[#d6cfc4] stagger sm:grid-cols-4">
          {t.interests.map((label, i) => {
            const Icon = interestIcons[i]
            return (
              <div key={label}
                className="animate-fade-up bg-white p-5 text-center
                           hover:bg-[#faf8f4] transition-colors duration-200 group">
                <div className="w-10 h-10 border border-[#d6cfc4] flex items-center justify-center
                                text-[#9a3412] mx-auto mb-3 group-hover:border-[#9a3412] transition-colors">
                  <Icon size={22} weight="duotone" />
                </div>
                <p className="text-xs text-[#78716c] leading-snug">{label}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ── Projects ───────────────────────────────────────────────────── */
function ProjectsTab({ lang }) {
  const t = T[lang]
  return (
    <div className="animate-tab border border-[#d6cfc4] divide-y divide-[#d6cfc4]">
      {t.projects.items.map((p, i) => (
        <div key={i} className="bg-white p-5 sm:p-7 flex items-start gap-4 sm:gap-6 hover:bg-[#faf8f4] transition-colors group">
          <span className="text-xs text-[#78716c] font-mono pt-0.5 flex-shrink-0 w-5">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 mb-2 flex-wrap">
              <h3 className="text-[15px] font-semibold text-[#1c1917]" style={{ fontFamily: 'var(--font-serif)' }}>{p.title}</h3>
              <Tag>{p.tag}</Tag>
            </div>
            <p className="text-sm text-[#78716c] leading-relaxed">{p.desc}</p>
          </div>
          <FolderOpen size={18} weight="duotone" className="text-[#78716c] group-hover:text-[#9a3412] transition-colors flex-shrink-0 mt-1" />
        </div>
      ))}
    </div>
  )
}

/* ── Achievements ───────────────────────────────────────────────── */
function AchievementsTab({ lang }) {
  const t = T[lang].achievements
  return (
    <div className="animate-tab space-y-4">
      <div className="bg-white border border-[#d6cfc4] overflow-hidden">
        <div className="relative">
          <a href="https://www.linkedin.com/posts/runspace-innovation-challenge_spacecanary-biosensor-biomanufacturing-activity-7394222414127304705-WTf_?utm_source=share&utm_medium=member_desktop&rcm=ACoAAFaqx0AB_B-Y7q2tMhlFpFVOUg9tUVs4UfM"
            target="_blank" rel="noreferrer" className="block">
            <img src={runspaceImg} alt={t.name}
              className="w-full object-cover hover:opacity-90 transition-opacity duration-200"
              style={{ maxHeight: '280px', objectPosition: 'center' }} />
            <div className="absolute top-4 left-4 bg-[#1c1917]/80 backdrop-blur-sm px-3 py-1.5 flex items-center gap-2">
              <Trophy size={14} weight="fill" className="text-[#d4a017]" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#d4a017]">{t.rank}</span>
            </div>
          </a>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-5 mb-5">
            <div className="flex-shrink-0 relative">
              <div className="absolute inset-0 opacity-30" style={{ boxShadow: '0 0 20px 4px #d4a017' }} />
              <div className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-[#d4a017] flex items-center justify-center bg-[#fdf8f0] relative">
                <Trophy size={32} weight="duotone" className="text-[#d4a017] sm:hidden" />
                <Trophy size={40} weight="duotone" className="text-[#d4a017] hidden sm:block" />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#9a3412] mb-1">{t.name}</p>
              <h3 className="text-2xl sm:text-3xl text-[#1c1917] leading-tight"
                style={{ fontFamily: 'var(--font-serif)', fontWeight: 700 }}>{t.rank}</h3>
              <p className="text-sm text-[#78716c] mt-1">{t.division}</p>
            </div>
          </div>
          <Rule />
          <div className="mt-4 flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-[#78716c]">
              {t.team}{lang === 'zh' ? '：' : ': '}<span className="font-semibold text-[#1c1917]">{t.teamName}</span>
            </p>
            <span className="text-[11px] font-medium tracking-widest uppercase px-2 py-0.5 border border-[#d4a017] text-[#d4a017]">
              {t.champion}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Experiments ────────────────────────────────────────────────── */
function ExperimentsTab({ lang }) {
  const t = T[lang].experiments
  return (
    <div className="animate-tab space-y-6">
      <div className="bg-white border border-[#d6cfc4] overflow-hidden">
        <div className="bg-black p-3 sm:p-4">
          <video className="w-full block" style={{ maxHeight: '460px', objectFit: 'contain' }}
            src={`${import.meta.env.BASE_URL}clinostat.mp4`}
            autoPlay loop muted playsInline aria-label={t.title} />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-start gap-3 mb-4 flex-wrap">
            <h3 className="text-xl text-[#1c1917]" style={{ fontFamily: 'var(--font-serif)' }}>{t.title}</h3>
            <Tag>{t.tag}</Tag>
          </div>
          <Rule />
          <div className="mt-5 space-y-3 text-[15px] leading-[1.8] text-[#44403c]">
            {t.body.map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Guestbook ──────────────────────────────────────────────────── */
function GuestbookTab({ lang, user, openModal }) {
  const t = T[lang].guestbook
  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const textareaRef = useRef(null)

  useEffect(() => {
    fetch('/api/messages', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(setMessages)
      .catch(() => setMessages([]))
  }, [])

  const postMessage = async () => {
    if (!content.trim() || posting) return
    setPosting(true)
    try {
      const r = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
        credentials: 'include',
      })
      if (r.ok) {
        const msg = await r.json()
        setMessages(prev => [msg, ...prev])
        setContent('')
      }
    } finally {
      setPosting(false)
    }
  }

  const deleteMessage = async (id) => {
    const r = await fetch(`/api/messages/${id}`, { method: 'DELETE', credentials: 'include' })
    if (r.ok) setMessages(prev => prev.filter(m => m.id !== id))
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) postMessage()
  }

  return (
    <div className="animate-tab space-y-4">
      {/* Input box */}
      {user ? (
        <div className="bg-white border border-[#d6cfc4] p-5">
          <div className="flex gap-3 mb-3">
            <Avatar user={user} size={9} />
            <textarea
              ref={textareaRef}
              value={content}
              onChange={e => setContent(e.target.value)}
              onKeyDown={handleKey}
              placeholder={t.inputPlaceholder}
              maxLength={1000}
              rows={3}
              className="flex-1 border border-[#d6cfc4] bg-[#faf8f4] px-3 py-2 text-sm text-[#44403c]
                         leading-relaxed resize-none focus:outline-none focus:border-[#9a3412]
                         transition-colors placeholder:text-[#c4bdb5]"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#78716c]">{t.charCount(content.length)}</span>
            <button
              onClick={postMessage}
              disabled={posting || !content.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium tracking-widest uppercase
                         border border-[#9a3412] text-[#9a3412]
                         hover:bg-[#9a3412] hover:text-white transition-colors
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChatText size={13} weight="duotone" />
              {t.submit}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#d6cfc4] p-6 text-center space-y-3">
          <p className="text-sm text-[#78716c]">{t.loginPrompt}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => openModal('login')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide
                         border border-[#1c1917] text-[#1c1917] hover:bg-[#1c1917] hover:text-white transition-colors"
            >
              <SignIn size={13} />
              {T[lang].auth.loginTitle}
            </button>
            <button
              onClick={() => openModal('register')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide
                         border border-[#9a3412] text-[#9a3412] hover:bg-[#9a3412] hover:text-white transition-colors"
            >
              <UserPlus size={13} />
              {T[lang].auth.registerTitle}
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="border border-[#d6cfc4] divide-y divide-[#d6cfc4]">
        {messages.length === 0 ? (
          <div className="bg-white p-10 text-center">
            <p className="text-sm text-[#78716c] italic">{t.empty}</p>
          </div>
        ) : messages.map(msg => (
          <div key={msg.id}
            className="bg-white p-5 flex gap-4 hover:bg-[#faf8f4] transition-colors group">
            {/* Left: avatar */}
            <div className="flex-shrink-0 pt-0.5">
              <Avatar user={msg.author} size={10} />
            </div>
            {/* Right: content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                <span className="text-sm font-medium text-[#1c1917]">{msg.author.username}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#78716c]">
                    {new Date(msg.created_at).toLocaleString()}
                  </span>
                  {msg.is_own && (
                    <button
                      onClick={() => deleteMessage(msg.id)}
                      className="text-xs text-[#78716c] hover:text-[#9a3412] transition-colors
                                 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                    >
                      {t.deleteBtn}
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#44403c] leading-relaxed break-words">{msg.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Root ───────────────────────────────────────────────────────── */
export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [activeTab, setActiveTab] = useState(tabFromHash)
  const [animKey, setAnimKey] = useState(0)
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('login')
  const t = T[lang]

  // Check if already logged in via cookie on mount
  useEffect(() => {
    if (!HAS_BACKEND) return
    fetch('/api/me', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(u => u && setUser(u))
      .catch(() => {})
  }, [])

  // The tab lives in the URL hash, so tabs can be linked to and the back button works
  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(tabFromHash())
      setAnimKey(k => k + 1)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
    try { localStorage.setItem('lang', lang) } catch { /* storage unavailable */ }
  }, [lang])

  const toggleLang = () => {
    setLang(l => l === 'en' ? 'zh' : 'en')
    setAnimKey(k => k + 1)
  }

  const openModal = (mode) => {
    setModalMode(mode)
    setShowModal(true)
  }

  const handleAuthSuccess = (userData) => {
    setUser(userData)
    setShowModal(false)
  }

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' })
    setUser(null)
  }

  const emailHref = `mailto:aaathomas920411@gmail.com?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(t.emailBody)}`

  return (
    <div className="min-h-screen bg-[#f7f3ed]" style={{ fontFamily: 'var(--font-sans)' }}>
      <div className="max-w-[820px] mx-auto border-x border-[#d6cfc4] min-h-screen flex flex-col bg-[#f7f3ed]">

        {/* ── Hero ── */}
        <header className="animate-hero relative px-4 pt-16 pb-8 border-b border-[#d6cfc4] sm:px-10 sm:pt-14 sm:pb-10">

          {/* Top-right controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2 sm:top-6 sm:right-8">
            {HAS_BACKEND && (user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-2 py-1 border border-[#d6cfc4] bg-white">
                  <Avatar user={user} size={5} />
                  <span className="text-[11px] text-[#78716c] max-w-[80px] truncate">{user.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title={t.auth.logout}
                  className="flex items-center gap-1 text-[11px] font-medium tracking-widest uppercase
                             px-2.5 py-1.5 border border-[#d6cfc4] text-[#78716c]
                             hover:border-[#9a3412] hover:text-[#9a3412] transition-colors duration-200"
                >
                  <SignOut size={12} />
                  {t.auth.logout}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openModal('login')}
                  className="flex items-center gap-1 text-[11px] font-medium tracking-widest uppercase
                             px-2.5 py-1.5 border border-[#d6cfc4] text-[#78716c]
                             hover:border-[#1c1917] hover:text-[#1c1917] transition-colors duration-200"
                >
                  <SignIn size={12} />
                  {t.auth.loginBtn}
                </button>
                <button
                  onClick={() => openModal('register')}
                  className="flex items-center gap-1 text-[11px] font-medium tracking-widest uppercase
                             px-2.5 py-1.5 border border-[#9a3412] text-[#9a3412]
                             hover:bg-[#9a3412] hover:text-white transition-colors duration-200"
                >
                  <UserPlus size={12} />
                  {t.auth.registerBtn}
                </button>
              </div>
            ))}
            <button
              onClick={toggleLang}
              className="text-[11px] font-medium tracking-widest uppercase
                         px-3 py-1.5 border border-[#d6cfc4] text-[#78716c]
                         hover:border-[#9a3412] hover:text-[#9a3412] transition-colors duration-200"
            >
              {lang === 'en' ? '中文' : 'EN'}
            </button>
          </div>

          <div className="flex flex-col items-center text-center gap-5 sm:flex-row sm:items-center sm:text-left sm:gap-8">
            <img src={profilePhoto} alt="Thomas Chang"
              className="w-20 h-20 rounded-full object-cover object-top flex-shrink-0
                         border-2 border-[#d6cfc4] sm:w-24 sm:h-24" />
            <div className="flex-1 min-w-0">
              <h1 className="text-[30px] leading-tight text-[#1c1917] mb-1 sm:text-[36px]"
                style={{ fontFamily: 'var(--font-serif)', fontWeight: 600 }}>
                Thomas Chang
                <span className="block text-[18px] font-normal italic text-[#78716c] sm:text-[22px]">張祐瑋</span>
              </h1>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#78716c] mt-2 mb-3 sm:text-[11px] sm:mt-3 sm:mb-4">
                {t.hero.subtitle}
              </p>
              <p className="text-xs text-[#78716c] mb-4 sm:mb-5">{t.hero.institution}</p>
              <div className="flex gap-2 flex-wrap justify-center sm:justify-start items-center">
                <a href="https://github.com/Thomas-Zhang-You-Wei" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-wide
                             border border-[#1c1917] text-[#1c1917] hover:bg-[#1c1917] hover:text-white transition-colors duration-200">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  GitHub
                </a>
                <a href="https://www.linkedin.com/in/yuwei-thomas/" target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-wide
                             border border-[#9a3412] text-[#9a3412] hover:bg-[#9a3412] hover:text-white transition-colors duration-200">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                  LinkedIn
                </a>
                <a href={emailHref}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-wide
                             border border-[#78716c] text-[#78716c] hover:bg-[#78716c] hover:text-white transition-colors duration-200">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  Email
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* ── Tab Nav ── */}
        <nav className="sticky top-0 z-10 border-b border-[#d6cfc4] bg-[#f7f3ed]/90 backdrop-blur-sm px-2 sm:px-10 overflow-x-auto">
          <div className="flex min-w-max">
            {t.tabs.slice(0, TAB_IDS.length).map((tab, i) => (
              <a key={tab} aria-current={activeTab === i ? 'page' : undefined} href={`#${TAB_IDS[i]}`}
                className={`relative px-3 py-4 text-[11px] font-medium tracking-[0.12em] uppercase
                            transition-colors duration-150 cursor-pointer whitespace-nowrap
                            sm:px-4 sm:text-xs sm:tracking-[0.15em]
                            ${activeTab === i ? 'text-[#1c1917]' : 'text-[#78716c] hover:text-[#1c1917]'}`}>
                {tab}
                {activeTab === i && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9a3412]" />}
              </a>
            ))}
          </div>
        </nav>

        {/* ── Content ── */}
        <main className="flex-1 px-4 py-8 sm:px-10 sm:py-10" key={animKey}>
          {activeTab === 0 && <AboutTab lang={lang} />}
          {activeTab === 1 && <ProjectsTab lang={lang} />}
          {activeTab === 2 && <AchievementsTab lang={lang} />}
          {activeTab === 3 && <ExperimentsTab lang={lang} />}
          {HAS_BACKEND && activeTab === 4 && <GuestbookTab lang={lang} user={user} openModal={openModal} />}
        </main>

        {/* ── Footer ── */}
        <footer className="px-4 py-6 border-t border-[#d6cfc4] text-center sm:px-10">
          <p className="text-xs text-[#78716c] italic" style={{ fontFamily: 'var(--font-serif)' }}>{t.footer}</p>
        </footer>

      </div>

      {/* ── Auth Modal ── */}
      {showModal && (
        <AuthModal
          mode={modalMode}
          setMode={setModalMode}
          onClose={() => setShowModal(false)}
          onSuccess={handleAuthSuccess}
          lang={lang}
        />
      )}
    </div>
  )
}
