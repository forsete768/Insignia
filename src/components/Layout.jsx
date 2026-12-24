import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/forum', label: 'Forum' },
  { to: '/roster', label: 'Roster' },
  { to: '/raids', label: 'Raids' },
  { to: '/guides', label: 'Guides' },
  { to: '/apply', label: 'Apply' },
  { to: '/admin', label: 'Admin' },
]

export default function Layout() {
  const [showPlayer, setShowPlayer] = useState(false)
  const [currentTrack, setCurrentTrack] = useState(0)

  // 🎧 DIN SPELLISTA
  const playlist = [
    { title: 'Moonglade', src: '/music/Moonglade.mp3' },
    { title: 'Elwynn Forest', src: '/music/Elwynn.mp3' }
  ]

  const switchTrack = (index) => {
    setCurrentTrack(index)
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <NavLink to="/" className="logo">INSI<span>G</span>NIA</NavLink>
          <nav className="nav">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
            ))}
            <NavLink to="/login">Officer Login</NavLink>
          </nav>
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">Insignia · WoW Forever · Built with React + Supabase</div>
      </footer>

      {/* 🎧 MUSIC PLAYER (Med spellista) */}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 100 }}>
        {showPlayer && (
          <div style={{ 
            background: 'rgba(10, 14, 26, 0.95)', 
            border: '1px solid #4C8DFF', 
            borderRadius: '12px', 
            padding: '16px', 
            marginBottom: '12px', 
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            width: '280px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ color: '#4C8DFF', fontWeight: 'bold', fontSize: '14px' }}>🎧 Insignia Ambience</span>
              <button onClick={() => setShowPlayer(false)} style={{ background: 'none', border: 'none', color: '#8B96B0', cursor: 'pointer', fontSize: '18px' }}>×</button>
            </div>
            
            {/* Track List (Knappar för att byta låt) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {playlist.map((track, index) => (
                <button
                  key={index}
                  onClick={() => switchTrack(index)}
                  style={{
                    background: currentTrack === index ? 'rgba(76, 141, 255, 0.2)' : 'rgba(255,255,255,0.05)',
                    border: currentTrack === index ? '1px solid #4C8DFF' : '1px solid transparent',
                    color: currentTrack === index ? '#4C8DFF' : '#8B96B0',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: currentTrack === index ? 'bold' : 'normal',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {currentTrack === index ? '▶ ' : '♪ '}{track.title}
                </button>
              ))}
            </div>

            {/* Audio Player */}
            <audio 
              key={currentTrack} // Tvingar audio-elementet att ladda om när spåret byts
              controls 
              autoPlay 
              src={playlist[currentTrack].src} 
              style={{ width: '100%', height: '32px' }}
            />
          </div>
        )}
        
        <button 
          onClick={() => setShowPlayer(!showPlayer)}
          style={{ 
            background: '#4C8DFF', 
            color: 'white', 
            border: 'none', 
            borderRadius: '50%', 
            width: '56px', 
            height: '56px', 
            fontSize: '24px', 
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(76, 141, 255, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease'
          }}
          title="Toggle Music Player"
        >
          🎵
        </button>
      </div>
    </>
  )
}