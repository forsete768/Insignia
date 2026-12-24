import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { CLASS_COLORS } from '../lib/wow'

export default function Guides() {
  const [guides, setGuides] = useState([])
  const [filterClass, setFilterClass] = useState('All')

  useEffect(() => {
    fetchGuides()
  }, [])

  const fetchGuides = async () => {
    const { data } = await supabase.from('guides').select('*').order('created_at', { ascending: false })
    if (data) setGuides(data)
  }

  const filteredGuides = filterClass === 'All' ? guides : guides.filter(g => g.wow_class === filterClass)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <h1>📖 Class Guides & Resources</h1>
        <select 
          value={filterClass} 
          onChange={(e) => setFilterClass(e.target.value)}
          style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }}
        >
          <option value="All">All Classes</option>
          {Object.keys(CLASS_COLORS).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {filteredGuides.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="sub">No guides posted yet. Officers can add them in the Admin panel!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {filteredGuides.map(guide => (
            <div key={guide.id} className="card" style={{ borderColor: CLASS_COLORS[guide.wow_class] || '#1E2A45' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ 
                  color: CLASS_COLORS[guide.wow_class], 
                  fontWeight: 'bold', 
                  fontSize: '12px', 
                  textTransform: 'uppercase',
                  background: 'rgba(255,255,255,0.05)',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}>
                  {guide.wow_class}
                </span>
              </div>
              <h3 style={{ fontSize: '18px', color: '#E6EAF2', marginBottom: '12px' }}>{guide.title}</h3>
              <p style={{ color: '#8B96B0', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{guide.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}