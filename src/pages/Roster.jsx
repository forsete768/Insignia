import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS, ROLE_ICONS } from '../lib/wow'

export default function Roster() {
  const [members, setMembers] = useState([])
  const [loot, setLoot] = useState([])

  useEffect(() => {
    fetchRoster()
    fetchLoot()
  }, [])

  const fetchRoster = async () => {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
    
    if (data) setMembers(data)
  }

  const fetchLoot = async () => {
    const { data } = await supabase
      .from('loot')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
    
    if (data) setLoot(data)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* DEL 1: RECENT LOOT */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px' }}>💰 Recent Loot</h2>
        {loot.length === 0 ? (
          <p className="sub">No loot recorded yet. Officers can add loot after raids.</p>
        ) : (
          <div>
            {loot.map(item => (
              <div key={item.id} className="loot-item">
                <span>{item.item_name}</span>
                <span style={{ color: '#E6EAF2' }}>
                  → <span style={{ 
                    color: item.character_class ? (CLASS_COLORS[item.character_class] || '#FFF') : '#FFF', 
                    fontWeight: 'bold' 
                  }}>
                    {item.character_name}
                  </span>
                  <span style={{ color: '#8B96B0', fontSize: '14px', marginLeft: '8px' }}>
                    ({item.raid_name})
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DEL 2: GUILD ROSTER */}
      <h2 style={{ marginBottom: '16px' }}>🛡️ Guild Roster ({members.length} Members)</h2>
      
      {members.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="sub">No members yet. Applications will appear here once approved by an Officer.</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {members.map(member => (
            <div key={member.id} className="card" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '24px' }}>
                {ROLE_ICONS[member.role] || '⚔️'}
              </div>
              
              <div>
                <div style={{ 
                  color: CLASS_COLORS[member.wow_class] || '#FFF', 
                  fontWeight: 'bold', 
                  fontSize: '16px' 
                }}>
                  {member.character_name}
                </div>
                <div style={{ color: '#8B96B0', fontSize: '13px' }}>
                  {member.wow_class} · {member.wow_spec}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}