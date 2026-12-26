import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { CLASSES, SPECS, ROLES, CLASS_COLORS } from '../lib/wow'

const ADMIN_RAIDS = ['Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"]
const EMPTY_RAID = { name: '', raid_date: '', size: '10', status: 'open' }
const ROLE_COLORS = { Tank: '#3ECF8E', Healer: '#FFD700', DPS: '#FF6B6B' }
const APPLICATION_FIELDS = [
  ['has_discord', 'Discord & Mic'], ['days_per_week', 'Days/Week'], ['years_playing', 'Playing since'],
  ['content_preference', 'Content pref'], ['gear_level', 'Gear level'], ['professions', 'Professions'],
  ['raiding_experience', 'Raiding exp'], ['other_guilds', 'Other guilds'], ['why_us', 'Why us'],
  ['what_to_bring', 'What they bring'], ['differentiator', 'Why choose them'],
  ['long_term_goals', 'Long-term goals'], ['availability_issues', 'Availability issues'],
  ['questions_for_officers', 'Questions for us']
]

const column = { display: 'flex', flexDirection: 'column', gap: '12px' }
const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }
const columns = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }
const box = { padding: '12px', background: 'rgba(10,14,26,0.7)', borderRadius: '8px', border: '1px solid #1E2A45' }
const muted = { color: '#8B96B0', fontSize: '13px' }
const small = { padding: '6px 12px', fontSize: '11px' }

