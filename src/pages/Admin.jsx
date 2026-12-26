import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES, CLASS_COLORS } from '../lib/wow'

const ADMIN_RAIDS = ['Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"]

export default function Admin() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [isOfficer, setIsOfficer] = useState(false)
  const [checking, setChecking] = useState(true) // ✅ Fix 3: Loading-state
  const [applications, setApplications] = useState([])
  const [profiles, setProfiles] = useState([])
  const [raidProgress, setRaidProgress] = useState([])
  const [selectedAdminRaid, setSelectedAdminRaid] = useState('Barrow Deeps')
  const [message, setMessage] = useState('')

  const [raids, setRaids] = useState([])
  const [showCreateRaid, setShowCreateRaid] = useState(false)
  const [editingRaid, setEditingRaid] = useState(null)
  const [raidForm, setRaidForm] = useState({ name: '', raid_date: '', size: '10', status: 'open' })

  const [selectedSignupRaid, setSelectedSignupRaid] = useState(null)
  const [signupList, setSignupList] = useState([])

  const [lootItem, setLootItem] = useState('')
  const [lootChar, setLootChar] = useState('')
  const [lootClass, setLootClass] = useState('Warrior')
  const [lootRaid, setLootRaid] = useState('')

  const [newsTitle, setNewsTitle] = useState('')
  const [newsContent, setNewsContent] = useState('')

  const [guideTitle, setGuideTitle] = useState('')
  const [guideClass, setGuideClass] = useState('Warrior')
  const [guideContent, setGuideContent] = useState('')

  const [memChar, setMemChar] = useState('')
  const [memClass, setMemClass] = useState('Warrior')
  const [memSpec, setMemSpec] = useState('Arms')
  const [memRole, setMemRole] = useState('DPS')
  const [memEmail, setMemEmail] = useState('')

  useEffect(() => { checkAccess() }, [])
  useEffect(() => { if (isOfficer) fetchRaidProgress() }, [selectedAdminRaid, isOfficer])
  useEffect(() => { if (selectedSignupRaid) fetchSignupsForRaid(selectedSignupRaid) }, [selectedSignupRaid])

  const checkAccess = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setChecking(false); return }
    setUser(user)
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (data && (data.role === 'officer' || data.role === 'leader')) {
      setIsOfficer(true)
      fetchApplications()
      fetchProfiles()
      fetchRaidProgress()
      fetchRaids()
    }
    setChecking(false) // ✅ Fix 3: Sluta visa loading
  }

  const fetchApplications = async () => {
    const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false })
    if (error) setMessage('❌ Error loading applications: ' + error.message)
    else setApplications(data || [])
  }

  const fetchProfiles = async () => {
    const { data } = await supabase.from('profiles').select('id, email, role').order('created_at', { ascending: false })
    if (data) setProfiles(data)
  }

  const fetchRaidProgress = async () => {
    const { data } = await supabase.from('raid_progress').select('*').eq('raid_name', selectedAdminRaid).order('boss_order')
    if (data) setRaidProgress(data)
  }

  const fetchRaids = async () => {
    const { data } = await supabase.from('raids').select('*').order('raid_date', { ascending: true })
    if (data) setRaids(data)
  }

  const fetchSignupsForRaid = async (raidId) => {
    setSignupList([]) // ✅ Fix 5: Rensa innan ny hämtning
    const { data } = await supabase.from('raid_signups').select('*').eq('raid_id', raidId).order('created_at', { ascending: true })
    if (data) setSignupList(data)
  }

  const handleRemoveSignup = async (signupId) => {
    if (!window.confirm('Remove this player from the raid?')) return
    const { error } = await supabase.from('raid_signups').delete().eq('id', signupId)
    if (!error) {
      setMessage('✅ Player removed from raid!')
      fetchSignupsForRaid(selectedSignupRaid)
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  // ✅ Fix 2: Tidszon-fix vid skapande
  const handleCreateRaid = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('raids').insert([{
      name: raidForm.name,
      raid_date: new Date(raidForm.raid_date).toISOString(),
      size: parseInt(raidForm.size),
      status: raidForm.status
    }])
    if (!error) {
      setMessage('✅ Raid created!')
      setShowCreateRaid(false)
      setRaidForm({ name: '', raid_date: '', size: '10', status: 'open' })
      fetchRaids()
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  // ✅ Fix 2: Tidszon-fix vid uppdatering
  const handleUpdateRaid = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('raids').update({
      name: editingRaid.name,
      raid_date: new Date(editingRaid.raid_date).toISOString(),
      size: parseInt(editingRaid.size),
      status: editingRaid.status
    }).eq('id', editingRaid.id)
    if (!error) {
      setMessage('✅ Raid updated!')
      setEditingRaid(null)
      fetchRaids()
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handleDeleteRaid = async (id) => {
    if (window.confirm('Are you sure you want to delete this raid?')) {
      const { error } = await supabase.from('raids').delete().eq('id', id)
      if (!error) {
        setMessage('✅ Raid deleted!')
        fetchRaids()
      } else {
        setMessage('❌ Error: ' + error.message)
      }
    }
  }

  const toggleBossKill = async (id, currentStatus) => {
    const { error } = await supabase.from('raid_progress').update({ is_killed: !currentStatus }).eq('id', id)
    if (!error) fetchRaidProgress()
    else setMessage('❌ Error: ' + error.message)
  }

  const handleApplicationDecision = async (id, decision) => {
    const { error } = await supabase.from('applications').update({ status: decision }).eq('id', id)
    if (!error) { setMessage(`✅ Application ${decision}!`); fetchApplications() }
    else setMessage('❌ Error: ' + error.message)
  }

  // ✅ Fix 1: Säkerhet – kan inte ändra leader eller sig själv
  const handleMakeOfficer = async (id, currentRole) => {
    if (currentRole === 'leader' || id === user?.id) {
      setMessage('❌ You cannot change this role.')
      return
    }
    const newRole = currentRole === 'officer' ? 'member' : 'officer'
    if (!window.confirm(`Change role to ${newRole}?`)) return
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', id)
    if (!error) { setMessage(`✅ Role updated to ${newRole}!`); fetchProfiles() }
    else setMessage('❌ Error: ' + error.message)
  }

  const handleAddLoot = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('loot').insert([{ item_name: lootItem, character_name: lootChar, character_class: lootClass, raid_name: lootRaid }])
    if (!error) { setMessage('✅ Loot added!'); setLootItem(''); setLootChar(''); setLootRaid('') }
    else setMessage('❌ Error: ' + error.message)
  }

  const handlePostNews = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('news').insert([{ title: newsTitle, content: newsContent }])
    if (!error) { setMessage('✅ News posted!'); setNewsTitle(''); setNewsContent('') }
    else setMessage('❌ Error: ' + error.message)
  }

  const handlePostGuide = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('guides').insert([{ title: guideTitle, wow_class: guideClass, content: guideContent }])
    if (!error) { setMessage('✅ Guide posted!'); setGuideTitle(''); setGuideContent('') }
    else setMessage('❌ Error: ' + error.message)
  }

  const handleAddExistingMember = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('applications').insert([{ character_name: memChar, wow_class: memClass, wow_spec: memSpec, role: memRole, experience: 'Existing guild member', availability: 'Active', why_us: 'Added by officer', status: 'approved' }])
    if (!error) { setMessage(`✅ ${memChar} added to Roster!`); setMemChar(''); setMemEmail(''); fetchApplications() }
    else setMessage('❌ Error: ' + error.message)
  }

  const handleLogout = async () => { await supabase.auth.signOut(); navigate('/login') }

  const inputStyle = { padding: '10px', background: 'rgba(10, 14, 26, 0.88)', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'Lora, serif' }

  const formatDateForInput = (dateString) => {
    if (!dateString) return ''
    const d = new Date(dateString)
    const pad = (n) => n.toString().padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const getRoleColor = (role) => {
    if (role === 'Tank') return '#3ECF8E'
    if (role === 'Healer') return '#FFD700'
    return '#FF6B6B'
  }

  // ✅ Fix 3: Visa loading innan behörighet är kollad
  if (checking) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <p className="sub">Loading admin panel...</p>
      </div>
    )
  }

  if (!isOfficer) return (<div className="card" style={{ textAlign: 'center', padding: '40px' }}><h1>🚫 Access Denied</h1><p className="sub">You must be an Officer or Leader to view this page.</p></div>)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>🛡️ Admin Panel</h1>
        <button onClick={handleLogout} className="btn" style={{ background: '#FF6B6B' }}>Logout</button>
      </div>

      {/* ✅ Fix 4: Fast, klickbart meddelande i hörnet */}
      {message && (
        <div role="status" onClick={() => setMessage('')} style={{
          position: 'fixed', bottom: 20, right: 20, zIndex: 100, padding: '12px 16px',
          borderRadius: 8, background: '#0D1220', border: '1px solid #1E2A45', cursor: 'pointer',
          color: message.startsWith('❌') ? '#FF6B6B' : '#3ECF8E',
          boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
          fontFamily: 'Lora, serif', fontSize: '14px',
          maxWidth: '320px'
        }}>
          {message}
          <span style={{ marginLeft: '8px', fontSize: '12px', opacity: 0.6 }}>✕</span>
        </div>
      )}

      {/* === DEL 1: NYHETER === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>📢 Post News / Announcement</h2>
        <form onSubmit={handlePostNews} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="text" placeholder="News title" value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)} required style={inputStyle} />
          <textarea placeholder="Write your announcement here..." value={newsContent} onChange={(e) => setNewsContent(e.target.value)} required rows="4" style={{ ...inputStyle, fontFamily: 'Lora, serif', resize: 'vertical' }} />
          <button type="submit" className="btn">Post News</button>
        </form>
      </div>

      {/* === DEL 2: GUIDES === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#9C27B0' }}>📖 Post Class Guide / Macro</h2>
        <form onSubmit={handlePostGuide} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <input type="text" placeholder="Guide Title" value={guideTitle} onChange={(e) => setGuideTitle(e.target.value)} required style={inputStyle} />
            <select value={guideClass} onChange={(e) => setGuideClass(e.target.value)} style={inputStyle}>{CLASSES.map(c => <option key={c} value={c}>{c}</option>)}</select>
          </div>
          <textarea placeholder="Write your guide, macro, or tips here..." value={guideContent} onChange={(e) => setGuideContent(e.target.value)} required rows="4" style={{ ...inputStyle, fontFamily: 'Lora, serif', resize: 'vertical' }} />
          <button type="submit" className="btn" style={{ background: '#9C27B0' }}>Post Guide</button>
        </form>
      </div>

      {/* === DEL 3: RAID PROGRESS === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ color: '#FFD700', margin: 0 }}>🏆 Raid Progress</h2>
          <select value={selectedAdminRaid} onChange={(e) => setSelectedAdminRaid(e.target.value)} style={{ ...inputStyle, padding: '8px 12px' }}>{ADMIN_RAIDS.map(r => <option key={r} value={r}>{r}</option>)}</select>
        </div>
        <p className="sub" style={{ fontSize: '14px', marginBottom: '16px' }}>Click the buttons to mark which bosses you have killed.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(10, 14, 26, 0.7)', padding: '16px', borderRadius: '8px', border: '1px solid #1E2A45' }}>
          {raidProgress.length === 0 ? (<p className="sub">No bosses found for {selectedAdminRaid}. Run the SQL script in Supabase!</p>) : (
            raidProgress.map(boss => (
              <div key={boss.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: boss.is_killed ? 'rgba(62, 207, 142, 0.1)' : 'rgba(255, 107, 107, 0.05)', borderRadius: '6px', border: `1px solid ${boss.is_killed ? '#3ECF8E' : '#1E2A45'}` }}>
                <span style={{ color: boss.is_killed ? '#3ECF8E' : '#8B96B0', fontWeight: 'bold', fontFamily: 'Cinzel, serif', letterSpacing: '1px' }}>{boss.boss_name}</span>
                <button onClick={() => toggleBossKill(boss.id, boss.is_killed)} className="btn" style={{ background: boss.is_killed ? '#FF6B6B' : '#3ECF8E', padding: '6px 14px', fontSize: '11px' }}>{boss.is_killed ? 'Mark as Alive' : 'Mark as Killed'}</button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* === DEL 4: MANAGE RAIDS === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ color: '#FF6B6B', margin: 0 }}>⚔️ Manage Raids</h2>
          {!showCreateRaid && !editingRaid && (
            <button onClick={() => setShowCreateRaid(true)} className="btn" style={{ background: '#3ECF8E', padding: '8px 16px', fontSize: '12px' }}>➕ Create New Raid</button>
          )}
        </div>

        {showCreateRaid && (
          <form onSubmit={handleCreateRaid} style={{ background: 'rgba(10, 14, 26, 0.7)', padding: '16px', borderRadius: '8px', border: '1px solid #3ECF8E', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ color: '#3ECF8E', fontSize: '16px', margin: 0 }}>New Raid</h3>
            <input type="text" placeholder="Raid Name (e.g. Onyxia's Lair)" value={raidForm.name} onChange={(e) => setRaidForm({...raidForm, name: e.target.value})} required style={inputStyle} />
            <input type="datetime-local" value={raidForm.raid_date} onChange={(e) => setRaidForm({...raidForm, raid_date: e.target.value})} required style={inputStyle} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input type="number" placeholder="Size (e.g. 10, 25)" value={raidForm.size} onChange={(e) => setRaidForm({...raidForm, size: e.target.value})} required style={inputStyle} />
              <select value={raidForm.status} onChange={(e) => setRaidForm({...raidForm, status: e.target.value})} style={inputStyle}>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn" style={{ background: '#3ECF8E', flex: 1 }}>Save Raid</button>
              <button type="button" onClick={() => setShowCreateRaid(false)} className="btn ghost" style={{ flex: 1 }}>Cancel</button>
            </div>
          </form>
        )}

        {editingRaid && (
          <form onSubmit={handleUpdateRaid} style={{ background: 'rgba(10, 14, 26, 0.7)', padding: '16px', borderRadius: '8px', border: '1px solid #FFD700', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ color: '#FFD700', fontSize: '16px', margin: 0 }}>Edit Raid</h3>
            <input type="text" value={editingRaid.name} onChange={(e) => setEditingRaid({...editingRaid, name: e.target.value})} required style={inputStyle} />
            <input type="datetime-local" value={formatDateForInput(editingRaid.raid_date)} onChange={(e) => setEditingRaid({...editingRaid, raid_date: e.target.value})} required style={inputStyle} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input type="number" value={editingRaid.size} onChange={(e) => setEditingRaid({...editingRaid, size: e.target.value})} required style={inputStyle} />
              <select value={editingRaid.status} onChange={(e) => setEditingRaid({...editingRaid, status: e.target.value})} style={inputStyle}>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn" style={{ background: '#FFD700', color: 'black', flex: 1 }}>Update Raid</button>
              <button type="button" onClick={() => setEditingRaid(null)} className="btn ghost" style={{ flex: 1 }}>Cancel</button>
            </div>
          </form>
        )}

        {raids.length === 0 ? (
          <p className="sub">No raids scheduled yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {raids.map(raid => (
              <div key={raid.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(10, 14, 26, 0.7)', borderRadius: '8px', border: '1px solid #1E2A45', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <strong style={{ color: '#E6EAF2', fontFamily: 'Cinzel, serif', fontSize: '16px' }}>{raid.name}</strong>
                  <div style={{ fontSize: '13px', color: '#8B96B0', marginTop: '4px' }}>
                    📅 {new Date(raid.raid_date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} • 👥 {raid.size}-man • 
                    <span style={{ color: raid.status === 'open' ? '#3ECF8E' : '#FF6B6B', marginLeft: '6px', fontWeight: 'bold' }}>{raid.status.toUpperCase()}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setEditingRaid(raid)} className="btn ghost" style={{ padding: '6px 12px', fontSize: '11px' }}>✏️ Edit</button>
                  <button onClick={() => handleDeleteRaid(raid.id)} className="btn" style={{ background: '#FF6B6B', padding: '6px 12px', fontSize: '11px' }}>🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* === DEL 5: MANAGE RAID SIGNUPS === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#E91E63' }}>📋 Manage Raid Signups</h2>
        <p className="sub" style={{ fontSize: '14px', marginBottom: '16px' }}>Select a raid to view and manage player signups. Use the × button to remove a player.</p>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', color: '#8B96B0', fontSize: '13px' }}>Select Raid:</label>
          {/* ✅ Fix 5: Rensa listan när man byter raid */}
          <select
            value={selectedSignupRaid || ''}
            onChange={(e) => {
              setSignupList([])
              setSelectedSignupRaid(e.target.value ? parseInt(e.target.value) : null)
            }}
            style={{ ...inputStyle, width: '100%' }}
          >
            <option value="">-- Choose a raid --</option>
            {raids.map(r => (
              <option key={r.id} value={r.id}>{r.name} ({r.size}-man)</option>
            ))}
          </select>
        </div>

        {selectedSignupRaid && (
          <>
            {signupList.length === 0 ? (
              <p className="sub">No players have signed up for this raid yet.</p>
            ) : (
              <>
                <div style={{
                  display: 'flex',
                  gap: '16px',
                  marginBottom: '16px',
                  padding: '12px',
                  background: 'rgba(10, 14, 26, 0.5)',
                  borderRadius: '8px',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ fontSize: '13px', color: '#3ECF8E', fontWeight: 'bold' }}>
                    🛡️ Tanks: {signupList.filter(s => s.role === 'Tank').length}
                  </span>
                  <span style={{ fontSize: '13px', color: '#FFD700', fontWeight: 'bold' }}>
                    ✨ Healers: {signupList.filter(s => s.role === 'Healer').length}
                  </span>
                  <span style={{ fontSize: '13px', color: '#FF6B6B', fontWeight: 'bold' }}>
                    ⚔️ DPS: {signupList.filter(s => s.role === 'DPS').length}
                  </span>
                  <span style={{ fontSize: '13px', color: '#4C8DFF', fontWeight: 'bold' }}>
                    👥 Total: {signupList.length}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {signupList.map(s => (
                    <div key={s.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      background: 'rgba(10, 14, 26, 0.7)',
                      borderRadius: '6px',
                      border: `1px solid ${CLASS_COLORS[s.wow_class] || '#1E2A45'}`
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          color: CLASS_COLORS[s.wow_class] || '#E6EAF2',
                          fontWeight: 'bold',
                          fontFamily: 'Cinzel, serif',
                          fontSize: '15px'
                        }}>
                          {s.character_name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#8B96B0', marginTop: '2px' }}>
                          {s.wow_class}{s.wow_spec ? ` • ${s.wow_spec}` : ''} • 
                          <span style={{ color: getRoleColor(s.role), fontWeight: 'bold', marginLeft: '4px' }}>{s.role}</span>
                          {s.note && <span style={{ color: '#B8C2D9', fontStyle: 'italic', marginLeft: '8px' }}>— {s.note}</span>}
                        </div>
                        <div style={{ fontSize: '11px', color: '#555', marginTop: '2px' }}>
                          Signed up: {new Date(s.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveSignup(s.id)}
                        className="btn"
                        style={{ background: '#FF6B6B', padding: '6px 12px', fontSize: '11px', marginLeft: '12px' }}
                      >
                        × Remove
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* === DEL 6: ADD EXISTING MEMBER === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '8px', color: '#3ECF8E' }}>👥 Add Existing Guild Member</h2>
        <p className="sub" style={{ fontSize: '14px', marginBottom: '16px' }}>Use this for players who are already in the guild.</p>
        <form onSubmit={handleAddExistingMember} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input type="text" placeholder="Character name" value={memChar} onChange={(e) => setMemChar(e.target.value)} required style={inputStyle} />
            <input type="email" placeholder="Email (optional)" value={memEmail} onChange={(e) => setMemEmail(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <select value={memClass} onChange={(e) => { setMemClass(e.target.value); setMemSpec(SPECS[e.target.value][0]); }} style={inputStyle}>{CLASSES.map(c => <option key={c} value={c}>{c}</option>)}</select>
            <select value={memSpec} onChange={(e) => setMemSpec(e.target.value)} style={inputStyle}>{SPECS[memClass].map(s => <option key={s} value={s}>{s}</option>)}</select>
            <select value={memRole} onChange={(e) => setMemRole(e.target.value)} style={inputStyle}>{ROLES.map(r => <option key={r} value={r}>{r}</option>)}</select>
          </div>
          <button type="submit" className="btn" style={{ background: '#3ECF8E' }}>Add to Roster</button>
        </form>
      </div>

      {/* === DEL 7: ANSÖKNINGAR === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>
          📝 Applications ({applications.length} total, {applications.filter(a => a.status === 'pending').length} pending)
        </h2>
        {applications.length === 0 ? (<p className="sub">No applications yet.</p>) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {applications.map(app => (
              <div key={app.id} style={{ padding: '16px', background: 'rgba(10, 14, 26, 0.7)', borderRadius: '8px', border: '1px solid #1E2A45' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ color: '#FFF', fontFamily: 'Cinzel, serif' }}>{app.character_name}</strong>
                  <span style={{ color: app.status === 'approved' ? '#3ECF8E' : app.status === 'rejected' ? '#FF6B6B' : '#4C8DFF', fontWeight: 'bold', textTransform: 'capitalize' }}>{app.status}</span>
                </div>
                <p style={{ fontSize: '14px', color: '#8B96B0', marginBottom: '8px' }}>{app.wow_class} {app.wow_spec} ({app.role}) • Level {app.character_level || 'N/A'}</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px', fontSize: '14px' }}>
                  <div><strong style={{color: '#FFD700'}}>Discord & Mic:</strong> <span style={{color: app.has_discord === 'Yes' ? '#3ECF8E' : '#FF6B6B'}}>{app.has_discord || 'N/A'}</span></div>
                  <div><strong style={{color: '#FFD700'}}>Days/Week:</strong> <span style={{color: '#E6EAF2'}}>{app.days_per_week || 'N/A'}</span></div>
                  <div><strong style={{color: '#FFD700'}}>Playing since:</strong> <span style={{color: '#E6EAF2'}}>{app.years_playing || 'N/A'}</span></div>
                  <div><strong style={{color: '#FFD700'}}>Content pref:</strong> <span style={{color: '#E6EAF2'}}>{app.content_preference || 'N/A'}</span></div>
                  <div><strong style={{color: '#FFD700'}}>Gear level:</strong> <span style={{color: '#E6EAF2'}}>{app.gear_level || 'N/A'}</span></div>
                  <div><strong style={{color: '#FFD700'}}>Professions:</strong> <span style={{color: '#E6EAF2'}}>{app.professions || 'N/A'}</span></div>
                </div>

                {app.raiding_experience && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Raiding Exp:</strong> <span style={{color: '#E6EAF2'}}>{app.raiding_experience}</span></p>}
                {app.other_guilds && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Other Guilds:</strong> <span style={{color: '#E6EAF2'}}>{app.other_guilds}</span></p>}
                <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Why us:</strong> <span style={{color: '#E6EAF2'}}>{app.why_us}</span></p>
                {app.what_to_bring && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>What they bring:</strong> <span style={{color: '#E6EAF2'}}>{app.what_to_bring}</span></p>}
                {app.differentiator && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Why choose them:</strong> <span style={{color: '#E6EAF2'}}>{app.differentiator}</span></p>}
                {app.long_term_goals && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Long-term goals:</strong> <span style={{color: '#E6EAF2'}}>{app.long_term_goals}</span></p>}
                {app.availability_issues && <p style={{ fontSize: '14px', marginBottom: '8px' }}><strong style={{color: '#FFD700'}}>Availability issues:</strong> <span style={{color: '#E6EAF2'}}>{app.availability_issues}</span></p>}
                {app.questions_for_officers && <p style={{ fontSize: '14px', marginBottom: '12px' }}><strong style={{color: '#FFD700'}}>Questions for us:</strong> <span style={{color: '#E6EAF2'}}>{app.questions_for_officers}</span></p>}

                {app.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleApplicationDecision(app.id, 'approved')} className="btn" style={{ background: '#3ECF8E', padding: '8px 16px', fontSize: '12px' }}>Approve</button>
                    <button onClick={() => handleApplicationDecision(app.id, 'rejected')} className="btn" style={{ background: '#FF6B6B', padding: '8px 16px', fontSize: '12px' }}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* === DEL 8: ADD LOOT === */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px', color: '#FFA500' }}>💰 Add Loot Drop</h2>
        <form onSubmit={handleAddLoot} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input type="text" placeholder="Item name" value={lootItem} onChange={(e) => setLootItem(e.target.value)} required style={inputStyle} />
            <input type="text" placeholder="Character name" value={lootChar} onChange={(e) => setLootChar(e.target.value)} required style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <select value={lootClass} onChange={(e) => setLootClass(e.target.value)} style={inputStyle}>{CLASSES.map(c => <option key={c} value={c}>{c}</option>)}</select>
            <input type="text" placeholder="Raid name" value={lootRaid} onChange={(e) => setLootRaid(e.target.value)} required style={inputStyle} />
          </div>
          <button type="submit" className="btn" style={{ background: '#FFA500' }}>Add Loot</button>
        </form>
      </div>

      {/* === DEL 9: REGISTRERADE KONTON === */}
      <div className="card">
        <h2 style={{ marginBottom: '16px', color: '#8B96B0' }}>🔑 Registered Accounts (Login)</h2>
        {profiles.length === 0 ? (<p className="sub">No accounts yet.</p>) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {profiles.map(profile => (
              <div key={profile.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(10, 14, 26, 0.7)', borderRadius: '8px', border: '1px solid #1E2A45' }}>
                <span style={{ color: '#E6EAF2' }}>{profile.email}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ color: profile.role === 'officer' ? '#4C8DFF' : profile.role === 'leader' ? '#FFD700' : '#8B96B0', fontWeight: 'bold', textTransform: 'capitalize', fontSize: '14px' }}>{profile.role}</span>
                  <button onClick={() => handleMakeOfficer(profile.id, profile.role)} className="btn ghost" style={{ padding: '6px 12px', fontSize: '11px' }}>{profile.role === 'officer' ? 'Remove Officer' : 'Make Officer'}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}