import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const RAIDS = ['Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"]

export default function Progress() {
  const [selectedRaid, setSelectedRaid] = useState(RAIDS[0])
  const [bosses, setBosses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
  }, [selectedRaid])

  const fetchProgress = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('raid_progress')
      .select('*')
      .eq('raid_name', selectedRaid)
      .order('boss_order')
    if (data) setBosses(data)
    setLoading(false)
  }

  const getProgressPercent = () => {
    if (bosses.length === 0) return 0
    const killed = bosses.filter(b => b.is_killed).length
    return Math.round((killed / bosses.length) * 100)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>🏆 Raid Progress</h1>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {RAIDS.map(raid => (
          <button
            key={raid}
            onClick={() => setSelectedRaid(raid)}
            className={selectedRaid === raid ? 'btn' : 'btn ghost'}
            style={{ padding: '10px 20px' }}
          >
            {raid}
          </button>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ color: '#FFD700', margin: 0 }}>{selectedRaid}</h2>
          <span style={{ color: '#4C8DFF', fontWeight: 'bold', fontSize: '16px' }}>
            {getProgressPercent()}% Complete
          </span>
        </div>

        {/* Progress bar */}
        <div style={{
          width: '100%',
          height: '10px',
          background: 'rgba(30, 42, 69, 0.8)',
          borderRadius: '5px',
          overflow: 'hidden',
          marginBottom: '24px'
        }}>
          <div style={{
            width: `${getProgressPercent()}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #4C8DFF, #3ECF8E)',
            transition: 'width 0.5s ease'
          }}></div>
        </div>

        {loading ? (
          <p className="sub" style={{ textAlign: 'center' }}>Loading...</p>
        ) : bosses.length === 0 ? (
          <p className="sub" style={{ textAlign: 'center' }}>No progress data available for {selectedRaid}.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bosses.map(boss => (
              <div
                key={boss.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 18px',
                  background: boss.is_killed ? 'rgba(62, 207, 142, 0.1)' : 'rgba(255, 107, 107, 0.05)',
                  borderRadius: '6px',
                  border: `1px solid ${boss.is_killed ? '#3ECF8E' : '#1E2A45'}`,
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '20px' }}>{boss.is_killed ? '⚔️' : '💀'}</span>
                  <span style={{
                    color: boss.is_killed ? '#3ECF8E' : '#8B96B0',
                    fontWeight: 'bold',
                    fontFamily: 'Cinzel, serif',
                    letterSpacing: '1px',
                    textDecoration: boss.is_killed ? 'line-through' : 'none'
                  }}>
                    {boss.boss_name}
                  </span>
                </div>
                <span style={{
                  fontSize: '12px',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: boss.is_killed ? 'rgba(62,207,142,0.2)' : 'rgba(255,107,107,0.2)',
                  color: boss.is_killed ? '#3ECF8E' : '#FF6B6B',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {boss.is_killed ? 'Killed' : 'Alive'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}