const formatDateTime = value =>
  new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const toInputValue = value => {
  if (!value) return ''
  const d = new Date(value)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function Section({ title, color, children }) {
  return (
    <div className="card" style={{ marginBottom: '32px' }}>
      <h2 style={{ marginBottom: '16px', color }}>{title}</h2>
      {children}
    </div>
  )
}

const Options = ({ list }) => list.map(o => <option key={o} value={o}>{o}</option>)

function RaidForm({ title, raid, onChange, onSubmit, onCancel }) {
  const set = key => e => onChange({ ...raid, [key]: e.target.value })
  return (
    <form onSubmit={onSubmit} style={{ ...box, ...column, marginBottom: '16px' }}>
      <h3>{title}</h3>
      <input placeholder="Raid name" value={raid.name} onChange={set('name')} required />
      <input type="datetime-local" value={toInputValue(raid.raid_date)} onChange={set('raid_date')} required />
      <div style={columns}>
        <input type="number" min="1" placeholder="Size" value={raid.size} onChange={set('size')} required />
        <select value={raid.status} onChange={set('status')}>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div style={row}>
        <button type="submit" className="btn">Save Raid</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

export default function Admin() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [isOfficer, setIsOfficer] = useState(false)
  const [checking, setChecking] = useState(true)
  const [message, setMessage] = useState('')
  const [applications, setApplications] = useState([])
  const [profiles, setProfiles] = useState([])
  const [raids, setRaids] = useState([])
  const [progress, setProgress] = useState([])
  const [progressRaid, setProgressRaid] = useState(ADMIN_RAIDS[0])
  const [signupRaid, setSignupRaid] = useState('')
  const [signups, setSignups] = useState([])
  const [newRaid, setNewRaid] = useState(null)
  const [editingRaid, setEditingRaid] = useState(null)
  const [news, setNews] = useState({ title: '', content: '' })
  const [guide, setGuide] = useState({ title: '', wow_class: 'Warrior', content: '' })
  const [member, setMember] = useState({ character_name: '', wow_class: 'Warrior', wow_spec: 'Arms', role: 'DPS' })
  const [loot, setLoot] = useState({ item_name: '', character_name: '', character_class: 'Warrior', raid_name: '' })
  const [needs, setNeeds] = useState([])

  const load = async (query, setter) => {
    const { data, error } = await query
    if (error) setMessage('❌ ' + error.message)
    else setter(data ?? [])
  }

  const run = async (query, success) => {
    const { error } = await query
    setMessage(error ? '❌ ' + error.message : '✅ ' + success)
    return !error
  }

  const fetchApplications = () => load(supabase.from('applications').select('*').order('created_at', { ascending: false }), setApplications)
  const fetchProfiles = () => load(supabase.from('profiles').select('id, email, role').order('created_at', { ascending: false }), setProfiles)
  const fetchRaids = () => load(supabase.from('raids').select('*').order('raid_date'), setRaids)
  const fetchProgress = () => load(supabase.from('raid_progress').select('*').eq('raid_name', progressRaid).order('boss_order'), setProgress)
  const fetchSignups = () => load(supabase.from('raid_signups').select('*').eq('raid_id', signupRaid).order('created_at'), setSignups)
  const fetchNeeds = () => load(supabase.from('guild_needs').select('*').order('wow_class'), setNeeds)

  useEffect(() => {
    const checkAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (data?.role === 'officer' || data?.role === 'leader') {
          setIsOfficer(true)
          fetchApplications(); fetchProfiles(); fetchRaids(); fetchNeeds()
        }
      }
      setChecking(false)
    }
    checkAccess()
  }, [])

  useEffect(() => { if (isOfficer) { setProgress([]); fetchProgress() } }, [isOfficer, progressRaid])
  useEffect(() => { setSignups([]); if (signupRaid) fetchSignups() }, [signupRaid])

  const submit = async (e, query, success, after) => {
    e.preventDefault()
    if (await run(query, success)) after()
  }

  const raidPayload = r => ({ name: r.name, raid_date: new Date(r.raid_date).toISOString(), size: Number(r.size), status: r.status })

  const deleteRaid = async id => {
    if (!window.confirm('Delete this raid?')) return
    if (await run(supabase.from('raids').delete().eq('id', id), 'Raid deleted!')) {
      if (String(id) === signupRaid) setSignupRaid('')
      if (editingRaid && editingRaid.id === id) setEditingRaid(null)
      fetchRaids()
    }
  }

  const removeSignup = async id => {
    if (!window.confirm('Remove this player from the raid?')) return
    if (await run(supabase.from('raid_signups').delete().eq('id', id), 'Player removed!')) fetchSignups()
  }

  const toggleBoss = async boss => {
    if (await run(supabase.from('raid_progress').update({ is_killed: !boss.is_killed }).eq('id', boss.id), 'Progress updated!')) fetchProgress()
  }

  const decide = async (id, status) => {
    if (status === 'rejected' && !window.confirm('Reject this application?')) return
    if (await run(supabase.from('applications').update({ status }).eq('id', id), 'Application ' + status + '!')) fetchApplications()
  }

  const toggleOfficer = async profile => {
    if (profile.role === 'leader' || profile.id === user.id) return
    const role = profile.role === 'officer' ? 'member' : 'officer'
    if (!window.confirm('Change ' + profile.email + ' to ' + role + '?')) return
    if (await run(supabase.from('profiles').update({ role }).eq('id', profile.id), 'Role updated to ' + role + '!')) fetchProfiles()
  }

  // ✅ NY: Toggla en klass i guild_needs
  const toggleNeed = async (cls, currentlyNeeded) => {
    const { error } = await supabase.from('guild_needs').update({ needed: !currentlyNeeded }).eq('wow_class', cls)
    if (error) setMessage('❌ ' + error.message)
    else fetchNeeds()
  }

  if (checking) return <p className="sub" style={{ textAlign: 'center' }}>Loading...</p>
  if (!isOfficer) return (
    <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
      <h1>🚫 Access Denied</h1>
      <p className="sub">You must be an Officer or Leader to view this page.</p>
    </div>
  )

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ ...row, marginBottom: '24px' }}>
        <h1>🛡️ Admin Panel</h1>
        <button className="btn" style={{ background: '#FF6B6B' }} onClick={async () => { await supabase.auth.signOut(); navigate('/login') }}>Logout</button>
      </div>

      {message && (
        <p role="status" onClick={() => setMessage('')} style={{ ...box, position: 'fixed', bottom: 20, right: 20, zIndex: 100, background: '#0D1220', cursor: 'pointer', color: message.startsWith('❌') ? '#FF6B6B' : '#3ECF8E' }}>{message}</p>
      )}

      <Section title="📢 Post News" color="#4C8DFF">
        <form style={column} onSubmit={e => submit(e, supabase.from('news').insert([news]), 'News posted!', () => setNews({ title: '', content: '' }))}>
          <input placeholder="News title" value={news.title} onChange={e => setNews({ ...news, title: e.target.value })} required />
          <textarea placeholder="Announcement..." rows="4" value={news.content} onChange={e => setNews({ ...news, content: e.target.value })} required />
          <button className="btn">Post News</button>
        </form>
      </Section>

      <Section title="📖 Post Class Guide / Macro" color="#9C27B0">
        <form style={column} onSubmit={e => submit(e, supabase.from('guides').insert([guide]), 'Guide posted!', () => setGuide({ ...guide, title: '', content: '' }))}>
          <div style={columns}>
            <input placeholder="Guide title" value={guide.title} onChange={e => setGuide({ ...guide, title: e.target.value })} required />
            <select value={guide.wow_class} onChange={e => setGuide({ ...guide, wow_class: e.target.value })}><Options list={CLASSES} /></select>
          </div>
          <textarea placeholder="Guide, macro or tips..." rows="4" value={guide.content} onChange={e => setGuide({ ...guide, content: e.target.value })} required />
          <button className="btn" style={{ background: '#9C27B0' }}>Post Guide</button>
        </form>
      </Section>

      <Section title="🏆 Raid Progress" color="#FFD700">
        <select value={progressRaid} onChange={e => setProgressRaid(e.target.value)} style={{ marginBottom: '12px' }}><Options list={ADMIN_RAIDS} /></select>
        <div style={column}>
          {progress.length === 0 && <p className="sub">No bosses found for {progressRaid}.</p>}
          {progress.map(boss => (
            <div key={boss.id} style={{ ...box, ...row, borderColor: boss.is_killed ? '#3ECF8E' : '#1E2A45' }}>
              <strong style={{ color: boss.is_killed ? '#3ECF8E' : '#8B96B0' }}>{boss.boss_name}</strong>
              <button className="btn" style={{ ...small, background: boss.is_killed ? '#FF6B6B' : '#3ECF8E' }} onClick={() => toggleBoss(boss)}>
                {boss.is_killed ? 'Mark as Alive' : 'Mark as Killed'}
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="⚔️ Manage Raids" color="#FF6B6B">
        {!newRaid && !editingRaid && (
          <button className="btn" style={{ ...small, background: '#3ECF8E', marginBottom: '12px' }} onClick={() => setNewRaid(EMPTY_RAID)}>➕ Create New Raid</button>
        )}
        {newRaid && (
          <RaidForm title="New Raid" raid={newRaid} onChange={setNewRaid} onCancel={() => setNewRaid(null)}
            onSubmit={e => submit(e, supabase.from('raids').insert([raidPayload(newRaid)]), 'Raid created!', () => { setNewRaid(null); fetchRaids() })} />
        )}
        {editingRaid && (
          <RaidForm title="Edit Raid" raid={editingRaid} onChange={setEditingRaid} onCancel={() => setEditingRaid(null)}
            onSubmit={e => submit(e, supabase.from('raids').update(raidPayload(editingRaid)).eq('id', editingRaid.id), 'Raid updated!', () => { setEditingRaid(null); fetchRaids() })} />
        )}
        <div style={column}>
          {raids.length === 0 && <p className="sub">No raids scheduled yet.</p>}
          {raids.map(raid => (
            <div key={raid.id} style={{ ...box, ...row }}>
              <div>
                <strong>{raid.name}</strong>
                <div style={muted}>📅 {formatDateTime(raid.raid_date)} • 👥 {raid.size}-man • <span style={{ color: raid.status === 'open' ? '#3ECF8E' : '#FF6B6B' }}>{raid.status ? raid.status.toUpperCase() : ''}</span></div>
              </div>
              <div style={row}>
                <button className="btn ghost" style={small} onClick={() => { setNewRaid(null); setEditingRaid(raid) }}>✏️ Edit</button>
                <button className="btn" style={{ ...small, background: '#FF6B6B' }} onClick={() => deleteRaid(raid.id)}>🗑️ Delete</button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="📋 Manage Raid Signups" color="#E91E63">
        <select value={signupRaid} onChange={e => setSignupRaid(e.target.value)} style={{ marginBottom: '12px' }}>
          <option value="">-- Choose a raid --</option>
          {raids.map(r => <option key={r.id} value={r.id}>{r.name} ({formatDateTime(r.raid_date)})</option>)}
        </select>
        {signupRaid && (
          <div style={column}>
            {signups.length === 0 ? <p className="sub">No players have signed up yet.</p> : (
              <p style={{ fontWeight: 'bold' }}>
                {ROLES.map(r => <span key={r} style={{ color: ROLE_COLORS[r], marginRight: '16px' }}>{r}: {signups.filter(s => s.role === r).length}</span>)}
                <span style={{ color: '#4C8DFF' }}>Total: {signups.length}</span>
              </p>
            )}
            {signups.map(s => (
              <div key={s.id} style={{ ...box, ...row, borderColor: CLASS_COLORS[s.wow_class] || '#1E2A45' }}>
                <div>
                  <strong style={{ color: CLASS_COLORS[s.wow_class] }}>{s.character_name}</strong>
                  <div style={muted}>{s.wow_class}{s.wow_spec && ' • ' + s.wow_spec} • <span style={{ color: ROLE_COLORS[s.role] }}>{s.role}</span>{s.note && ' — ' + s.note}</div>
                  <div style={muted}>Signed up: {formatDateTime(s.created_at)}</div>
                </div>
                <button className="btn" style={{ ...small, background: '#FF6B6B' }} onClick={() => removeSignup(s.id)}>× Remove</button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="👥 Add Existing Guild Member" color="#3ECF8E">
        <form style={column} onSubmit={e => submit(e,
          supabase.from('applications').insert([{ ...member, experience: 'Existing guild member', availability: 'Active', why_us: 'Added by officer', status: 'approved' }]),
          member.character_name + ' added to Roster!',
          () => { setMember({ ...member, character_name: '' }); fetchApplications() })}>
          <input placeholder="Character name" value={member.character_name} onChange={e => setMember({ ...member, character_name: e.target.value })} required />
          <div style={columns}>
            <select value={member.wow_class} onChange={e => setMember({ ...member, wow_class: e.target.value, wow_spec: SPECS[e.target.value][0] })}><Options list={CLASSES} /></select>
            <select value={member.wow_spec} onChange={e => setMember({ ...member, wow_spec: e.target.value })}><Options list={SPECS[member.wow_class]} /></select>
            <select value={member.role} onChange={e => setMember({ ...member, role: e.target.value })}><Options list={ROLES} /></select>
          </div>
          <button className="btn" style={{ background: '#3ECF8E' }}>Add to Roster</button>
        </form>
      </Section>

      <Section title={`📝 Applications (${applications.length} total, ${applications.filter(a => a.status === 'pending').length} pending)`} color="#4C8DFF">
        <div style={column}>
          {applications.length === 0 && <p className="sub">No applications yet.</p>}
          {applications.map(app => (
            <div key={app.id} style={box}>
              <div style={row}>
                <strong>{app.character_name}</strong>
                <span style={{ color: app.status === 'approved' ? '#3ECF8E' : app.status === 'rejected' ? '#FF6B6B' : '#4C8DFF', fontWeight: 'bold' }}>{app.status}</span>
              </div>
              <p style={muted}>{app.wow_class} {app.wow_spec} ({app.role}) • Level {app.character_level || 'N/A'}</p>
              {APPLICATION_FIELDS.filter(([key]) => app[key]).map(([key, label]) => (
                <p key={key} style={{ fontSize: '14px', marginTop: '6px' }}><strong style={{ color: '#FFD700' }}>{label}:</strong> {app[key]}</p>
              ))}
              {app.status === 'pending' && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="btn" style={{ ...small, background: '#3ECF8E' }} onClick={() => decide(app.id, 'approved')}>Approve</button>
                  <button className="btn" style={{ ...small, background: '#FF6B6B' }} onClick={() => decide(app.id, 'rejected')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="💰 Add Loot Drop" color="#FFA500">
        <form style={column} onSubmit={e => submit(e, supabase.from('loot').insert([loot]), 'Loot added!', () => setLoot({ ...loot, item_name: '', character_name: '' }))}>
          <div style={columns}>
            <input placeholder="Item name" value={loot.item_name} onChange={e => setLoot({ ...loot, item_name: e.target.value })} required />
            <input placeholder="Character name" value={loot.character_name} onChange={e => setLoot({ ...loot, character_name: e.target.value })} required />
            <select value={loot.character_class} onChange={e => setLoot({ ...loot, character_class: e.target.value })}><Options list={CLASSES} /></select>
            <input placeholder="Raid name" value={loot.raid_name} onChange={e => setLoot({ ...loot, raid_name: e.target.value })} required />
          </div>
          <button className="btn" style={{ background: '#FFA500' }}>Add Loot</button>
        </form>
      </Section>

      <Section title="🔑 Registered Accounts" color="#8B96B0">
        <div style={column}>
          {profiles.length === 0 && <p className="sub">No accounts yet.</p>}
          {profiles.map(profile => (
            <div key={profile.id} style={{ ...box, ...row }}>
              <span>{profile.email}</span>
              <div style={row}>
                <span style={muted}>{profile.role}</span>
                {profile.role !== 'leader' && profile.id !== user.id && (
                  <button className="btn ghost" style={small} onClick={() => toggleOfficer(profile)}>
                    {profile.role === 'officer' ? 'Remove Officer' : 'Make Officer'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ✅ NY SEKTION: Guild Needs */}
      <Section title="🔍 Guild Needs (shown on Home)" color="#FF6B6B">
        <p className="sub" style={{ marginBottom: '16px' }}>
          Click a class to toggle whether you're recruiting for it. This is shown on the Home page as "We're looking for: ...".
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
          {needs.map(n => {
            const color = CLASS_COLORS[n.wow_class] || '#8B96B0'
            return (
              <button
                key={n.wow_class}
                type="button"
                onClick={() => toggleNeed(n.wow_class, n.needed)}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: `2px solid ${n.needed ? '#FF6B6B' : color}`,
                  background: n.needed ? 'rgba(255,107,107,0.15)' : 'rgba(10,14,26,0.7)',
                  color: n.needed ? '#FF6B6B' : color,
                  fontWeight: 'bold',
                  fontFamily: 'Cinzel, serif',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {n.needed ? '🔍 ' : ''}{n.wow_class}
              </button>
            )
          })}
        </div>
        <p className="sub" style={{ marginTop: '12px' }}>
          Currently recruiting: <strong style={{ color: '#FF6B6B' }}>{needs.filter(n => n.needed).map(n => n.wow_class).join(', ') || 'none'}</strong>
        </p>
      </Section>
    </div>
  )
}