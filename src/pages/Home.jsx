import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS } from '../lib/wow'

const muted = { color: '#8B96B0', fontSize: '12px' }

// Datum utan klockslag tolkas som lokal tid, så att dagen inte förskjuts
const formatDate = (value, options = { month: 'short', day: 'numeric' }) => {
  if (!value) return ''
  const date = new Date(value.length === 10 ? `${value}T00:00` : value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-US', options)
}

const latest = table =>
  supabase.from(table).select('*').order('created_at', { ascending: false }).limit(3)

function ActivityList({ title, color, to, items, empty, renderItem }) {
  return (
    <div>
      <h3 style={{ color, marginBottom: '12px', fontSize: '16px' }}>{title}</h3>
      {items.length === 0 ? <p className="sub">{empty}</p> : items.map(item => (
        <div key={item.id} style={{ fontSize: '14px', marginBottom: '8px' }}>
          <Link to={to} style={{ color: '#E6EAF2', textDecoration: 'none' }}>{renderItem(item)}</Link>
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const [data, setData] = useState({ news: [], raids: [], guides: [], threads: [] })
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const load = async () => {
      const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD
      try {
        const results = await Promise.all([
          latest('news'),
          supabase.from('raids').select('*').eq('status', 'open').gte('raid_date', today).order('raid_date').limit(3),
          latest('guides'),
          latest('forum_threads')
        ])
        const [news, raids, guides, threads] = results.map(r => r.data ?? [])
        setData({ news, raids, guides, threads })
        setFailed(results.some(r => r.error))
      } catch {
        setFailed(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const { news, raids, guides, threads } = data

  return (
    <>
      <div className="card" style={{ textAlign: 'center', padding: '56px 24px', marginBottom: '24px', position: 'relative' }}>
        <div className="hero-embers">
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
          <div className="ember"></div>
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="hero-title">Insignia</h1>
          <p className="sub" style={{ fontSize: '18px', marginBottom: '8px' }}>A guild for serious raiders in WoW Forever.</p>
          <p style={{ color: '#4C8DFF', fontStyle: 'italic', marginBottom: '32px' }}>United through honor. Built by community.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn">Apply for Membership</Link>
            <Link to="/join" className="btn" style={{ background: '#3ECF8E' }}>Already in Guild? Join Here</Link>
            <a href="https://discord.gg/4T9A5EqQb" target="_blank" rel="noopener noreferrer" className="btn discord-btn">Join our Discord</a>
          </div>
        </div>
      </div>

      {failed && <p role="alert" style={{ color: '#FF6B6B', marginBottom: '16px' }}>Some content could not be loaded. Try refreshing the page.</p>}
      {loading && <p className="sub" style={{ textAlign: 'center' }}>Loading...</p>}

      {!loading && (
        <>
          <div className="grid grid-2" style={{ marginBottom: '24px' }}>
            <div className="card">
              <h3 style={{ marginBottom: '16px', color: '#4C8DFF' }}>🗓️ Upcoming Raids</h3>
              {raids.length === 0 ? <p className="sub">No upcoming raids scheduled yet.</p> : raids.map(raid => (
                <div key={raid.id} style={{ padding: '12px', background: 'rgba(10,14,26,0.7)', borderRadius: '8px', marginBottom: '12px', border: '1px solid #1E2A45' }}>
                  <div style={{ fontWeight: 'bold', color: '#E6EAF2', fontFamily: 'Cinzel, serif' }}>{raid.name}</div>
                  <div style={muted}>
                    {formatDate(raid.raid_date, { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ marginBottom: '16px', color: '#FF6B6B' }}>⚔️ Classes</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {Object.entries(CLASS_COLORS).map(([cls, color]) => (
                  <span key={cls} style={{ color, fontWeight: 'bold', background: 'rgba(30,42,69,0.8)', padding: '4px 12px', borderRadius: '20px' }}>{cls}</span>
                ))}
              </div>
            </div>
          </div>

          {news.length > 0 && (
            <div className="card" style={{ marginBottom: '24px' }}>
              <h2 style={{ marginBottom: '20px', color: '#4C8DFF' }}>📢 Latest News</h2>
              {news.map(item => (
                <div key={item.id} style={{ padding: '16px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontFamily: 'Cinzel', fontSize: '12px', color: '#FFD700', marginBottom: '6px' }}>{formatDate(item.created_at)}</div>
                  <h3 style={{ fontSize: '18px', marginBottom: '8px', color: '#E6EAF2' }}>{item.title}</h3>
                  <p style={{ color: '#B8C2D9', whiteSpace: 'pre-wrap' }}>{item.content}</p>
                </div>
              ))}
            </div>
          )}

          <div className="card">
            <h2 style={{ marginBottom: '20px', color: '#FFD700' }}>🔔 Latest Activity</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '32px' }}>
              <ActivityList title="📖 New Guides" color="#9C27B0" to="/guides" items={guides} empty="No new guides yet."
                renderItem={g => (
                  <>
                    <strong style={{ color: CLASS_COLORS[g.wow_class] }}>{g.title}</strong>
                    <span style={{ ...muted, marginLeft: '6px' }}>• {formatDate(g.created_at)}</span>
                  </>
                )} />
              <ActivityList title="💬 Latest in Forum" color="#3ECF8E" to="/forum" items={threads} empty="No new posts yet."
                renderItem={t => (
                  <>
                    <strong>{t.title}</strong>
                    <span style={{ ...muted, marginLeft: '6px' }}>by {t.author_name || 'Someone'} • {formatDate(t.created_at)}</span>
                  </>
                )} />
            </div>
          </div>
        </>
      )}
    </>
  )
}