import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/forum', label: 'Forum' },
  { to: '/roster', label: 'Roster' },
  { to: '/raids', label: 'Raids' },
  { to: '/guides', label: 'Guides' }, // Ny sida!
  { to: '/apply', label: 'Apply' },
  { to: '/admin', label: 'Admin' },
]

export default function Layout() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [showPlayer, setShowPlayer] = useState(false)

  // 🎧 BYT UT DENNA LÄNK MOT DIN EGEN MP3-LÅT SENARE!
  const musicUrl = "https://cdn.pixabay.com/download/audio/2022/10/25/audio_946bc55598.mp3?filename=epic-cinematic-ambient-124056.mp3"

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

      {/* 🎧 MUSIC PLAYER (Flytande i nedre högra hörnet) */}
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
            <audio 
              controls 
              autoPlay 
              src={musicUrl} 
              style={{ width: '100%', height: '32px' }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
            <p style={{ fontSize: '11px', color: '#8B96B0', marginTop: '8px', marginBottom: 0, textAlign: 'center' }}>
              {isPlaying ? 'Playing epic vibes...' : 'Paused'}
            </p>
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
          {isPlaying ? '⏸' : '🎵'}
        </button>
      </div>
    </>
  )
}