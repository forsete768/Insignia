import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import './Layout.css'

const links = [
  { to: '/', label: '🏠 Home', end: true },
  { to: '/forum', label: '💬 Forum' },
  { to: '/roster', label: '👥 Roster' },
  { to: '/raids', label: '⚔️ Raids' },
  { to: '/progress', label: '📊 Progress' },
  { to: '/guides', label: '📖 Guides' },
  { to: '/addons', label: '🧩 Addons' },
  { to: '/apply', label: '📝 Apply' },
  { to: '/admin', label: '🛡️ Admin' },
  { to: '/login', label: '🔐 Officer Login', special: true },
]

const playlist = [
  { title: 'Moonglade', src: '/music/Moonglade.mp3' },
  { title: 'Elwynn Forest', src: '/music/Elwynn.mp3' },
]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => setMenuOpen(false), [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = e => e.key === 'Escape' && setMenuOpen(false)
    const onPointer = e => !headerRef.current.contains(e.target) && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  return (
    <header className="header ins-header" ref={headerRef}>
      <div className="container header-inner ins-bar">
        <NavLink to="/" className="logo ins-logo" aria-label="Insignia, startsidan">
          INSI<span>G</span>NIA
        </NavLink>
        <button
          type="button"
          className="ins-menu-btn"
          onClick={() => setMenuOpen(open => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-menu"
        >
          {menuOpen ? '✕ CLOSE' : '☰ MENU'}
        </button>
      </div>

      {menuOpen && (
        <nav id="main-menu" className="ins-menu">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                l.special
                  ? `ins-link ins-link-special${isActive ? ' active' : ''}`
                  : `ins-link${isActive ? ' active' : ''}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

function MusicPlayer() {
  const [open, setOpen] = useState(false)
  const [started, setStarted] = useState(false)
  const [track, setTrack] = useState(0)

  const toggle = () => {
    setOpen(o => !o)
    setStarted(true)
  }

  return (
    <div className="ins-player">
      {started && (
        <div className="ins-panel" hidden={!open}>
          <div className="ins-panel-head">
            <span>🎧 Insignia Ambience</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Stäng spelaren">×</button>
          </div>
          {playlist.map((t, i) => (
            <button
              key={t.src}
              type="button"
              className="ins-track"
              aria-pressed={track === i}
              onClick={() => setTrack(i)}
            >
              {track === i ? '▶ ' : '♪ '}{t.title}
            </button>
          ))}
          <audio
            key={track}
            controls
            autoPlay
            src={playlist[track].src}
            onEnded={() => setTrack(i => (i + 1) % playlist.length)}
          />
        </div>
      )}
      <button type="button" className="ins-fab" onClick={toggle} aria-expanded={open} aria-label="Musikspelare">
        🎵
      </button>
    </div>
  )
}

export default function Layout() {
  return (
    <>
      <Header />
      <main className="container page"><Outlet /></main>
      <footer className="footer">
        <div className="container">Insignia · WoW Forever · Built with React + Supabase</div>
      </footer>
      <MusicPlayer />
    </>
  )
}