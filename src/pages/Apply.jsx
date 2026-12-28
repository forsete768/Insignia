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
    character_level: '',
    role: 'DPS',
    offspec: '',
    main_character: '',
    alt_characters: '',
    professions: '',
    professions_leveled: '',
    gear_level: '',
    improve_gear: '',
    talents_consumables: '',
    class_comfort: '',
    switch_spec: '',
    class_mechanics: '',
    years_playing: '',
    raiding_experience: '',
    other_guilds: '',
    content_preference: 'PvE',
    class_experience: '',
    days_per_week: '',
    has_discord: 'Yes',
    guild_events: '',
    communicate_members: '',
    why_us: '',
    what_to_bring: '',
    expectations_guild: '',
    help_members: '',
    long_term_goals: '',
    motivations: '',
    leadership_expectations: '',
    differentiator: '',
    why_choose: '',
    activity_issues: '',
    questions_for_officers: '',
    agree_rules: '',
    anything_else: ''
  })

  const update = key => e => setForm({ ...form, [key]: e.target.value })
  const radio = key => value => setForm({ ...form, [key]: value })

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

  const questionStyle = {
    marginBottom: '16px'
  }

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
      setMessage('✅ Application submitted! We will review it and get back to you soon. Good luck and welcome!')
      setStep(1)
      setForm({
        character_name: '',
        wow_class: 'Warrior',
        wow_spec: 'Arms',
        character_level: '',
        role: 'DPS',
        offspec: '',
        main_character: '',
        alt_characters: '',
        professions: '',
        professions_leveled: '',
        gear_level: '',
        improve_gear: '',
        talents_consumables: '',
        class_comfort: '',
        switch_spec: '',
        class_mechanics: '',
        years_playing: '',
        raiding_experience: '',
        other_guilds: '',
        content_preference: 'PvE',
        class_experience: '',
        days_per_week: '',
        has_discord: 'Yes',
        guild_events: '',
        communicate_members: '',
        why_us: '',
        what_to_bring: '',
        expectations_guild: '',
        help_members: '',
        long_term_goals: '',
        motivations: '',
        leadership_expectations: '',
        differentiator: '',
        why_choose: '',
        activity_issues: '',
        questions_for_officers: '',
        agree_rules: '',
        anything_else: ''
      })
    }
    setSubmitting(false)
  }

  const RadioGroup = ({ name, value, onChange, options }) => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      {options.map(opt => (
        <label key={opt} style={{
          display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer',
          padding: '8px 14px', borderRadius: '6px',
          background: value === opt ? 'rgba(76,141,255,0.2)' : 'rgba(10,14,26,0.7)',
          border: `1px solid ${value === opt ? '#4C8DFF' : '#1E2A45'}`,
          color: value === opt ? '#4C8DFF' : '#B8C2D9',
          fontSize: '13px'
        }}>
          <input
            type="radio"
            name={name}
            value={opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
            style={{ accentColor: '#4C8DFF' }}
          />
          {opt}
        </label>
      ))}
    </div>
  )

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto' }}>
      <div className="card" style={{ padding: '32px 24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>📝 Apply for Membership</h1>
        <p className="sub" style={{ textAlign: 'center', marginBottom: '24px', fontStyle: 'italic' }}>
          Thank you for your interest in joining us. Please answer all questions honestly.
          We are looking for friendly, active and team-oriented players.
        </p>

        {message && (
          <div style={{
            padding: '16px', marginBottom: '24px', borderRadius: '6px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E',
            fontWeight: 'bold', textAlign: 'center'
          }}>
            {message}
          </div>
        )}

        {/* Progress bar */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '32px' }}>
          {[1, 2, 3, 4, 5].map(s => (
            <div key={s} style={{
              flex: 1, height: '4px', maxWidth: '80px',
              background: s <= step ? '#4C8DFF' : '#1E2A45',
              borderRadius: '2px', transition: 'background 0.3s'
            }}></div>
          ))}
        </div>
        <p style={{ textAlign: 'center', color: '#8B96B0', fontSize: '12px', marginTop: '-24px', marginBottom: '24px' }}>
          Step {step} of 5
        </p>

        <form onSubmit={handleSubmit}>
          {/* ============ STEG 1: CHARACTER INFORMATION ============ */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px', borderBottom: '1px solid #1E2A45', paddingBottom: '8px' }}>
                ⚔️ Character Information
              </h2>

              <div style={questionStyle}>
                <label style={labelStyle}>Character Name *</label>
                <input type="text" value={form.character_name} onChange={update('character_name')} required style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={questionStyle}>
                  <label style={labelStyle}>Class *</label>
                  <select value={form.wow_class} onChange={e => { update('wow_class')(e); setForm(f => ({ ...f, wow_class: e.target.value, wow_spec: SPECS[e.target.value][0] })) }} style={inputStyle}>
                    {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div style={questionStyle}>
                  <label style={labelStyle}>Specialization *</label>
                  <select value={form.wow_spec} onChange={update('wow_spec')} style={inputStyle}>
                    {SPECS[form.wow_class].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Main Role *</label>
                <RadioGroup name="role" value={form.role} onChange={radio('role')} options={['Tank', 'Healer', 'DPS']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Offspec (optional)</label>
                <input type="text" value={form.offspec} onChange={update('offspec')} placeholder="e.g. Protection Warrior" style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What is your main character? *</label>
                <input type="text" value={form.main_character} onChange={update('main_character')} required style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have any alternative characters (Alts)?</label>
                <textarea value={form.alt_characters} onChange={update('alt_characters')} rows="2" placeholder="e.g. Priest healer, Mage DPS" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What professions do you have? *</label>
                <input type="text" value={form.professions} onChange={update('professions')} required placeholder="e.g. Blacksmithing, Mining" style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are your professions fully leveled?</label>
                <RadioGroup name="professions_leveled" value={form.professions_leveled} onChange={radio('professions_leveled')} options={['Yes', 'No', 'Working on it']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What is your current gear level? *</label>
                <input type="text" value={form.gear_level} onChange={update('gear_level')} required placeholder="e.g. iLvl 180" style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are you willing to improve your gear outside guild raids?</label>
                <RadioGroup name="improve_gear" value={form.improve_gear} onChange={radio('improve_gear')} options={['Yes', 'No', 'Sometimes']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have the correct talents and consumables for your role?</label>
                <RadioGroup name="talents_consumables" value={form.talents_consumables} onChange={radio('talents_consumables')} options={['Always', 'Mostly', 'Sometimes', 'Rarely']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>How comfortable are you playing your class?</label>
                <RadioGroup name="class_comfort" value={form.class_comfort} onChange={radio('class_comfort')} options={['Very comfortable', 'Comfortable', 'Still learning', 'New to class']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are you willing to switch specialization if the guild needs it?</label>
                <RadioGroup name="switch_spec" value={form.switch_spec} onChange={radio('switch_spec')} options={['Yes', 'No', 'Maybe']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you understand your class mechanics?</label>
                <RadioGroup name="class_mechanics" value={form.class_mechanics} onChange={radio('class_mechanics')} options={['Yes, thoroughly', 'Mostly', 'Still learning']} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn" onClick={() => setStep(2)}>Next →</button>
              </div>
            </div>
          )}

          {/* ============ STEG 2: EXPERIENCE ============ */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px', borderBottom: '1px solid #1E2A45', paddingBottom: '8px' }}>
                🏆 Experience
              </h2>

              <div style={questionStyle}>
                <label style={labelStyle}>How long have you been playing World of Warcraft? *</label>
                <input type="text" value={form.years_playing} onChange={update('years_playing')} required placeholder="e.g. 5 years, since Classic" style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have previous raiding experience? *</label>
                <textarea value={form.raiding_experience} onChange={update('raiding_experience')} required rows="4" placeholder="Describe your raiding experience, raids completed, roles held..." style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Have you been a member of other guilds? *</label>
                <textarea value={form.other_guilds} onChange={update('other_guilds')} required rows="3" placeholder="List previous guilds and why you left..." style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What type of content do you enjoy most? *</label>
                <RadioGroup name="content_preference" value={form.content_preference} onChange={radio('content_preference')} options={['PvE', 'PvP', 'Raids', 'Dungeons', 'All of it']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have experience playing your current class?</label>
                <textarea value={form.class_experience} onChange={update('class_experience')} rows="3" placeholder="How long have you played this class specifically?" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(1)}>← Back</button>
                <button type="button" className="btn" onClick={() => setStep(3)}>Next →</button>
              </div>
            </div>
          )}

          {/* ============ STEG 3: ACTIVITY & COMMUNICATION ============ */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px', borderBottom: '1px solid #1E2A45', paddingBottom: '8px' }}>
                💬 Activity & Communication
              </h2>

              <div style={questionStyle}>
                <label style={labelStyle}>How many days per week do you usually play? *</label>
                <input type="text" value={form.days_per_week} onChange={update('days_per_week')} required placeholder="e.g. 4-5 days" style={inputStyle} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have Discord? *</label>
                <RadioGroup name="has_discord" value={form.has_discord} onChange={radio('has_discord')} options={['Yes, with mic', 'Yes, no mic', 'No']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are you willing to participate in guild events?</label>
                <RadioGroup name="guild_events" value={form.guild_events} onChange={radio('guild_events')} options={['Always', 'Mostly', 'Sometimes', 'Rarely']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are you comfortable communicating with other guild members?</label>
                <RadioGroup name="communicate_members" value={form.communicate_members} onChange={radio('communicate_members')} options={['Very comfortable', 'Comfortable', 'Somewhat', 'Prefer to observe']} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(2)}>← Back</button>
                <button type="button" className="btn" onClick={() => setStep(4)}>Next →</button>
              </div>
            </div>
          )}

          {/* ============ STEG 4: PERSONAL QUESTIONS ============ */}
          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px', borderBottom: '1px solid #1E2A45', paddingBottom: '8px' }}>
                🎯 Personal Questions
              </h2>

              <div style={questionStyle}>
                <label style={labelStyle}>Why do you want to join our guild? *</label>
                <textarea value={form.why_us} onChange={update('why_us')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What can you bring to our guild? *</label>
                <textarea value={form.what_to_bring} onChange={update('what_to_bring')} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What are your expectations from the guild?</label>
                <textarea value={form.expectations_guild} onChange={update('expectations_guild')} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Are you willing to help other guild members?</label>
                <RadioGroup name="help_members" value={form.help_members} onChange={radio('help_members')} options={['Always', 'Mostly', 'Sometimes', 'Prefer to focus on myself']} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(3)}>← Back</button>
                <button type="button" className="btn" onClick={() => setStep(5)}>Next →</button>
              </div>
            </div>
          )}

          {/* ============ STEG 5: FINAL QUESTIONS ============ */}
          {step === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h2 style={{ color: '#4C8DFF', fontSize: '18px', borderBottom: '1px solid #1E2A45', paddingBottom: '8px' }}>
                📋 Final Questions
              </h2>

              <div style={questionStyle}>
                <label style={labelStyle}>What are your long-term goals in WoW?</label>
                <textarea value={form.long_term_goals} onChange={update('long_term_goals')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What motivates you to keep playing?</label>
                <textarea value={form.motivations} onChange={update('motivations')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What do you expect from the guild leadership?</label>
                <textarea value={form.leadership_expectations} onChange={update('leadership_expectations')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>What makes you different from other applicants? *</label>
                <textarea value={form.differentiator} onChange={update('differentiator')} required rows="4" placeholder="Tell us what sets you apart..." style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Why should we choose you over another applicant? *</label>
                <textarea value={form.why_choose} onChange={update('why_choose')} required rows="4" placeholder="Give us your strongest argument..." style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Is there anything that could affect your activity or availability?</label>
                <textarea value={form.activity_issues} onChange={update('activity_issues')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you have any questions for the guild officers?</label>
                <textarea value={form.questions_for_officers} onChange={update('questions_for_officers')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Do you agree to follow the guild rules? *</label>
                <RadioGroup name="agree_rules" value={form.agree_rules} onChange={radio('agree_rules')} options={['Yes, absolutely', 'Yes', 'Need to read them first']} />
              </div>

              <div style={questionStyle}>
                <label style={labelStyle}>Is there anything else you would like us to know?</label>
                <textarea value={form.anything_else} onChange={update('anything_else')} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn ghost" onClick={() => setStep(4)}>← Back</button>
                <button type="submit" className="btn" style={{ background: '#3ECF8E' }} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p style={{ marginTop: '24px', textAlign: 'center', color: '#8B96B0', fontSize: '13px', fontStyle: 'italic' }}>
          Thank you for applying! We will review your application and get back to you as soon as possible.
          Good luck and welcome! 🛡️
        </p>
      </div>
    </div>
  )
}