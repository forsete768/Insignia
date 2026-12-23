import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Apply() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  const [experience, setExperience] = useState('')
  const [availability, setAvailability] = useState('')
  const [whyUs, setWhyUs] = useState('')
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

    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      experience: experience,
      availability: availability,
      why_us: whyUs,
      status: 'pending' // <--- Måste granskas av officer!
    }])

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage('✅ Application sent! An officer will review it shortly.')
      setCharName(''); setExperience(''); setAvailability(''); setWhyUs('')
      if (!isLoggedIn) { setEmail(''); setPassword('') }
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Apply for Membership</h1>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '32px' }}>
          New to Insignia? Tell us about yourself — an officer will review your application.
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
          
          {!isLoggedIn && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid #1E2A45' }}>
              <h3 style={{ color: '#4C8DFF', marginBottom: '4px' }}>1. Create Account</h3>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
              <input type="password" placeholder="Password (min 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="6"
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ color: '#4C8DFF', marginBottom: '4px' }}>{isLoggedIn ? 'Your Character' : '2. Character Info'}</h3>
            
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

            <textarea placeholder="Raid Experience" value={experience} onChange={(e) => setExperience(e.target.value)} rows="3" required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} />
            
            <input type="text" placeholder="Raid Availability (e.g. Tue/Thu evenings)" value={availability} onChange={(e) => setAvailability(e.target.value)} required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />

            <textarea placeholder="Why do you want to join Insignia?" value={whyUs} onChange={(e) => setWhyUs(e.target.value)} rows="3" required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} />
          </div>

          <button type="submit" className="btn" style={{ marginTop: '8px' }}>Submit Application</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          Already in the guild? <a href="/join" style={{ color: '#3ECF8E', fontWeight: 'bold' }}>Join directly here →</a>
        </p>
      </div>
    </div>
  )
}