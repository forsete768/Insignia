import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Apply() {
  const [charName, setCharName] = useState('')
  const [cls, setCls] = useState('Warrior')
  const [spec, setSpec] = useState('Arms')
  const [role, setRole] = useState('DPS')
  const [experience, setExperience] = useState('')
  const [availability, setAvailability] = useState('')
  const [whyUs, setWhyUs] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  // Uppdatera spec automatiskt när man byter klass
  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCls(newClass)
    setSpec(SPECS[newClass][0]) // Välj första specen för den klassen
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus('')

    const { error } = await supabase.from('applications').insert([
      {
        character_name: charName,
        wow_class: cls,
        wow_spec: spec,
        role: role,
        experience: experience,
        availability: availability,
        why_us: whyUs
      }
    ])

    if (error) {
      setStatus('❌ Error: ' + error.message)
    } else {
      setStatus('✅ Application sent! We will review it soon.')
      setCharName('')
      setExperience('')
      setAvailability('')
      setWhyUs('')
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ marginBottom: '8px' }}>Apply to Insignia</h1>
        <p className="sub" style={{ marginBottom: '24px' }}>
          Fill out the form below to join our guild. We review all applications within 48 hours.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Rad 1: Namn, Klass, Spec, Roll */}
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Character Name</label>
              <input type="text" value={charName} onChange={(e) => setCharName(e.target.value)} required
                style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} required
                style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box' }}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Class</label>
              <select value={cls} onChange={handleClassChange} required
                style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box' }}>
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Spec</label>
              <select value={spec} onChange={(e) => setSpec(e.target.value)} required
                style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box' }}>
                {SPECS[cls].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Rad 2: Textfält */}
          <div>
            <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Raid Experience (Previous guilds, raids cleared)</label>
            <textarea value={experience} onChange={(e) => setExperience(e.target.value)} required rows="3"
              style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box', fontFamily: 'inherit' }} />
          </div>

          <div>
            <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Availability (Days and times you can raid)</label>
            <textarea value={availability} onChange={(e) => setAvailability(e.target.value)} required rows="2"
              style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box', fontFamily: 'inherit' }} />
          </div>

          <div>
            <label style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '4px', display: 'block' }}>Why do you want to join Insignia?</label>
            <textarea value={whyUs} onChange={(e) => setWhyUs(e.target.value)} required rows="3"
              style={{ width: '100%', padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', boxSizing: 'border-box', fontFamily: 'inherit' }} />
          </div>

          <button type="submit" className="btn" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Sending...' : 'Submit Application'}
          </button>

          {status && (
            <p style={{ textAlign: 'center', color: status.includes('❌') ? '#FF6B6B' : '#3ECF8E', marginTop: '16px' }}>
              {status}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}