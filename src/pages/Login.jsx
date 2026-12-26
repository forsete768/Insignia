import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

// The secret code to create officer accounts
const OFFICER_CODE = 'INSIGNIA-2026'

export default function Login() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [officerCode, setOfficerCode] = useState('')
  const [charName, setCharName] = useState('')
  const [charClass, setCharClass] = useState('Warrior')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const CLASSES = ['Warrior', 'Paladin', 'Hunter', 'Rogue', 'Priest', 'Shaman', 'Mage', 'Warlock', 'Druid']

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) {
      if (error.message.includes('Email not confirmed')) {
        setMessage('❌ You must click the link in the confirmation email first!')
      } else {
        setMessage('❌ ' + error.message)
      }
    } else {
      navigate('/admin')
    }
    setLoading(false)
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')
    
    // 1. Check the secret code first
    // We remove spaces and convert to UPPERCASE to be 100% safe
    const enteredCode = officerCode.replace(/\s/g, '').toUpperCase()
    const correctCode = OFFICER_CODE.replace(/\s/g, '').toUpperCase()

    if (enteredCode !== correctCode) {
      setMessage('❌ INVALID CODE! You must enter exactly: INSIGNIA-2026')
      return
    }

    // 2. If the code is correct, create the account in Supabase
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { character_name: charName, wow_class: charClass } }
    })

    if (error) {
      setMessage('❌ ' + error.message)
    } else {
      // 3. Add the user to the profiles table as an officer
      if (data.user) {
        await supabase.from('profiles').insert([{ 
          id: data.user.id, 
          email, 
          role: 'officer', 
          character_name: charName, 
          wow_class: charClass 
        }])
      }
      
      // 4. Show message about email confirmation
      setMessage('✅ Account created! Check your email (and spam folder) and click the link to activate. Then you can log in.')
      setIsLogin(true) // Switch back to the login view
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
        <h1 style={{ marginBottom: '8px' }}>🛡️ Officer Login</h1>
        <p className="sub" style={{ marginBottom: '32px' }}>
          {isLogin ? 'Sign in to access the Admin Panel' : 'Create a new officer account'}
        </p>

        {message && (
          <div style={{
            padding: '12px', marginBottom: '20px', borderRadius: '6px',
            background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)',
            border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`,
            color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E', fontWeight: 'bold'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={isLogin ? handleLogin : handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
          />

          {/* These fields ONLY show when creating a new account */}
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Officer Code (INSIGNIA-2026)"
                value={officerCode}
                onChange={(e) => setOfficerCode(e.target.value)}
                required
                style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
              />
              <input
                type="text"
                placeholder="Character Name"
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                required
                style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
              />
              <select
                value={charClass}
                onChange={(e) => setCharClass(e.target.value)}
                style={{ padding: '12px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', fontFamily: 'Lora, serif' }}
              >
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </>
          )}

          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{ background: '#4C8DFF' }}
          >
            {loading ? 'Please wait...' : isLogin ? 'Log In' : 'Create Officer Account'}
          </button>
        </form>

        <p style={{ marginTop: '20px', color: '#8B96B0', fontSize: '14px' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setIsLogin(!isLogin); setMessage('') }}
            style={{ background: 'none', border: 'none', color: '#4C8DFF', cursor: 'pointer', fontFamily: 'Lora, serif', fontSize: '14px', textDecoration: 'underline' }}
          >
            {isLogin ? 'Create one here' : 'Log in here'}
          </button>
        </p>
      </div>
    </div>
  )
}