import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS } from '../lib/wow'

export default function Raids() {
  const [raids, setRaids] = useState([])
  const [signups, setSignups] = useState({})
  const [selectedRaid, setSelectedRaid] = useState(null)

  // Anmälningsformulär
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charRole, setCharRole] = useState('DPS')
  const [note, setNote] = useState('')

  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchRaids()
  }, [])

  useEffect(() => {
    if (raids.length > 0) {
      raids.forEach(r => fetchSignups(r.id))
    }
  }, [raids])

  const fetchRaids = async () => {
    const { data } = await supabase
      .from('raids')
      .select('*')
      .order('raid_date', { ascending: true })
    if (data) setRaids(data)
  }

  const fetchSignups = async (raidId) => {
    const { data } = await supabase
      .from('raid_signups')
      .select('*')
      .eq('raid_id', raidId)
      .order('created_at', { ascending: true })
    if (data) {
      setSignups(prev => ({ ...prev, [raidId]: data }))
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setMessage('')
    setSubmitting(true)

    const { error } = await supabase.from('raid_signups').insert([{
      raid_id: selectedRaid.id,
      character_name: charName,
      wow_class: charClass,
      role: charRole,
      note: note || null
    }])

    if (error) {
      setMessage('❌ ' + error.message)
    } else {
      setMessage(`✅ ${charName} signed up for ${selectedRaid.name}!`)
      setCharName(''); setNote('')
      fetchSignups(selectedRaid.id)
    }
    setSubmitting(false)
  }

  const handleRemoveSignup = async (signupId, raidId) => {
    const { error } = await supabase
      .from('raid_signups')
      .delete()
      .eq('id', signupId)
    if (!error) {
      fetchSignups(raidId)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  const getRoleColor = (role) => {
    if (role === 'Tank') return '#3ECF8E'
    if (role === 'Healer') return '#FFD700'
    return '#FF6B6B'
  }

  const inputStyle = {
    padding: '10px',
    background: 'rgba(10, 14, 26, 0.88)',
    border: '1px solid #1E2A45',
    color: 'white',
    borderRadius: '6px',
    fontFamily: 'Lora, serif',
    width: '100%'
  }

  const currentSignups = selectedRaid ? (signups[selectedRaid.id] || []) : []
  const spotsLeft = selectedRaid ? (selectedRaid.size - currentSignups.length) : 0

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>🗓️ Raid Schedule</h1>

      {raids.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="sub">No raids scheduled yet. Check back soon!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {raids.map(raid => {
            const raidSignups = signups[raid.id] || []
            const isFull = raidSignups.length >= raid.size
            const isSelected = selectedRaid?.id === raid.id

            return (
              <div
                key={raid.id}
                onClick={() => setSelectedRaid(raid)}
                style={{
                  padding: '20px',
                  background: isSelected ? 'rgba(76, 141, 255, 0.15)' : 'rgba(10, 14, 26, 0.7)',
                  borderRadius: '10px',
                  border: `2px solid ${isSelected ? '#4C8DFF' : isFull ? '#FF6B6B' : '#1E2A45'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: isSelected ? '0 0 20px rgba(76, 141, 255, 0.3)' : 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ color: '#E6EAF2', fontSize: '18px', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>
                    {raid.name}
                  </h3>
                  <span style={{
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    background: isFull ? 'rgba(255,107,107,0.2)' : 'rgba(62,207,142,0.2)',
                    color: isFull ? '#FF6B6B' : '#3ECF8E',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}>
                    {isFull ? 'FULL' : 'OPEN'}
                  </span>
                </div>

                <p style={{ fontSize: '13px', color: '#8B96B0', marginBottom: '12px' }}>
                  📅 {formatDate(raid.raid_date)}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#B8C2D9' }}>
                    👥 {raidSignups.length} / {raid.size} signed up
                  </span>
                  {!isFull && (
                    <span style={{ fontSize: '12px', color: '#FFD700', fontWeight: 'bold' }}>
                      {raid.size - raidSignups.length} spots left
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div style={{
                  width: '100%',
                  height: '6px',
                  background: 'rgba(30, 42, 69, 0.8)',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${Math.min((raidSignups.length / raid.size) * 100, 100)}%`,
                    height: '100%',
                    background: isFull
                      ? 'linear-gradient(90deg, #FF6B6B, #FFA500)'
                      : 'linear-gradient(90deg, #4C8DFF, #3ECF8E)',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* === DETALJERAD VY FÖR VALD RAID === */}
      {selectedRaid && (
        <div className="card" style={{ background: 'rgba(10, 14, 26, 0.85)', borderRadius: '12px', padding: '24px', border: '1px solid #1E2A45' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ color: '#FFD700', marginBottom: '4px' }}>⚔️ {selectedRaid.name}</h2>
              <p style={{ fontSize: '14px', color: '#8B96B0' }}>
                📅 {formatDate(selectedRaid.raid_date)} • 👥 {currentSignups.length}/{selectedRaid.size}
              </p>
            </div>
            <button onClick={() => setSelectedRaid(null)} className="btn ghost" style={{ padding: '6px 12px', fontSize: '12px' }}>
              ✕ Close
            </button>
          </div>

          {/* === ANMÄLDA SPELARE === */}
          <h3 style={{ color: '#4C8DFF', marginBottom: '12px', fontFamily: 'Cinzel, serif', fontSize: '16px', letterSpacing: '1px' }}>
            📋 Raid Roster
          </h3>

          {currentSignups.length === 0 ? (
            <p className="sub" style={{ marginBottom: '24px' }}>
              No one has signed up yet. Be the first!
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px', marginBottom: '24px' }}>
              {currentSignups.map(s => (
                <div key={s.id} style={{
                  padding: '10px 14px',
                  background: 'rgba(10, 14, 26, 0.7)',
                  borderRadius: '6px',
                  border: `1px solid ${CLASS_COLORS[s.wow_class] || '#1E2A45'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{
                      color: CLASS_COLORS[s.wow_class] || '#E6EAF2',
                      fontWeight: 'bold',
                      fontFamily: 'Cinzel, serif',
                      fontSize: '14px'
                    }}>
                      {s.character_name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#8B96B0' }}>
                      {s.wow_class} • <span style={{ color: getRoleColor(s.role), fontWeight: 'bold' }}>{s.role}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveSignup(s.id, selectedRaid.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#FF6B6B',
                      cursor: 'pointer',
                      fontSize: '16px',
                      padding: '4px'
                    }}
                    title="Remove signup"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* === ROLLE-RÄKNING === */}
          {currentSignups.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '16px',
              marginBottom: '24px',
              padding: '12px',
              background: 'rgba(10, 14, 26, 0.5)',
              borderRadius: '8px',
              flexWrap: 'wrap'
            }}>
              <span style={{ fontSize: '13px', color: '#3ECF8E', fontWeight: 'bold' }}>
                🛡️ Tanks: {currentSignups.filter(s => s.role === 'Tank').length}
              </span>
              <span style={{ fontSize: '13px', color: '#FFD700', fontWeight: 'bold' }}>
                ✨ Healers: {currentSignups.filter(s => s.role === 'Healer').length}
              </span>
              <span style={{ fontSize: '13px', color: '#FF6B6B', fontWeight: 'bold' }}>
                ⚔️ DPS: {currentSignups.filter(s => s.role === 'DPS').length}
              </span>
            </div>
          )}

          {/* === ANMÄL DIG === */}
          {spotsLeft > 0 && (
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
              <h3 style={{ color: '#3ECF8E', marginBottom: '16px', fontFamily: 'Cinzel, serif', fontSize: '16px', letterSpacing: '1px' }}>
                ✍️ Sign Up for This Raid
              </h3>

              {message && (
                <div style={{
                  padding: '12px',
                  background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
                  border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
                  borderRadius: '6px',
                  marginBottom: '16px',
                  color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E',
                  fontWeight: 'bold'
                }}>
                  {message}
                </div>
              )}

              <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Character Name"
                  value={charName}
                  onChange={(e) => setCharName(e.target.value)}
                  required
                  style={inputStyle}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <select
                    value={charClass}
                    onChange={(e) => setCharClass(e.target.value)}
                    style={{ ...inputStyle, color: CLASS_COLORS[charClass] || 'white' }}
                  >
                    {Object.keys(CLASS_COLORS).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={charRole} onChange={(e) => setCharRole(e.target.value)} style={inputStyle}>
                    <option value="Tank">🛡️ Tank</option>
                    <option value="Healer">✨ Healer</option>
                    <option value="DPS">⚔️ DPS</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Note (optional) - e.g. 'Alt spec available'"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={inputStyle}
                />
                <button type="submit" className="btn" style={{ background: '#3ECF8E' }} disabled={submitting}>
                  {submitting ? 'Signing up...' : `Sign Up (${spotsLeft} spots left)`}
                </button>
              </form>
            </div>
          )}

          {spotsLeft <= 0 && (
            <div style={{
              textAlign: 'center',
              padding: '20px',
              background: 'rgba(255, 107, 107, 0.1)',
              border: '1px solid #FF6B6B',
              borderRadius: '8px'
            }}>
              <p style={{ color: '#FF6B6B', fontWeight: 'bold', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>
                🔒 This raid is FULL!
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}