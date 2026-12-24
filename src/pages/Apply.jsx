import { useState } from 'react'
import { Link } from 'react-router-dom' // <-- Ny import för att fixa länken!
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Apply() {
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  const [experience, setExperience] = useState('')
  const [availability, setAvailability] = useState('')
  const [whyUs, setWhyUs] = useState('')
  const [message, setMessage] = useState('')

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCharClass(newClass)
    setCharSpec(SPECS[newClass][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      experience: experience,
      availability: availability,
      why_us: whyUs,
      status: 'pending'
    }])

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage('✅ Application sent! An officer will review it shortly.')
      setCharName(''); setExperience(''); setAvailability(''); setWhyUs('')
    }
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Apply for Membership</h1>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '32px' }}>
          New to Insignia? Tell us about yourself — no account needed!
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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

        {/* FIXAD LÄNK: <Link> istället för <a> */}
        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          Already in the guild? <Link to="/join" style={{ color: '#3ECF8E', fontWeight: 'bold' }}>Join directly here →</Link>
        </p>
      </div>
    </div>
  )
}