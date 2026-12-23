import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

// 🔐 SÄKERHETSKOD - Ändra denna till valfri kod!
   const GUILD_INVITE_CODE = 'RAIDERS60'

export default function Join() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  const [inviteCode, setInviteCode] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setIsLoggedIn(true)
    }
    checkUser()
  }, [])

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCharClass(newClass)
    setCharSpec(SPECS[newClass][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    // 🔐 Kolla att koden stämmer
    if (inviteCode !== GUILD_INVITE_CODE) {
      setMessage('❌ Invalid invite code. Please check Discord for the correct code.')
      return
    }

    // Steg 1: Skapa konto om de inte är inloggade
    if (!isLoggedIn) {
      const { error } = await supabase.auth.signUp({
        email: email,
        password: password
      })
      if (error) {
        setMessage('❌ ' + error.message)
        return
      }
    }

    // Steg 2: Lägg till direkt som godkänd medlem
    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      experience: 'Existing guild member',
      availability: 'Active',
      why_us: 'Joined via existing member portal',
      status: 'approved'
    }])

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage('✅ Welcome back! You are now added to the Roster.')
      setCharName('')
      if (!isLoggedIn) { setEmail(''); setPassword('') }
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card" style={{ borderColor: '#3ECF8E' }}>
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
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* 🔐 INVITE CODE - Måste fyllas i först! */}
          <div style={{ padding: '16px', background: 'rgba(255, 215, 0, 0.05)', border: '1px solid rgba(255, 215, 0, 0.3)', borderRadius: '8px' }}>
            <label style={{ display: 'block', color: '#FFD700', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' }}>
              🔐 Guild Invite Code (Required)
            </label>
            <input 
              type="text" 
              placeholder="Enter the code from Discord" 
              value={inviteCode} 
              onChange={(e) => setInviteCode(e.target.value)} 
              required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', width: '100%' }} 
            />
            <p style={{ fontSize: '12px', color: '#8B96B0', marginTop: '8px', marginBottom: 0 }}>
              Don't have the code? Ask an officer in Discord!
            </p>
          </div>

          {!isLoggedIn && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid #1E2A45' }}>
              <h3 style={{ color: '#3ECF8E', marginBottom: '4px' }}>1. Create Account</h3>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
              <input type="password" placeholder="Password (min 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="6"
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ color: '#3ECF8E', marginBottom: '4px' }}>{isLoggedIn ? 'Your Character' : '2. Character Info'}</h3>
            
            <input type="text" placeholder="Character Name" value={charName} onChange={(e) => setCharName(e.target.value)} required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <select value={charClass} onChange={handleClassChange}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={charSpec} onChange={(e) => setCharSpec(e.target.value)}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                {SPECS[charClass].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={charRole} onChange={(e) => setCharRole(e.target.value)}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn" style={{ background: '#3ECF8E', marginTop: '8px' }}>
            Add Me to Roster
          </button>
        </form>
      </div>
    </div>
  )
}