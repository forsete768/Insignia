import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

const RAIDS = ['Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"]

export default function Progress() {
  const [progress, setProgress] = useState([])
  const [selectedRaid, setSelectedRaid] = useState('Barrow Deeps')

  useEffect(() => {
    fetchProgress()
  }, [selectedRaid])

  const fetchProgress = async () => {
    const { data } = await supabase
      .from('raid_progress')
      .select('*')
      .eq('raid_name', selectedRaid)
      .order('boss_order')
    if (data) setProgress(data)
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>🏆 Raid Progress</h1>
      <p className="sub" style={{ textAlign: 'center', marginBottom: '32px' }}>
        Our current progression in WoW Forever
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {RAIDS.map(raid => (
          <button
            key={raid}
            onClick={() => setSelectedRaid(raid)}
            style={{
              background: selectedRaid === raid ? '#4C8DFF' : 'rgba(255,255,255,0.05)',
              color: selectedRaid === raid ? 'white' : '#8B96B0',
              border: selectedRaid === raid ? '1px solid #4C8DFF' : '1px solid #1E2A45',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              transition: 'all 0.2s ease'
            }}
          >
            {raid}
          </button>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {progress.map(boss => (
            <div key={boss.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px',
              background: boss.is_killed ? 'rgba(62, 207, 142, 0.1)' : '#0A0E1A',
              border: `1px solid ${boss.is_killed ? '#3ECF8E' : '#1E2A45'}`,
              borderRadius: '8px',
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '20px' }}>{boss.is_killed ? '⚔️' : '💀'}</span>
                <div style={{ fontWeight: 'bold', color: boss.is_killed ? '#3ECF8E' : '#8B96B0', fontSize: '16px' }}>
                  {boss.boss_name}
                </div>
              </div>
              <span style={{
                color: boss.is_killed ? '#3ECF8E' : '#FF6B6B',
                fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase'
              }}>
                {boss.is_killed ? 'Killed' : 'Alive'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}