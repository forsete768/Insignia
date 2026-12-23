import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'
import { CLASSES, SPECS, ROLES } from '../lib/wow'

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  // Karaktärsinfo (används bara när man skapar konto)
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [charSpec, setCharSpec] = useState('Arms')
  const [charRole, setCharRole] = useState('DPS')
  
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleClassChange = (e) => {
    const newClass = e.target.value
    setCharClass(newClass)
    setCharSpec(SPECS[newClass][0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (isLogin) {
      // 1. LOGGA IN (Befintliga officerare)
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage('❌ ' + error.message)
      } else {
        navigate('/admin') // Skicka dem till Admin-panelen
      }
    } else {
      // 2. SKAPA NYTT KONTO (Nya officerare/ledare)
      const { data, error } = await supabase.auth.signUp({ email, password })
      
      if (error) {
        setMessage('❌ ' + error.message)
      } else {
        if (data.user) {
          // Steg A: Skapa profilen för inloggning (så de kan komma åt Admin)
          await supabase.from('profiles').insert([{ 
            id: data.user.id, 
            email: email, 
            role: 'officer' // De får automatiskt officer-roll i systemet
          }])
          
          // Steg B: Lägg till dem direkt i Rostern som godkända
          await supabase.from('applications').insert([{
            character_name: charName,
            wow_class: charClass,
            wow_spec: charSpec,
            role: charRole,
            experience: 'Guild Officer/Leader',
            availability: 'Active',
            why_us: 'Registered via Officer Login',
            status: 'approved' // Auto-godkänd för Rostern!
          }])
        }
        setMessage('✅ Konto skapat! Du är nu tillagd i Rostern som officer. Du kan logga in.')
        setIsLogin(true) // Byt tillbaka till inloggningsvyn
      }
    }
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '24px' }}>
          {isLogin ? 'Officer Login' : 'Skapa Officer-konto'}
        </h1>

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
          <input 
            type="email" 
            placeholder="Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
            style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
          />
          <input 
            type="password" 
            placeholder="Lösenord" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
            style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
          />

          {/* Visa karaktärsfält BARA om de ska skapa ett nytt konto */}
          {!isLogin && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '16px', borderTop: '1px solid #1E2A45' }}>
              <h3 style={{ color: '#4C8DFF', marginBottom: '4px', fontSize: '16px' }}>Din Karaktär (för Rostern)</h3>
              <input 
                type="text" 
                placeholder="Karaktärsnamn" 
                value={charName} 
                onChange={(e) => setCharName(e.target.value)} 
                required={!isLogin}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
              />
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
            </div>
          )}
          
          <button type="submit" className="btn" style={{ marginTop: '8px' }}>
            {isLogin ? 'Logga in' : 'Skapa konto & Gå med i Rostern'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#8B96B0' }}>
          {isLogin ? 'Behöver du ett konto?' : 'Har du redan ett konto?'}{' '}
          <button 
            onClick={() => { setIsLogin(!isLogin); setMessage('') }} 
            style={{ background: 'none', border: 'none', color: '#4C8DFF', cursor: 'pointer', textDecoration: 'underline', fontSize: '14px' }}
          >
            {isLogin ? 'Skapa ett här' : 'Logga in här'}
          </button>
        </p>
      </div>
    </div>
  )
}