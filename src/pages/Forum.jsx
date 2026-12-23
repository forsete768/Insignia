import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function Forum() {
  const [view, setView] = useState('categories') // 'categories', 'threads', 'thread'
  const [categories, setCategories] = useState([])
  const [threads, setThreads] = useState([])
  const [currentCategory, setCurrentCategory] = useState(null)
  const [currentThread, setCurrentThread] = useState(null)
  const [replies, setReplies] = useState([])
  
  // Formulär-state
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [authorName, setAuthorName] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    const { data } = await supabase.from('forum_categories').select('*').order('id')
    if (data) setCategories(data)
  }

  const openCategory = async (category) => {
    setCurrentCategory(category)
    setView('threads')
    const { data } = await supabase
      .from('forum_threads')
      .select('*')
      .eq('category_id', category.id)
      .order('created_at', { ascending: false })
    if (data) setThreads(data)
  }

  const openThread = async (thread) => {
    setCurrentThread(thread)
    setView('thread')
    const { data } = await supabase
      .from('forum_replies')
      .select('*')
      .eq('thread_id', thread.id)
      .order('created_at', { ascending: true })
    if (data) setReplies(data)
  }

  const goBack = () => {
    if (view === 'thread') {
      setView('threads')
      setCurrentThread(null)
    } else {
      setView('categories')
      setCurrentCategory(null)
    }
  }

  const handleCreateThread = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('forum_threads').insert([{
      category_id: currentCategory.id,
      title: newTitle,
      content: newContent,
      author_name: authorName || 'Anonymous'
    }])

    if (!error) {
      setNewTitle(''); setNewContent(''); setAuthorName('')
      openCategory(currentCategory) // Ladda om trådarna
    } else {
      alert('Error creating thread: ' + error.message)
    }
  }

  const handleCreateReply = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('forum_replies').insert([{
      thread_id: currentThread.id,
      content: newContent,
      author_name: authorName || 'Anonymous'
    }])

    if (!error) {
      setNewContent('')
      openThread(currentThread) // Ladda om svaren
    } else {
      alert('Error creating reply: ' + error.message)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      
      {/* HEADER & NAVIGATION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>💬 Guild Forum</h1>
        {view !== 'categories' && (
          <button onClick={goBack} className="btn ghost">← Back</button>
        )}
      </div>

      {/* VIEW 1: KATEGORIER */}
      {view === 'categories' && (
        <div className="grid grid-2">
          {categories.map(cat => (
            <div key={cat.id} className="card" style={{ cursor: 'pointer' }} onClick={() => openCategory(cat)}>
              <h3 style={{ color: '#4C8DFF', marginBottom: '8px' }}>{cat.name}</h3>
              <p className="sub" style={{ marginBottom: 0, fontSize: '14px' }}>Click to view threads</p>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: TRÅDLISTA */}
      {view === 'threads' && (
        <>
          <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>{currentCategory.name}</h2>
          
          {threads.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="sub">No threads yet. Be the first to post!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
              {threads.map(thread => (
                <div key={thread.id} className="card" style={{ cursor: 'pointer' }} onClick={() => openThread(thread)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ fontSize: '18px', color: '#E6EAF2', marginBottom: '4px' }}>{thread.title}</h3>
                    <span style={{ fontSize: '12px', color: '#8B96B0' }}>{formatDate(thread.created_at)}</span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#8B96B0' }}>by {thread.author_name}</p>
                </div>
              ))}
            </div>
          )}

          {/* Skapa ny tråd formulär */}
          <div className="card" style={{ borderColor: '#4C8DFF' }}>
            <h3 style={{ marginBottom: '16px' }}>Create New Thread</h3>
            <form onSubmit={handleCreateThread} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input 
                type="text" 
                placeholder="Your Name (Optional)" 
                value={authorName} 
                onChange={(e) => setAuthorName(e.target.value)}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
              />
              <input 
                type="text" 
                placeholder="Thread Title" 
                value={newTitle} 
                onChange={(e) => setNewTitle(e.target.value)} 
                required
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
              />
              <textarea 
                placeholder="Write your post..." 
                value={newContent} 
                onChange={(e) => setNewContent(e.target.value)} 
                required
                rows="4"
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} 
              />
              <button type="submit" className="btn">Post Thread</button>
            </form>
          </div>
        </>
      )}

      {/* VIEW 3: TRÅD MED SVAR */}
      {view === 'thread' && currentThread && (
        <>
          {/* Originalinlägg */}
          <div className="card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h2 style={{ color: '#E6EAF2' }}>{currentThread.title}</h2>
              <span style={{ fontSize: '12px', color: '#8B96B0' }}>{formatDate(currentThread.created_at)}</span>
            </div>
            <p style={{ color: '#8B96B0', fontSize: '14px', marginBottom: '16px' }}>Posted by {currentThread.author_name}</p>
            <div style={{ lineHeight: '1.6', color: '#E6EAF2', whiteSpace: 'pre-wrap' }}>{currentThread.content}</div>
          </div>

          {/* Svar */}
          <h3 style={{ marginBottom: '16px' }}>Replies ({replies.length})</h3>
          {replies.length === 0 ? (
            <p className="sub">No replies yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
              {replies.map(reply => (
                <div key={reply.id} className="card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#4C8DFF' }}>{reply.author_name}</span>
                    <span style={{ fontSize: '12px', color: '#8B96B0' }}>{formatDate(reply.created_at)}</span>
                  </div>
                  <div style={{ lineHeight: '1.6', color: '#E6EAF2', whiteSpace: 'pre-wrap' }}>{reply.content}</div>
                </div>
              ))}
            </div>
          )}

          {/* Svara formulär */}
          <div className="card" style={{ borderColor: '#4C8DFF' }}>
            <h3 style={{ marginBottom: '16px' }}>Post a Reply</h3>
            <form onSubmit={handleCreateReply} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input 
                type="text" 
                placeholder="Your Name (Optional)" 
                value={authorName} 
                onChange={(e) => setAuthorName(e.target.value)}
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px' }} 
              />
              <textarea 
                placeholder="Write your reply..." 
                value={newContent} 
                onChange={(e) => setNewContent(e.target.value)} 
                required
                rows="3"
                style={{ padding: '10px', background: '#0A0E1A', border: '1px solid #1E2A45', color: 'white', borderRadius: '6px', fontFamily: 'inherit', resize: 'vertical' }} 
              />
              <button type="submit" className="btn">Post Reply</button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}