import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Apply() {
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    character_name: '',
    wow_class: 'Warrior',
    wow_spec: 'Arms',
    role: 'DPS',
    character_level: '',
    gear_level: '',
    professions: '',
    years_playing: '',
    raiding_experience: '',
    other_guilds: '',
    why_us: '',
    what_to_bring: '',
    differentiator: '',
    long_term_goals: '',
    availability_issues: '',
    questions_for_officers: '',
    has_discord: 'Yes',
    days_per_week: '',
    content_preference: 'PvE',
    availability: ''
  })

  const update = key => e => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setMessage('')

    const { error } = await supabase.from('applications').insert([{
      ...form,
      status: 'pending'
    }])

    if (error) {
      setMessage('❌ ' + error.message)
    } else {
      setMessage('✅ Application submitted! An officer will review it soon.')
      setForm({
        character_name: '',
        wow_class: 'Warrior',
        wow_spec: 'Arms',
        role: 'DPS',
        character_level: '',
        gear_level: '',
        professions: '',
        years_playing: '',
        raiding_experience: '',
        other_guilds: '',
        why_us: '',
        what_to_bring: '',
        differentiator: '',
        long_term_goals: '',
        availability_issues: '',
        questions_for_officers: '',
        has_discord: 'Yes',
        days_per_week: '',
        content_preference: 'PvE',
        availability: ''
      })
      setStep(1)
    }
    setSubmitting(false)
  }

  const inputStyle = {
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid #1E2A45',
    background: 'rgba(10,14,26,0.88)',
    color: 'white',
    fontFamily: 'Lora, serif',
    width: '100%'
  }

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    color: '#FFD700',
    fontSize: '14px',
    fontWeight: 'bold'
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="card" style={{ padding: '32px 24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>📝 Apply for Membership</h1>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '32px' }}>
          Join Insignia - a guild for serious raiders in WoW Forever.
        </p>

        {message && (
          <div style={{
            padding: '16px',
            marginBottom: '24px',
            borderRadius: '6px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E',
            fontWeight: 'bold',
            textAlign: 'center'
          }}>
            {message}
          </div>
        )}

        {/* Progress indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '32px' }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{
              width: '40px',
              height: '4px',
              background: s <= step ? '#4C8DFF' : '#1E2A45',
              borderRadius: '2px',
              transition: 'background 0.3s'
            }}></div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px' }}>Character Information</h2>

              <div>
                <label style={labelStyle}>Character Name *</label>
                <input type="text" value={form.character_name} onChange={update('character_name')} required style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Class *</label>
                  <select
                    value={form.wow_class}
                    onChange={e => setForm(f => ({
                      ...f,
                      wow_class: e.target.value,
                      wow_spec: SPECS[e.target.value][0]
                    }))}
                    style={inputStyle}
                  >
                    {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Specialization *</label>
                  <select value={form.wow_spec} onChange={update('wow_spec')} style={inputStyle}>
                    {SPECS[form.wow_class].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Role *</label>
                  <select value={form.role} onChange={update('role')} style={inputStyle}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Character Level</label>
                  <input type="text" value={form.character_level} onChange={update('character_level')} placeholder="e.g. 60" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Gear Level (iLvl)</label>
                  <input type="text" value={form.gear_level} onChange={update('gear_level')} placeholder="e.g. 180" style={inputStyle} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Professions</label>
                <input type="text" value={form.professions} onChange={update('professions')} placeholder="e.g. Blacksmithing, Mining" style={inputStyle} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => setStep(2)}>Next →</button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px' }}>Experience & Availability</h2>

              <div>
                <label style={labelStyle}>Years Playing WoW *</label>
                <input type="text" value={form.years_playing} onChange={update('years_playing')} required style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Raiding Experience *</label>
                <textarea value={form.raiding_experience} onChange={update('raiding_experience')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} placeholder="Describe your raiding experience..." />
              </div>

              <div>
                <label style={labelStyle}>Other Guilds</label>
                <input type="text" value={form.other_guilds} onChange={update('other_guilds')} placeholder="Previous guilds (optional)" style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Days per Week Available *</label>
                  <input type="text" value={form.days_per_week} onChange={update('days_per_week')} required placeholder="e.g. 3-4" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Content Preference *</label>
                  <select value={form.content_preference} onChange={update('content_preference')} required style={inputStyle}>
                    <option value="PvE">PvE (Raids/Dungeons)</option>
                    <option value="PvP">PvP</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Availability Issues</label>
                <textarea value={form.availability_issues} onChange={update('availability_issues')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} placeholder="Any schedule conflicts?" />
              </div>

              <div>
                <label style={labelStyle}>Discord & Microphone *</label>
                <select value={form.has_discord} onChange={update('has_discord')} required style={inputStyle}>
                  <option value="Yes">Yes, I have both</option>
                  <option value="Discord only">Discord only</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(1)}>← Back</button>
                <button type="button" className="btn" onClick={() => setStep(3)}>Next →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px' }}>Why Insignia?</h2>

              <div>
                <label style={labelStyle}>Why do you want to join us? *</label>
                <textarea value={form.why_us} onChange={update('why_us')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div>
                <label style={labelStyle}>What do you bring to the guild? *</label>
                <textarea value={form.what_to_bring} onChange={update('what_to_bring')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div>
                <label style={labelStyle}>Why should we choose you? *</label>
                <textarea value={form.differentiator} onChange={update('differentiator')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div>
                <label style={labelStyle}>Long-term Goals</label>
                <textarea value={form.long_term_goals} onChange={update('long_term_goals')} rows="4" style={{ ...inputStyle, resize: 'vertical' }} placeholder="What do you want to achieve?" />
              </div>

              <div>
                <label style={labelStyle}>Questions for Officers</label>
                <textarea value={form.questions_for_officers} onChange={update('questions_for_officers')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} placeholder="Any questions?" />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(2)}>← Back</button>
                <button type="submit" className="btn" style={{ background: '#3ECF8E' }} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}