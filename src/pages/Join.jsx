import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { CLASSES, SPECS, ROLES, CLASS_COLORS } from '../lib/wow'

export default function Join() {
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState(SPECS['Warrior'][0])
  const [charRole, setCharRole] = useState('DPS')
  const [guildCode, setGuildCode] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const CORRECT_GUILD_CODE = 'INSIGNIA-GUILD'

  const handleJoin = async (e) => {
    e.preventDefault()
    setMessage('')
    if (guildCode !== CORRECT_GUILD_CODE) {
      setMessage('❌ Invalid guild code. Ask an officer in Discord.')
      return
    }
    setSubmitting(true)
    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      experience: 'Existing guild member',
      availability: 'Active',
      why_us: 'Already in guild - joined via website',
      status: 'approved'
    }])
    if (error) setMessage('❌ ' + error.message)
    else {
      setMessage(`✅ ${charName} added to the Roster! Welcome!`)
      setCharName('')
      setGuildCode('')
    }
    setSubmitting(false)
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
        <h1 style={{ marginBottom: '8px' }}>🛡️ Already in Guild? Join the Roster</h1>
        <p className="sub" style={{ marginBottom: '32px' }}>
          Add yourself to the guild roster instantly. No application needed!
        </p>

        {message && (
          <div style={{
            padding: '12px', marginBottom: '20px', borderRadius: '6px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E', fontWeight: 'bold'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
          <input
            type="text"
            placeholder="Character Name"
            value={charName}
            onChange={(e) => setCharName(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <select
              value={charClass}
              onChange={(e) => { setCharClass(e.target.value); setCharSpec(SPECS[e.target.value][0]) }}
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: CLASS_COLORS[charClass] || 'white', fontFamily: 'Lora, serif' }}
            >
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={charSpec}
              onChange={(e) => setCharSpec(e.target.value)}
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
            >
              {SPECS[charClass].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={charRole}
              onChange={(e) => setCharRole(e.target.value)}
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <input
            type="text"
            placeholder="Guild Invite Code (ask an officer)"
            value={guildCode}
            onChange={(e) => setGuildCode(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
          />

          <button
            type="submit"
            className="btn"
            disabled={submitting}
            style={{ background: '#3ECF8E' }}
          >
            {submitting ? 'Adding...' : 'Add Me to Roster'}
          </button>
        </form>

        <p style={{ marginTop: '20px', color: '#8B96B0', fontSize: '13px', fontStyle: 'italic' }}>
          💡 Don't have the guild code? Ask an officer in our Discord!
        </p>
      </div>
    </div>
  )
}