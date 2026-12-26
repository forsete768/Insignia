import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

const ROLES = [
  { role: 'Tank', label: '🛡️ Tanks', color: '#3ECF8E' },
  { role: 'Healer', label: '✨ Healers', color: '#FFD700' },
  { role: 'DPS', label: '⚔️ DPS', color: '#FF6B6B' }
]

const timeLeft = ms => [
  ['Days', Math.floor(ms / 86400000)],
  ['Hours', Math.floor(ms / 3600000) % 24],
  ['Min', Math.floor(ms / 60000) % 60],
  ['Sec', Math.floor(ms / 1000) % 60]
]

export default function NextRaid() {
  const [raid, setRaid] = useState(null)
  const [signups, setSignups] = useState([])
  const [now, setNow] = useState(Date.now())
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    const load = async () => {
      const { data: next, error } = await supabase.from('raids').select('*')
        .eq('status', 'open')
        .gt('raid_date', new Date().toISOString())
        .order('raid_date')
        .limit(1)
        .maybeSingle()
      if (error || !active) return
      let list = []
      if (next) {
        const { data } = await supabase.from('raid_signups').select('role').eq('raid_id', next.id)
        list = data ?? []
      }
      if (active) { setRaid(next); setSignups(list) }
    }
    load()
    return () => { active = false }
  }, [reload])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const left = raid ? new Date(raid.raid_date).getTime() - now : 0

  useEffect(() => {
    if (raid && left <= 0) setReload(n => n + 1)
  }, [raid, left <= 0])

  if (!raid || left <= 0) return null

  return (
    <div style={{ textAlign: 'center', padding: '24px 16px', marginBottom: '24px', background: 'rgba(10,14,26,0.75)', border: '1px solid #1E2A45', borderRadius: '12px' }}>
      <p style={{ color: '#8B96B0', textTransform: 'uppercase', letterSpacing: '3px', fontSize: '12px' }}>⏰ Next Raid</p>
      <h2 style={{ color: '#FFD700', fontFamily: 'Cinzel, serif' }}>{raid.name}</h2>
      <p style={{ color: '#B8C2D9' }}>
        {new Date(raid.raid_date).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', margin: '16px 0' }}>
        {timeLeft(left).map(([unit, value]) => (
          <div key={unit}>
            <div style={{ fontFamily: 'Cinzel', fontSize: '36px', fontVariantNumeric: 'tabular-nums' }}>{String(value).padStart(2, '0')}</div>
            <div style={{ color: '#8B96B0', fontSize: '12px' }}>{unit}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '16px', fontWeight: 'bold' }}>
        {ROLES.map(r => (
          <span key={r.role} style={{ color: r.color }}>{r.label}: {signups.filter(s => s.role === r.role).length}</span>
        ))}
        <span style={{ color: '#4C8DFF' }}>👥 {signups.length}{raid.size ? ` / ${raid.size}` : ''}</span>
      </div>
      <Link to="/raids" className="btn">Sign up</Link>
    </div>
  )
}