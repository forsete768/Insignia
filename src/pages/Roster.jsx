import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS, ROLE_ICONS } from '../lib/wow'

const ROLES = ['Tank', 'Healer', 'DPS']
const muted = { color: '#8B96B0', fontSize: '13px' }
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))', gap: '12px' }

export default function Roster() {
  const [members, setMembers] = useState([])
  const [loot, setLoot] = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All')

  useEffect(() => {
    const load = async () => {
      try {
        const [roster, recent] = await Promise.all([
          supabase.from('applications')
            .select('id, character_name, wow_class, wow_spec, role') // hämta inte hela ansökan
            .eq('status', 'approved')
            .order('character_name'),
          supabase.from('loot').select('*').order('created_at', { ascending: false }).limit(5)
        ])
        setMembers(roster.data ?? [])
        setLoot(recent.data ?? [])
        setFailed(Boolean(roster.error || recent.error))
      } catch {
        setFailed(true)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <p className="sub" style={{ textAlign: 'center' }}>Loading roster...</p>

  const query = search.trim().toLowerCase()
  const visible = members.filter(m =>
    (role === 'All' || m.role === role) &&
    `${m.character_name} ${m.wow_class} ${m.wow_spec}`.toLowerCase().includes(query)
  )

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {failed && <p role="alert" style={{ color: '#FF6B6B' }}>Some data could not be loaded. Try refreshing the page.</p>}

      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px' }}>💰 Recent Loot</h2>
        {loot.length === 0 ? (
          <p className="sub">No loot recorded yet. Officers can add loot after raids.</p>
        ) : loot.map(item => (
          <div key={item.id} className="loot-item" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', padding: '8px 0', borderBottom: '1px solid #1E2A45' }}>
            <span>{item.item_name}</span>
            <span>
              → <strong style={{ color: CLASS_COLORS[item.character_class] || '#FFF' }}>{item.character_name}</strong>
              {item.raid_name && <span style={{ ...muted, marginLeft: '8px' }}>({item.raid_name})</span>}
            </span>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: '16px' }}>🛡️ Guild Roster ({members.length} Members)</h2>

      {members.length === 0 ? (
        <p className="sub">No members yet. Applications will appear here once approved by an Officer.</p>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {['All', ...ROLES].map(r => (
              <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)}
                className={role === r ? 'btn' : 'btn ghost'} style={{ padding: '8px 16px' }}>
                {r} ({r === 'All' ? members.length : members.filter(m => m.role === r).length})
              </button>
            ))}
          </div>
          <input type="search" aria-label="Search members" placeholder="Search name, class or spec..."
            value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: '16px' }} />

          {visible.length === 0 && <p className="sub">No members match your search.</p>}
          <div style={gridStyle}>
            {visible.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: 'rgba(10,14,26,0.7)', borderRadius: '8px', borderLeft: `4px solid ${CLASS_COLORS[m.wow_class] || '#FFF'}` }}>
                <span style={{ fontSize: '24px' }} title={m.role}>{ROLE_ICONS[m.role] || '⚔️'}</span>
                <div>
                  <div style={{ color: CLASS_COLORS[m.wow_class] || '#FFF', fontWeight: 'bold', fontSize: '16px' }}>{m.character_name}</div>
                  <div style={muted}>{m.wow_class} · {m.wow_spec}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}