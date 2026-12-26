import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const ROLES = [
  { role: 'Tank', label: '🛡️', color: '#3ECF8E' },
  { role: 'Healer', label: '✨', color: '#FFD700' },
  { role: 'DPS', label: '⚔️', color: '#FF6B6B' }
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
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      const { data: next } = await supabase.from('raids').select('*')
        .eq('status', 'open')
        .order('raid_date')
        .limit(1)
        .maybeSingle()
      if (!active) return
      if (next) {
        const { data } = await supabase.from('raid_signups').select('role').eq('raid_id', next.id)
        setSignups(data ?? [])
        setRaid(next)
      }
      setChecked(true)
    }
    load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!checked) return null
  if (!raid) return null

  const left = new Date(raid.raid_date).getTime() - now
  const isLive = left <= 0

  return (
    <div className="card" style={{ textAlign: 'center', padding: '24px 0' }}>
      <p style={{ color: '#8B96B0', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '11px', margin: '0 0 6px' }}>
        {isLive ? '🔴 Raid In Progress' : '⏰ Next Raid'}
      </p>
      <h2 style={{ color: '#FFD700', fontFamily: 'Cinzel, serif', fontSize: '22px', margin: '0 0 6px' }}>{raid.name}</h2>
      <p style={{ color: '#B8C2D9', fontSize: '13px', margin: '0 0 14px' }}>
        {new Date(raid.raid_date).toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </p>

      {isLive ? (
        <p style={{ color: '#FF6B6B', fontWeight: 'bold', fontFamily: 'Cinzel, serif', letterSpacing: '2px', margin: '0 0 14px' }}>
          ⚔️ RAID IS LIVE ⚔️
        </p>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', margin: '0 0 14px' }}>
          {timeLeft(left).map(([unit, value]) => (
            <div key={unit} style={{ minWidth: '42px' }}>
              <div style={{ fontFamily: 'Cinzel', fontSize: '28px', fontVariantNumeric: 'tabular-nums', lineHeight: '1' }}>{String(value).padStart(2, '0')}</div>
              <div style={{ color: '#8B96B0', fontSize: '11px', textTransform: 'uppercase' }}>{unit}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '16px', fontWeight: 'bold', fontSize: '14px' }}>
        {ROLES.map(r => (
          <span key={r.role} style={{ color: r.color }}>{r.label} {signups.filter(s => s.role === r.role).length}</span>
        ))}
        <span style={{ color: '#4C8DFF' }}>👥 {signups.length}{raid.size ? ` / ${raid.size}` : ''}</span>
      </div>

      <Link to="/raids" className="btn" style={{ background: '#3ECF8E' }}>Sign up</Link>
    </div>
  )
}