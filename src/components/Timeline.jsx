import { useEffect, useRef, useState } from 'react'
import { ui, sections, asset } from '../data.js'
import './Timeline.css'

// PDF dibuat dari data.js oleh scripts/pdf.mjs saat `npm run build`, jadi selalu ikut data terbaru
const portfolio = [
  { lang: 'id', label: ui.langId, file: 'Portfolio-Adam-Wahyu-Hariyadi-ID.pdf' },
  { lang: 'en', label: ui.langEn, file: 'Portfolio-Adam-Wahyu-Hariyadi-EN.pdf' },
]

function Download({ t }) {
  const ref = useRef(null)
  const [loading, setLoading] = useState(false)

  // Unduh lewat fetch supaya ada loading bar selama PDF diambil (di dev PDF dibuat dulu, butuh beberapa detik)
  const download = async (e, p) => {
    e.preventDefault()
    ref.current.open = false
    if (loading) return
    setLoading(true)
    try {
      const res = await fetch(asset(p.file))
      if (!res.ok) throw new Error(res.status)
      const url = URL.createObjectURL(await res.blob())
      const a = Object.assign(document.createElement('a'), { href: url, download: p.file })
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      window.location.assign(asset(p.file)) // fetch gagal: biarkan browser yang mengunduh
    } finally {
      setLoading(false)
    }
  }
  // <details> tidak menutup sendiri saat klik di luar atau tekan Escape
  useEffect(() => {
    const close = (e) => {
      if (ref.current?.open && (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current.contains(e.target)))) ref.current.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <>
    {loading && <div className="timeline__loading" role="progressbar" aria-label={t(ui.downloading)} />}
    <details className="timeline__dl" ref={ref}>
      <summary className="timeline__btn" aria-label={t(ui.downloadPortfolio)} title={t(ui.downloadPortfolio)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </summary>
      <ul className="timeline__menu">
        <li className="timeline__menu-title">{t(ui.downloadPortfolio)}</li>
        {portfolio.map((p) => (
          <li key={p.lang}>
            <a href={asset(p.file)} download hrefLang={p.lang} onClick={(e) => download(e, p)}>{t(p.label)}</a>
          </li>
        ))}
      </ul>
    </details>
    </>
  )
}

// Navigasi bawah ala timeline After Effects: keyframe = section, playhead = posisi scroll.
export default function Timeline({ active, isDark, toggleTheme, lang, t, toggleLang }) {
  return (
    <nav className="timeline" aria-label={t(ui.nav)}>
      <a className="timeline__home" href="#top" aria-label={t(ui.home)}>AWH</a>
      <div className="timeline__track">
        <div className="timeline__playhead" aria-hidden="true" />
        {sections.map(([id, label], i) => (
          <a
            key={id}
            href={`#${id}`}
            className="key"
            style={{ left: `${(i / (sections.length - 1)) * 100}%` }}
            aria-current={active === id ? 'location' : undefined}
            aria-label={t(label)}
          >
            <span className="key__diamond" aria-hidden="true" />
            <span className="key__label">{t(label)}</span>
          </a>
        ))}
      </div>
      <Download t={t} />
      <button className="timeline__btn timeline__lang" type="button" onClick={toggleLang} aria-label={t(ui.switchLang)} lang={lang === 'id' ? 'en' : 'id'}>
        {lang === 'id' ? 'EN' : 'ID'}
      </button>
      <button className="timeline__btn" type="button" onClick={toggleTheme} aria-label={t(isDark ? ui.toLight : ui.toDark)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
        </svg>
      </button>
    </nav>
  )
}
