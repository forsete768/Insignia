import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS } from '../lib/wow'

export default function Home() {
  const [news, setNews] = useState([])
  const [upcomingRaids, setUpcomingRaids] = useState([])
  const [recentGuides, setRecentGuides] = useState([])
  const [recentForumPosts, setRecentForumPosts] = useState([])

  useEffect(() => {
    fetchNews()
    fetchRaids()
    fetchRecentActivity()
  }, [])

  const fetchNews = async () => {
    const { data } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3)
    if (data) setNews(data)
  }

  const fetchRaids = async () => {
    const { data } = await supabase
      .from('raids')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(3)
    if (data) setUpcomingRaids(data)
  }

  // 🆕 Hämtar senaste guiderna och forumtrådarna
  const fetchRecentActivity = async () => {
    const { data: guidesData } = await supabase
      .from('guides')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3)
    if (guidesData) setRecentGuides(guidesData)

    // Använder RÄTT tabellnamn: forum_threads
    const { data: forumData } = await supabase
      .from('forum_threads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(3)
    if (forumData) setRecentForumPosts(forumData)
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('sv-SE', { month: 'short', day: 'numeric' })
  }

  // Smart fallback för författare – hittar rätt fält oavsett namn
  const getAuthor = (post) => {
    return post.author_name || post.author || post.username || post.user_name || 'Någon'
  }

  return (
    <>
      {/* === NYHETER === */}
      {news.length > 0 && (
        <div className="card" style={{ marginBottom: '32px', borderLeft: '3px solid #4C8DFF', paddingLeft: '20px' }}>
          <h2 style={{ marginBottom: '20px', color: '#4C8DFF' }}>📢 Latest News</h2>
          {news.map(item => (
            <div key={item.id} className="news-item">
              <div className="news-date">{formatDate(item.created_at)}</div>
              <h3 style={{ fontSize: '18px', marginBottom: '8px', color: '#E6EAF2' }}>{item.title}</h3>
              <p style={{ color: '#B8C2D9', lineHeight: '1.6' }}>{item.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* === 🔔 SENASTE AKTIVITETEN === */}
      <div className="card" style={{ marginBottom: '32px', borderLeft: '3px solid #FFD700', paddingLeft: '20px' }}>
        <h2 style={{ marginBottom: '20px', color: '#FFD700' }}>🔔 Senaste Aktiviteten</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>

          {/* Guider */}
          <div>
            <h3 style={{ color: '#9C27B0', marginBottom: '12px', fontSize: '16px', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>
              📖 Nya Guider
            </h3>
            {recentGuides.length === 0 ? (
              <p className="sub" style={{ fontSize: '14px' }}>Inga nya guider än.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentGuides.map(g => (
                  <div key={g.id} style={{ fontSize: '14px' }}>
                    <Link to="/guides" style={{ color: '#E6EAF2', textDecoration: 'none', transition: 'color 0.2s' }}>
                      <strong style={{ color: CLASS_COLORS[g.wow_class] || '#E6EAF2' }}>{g.title}</strong>
                      <span style={{ color: '#8B96B0', fontSize: '12px', marginLeft: '6px' }}>
                        ({g.wow_class}) • {formatDate(g.created_at)}
                      </span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Forum */}
          <div>
            <h3 style={{ color: '#3ECF8E', marginBottom: '12px', fontSize: '16px', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>
              💬 Senaste i Forumet
            </h3>
            {recentForumPosts.length === 0 ? (
              <p className="sub" style={{ fontSize: '14px' }}>Inga nya inlägg än.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentForumPosts.map(p => (
                  <div key={p.id} style={{ fontSize: '14px' }}>
                    <Link to="/forum" style={{ color: '#E6EAF2', textDecoration: 'none', transition: 'color 0.2s' }}>
                      <strong>{p.title}</strong>
                      <span style={{ color: '#8B96B0', fontSize: '12px', marginLeft: '6px' }}>
                        av {getAuthor(p)} • {formatDate(p.created_at)}
                      </span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* === HERO SEKTION === */}
      <div className="card" style={{ textAlign: 'center', padding: '56px 24px', position: 'relative' }}>
        <div className="hero-embers">
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="hero-title">Insignia</h1>
          <p className="sub" style={{ fontSize: '18px', marginBottom: '8px' }}>
            A guild for serious raiders in WoW Forever.
          </p>
          <p style={{
            color: '#4C8DFF',
            fontStyle: 'italic',
            marginBottom: '32px',
            fontSize: '16px',
            letterSpacing: '1px',
            textShadow: '0 2px 6px rgba(0,0,0,0.9)'
          }}>
            United through honor. Built by community.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn">Apply for Membership</Link>
            <Link to="/join" className="btn" style={{ background: '#3ECF8E' }}>Already in Guild? Join Here</Link>
            <a
              href="https://discord.gg/4T9A5EqQb"
              target="_blank"
              rel="noopener noreferrer"
              className="btn discord-btn"
            >
              Join our Discord
            </a>
          </div>
        </div>
      </div>

      {/* === RAIDS & CLASSES === */}
      <div className="grid grid-2" style={{ marginTop: '24px' }}>
        <div className="card" style={{ borderLeft: '3px solid #4C8DFF', paddingLeft: '20px' }}>
          <h3 style={{ marginBottom: '16px', color: '#4C8DFF' }}>🗓️ Upcoming Raids</h3>
          {upcomingRaids.length === 0 ? (
            <p className="sub" style={{ marginBottom: 0, fontSize: '14px' }}>
              No upcoming raids scheduled yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {upcomingRaids.map(raid => (
                <div key={raid.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  background: 'rgba(10, 14, 26, 0.7)',
                  borderRadius: '8px',
                  border: '1px solid #1E2A45'
                }}>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#E6EAF2', fontSize: '15px', fontFamily: 'Cinzel, serif' }}>
                      {raid.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#8B96B0', marginTop: '2px' }}>
                      {raid.raid_date}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '12px',
                    color: '#3ECF8E',
                    fontWeight: 'bold',
                    background: 'rgba(62, 207, 142, 0.1)',
                    padding: '4px 8px',
                    borderRadius: '4px'
                  }}>
                    {raid.size}-man
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ borderLeft: '3px solid #FF6B6B', paddingLeft: '20px' }}>
          <h3 style={{ marginBottom: '16px', color: '#FF6B6B' }}>⚔️ Classes</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {Object.entries(CLASS_COLORS).map(([cls, color]) => (
              <span key={cls} style={{
                color: color,
                fontWeight: 'bold',
                fontSize: '14px',
                background: 'rgba(30, 42, 69, 0.8)',
                padding: '4px 12px',
                borderRadius: '20px',
                textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                fontFamily: 'Cinzel, serif',
                letterSpacing: '1px'
              }}>
                {cls}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}