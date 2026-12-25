import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

// 🔒 ÄNDRA DENNA KOD TILL EN HEMLIG CODE GUILDLEDAREN BESTÄMMER!
// Dela den INTE offentligt – bara till nya officerare via DM i Discord
const OFFICER_CODE = 'INSIGNIA-2026'

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [officerCode, setOfficerCode] = useState('')

  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')

  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCharClass(newClass)
    setCharSpec(SPECS[newClass][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (isLogin) {
      // === LOGIN: Bara email + lösenord ===
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage('❌ ' + error.message)
      } else {
        navigate('/admin')
      }
    } else {
      // === SIGNUP: Kräver Guild Code ===
      if (officerCode.trim().toUpperCase() !== OFFICER_CODE) {
        setMessage('❌ Invalid officer code. Ask the guild leader in Discord!')
        return
      }

      const { data, error } = await supabase.auth.signUp({ email, password })

      if (error) {
        setMessage('❌ ' + error.message)
      } else {
        if (data.user) {
          // Profilen skapas automatiskt av databas-triggern (role = 'officer')

          // Lägg till dem direkt i Rostern som godkända
          const { error: rosterError } = await supabase.from('applications').insert([{
            character_name: charName,
            wow_class: charClass,
            wow_spec: charSpec,
            role: charRole,
            experience: 'Guild Officer/Leader',
            availability: 'Active',
            why_us: 'Registered via Officer Login',
            status: 'approved'
          }])

          if (rosterError) {
            setMessage('✅ Account created! (Could not auto-add to Roster – ask an officer to add you manually).')
          } else {
            setMessage('✅ Account created! You are now in the Roster and can access Admin.')
          }

          setIsLogin(true)
          setOfficerCode('')
        }
      }
    }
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
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '24px' }}>
          {isLogin ? '🛡️ Officer Login' : '⚔️ Create Officer Account'}
        </h1>

        {message && (
          <div style={{
            padding: '12px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            borderRadius: '6px',
            marginBottom: '24px',
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />

          {/* === GUILD CODE (BARA VID SIGNUP) === */}
          {!isLogin && (
            <div style={{
              background: 'rgba(255, 215, 0, 0.05)',
              border: '1px solid rgba(255, 215, 0, 0.3)',
              borderRadius: '8px',
              padding: '16px'
            }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                color: '#FFD700',
                fontWeight: 'bold',
                fontSize: '14px',
                fontFamily: 'Cinzel, serif',
                letterSpacing: '1px'
              }}>
                🔐 Officer Code (Required)
              </label>
              <input
                type="password"
                placeholder="Enter the secret code from the Guild Leader"
                value={officerCode}
                onChange={(e) => setOfficerCode(e.target.value)}
                required={!isLogin}
                style={inputStyle}
              />
              <p style={{ fontSize: '12px', color: '#8B96B0', marginTop: '8px', marginBottom: 0 }}>
                Don't have the code? Ask the Guild Leader in Discord!
              </p>
            </div>
          )}

          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '16px', borderTop: '1px solid #1E2A45' }}>
              <h3 style={{ color: '#4C8DFF', marginBottom: '4px', fontSize: '16px', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>
                Your Character (for Roster)
              </h3>
              <input
                type="text"
                placeholder="Character Name"
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                required={!isLogin}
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
          )}

          <button type="submit" className="btn" style={{ marginTop: '8px' }}>
            {isLogin ? 'Log In' : 'Create Officer Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          {isLogin ? 'Need an account?' : 'Already have an account?'}{' '}
          <button
            onClick={() => { setIsLogin(!isLogin); setMessage(''); setOfficerCode('') }}
            style={{ background: 'none', border: 'none', color: '#4C8DFF', cursor: 'pointer', textDecoration: 'underline', fontSize: '14px', fontFamily: 'inherit' }}
          >
            {isLogin ? 'Create one here' : 'Log in here'}
          </button>
        </p>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#8B96B0', fontStyle: 'italic' }}>
          ⚠️ Officer accounts are only for guild leadership.
        </p>
      </div>
    </div>
  )
}