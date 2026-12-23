import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Raids() {
  const [raids, setRaids] = useState([])
  const [isOfficer, setIsOfficer] = useState(false)
  
  // State för att skapa ny raid
  const [newName, setNewName] = useState('')
  const [newSize, setNewSize] = useState('20')
  const [newDate, setNewDate] = useState('')

  // State för anmälan
  const [signupChar, setSignupChar] = useState('')
  const [signupClass, setSignupClass] = useState('Warrior')
  const [signupSpec, setSignupSpec] = useState('Arms')
  const [signupRole, setSignupRole] = useState('DPS')
  const [signupRaidId, setSignupRaidId] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    fetchRaids()
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      if (data && (data.role === 'officer' || data.role === 'leader')) {
        setIsOfficer(true)
      }
    }
  }

  const fetchRaids = async () => {
    const { data } = await supabase.from('raids').select('*').order('created_at', { ascending: false })
    if (data) setRaids(data)
  }

  const handleCreateRaid = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('raids').insert([{ name: newName, size: newSize, raid_date: newDate }])
    if (!error) {
      setNewName(''); setNewDate('')
      fetchRaids()
    }
  }

  // NY FUNKTION: Låsa/låsa upp en raid
  const handleToggleStatus = async (raidId, currentStatus) => {
    const newStatus = currentStatus === 'open' ? 'full' : 'open'
    const { error } = await supabase.from('raids').update({ status: newStatus }).eq('id', raidId)
    if (!error) fetchRaids()
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setStatus('')
    const { error } = await supabase.from('raid_signups').insert([{
      raid_id: signupRaidId,
      character_name: signupChar,
      wow_class: signupClass,
      wow_spec: signupSpec,
      role: signupRole
    }])

    if (error) {
      setStatus('❌ Error: ' + error.message)
    } else {
      setStatus('✅ Successfully signed up for the raid!')
      setSignupChar('')
    }
  }

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setSignupClass(newClass)
    setSignupSpec(SPECS[newClass][0])
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {/* DEL 1: Skapa ny raid (BARA FÖR OFFICERARE) */}
      {isOfficer && (
        <div className="card" style={{ marginBottom: '32px', borderColor: '#4C8DFF' }}>
          <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>🛡️ Post a New Raid (Officer Only)</h2>
          <form onSubmit={handleCreateRaid} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Raid Name (e.g. Hyjal Summit)" value={newName} onChange={(e) => setNewName(e.target.value)} required
              style={{ flex: 2, padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            <input type="text" placeholder="Size (e.g. 20)" value={newSize} onChange={(e) => setNewSize(e.target.value)} required
              style={{ flex: 1, padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            <input type="text" placeholder="Date & Time" value={newDate} onChange={(e) => setNewDate(e.target.value)} required
              style={{ flex: 2, padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
            <button type="submit" className="btn">Post Raid</button>
          </form>
        </div>
      )}

      {/* DEL 2: Lista på raids */}
      <h2 style={{ marginBottom: '16px' }}>⚔️ Upcoming Raids</h2>
      
      {raids.length === 0 ? (
        <p className="sub">No raids posted yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {raids.map(raid => (
            <div key={raid.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', color: '#E6EAF2' }}>{raid.name}</h3>
                  <p style={{ color: '#8B96B0', fontSize: '14px' }}>{raid.size}-man · {raid.raid_date}</p>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Status Badge */}
                  <span style={{ 
                    background: raid.status === 'open' ? '#3ECF8E' : '#FF6B6B', 
                    color: '#000', 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontWeight: 'bold', 
                    fontSize: '12px' 
                  }}>
                    {raid.status === 'open' ? 'OPEN' : 'FULL'}
                  </span>

                  {/* Lock-knapp (BARA FÖR OFFICERARE) */}
                  {isOfficer && (
                    <button 
                      onClick={() => handleToggleStatus(raid.id, raid.status)}
                      className="btn ghost" 
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      {raid.status === 'open' ? '🔒 Lock Raid' : '🔓 Unlock Raid'}
                    </button>
                  )}
                </div>
              </div>

              {/* Anmälningsformulär (Döljs om raiden är "full") */}
              {raid.status === 'open' && (
                <form onSubmit={handleSignup} style={{ borderTop: '1px solid #1E2A45', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input type="hidden" value={raid.id} onChange={(e) => setSignupRaidId(e.target.value)} />
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    <input type="text" placeholder="Character Name" value={signupChar} onChange={(e) => setSignupChar(e.target.value)} required
                      style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} />
                    
                    <select value={signupRole} onChange={(e) => setSignupRole(e.target.value)}
                      style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>

                    <select value={signupClass} onChange={handleClassChange}
                      style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                      {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <select value={signupSpec} onChange={(e) => setSignupSpec(e.target.value)}
                      style={{ flex: 1, padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}>
                      {SPECS[signupClass].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button type="submit" className="btn" style={{ width: '150px' }}>Sign Up</button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}

      {status && <p style={{ textAlign: 'center', marginTop: '24px', color: '#3ECF8E' }}>{status}</p>}
    </div>
  )
}