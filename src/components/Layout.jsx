import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'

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

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showPlayer, setShowPlayer] = useState(false)
  const [currentTrack, setCurrentTrack] = useState(0)

  const playlist = [
    { title: 'Moonglade', src: '/music/Moonglade.mp3' },
    { title: 'Elwynn Forest', src: '/music/Elwynn.mp3' }
  ]

  const switchTrack = (index) => setCurrentTrack(index)
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="header" style={{
        borderBottom: '2px solid #FFD700',
        position: 'sticky',
        top: 0,
        zIndex: 200,
        background: 'rgba(10, 14, 26, 0.98)',
        backdropFilter: 'blur(10px)'
      }}>
        <div className="container header-inner" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '14px 24px',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          
          {/* Logotyp med magisk runa-glow */}
          <NavLink to="/" className="logo" onClick={closeMenu} style={{ textDecoration: 'none' }}>
            <span style={{
              fontFamily: 'Cinzel, serif',
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#E6EAF2',
              letterSpacing: '8px',
              textShadow: '0 0 10px rgba(255, 215, 0, 0.8), 0 0 20px rgba(255, 215, 0, 0.6), 0 0 40px rgba(255, 215, 0, 0.4), 0 0 80px rgba(255, 215, 0, 0.2)',
              transition: 'all 0.3s ease'
            }}>
              INSI<span style={{ color: '#FFD700', textShadow: '0 0 15px rgba(255, 215, 0, 1), 0 0 30px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.5)' }}>G</span>NIA
            </span>
          </NavLink>

          {/* Menu-knapp */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: menuOpen ? 'rgba(255, 215, 0, 0.15)' : 'transparent',
              border: `1px solid ${menuOpen ? '#FFD700' : '#1E2A45'}`,
              color: '#FFD700',
              fontSize: '20px',
              padding: '10px 18px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Cinzel, serif',
              fontWeight: 'bold',
              letterSpacing: '2px',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={e => { if (!menuOpen) { e.target.style.background = 'rgba(255, 215, 0, 0.15)'; e.target.style.borderColor = '#FFD700' }}}
            onMouseLeave={e => { if (!menuOpen) { e.target.style.background = 'transparent'; e.target.style.borderColor = '#1E2A45' }}}
            title="Toggle Menu"
          >
            {menuOpen ? '✕ CLOSE' : '☰ MENU'}
          </button>
        </div>

        {/* Dropdown-menyn */}
        {menuOpen && (
          <div style={{
            background: 'rgba(10, 14, 26, 0.98)',
            borderTop: '1px solid #1E2A45',
            padding: '20px 24px',
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'center',
            borderBottom: '2px solid #FFD700'
          }}>
            {links.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={closeMenu}
                style={({ isActive }) => ({
                  padding: '12px 22px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: isActive ? '#FFD700' : (l.special ? '#4C8DFF' : '#B8C2D9'),
                  background: isActive ? 'rgba(255, 215, 0, 0.15)' : (l.special ? 'rgba(76, 141, 255, 0.1)' : 'rgba(30, 42, 69, 0.4)'),
                  fontWeight: isActive ? 'bold' : 'normal',
                  fontSize: '14px',
                  fontFamily: 'Cinzel, serif',
                  letterSpacing: '1px',
                  border: isActive ? '1px solid #FFD700' : (l.special ? '1px solid #4C8DFF' : '1px solid transparent'),
                  transition: 'all 0.2s',
                  minWidth: '140px',
                  textAlign: 'center'
                })}
                onMouseEnter={e => {
                  if (!e.target.style.border.includes('#FFD700') && !e.target.style.border.includes('#4C8DFF')) {
                    e.target.style.background = 'rgba(255, 215, 0, 0.1)';
                    e.target.style.color = '#FFD700';
                  }
                }}
                onMouseLeave={e => {
                  if (!e.target.style.border.includes('#FFD700') && !e.target.style.border.includes('#4C8DFF')) {
                    e.target.style.background = 'rgba(30, 42, 69, 0.4)';
                    e.target.style.color = '#B8C2D9';
                  }
                }}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="container page"><Outlet /></main>

      <footer className="footer">
        <div className="container">Insignia · WoW Forever · Built with React + Supabase</div>
      </footer>

      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 100 }}>
        {showPlayer && (
          <div style={{ background: 'rgba(10, 14, 26, 0.95)', border: '1px solid #4C8DFF', borderRadius: '12px', padding: '16px', marginBottom: '12px', backdropFilter: 'blur(10px)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', width: '280px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ color: '#4C8DFF', fontWeight: 'bold', fontSize: '14px' }}>🎧 Insignia Ambience</span>
              <button onClick={() => setShowPlayer(false)} style={{ background: 'none', border: 'none', color: '#8B96B0', cursor: 'pointer', fontSize: '18px' }}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {playlist.map((track, index) => (
                <button key={index} onClick={() => switchTrack(index)} style={{ background: currentTrack === index ? 'rgba(76, 141, 255, 0.2)' : 'rgba(255,255,255,0.05)', border: currentTrack === index ? '1px solid #4C8DFF' : '1px solid transparent', color: currentTrack === index ? '#4C8DFF' : '#8B96B0', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', textAlign: 'left', fontSize: '13px', fontWeight: currentTrack === index ? 'bold' : 'normal', transition: 'all 0.2s ease' }}>
                  {currentTrack === index ? '▶ ' : '♪ '}{track.title}
                </button>
              ))}
            </div>
            <audio key={currentTrack} controls autoPlay src={playlist[currentTrack].src} style={{ width: '100%', height: '32px' }} />
          </div>
        )}
        <button onClick={() => setShowPlayer(!showPlayer)} style={{ background: '#4C8DFF', color: 'white', border: 'none', borderRadius: '50%', width: '56px', height: '56px', fontSize: '24px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(76, 141, 255, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease' }} title="Toggle Music Player">
          🎵
        </button>
      </div>
    </>
  )
}