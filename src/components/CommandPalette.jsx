import { useEffect, useRef } from 'react'

export function CommandPalette({ open, onClose, query, setQuery, sel, setSel, actions, t, searchIcon }) {
  const inputRef = useRef(null)
  const escRef = useRef(null)
  const listRef = useRef(null)
  const lastFocusRef = useRef(null)

  const q = query.trim().toLowerCase()
  const filtered = q
    ? actions.filter((a) => `${a.label} ${a.hint} ${a.keywords || ''}`.toLowerCase().includes(q))
    : actions
  const active = Math.min(sel, Math.max(0, filtered.length - 1))

  useEffect(() => {
    if (open) {
      lastFocusRef.current = document.activeElement
      const id = requestAnimationFrame(() => inputRef.current?.focus())
      return () => cancelAnimationFrame(id)
    }
    if (lastFocusRef.current instanceof HTMLElement) {
      lastFocusRef.current.focus()
      lastFocusRef.current = null
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const item = listRef.current?.children[active]
    item?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'Tab') {
        e.preventDefault()
        const target = document.activeElement === inputRef.current ? escRef.current : inputRef.current
        target?.focus()
      } else if (e.key === 'ArrowDown' && filtered.length) {
        e.preventDefault()
        setSel((active + 1) % filtered.length)
      } else if (e.key === 'ArrowUp' && filtered.length) {
        e.preventDefault()
        setSel((active - 1 + filtered.length) % filtered.length)
      } else if (e.key === 'Enter' && filtered[active]) {
        e.preventDefault()
        filtered[active].run()
        onClose()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, active, filtered, onClose, setSel])

  return (
    <div
      className={`cmd-backdrop${open ? ' open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      aria-label={t.dialogLabel}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="cmd-box">
        <div className="cmd-head">
          {searchIcon}
          <input
            ref={inputRef}
            className="cmd-input"
            type="text"
            value={query}
            tabIndex={open ? 0 : -1}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            aria-autocomplete="list"
            aria-controls="cmd-results"
            aria-activedescendant={open && filtered[active] ? `cmd-opt-${active}` : undefined}
            onChange={(e) => { setQuery(e.target.value); setSel(0) }}
          />
          <button ref={escRef} type="button" className="cmd-esc" tabIndex={open ? 0 : -1} onClick={onClose} aria-label={t.close}>
            ESC
          </button>
        </div>
        <ul ref={listRef} id="cmd-results" className="cmd-list" role="listbox">
          {filtered.length ? filtered.map((action, i) => (
            <li
              key={action.id}
              id={`cmd-opt-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'sel' : undefined}
              onPointerMove={() => { if (i !== active) setSel(i) }}
              onClick={() => { action.run(); onClose() }}
            >
              <span>{action.label}</span>
              <small>{action.hint}</small>
            </li>
          )) : (
            <li className="cmd-empty" role="presentation">{t.empty}</li>
          )}
        </ul>
      </div>
    </div>
  )
}
