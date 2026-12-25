import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Apply() {
  // Character Info
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  const [charLevel, setCharLevel] = useState('')
  const [offspec, setOffspec] = useState('')

  // Experience
  const [yearsPlaying, setYearsPlaying] = useState('')
  const [raidingExp, setRaidingExp] = useState('')
  const [otherGuilds, setOtherGuilds] = useState('')
  const [contentPref, setContentPref] = useState('')
  const [classExp, setClassExp] = useState('')

  // Activity & Communication
  const [daysPerWeek, setDaysPerWeek] = useState('')
  const [hasDiscord, setHasDiscord] = useState('Yes')
  const [willingEvents, setWillingEvents] = useState('Yes')
  const [comfortableComm, setComfortableComm] = useState('Yes')

  // Personal
  const [whyJoin, setWhyJoin] = useState('')
  const [whatToBring, setWhatToBring] = useState('')
  const [expectations, setExpectations] = useState('')
  const [willingHelp, setWillingHelp] = useState('Yes')

  // Character Details & Professions
  const [alts, setAlts] = useState('')
  const [professions, setProfessions] = useState('')
  const [profLeveled, setProfLeveled] = useState('')
  const [gearLevel, setGearLevel] = useState('')
  const [improveGear, setImproveGear] = useState('Yes')
  const [talentsCons, setTalentsCons] = useState('')
  const [classComfort, setClassComfort] = useState('')
  const [switchSpec, setSwitchSpec] = useState('Yes')
  const [classMechanics, setClassMechanics] = useState('')

  // Final Questions
  const [agreeRules, setAgreeRules] = useState('Yes')
  const [anythingElse, setAnythingElse] = useState('')
  const [longTermGoals, setLongTermGoals] = useState('')
  const [motivation, setMotivation] = useState('')
  const [leadershipExp, setLeadershipExp] = useState('')
  const [differentiator, setDifferentiator] = useState('')
  const [whyChooseYou, setWhyChooseYou] = useState('')
  const [availIssues, setAvailIssues] = useState('')
  const [questionsOfficers, setQuestionsOfficers] = useState('')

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

    const { error } = await supabase.from('applications').insert([{
      character_name: charName,
      wow_class: charClass,
      wow_spec: charSpec,
      role: charRole,
      character_level: charLevel,
      offspec: offspec,
      years_playing: yearsPlaying,
      raiding_experience: raidingExp,
      other_guilds: otherGuilds,
      content_preference: contentPref,
      class_experience: classExp,
      days_per_week: daysPerWeek,
      has_discord: hasDiscord,
      willing_events: willingEvents,
      comfortable_communicating: comfortableComm,
      why_us: whyJoin,
      what_to_bring: whatToBring,
      expectations: expectations,
      willing_to_help: willingHelp,
      agree_rules: agreeRules,
      anything_else: anythingElse,
      long_term_goals: longTermGoals,
      motivation: motivation,
      leadership_expectations: leadershipExp,
      differentiator: differentiator,
      why_choose_you: whyChooseYou,
      availability_issues: availIssues,
      questions_for_officers: questionsOfficers,
      alts: alts,
      professions: professions,
      professions_leveled: profLeveled,
      gear_level: gearLevel,
      improve_gear: improveGear,
      talents_consumables: talentsCons,
      class_comfort: classComfort,
      switch_spec: switchSpec,
      class_mechanics: classMechanics,
      status: 'pending'
    }])

    if (error) {
      setMessage('❌ Error: ' + error.message)
    } else {
      setMessage('✅ Application sent! An officer will review it shortly. Thank you!')
      // Reset form
      setCharName(''); setCharLevel(''); setOffspec(''); setYearsPlaying(''); setRaidingExp('');
      setOtherGuilds(''); setContentPref(''); setClassExp(''); setDaysPerWeek('');
      setWhyJoin(''); setWhatToBring(''); setExpectations(''); setAnythingElse('');
      setLongTermGoals(''); setMotivation(''); setLeadershipExp(''); setDifferentiator('');
      setWhyChooseYou(''); setAvailIssues(''); setQuestionsOfficers(''); setAlts('');
      setProfessions(''); setProfLeveled(''); setGearLevel(''); setTalentsCons('');
      setClassComfort(''); setClassMechanics('');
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

  const sectionTitle = {
    color: '#FFD700',
    fontFamily: 'Cinzel, serif',
    fontSize: '18px',
    marginBottom: '16px',
    borderBottom: '1px solid rgba(255, 215, 0, 0.2)',
    paddingBottom: '8px',
    letterSpacing: '1px'
  }

  const yesNoOptions = ['Yes', 'No', 'Maybe']

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* === CHARACTER INFORMATION === */}
          <div>
            <h3 style={sectionTitle}>⚔️ Character Information</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Character Name" value={charName} onChange={(e) => setCharName(e.target.value)} required style={inputStyle} />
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <input type="text" placeholder="Character Level" value={charLevel} onChange={(e) => setCharLevel(e.target.value)} required style={inputStyle} />
                <input type="text" placeholder="Offspec (Optional)" value={offspec} onChange={(e) => setOffspec(e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>

          {/* === EXPERIENCE === */}
          <div>
            <h3 style={sectionTitle}>📜 Experience</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="How long have you been playing WoW?" value={yearsPlaying} onChange={(e) => setYearsPlaying(e.target.value)} required style={inputStyle} />
              <textarea placeholder="Do you have previous raiding experience?" value={raidingExp} onChange={(e) => setRaidingExp(e.target.value)} required rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="Have you been a member of other guilds?" value={otherGuilds} onChange={(e) => setOtherGuilds(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <input type="text" placeholder="What type of content do you enjoy most (PvE / PvP / Raids)?" value={contentPref} onChange={(e) => setContentPref(e.target.value)} required style={inputStyle} />
              <textarea placeholder="Do you have experience playing your current class?" value={classExp} onChange={(e) => setClassExp(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>

          {/* === ACTIVITY & COMMUNICATION === */}
          <div>
            <h3 style={sectionTitle}>📡 Activity & Communication</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input type="text" placeholder="Days per week you play" value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} required style={inputStyle} />
              <select value={hasDiscord} onChange={(e) => setHasDiscord(e.target.value)} style={inputStyle}>
                <option value="Yes">Do you have Discord? (Yes)</option>
                <option value="No">Do you have Discord? (No)</option>
              </select>
              <select value={willingEvents} onChange={(e) => setWillingEvents(e.target.value)} style={inputStyle}>
                <option value="Yes">Willing to participate in guild events? (Yes)</option>
                <option value="No">Willing to participate in guild events? (No)</option>
                <option value="Maybe">Willing to participate in guild events? (Maybe)</option>
              </select>
              <select value={comfortableComm} onChange={(e) => setComfortableComm(e.target.value)} style={inputStyle}>
                <option value="Yes">Comfortable communicating? (Yes)</option>
                <option value="No">Comfortable communicating? (No)</option>
              </select>
            </div>
          </div>

          {/* === PERSONAL QUESTIONS === */}
          <div>
            <h3 style={sectionTitle}>🧠 Personal Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea placeholder="Why do you want to join our guild?" value={whyJoin} onChange={(e) => setWhyJoin(e.target.value)} required rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="What can you bring to our guild?" value={whatToBring} onChange={(e) => setWhatToBring(e.target.value)} required rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="What are your expectations from the guild?" value={expectations} onChange={(e) => setExpectations(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <select value={willingHelp} onChange={(e) => setWillingHelp(e.target.value)} style={inputStyle}>
                <option value="Yes">Willing to help other members? (Yes)</option>
                <option value="No">Willing to help other members? (No)</option>
                <option value="Sometimes">Willing to help other members? (Sometimes)</option>
              </select>
            </div>
          </div>

          {/* === CHARACTER DETAILS & PROFESSIONS === */}
          <div>
            <h3 style={sectionTitle}>🎒 Character Details & Professions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Do you have any alternative characters (Alts)?" value={alts} onChange={(e) => setAlts(e.target.value)} style={inputStyle} />
              <input type="text" placeholder="What professions do you have?" value={professions} onChange={(e) => setProfessions(e.target.value)} style={inputStyle} />
              <select value={profLeveled} onChange={(e) => setProfLeveled(e.target.value)} style={inputStyle}>
                <option value="Yes">Are your professions fully leveled? (Yes)</option>
                <option value="No">Are your professions fully leveled? (No)</option>
                <option value="Working on it">Are your professions fully leveled? (Working on it)</option>
              </select>
              <input type="text" placeholder="What is your current gear level?" value={gearLevel} onChange={(e) => setGearLevel(e.target.value)} required style={inputStyle} />
              <select value={improveGear} onChange={(e) => setImproveGear(e.target.value)} style={inputStyle}>
                <option value="Yes">Willing to improve gear outside raids? (Yes)</option>
                <option value="No">Willing to improve gear outside raids? (No)</option>
              </select>
              <textarea placeholder="Do you have the correct talents and consumables for your role?" value={talentsCons} onChange={(e) => setTalentsCons(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="How comfortable are you playing your class / Do you understand its mechanics?" value={classComfort} onChange={(e) => setClassComfort(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <select value={switchSpec} onChange={(e) => setSwitchSpec(e.target.value)} style={inputStyle}>
                <option value="Yes">Willing to switch spec if guild needs it? (Yes)</option>
                <option value="No">Willing to switch spec if guild needs it? (No)</option>
                <option value="Maybe">Willing to switch spec if guild needs it? (Maybe)</option>
              </select>
            </div>
          </div>

          {/* === FINAL QUESTIONS === */}
          <div>
            <h3 style={sectionTitle}>📝 Final Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea placeholder="What are your long-term goals in WoW?" value={longTermGoals} onChange={(e) => setLongTermGoals(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="What motivates you to keep playing?" value={motivation} onChange={(e) => setMotivation(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="What do you expect from the guild leadership?" value={leadershipExp} onChange={(e) => setLeadershipExp(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="What makes you different from other applicants? / Why should we choose you?" value={differentiator} onChange={(e) => setDifferentiator(e.target.value)} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="Is there anything that could affect your activity or availability?" value={availIssues} onChange={(e) => setAvailIssues(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <textarea placeholder="Do you have any questions for the guild officers?" value={questionsOfficers} onChange={(e) => setQuestionsOfficers(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
              <select value={agreeRules} onChange={(e) => setAgreeRules(e.target.value)} style={inputStyle}>
                <option value="Yes">Do you agree to follow the guild rules? (Yes)</option>
                <option value="No">Do you agree to follow the guild rules? (No)</option>
              </select>
              <textarea placeholder="Is there anything else you would like us to know?" value={anythingElse} onChange={(e) => setAnythingElse(e.target.value)} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>

          <button type="submit" className="btn" style={{ marginTop: '8px' }} disabled={submitting}>
            {submitting ? 'Sending...' : 'Submit Application'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          Already in the guild? <Link to="/join" style={{ color: '#3ECF8E', fontWeight: 'bold' }}>Join directly here →</Link>
        </p>
      </div>
    </div>
  )
}