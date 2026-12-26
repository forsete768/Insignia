import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { CLASSES, CLASS_COLORS } from '../lib/wow'

export default function Guides() {
  const [guides, setGuides] = useState([])
  const [selectedClass, setSelectedClass] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGuides()
  }, [])

  const fetchGuides = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('guides')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setGuides(data)
    setLoading(false)
  }

  const filteredGuides = selectedClass === 'All'
    ? guides
    : guides.filter(g => g.wow_class === selectedClass)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>📖 Class Guides & Macros</h1>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setSelectedClass('All')}
          className={selectedClass === 'All' ? 'btn' : 'btn ghost'}
          style={{ padding: '8px 16px' }}
        >
          All Classes
        </button>
        {CLASSES.map(cls => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            className={selectedClass === cls ? 'btn' : 'btn ghost'}
            style={{ padding: '8px 16px', color: selectedClass === cls ? 'white' : CLASS_COLORS[cls] }}
          >
            {cls}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="sub" style={{ textAlign: 'center' }}>Loading guides...</p>
      ) : filteredGuides.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="sub">No guides found for {selectedClass === 'All' ? 'any class' : selectedClass}.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filteredGuides.map(guide => (
            <div key={guide.id} className="card" style={{ background: 'rgba(10,14,26,0.7)', borderRadius: '8px', padding: '20px', border: '1px solid #1E2A45' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h2 style={{ color: CLASS_COLORS[guide.wow_class] || '#E6EAF2', fontSize: '20px', fontFamily: 'Cinzel, serif' }}>
                  {guide.title}
                </h2>
                <span style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  background: 'rgba(30,42,69,0.8)',
                  color: CLASS_COLORS[guide.wow_class] || '#8B96B0',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {guide.wow_class}
                </span>
              </div>
              <p style={{ color: '#B8C2D9', whiteSpace: 'pre-wrap', lineHeight: '1.7' }}>{guide.content}</p>
              <p style={{ color: '#8B96B0', fontSize: '12px', marginTop: '12px' }}>
                Posted: {new Date(guide.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}