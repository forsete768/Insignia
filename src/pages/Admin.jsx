import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Admin() {
  const [user, setUser] = useState(null)
  const [isOfficer, setIsOfficer] = useState(false)
  const [applications, setApplications] = useState([])
  const [profiles, setProfiles] = useState([])
  const [message, setMessage] = useState('')

  // Loot state
  const [lootItem, setLootItem] = useState('')
  const [lootChar, setLootChar] = useState('')
  const [lootClass, setLootClass] = useState('Warrior')
  const [lootRaid, setLootRaid] = useState('')

  // Nyheter state
  const [newsTitle, setNewsTitle] = useState('')
  const [newsContent, setNewsContent] = useState('')

  // Guide state (NY!)
  const [guideTitle, setGuideTitle] = useState('')
  const [guideClass, setGuideClass] = useState('Warrior')
  const [guideContent, setGuideContent] = useState('')

  // Befintlig medlem state
  const [memChar, setMemChar] = useState('')
  const [memClass, setMemClass] = useState('Warrior')
  const [memSpec, setMemSpec] = useState('Arms')
  const [memRole, setMemRole] = useState('DPS')
  const [memEmail, setMemEmail] = useState('')

  useEffect(() => {
    checkAccess()
  }, [])

  const checkAccess = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setUser(user)
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    
    if (data && (data.role === 'officer' || data.role === 'leader')) {
      setIsOfficer(true)
      fetchApplications()
      fetchProfiles()
    }
  }

  const fetchApplications = async () => {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching applications:', error)
      setMessage('❌ Error loading applications: ' + error.message)
    } else {
      setApplications(data || [])
    }
  }

  const fetchProfiles = async () => {
    const { data } = await supabase.from('profiles').select('id, email, role').order('created_at', { ascending: false })
    if (data) setProfiles(data)
  }

  const handleApplicationDecision = async (id, decision) => {
    const { error } = await supabase.from('applications').update({ status: decision }).eq('id', id)
    if (!error) {
      setMessage(`✅ Application ${decision}!`)
      fetchApplications()
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handleMakeOfficer = async (id, currentRole) => {
    const newRole = currentRole === 'officer' ? 'member' : 'officer'
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', id)
    if (!error) {
      setMessage(`✅ Role updated to ${newRole}!`)
      fetchProfiles()
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handleAddLoot = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('loot').insert([{
      item_name: lootItem,
      character_name: lootChar,
      character_class: lootClass,
      raid_name: lootRaid
    }])

    if (!error) {
      setMessage('✅ Loot added!')
      setLootItem(''); setLootChar(''); setLootRaid('')
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handlePostNews = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('news').insert([{
      title: newsTitle,
      content: newsContent
    }])

    if (!error) {
      setMessage('✅ News posted!')
      setNewsTitle('')
      setNewsContent('')
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  // NY FUNKTION: Posta Guide
  const handlePostGuide = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('guides').insert([{
      title: guideTitle,
      wow_class: guideClass,
      content: guideContent
    }])

    if (!error) {
      setMessage('✅ Guide posted!')
      setGuideTitle('')
      setGuideContent('')
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handleAddExistingMember = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('applications').insert([{
      character_name: memChar,
      wow_class: memClass,
      wow_spec: memSpec,
      role: memRole,
      experience: 'Existing guild member',
      availability: 'Active',
      why_us: 'Added by officer',
      status: 'approved'
    }])

    if (!error) {
      setMessage(`✅ ${memChar} added to Roster!`)
      setMemChar(''); setMemEmail('')
      fetchApplications()
    } else {
      setMessage('❌ Error: ' + error.message)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (!isOfficer) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <h1>🚫 Access Denied</h1>
        <p className="sub">You must be an Officer or Leader to view this page.</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>🛡️ Admin Panel</h1>
        <button onClick={handleLogout} className="btn" style={{ background: '#FF6B6B' }}>Logout</button>
      </div>

      {message && <p style={{ color: '#3ECF8E', marginBottom: '16px', fontWeight: 'bold' }}>{message}</p>}

      {/* DEL 1: NYHETER */}
      <div className="card" style={{ marginBottom: '32px', borderColor: '#4C8DFF' }}>
        <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>📢 Post News / Announcement</h2>
        <form onSubmit={handlePostNews} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input 
            type="text" 
            placeholder="News title (e.g. Raid times changed!)" 
            value={newsTitle} 
            onChange={(e) => setNewsTitle(e.target.value)} 
            required
            style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
          />
          <textarea 
            placeholder="Write your announcement here..." 
            value={newsContent} 
            onChange={(e) => setNewsContent(e.target.value)} 
            required
            rows="4"
            style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} 
          />
          <button type="submit" className="btn">Post News</button>
        </form>
      </div>

      {/* DEL 2: GUIDES (NY!) */}
      <div className="card" style={{ marginBottom: '32px', borderColor: '#9C27B0' }}>
        <h2 style={{ marginBottom: '16px', color: '#9C27B0' }}>📖 Post Class Guide / Macro</h2>
        <form onSubmit={handlePostGuide} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <input 
              type="text" 
              placeholder="Guide Title (e.g. Fury Warrior BiS)" 
              value={guideTitle} 
              onChange={(e) => setGuideTitle(e.target.value)} 
              required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
            />
            <select 
              value={guideClass} 
              onChange={(e) => setGuideClass(e.target.value)}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}
            >
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <textarea 
            placeholder="Write your guide, macro, or tips here..." 
            value={guideContent} 
            onChange={(e) => setGuideContent(e.target.value)} 
            required
            rows="4"
            style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} 
          />
          <button type="submit" className="btn" style={{ background: '#9C27B0' }}>Post Guide</button>
        </form>
      </div>

      {/* DEL 3: ADD EXISTING MEMBER */}
      <div className="card" style={{ marginBottom: '32px', borderColor: '#3ECF8E' }}>
        <h2 style={{ marginBottom: '8px', color: '#3ECF8E' }}>👥 Add Existing Guild Member</h2>
        <p className="sub" style={{ fontSize: '14px', marginBottom: '16px' }}>
          Use this for players who are already in the guild — no application needed. They'll appear on the Roster instantly.
        </p>
        <form onSubmit={handleAddExistingMember} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input 
              type="text" 
              placeholder="Character name" 
              value={memChar} 
              onChange={(e) => setMemChar(e.target.value)} 
              required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
            />
            <input 
              type="email" 
              placeholder="Email (optional, for linking)" 
              value={memEmail} 
              onChange={(e) => setMemEmail(e.target.value)}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <select 
              value={memClass} 
              onChange={(e) => { setMemClass(e.target.value); setMemSpec(SPECS[e.target.value][0]); }}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}
            >
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select 
              value={memSpec} 
              onChange={(e) => setMemSpec(e.target.value)}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}
            >
              {SPECS[memClass].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select 
              value={memRole} 
              onChange={(e) => setMemRole(e.target.value)}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button type="submit" className="btn" style={{ background: '#3ECF8E' }}>Add to Roster</button>
        </form>
      </div>

      {/* DEL 4: ANSÖKNINGAR */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 style={{ marginBottom: '16px' }}>📝 Applications ({applications.length} total, {applications.filter(a => a.status === 'pending').length} pending)</h2>
        
        {applications.length === 0 ? (
          <p className="sub">No applications yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {applications.map(app => (
              <div key={app.id} style={{ padding: '16px', background: '#0A0E1A', borderRadius: '8px', border: '1px solid #1E2A45' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ color: '#FFF' }}>{app.character_name}</strong>
                  <span style={{ 
                    color: app.status === 'approved' ? '#3ECF8E' : app.status === 'rejected' ? '#FF6B6B' : '#4C8DFF',
                    fontWeight: 'bold', textTransform: 'capitalize'
                  }}>
                    {app.status}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: '#8B96B0', marginBottom: '8px' }}>
                  {app.wow_class} {app.wow_spec} ({app.role})
                </p>
                <p style={{ fontSize: '14px', marginBottom: '8px' }}><em>Experience:</em> {app.experience}</p>
                <p style={{ fontSize: '14px', marginBottom: '12px' }}><em>Why us:</em> {app.why_us}</p>
                
                {app.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleApplicationDecision(app.id, 'approved')} className="btn" style={{ background: '#3ECF8E', padding: '8px 16px' }}>Approve</button>
                    <button onClick={() => handleApplicationDecision(app.id, 'rejected')} className="btn" style={{ background: '#FF6B6B', padding: '8px 16px' }}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DEL 5: ADD LOOT */}
      <div className="card" style={{ marginBottom: '32px', borderColor: '#FFD700' }}>
        <h2 style={{ marginBottom: '16px', color: '#FFD700' }}>💰 Add Loot Drop</h2>
        <form onSubmit={handleAddLoot} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input type="text" placeholder="Item name" value={lootItem} onChange={(e) => setLootItem(e.target.value)} required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            <input type="text" placeholder="Character name" value={lootChar} onChange={(e) => setLootChar(e.target.value)} required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <select value={lootClass} onChange={(e) => setLootClass(e.target.value)}
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="text" placeholder="Raid name" value={lootRaid} onChange={(e) => setLootRaid(e.target.value)} required
              style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
          </div>
          <button type="submit" className="btn" style={{ background: '#FFD700' }}>Add Loot</button>
        </form>
      </div>

      {/* DEL 6: MEDLEMMAR (inloggade konton) */}
      <div className="card">
        <h2 style={{ marginBottom: '16px' }}>🔑 Registered Accounts (Login)</h2>
        <p className="sub" style={{ fontSize: '14px', marginBottom: '16px' }}>
          These are players who have created a login account. Use "Make Officer" to give them admin rights.
        </p>
        {profiles.length === 0 ? (
          <p className="sub">No accounts yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {profiles.map(profile => (
              <div key={profile.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: '#0A0E1A', borderRadius: '8px', border: '1px solid #1E2A45' }}>
                <span>{profile.email}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ 
                    color: profile.role === 'officer' ? '#4C8DFF' : '#8B96B0',
                    fontWeight: 'bold', textTransform: 'capitalize', fontSize: '14px'
                  }}>
                    {profile.role}
                  </span>
                  <button onClick={() => handleMakeOfficer(profile.id, profile.role)} className="btn ghost" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    {profile.role === 'officer' ? 'Remove Officer' : 'Make Officer'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}