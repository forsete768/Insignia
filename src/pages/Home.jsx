import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS } from '../lib/wow'

export default function Home() {
  const [news, setNews] = useState([])
  const [upcomingRaids, setUpcomingRaids] = useState([])

  useEffect(() => {
    fetchNews()
    fetchRaids()
  }, [])

  const fetchNews = async () => {
    const { data } = await supabase.from('news').select('*').order('created_at', { ascending: false }).limit(3)
    if (data) setNews(data)
  }

  const fetchRaids = async () => {
    const { data } = await supabase.from('raids').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(3)
    if (data) setUpcomingRaids(data)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <>
      {/* DEL 1: NYHETER */}
      {news.length > 0 && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ marginBottom: '20px', borderBottom: '1px solid #1E2A45', paddingBottom: '12px' }}>📢 Latest News</h2>
          {news.map(item => (
            <div key={item.id} className="news-item">
              <div className="news-date">{formatDate(item.created_at)}</div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px', color: '#E6EAF2' }}>{item.title}</h3>
              <p style={{ color: '#8B96B0', lineHeight: '1.6' }}>{item.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* DEL 2: HERO / VÄLKOMST MED GNISTOR */}
      <div className="card hero-card" style={{ textAlign: 'center', padding: '56px 24px', position: 'relative' }}>
        
        {/* De svävande gnistorna */}
        <div className="hero-embers">
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
        </div>

        {/* Innehållet (z-index 1 så det ligger OVANFÖR gnistorna) */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '44px' }}>Insignia</h1>
          <p className="sub" style={{ fontSize: '18px', marginBottom: '8px' }}>
            A guild for serious raiders in WoW Forever.
          </p>
          <p style={{ color: '#4C8DFF', fontStyle: 'italic', marginBottom: '32px', fontSize: '16px', letterSpacing: '1px' }}>
            United through honor. Built by community.
          </p>
          
          {/* Knapparna */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn">Apply for membership →</Link>
            
            {/* Discord-knappen (Byt ut länken mot er riktiga Discord-invite senare!) */}
            <a href="https://discord.gg/your-invite-link" target="_blank" rel="noopener noreferrer" className="btn discord-btn">
              Join our Discord
            </a>
          </div>
        </div>
      </div>

      {/* DEL 3: RAIDS OCH KLASSER */}
      <div className="grid grid-2" style={{ marginTop: '24px' }}>
        
        {/* Upcoming Raids */}
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>🗓️ Upcoming Raids</h3>
          {upcomingRaids.length === 0 ? (
            <p className="sub" style={{ marginBottom: 0, fontSize: '14px' }}>No upcoming raids scheduled yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {upcomingRaids.map(raid => (
                <div key={raid.id} style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                  padding: '12px', background: '#0A0E1A', borderRadius: '8px', border: '1px solid #1E2A45' 
                }}>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#E6EAF2', fontSize: '15px' }}>{raid.name}</div>
                    <div style={{ fontSize: '12px', color: '#8B96B0', marginTop: '2px' }}>{raid.raid_date}</div>
                  </div>
                  <span style={{ 
                    fontSize: '12px', color: '#3ECF8E', fontWeight: 'bold',
                    background: 'rgba(62, 207, 142, 0.1)', padding: '4px 8px', borderRadius: '4px'
                  }}>
                    {raid.size}-man
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Klasser */}
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>⚔️ Classes</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {Object.entries(CLASS_COLORS).map(([cls, color]) => (
              <span key={cls} style={{ color: color, fontWeight: 'bold', fontSize: '14px', background: '#1E2A45', padding: '4px 12px', borderRadius: '20px' }}>
                {cls}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}