import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { CLASS_COLORS } from '../lib/wow'
import NextRaid from '../components/NextRaid'

const muted = { color: '#8B96B0', fontSize: '12px' }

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
  const [data, setData] = useState({ news: [], guides: [], threads: [], members: [], needs: [] })
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const results = await Promise.all([
          latest('news'),
          latest('guides'),
          latest('forum_threads'),
          supabase.from('applications').select('wow_class').eq('status', 'approved'),
          supabase.from('guild_needs').select('*').eq('needed', true).order('wow_class')
        ])
        const [news, guides, threads, roster, needs] = results.map(r => r.data ?? [])
        setData({ news, guides, threads, members: roster, needs })
        setFailed(results.some(r => r.error))
      } catch {
        setFailed(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const { news, guides, threads, members, needs } = data

  // Räkna medlemmar per klass
  const counts = members.reduce((acc, m) => {
    acc[m.wow_class] = (acc[m.wow_class] || 0) + 1
    return acc
  }, {})
  const neededClasses = needs.map(n => n.wow_class)

  return (
    <>
      <div className="card" style={{ textAlign: 'center', padding: '56px 24px', marginBottom: '24px' }}>
        <h1 className="hero-title">Insignia</h1>
        <p className="sub" style={{ fontSize: '18px', marginBottom: '8px' }}>A guild for serious raiders in WoW Forever.</p>
        <p style={{ color: '#4C8DFF', fontStyle: 'italic', marginBottom: '32px' }}>United through honor. Built by community.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/apply" className="btn">Apply for Membership</Link>
          <Link to="/join" className="btn" style={{ background: '#3ECF8E' }}>Already in Guild? Join Here</Link>
          <a href="https://discord.gg/4T9A5EqQb" target="_blank" rel="noopener noreferrer" className="btn discord-btn">Join our Discord</a>
        </div>
      </div>

      <NextRaid />

      {failed && <p role="alert" style={{ color: '#FF6B6B', marginBottom: '16px' }}>Some content could not be loaded. Try refreshing the page.</p>}
      {loading && <p className="sub" style={{ textAlign: 'center' }}>Loading...</p>}

      {!loading && (
        <>
          <div className="card">
            <h3 style={{ marginBottom: '12px', color: '#FF6B6B' }}>⚔️ Guild Composition</h3>
            <p style={{ ...muted, marginBottom: '12px' }}>
              {members.length} raiders • Click a class to see who plays it
            </p>

            {neededClasses.length > 0 && (
              <p style={{ color: '#FF6B6B', fontWeight: 'bold', fontSize: '13px', marginBottom: '12px' }}>
                🔍 We're looking for: {neededClasses.join(', ')}
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '8px' }}>
              {Object.entries(CLASS_COLORS).map(([cls, color]) => {
                const n = counts[cls] || 0
                const isNeeded = neededClasses.includes(cls)
                return (
                  <Link
                    key={cls}
                    to={`/roster?class=${cls}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      borderRadius: '20px',
                      textDecoration: 'none',
                      fontWeight: 'bold',
                      background: isNeeded ? 'rgba(255,107,107,0.1)' : 'rgba(30,42,69,0.8)',
                      border: `1px solid ${isNeeded ? '#FF6B6B' : color}`,
                      opacity: n > 0 ? 1 : 0.7,
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    <span style={{ color: isNeeded ? '#FF6B6B' : color }}>
                      {isNeeded ? '🔍 ' : ''}{cls}
                    </span>
                    <span style={{
                      fontSize: '12px',
                      color: n > 0 ? '#E6EAF2' : '#FF6B6B',
                      background: n > 0 ? 'rgba(0,0,0,0.3)' : 'transparent',
                      padding: '2px 8px',
                      borderRadius: '10px'
                    }}>
                      {n}
                    </span>
                  </Link>
                )
              })}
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