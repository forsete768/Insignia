import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

const GUILD_CODE = 'RAIDERS60'

export default function Join() {
  const [code, setCode] = useState('')
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCharClass(newClass)
    setCharSpec(SPECS[newClass][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSubmitting(true)

    // Kontrollera guild-koden
    if (code.trim().toUpperCase() !== GUILD_CODE) {
      setMessage('❌ Invalid guild code. Ask an officer in Discord!')
      setSubmitting(false)
      return
    }

    // Lägg till direkt i Rostern (applications med status 'approved')
    // SKAPAR INGET INLOGGNINGSKONTO!
    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      experience: 'Existing guild member',
      availability: 'Active',
      why_us: 'Added via guild code (Already in Guild)',
      status: 'approved'
    }])

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage('✅ Welcome to Insignia! You have been added to the Roster.')
      setCode(''); setCharName('')
    }
    setSubmitting(false)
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

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '8px', color: '#3ECF8E' }}>
          👥 Existing Members
        </h1>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '32px' }}>
          Already in the guild in WoW Forever? Add yourself to the Roster here — no review needed.
        </p>

        {message && (
          <div style={{
            padding: '12px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            borderRadius: '6px',
            marginBottom: '24px',
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E',
            fontWeight: 'bold'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* === GUILD CODE === */}
          <div style={{
            background: 'rgba(255, 215, 0, 0.05)',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            borderRadius: '8px',
            padding: '16px'
          }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#FFD700', fontWeight: 'bold', fontSize: '14px' }}>
              🔒 Guild Invite Code (Required)
            </label>
            <input
              type="text"
              placeholder="Enter the code from Discord"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              style={inputStyle}
            />
            <p style={{ fontSize: '12px', color: '#8B96B0', marginTop: '8px', marginBottom: 0 }}>
              Don't have the code? Ask an officer in Discord!
            </p>
          </div>

          {/* === CHARACTER INFO === */}
          <div>
            <h3 style={{ color: '#3ECF8E', marginBottom: '12px', fontFamily: 'Cinzel, serif', fontSize: '16px', letterSpacing: '1px' }}>
              Character Info
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Character Name"
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                required
                style={inputStyle}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <select value={charClass} onChange={handleClassChange} style={inputStyle}>
                  {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={charSpec} onChange={(e) => setCharSpec(e.target.value)} style={inputStyle}>
                  {SPECS[charClass].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={charRole} onChange={(e) => setCharRole(e.target.value)} style={inputStyle}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="btn" style={{ background: '#3ECF8E' }} disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Me to Roster'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          Want to apply as a new member?{' '}
          <Link to="/apply" style={{ color: '#4C8DFF', fontWeight: 'bold' }}>Apply here →</Link>
        </p>
      </div>
    </div>
  )
}