import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true) // Växlar mellan Login och Register
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    let result
    if (isLogin) {
      // Logga in
      result = await supabase.auth.signInWithPassword({ email, password })
    } else {
      // Skapa konto
      result = await supabase.auth.signUp({ email, password })
    }

    if (result.error) {
      setMessage('❌ Fel: ' + result.error.message)
    } else {
      setMessage(isLogin ? '✅ Inloggad!' : '✅ Konto skapat! Kolla din mail.')
    }
    setLoading(false)
  }

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <div className="card">
        <h1 style={{ marginBottom: '24px', textAlign: 'center' }}>
          {isLogin ? 'Login' : 'Create Account'}
        </h1>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%', padding: '12px', marginBottom: '12px',
              background: '#0A0E1A', border: '1px solid #1E2A45',
              color: 'white', borderRadius: '8px', boxSizing: 'border-box'
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%', padding: '12px', marginBottom: '20px',
              background: '#0A0E1A', border: '1px solid #1E2A45',
              color: 'white', borderRadius: '8px', boxSizing: 'border-box'
            }}
          />

          <button type="submit" className="btn" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        {message && (
          <p style={{ marginTop: '16px', textAlign: 'center', color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E' }}>
            {message}
          </p>
        )}

        <p style={{ marginTop: '24px', textAlign: 'center', color: '#8B96B0', fontSize: '14px' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setMessage(''); }}
            style={{ background: 'none', border: 'none', color: '#4C8DFF', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}