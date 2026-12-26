import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'

const MB = 1024 * 1024
const YT_EMBED = 'https://www.youtube.com/embed/'
const YT_REGEX = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i

const inputStyle = { padding: '10px', borderRadius: '6px', border: '1px solid #1E2A45', background: 'rgba(10,14,26,0.88)', color: 'white', width: '100%', fontFamily: 'Lora, serif' }
const columnStyle = { display: 'flex', flexDirection: 'column', gap: '12px' }

const isValidFile = f =>
  (f.type.startsWith('image/') && f.size <= 10 * MB) ||
  (f.type.startsWith('video/') && f.size <= 50 * MB)

const parseYoutubeLinks = text =>
  text.split('\n')
    .map(line => line.trim().match(YT_REGEX))
    .filter(Boolean)
    .map(match => ({ url: YT_EMBED + match[1], type: 'youtube' }))

// Hanterar både text- och jsonb-kolumner, kraschar inte på trasig data
const parseMedia = value => {
  try {
    const media = typeof value === 'string' ? JSON.parse(value) : value
    return Array.isArray(media) ? media.filter(m => m?.url?.startsWith('https://') && m.type) : []
  } catch {
    return []
  }
}

const uploadFiles = async files => {
  const media = []
  for (const file of files) {
    const path = `forum-media/${crypto.randomUUID()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('forum-media').upload(path, file)
    if (error) throw new Error(`Could not upload ${file.name}: ${error.message}`)
    const { data } = supabase.storage.from('forum-media').getPublicUrl(path)
    media.push({ url: data.publicUrl, type: file.type })
  }
  return media
}

const buildMedia = async (files, youtube) => {
  const media = [...(await uploadFiles(files)), ...parseYoutubeLinks(youtube)]
  return media.length ? JSON.stringify(media) : null
}

function Media({ value }) {
  const media = parseMedia(value)
  if (!media.length) return null
  return (
    <div style={{ ...columnStyle, marginTop: '12px' }}>
      {media.map(m => {
        if (m.type === 'youtube') {
          if (!m.url.startsWith(YT_EMBED)) return null
          return (
            <div key={m.url} style={{ aspectRatio: '16/9', maxWidth: '500px' }}>
              <iframe width="100%" height="100%" src={m.url} title="YouTube video" frameBorder="0" allowFullScreen />
            </div>
          )
        }
        if (m.type.startsWith('image/')) {
          return (
            <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer">
              <img src={m.url} alt="Forum attachment" loading="lazy" className="forum-media-img" />
            </a>
          )
        }
        return <video key={m.url} src={m.url} controls className="forum-media-video" />
      })}
    </div>
  )
}

// Återanvändbart formulär för både trådar och svar
function PostForm({ withTitle, categories = [], submitLabel, onSubmit }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [files, setFiles] = useState([])
  const [youtube, setYoutube] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef(null)

  const addFiles = e => {
    const picked = Array.from(e.target.files)
    const valid = picked.filter(isValidFile)
    setFiles(prev => [...prev, ...valid])
    setError(valid.length < picked.length ? 'Some files were skipped (images max 10 MB, videos max 50 MB).' : '')
    e.target.value = ''
  }

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSubmit({
        title: title.trim(),
        author: author.trim() || 'Anonymous',
        content: content.trim(),
        categoryId: categoryId || categories[0]?.id,
        files,
        youtube
      })
      setTitle(''); setAuthor(''); setContent(''); setFiles([]); setYoutube('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} style={columnStyle}>
      {withTitle && <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required maxLength={120} style={inputStyle} />}
      <input placeholder="Your name" value={author} onChange={e => setAuthor(e.target.value)} maxLength={40} style={inputStyle} />
      {withTitle && (
        <select value={categoryId} onChange={e => setCategoryId(e.target.value)} style={inputStyle}>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}
      <textarea placeholder="Write here..." value={content} onChange={e => setContent(e.target.value)} required rows="4" style={inputStyle} />
      
      <button type="button" onClick={() => fileInput.current?.click()} className="btn ghost" style={{ padding: '8px 14px', fontSize: '12px' }}>📎 Upload Image/Video</button>
      <input ref={fileInput} type="file" multiple accept="image/*,video/*" onChange={addFiles} style={{ display: 'none' }} />
      
      {files.map((f, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: '#8B96B0', fontSize: '13px', background: 'rgba(10,14,26,0.7)', padding: '6px 10px', borderRadius: '6px', border: '1px solid #1E2A45' }}>
          <span>{f.name}</span>
          <button type="button" className="btn ghost" style={{ padding: '2px 8px', color: '#FF6B6B' }} onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      
      <textarea placeholder="Or paste YouTube links (one per line)..." value={youtube} onChange={e => setYoutube(e.target.value)} rows="2" style={inputStyle} />
      
      {error && <div role="alert" style={{ color: '#FF6B6B', fontWeight: 'bold' }}>❌ {error}</div>}
      <button type="submit" className="btn" disabled={busy}>{busy ? 'Publishing...' : submitLabel}</button>
    </form>
  )
}

export default function Forum() {
  const [threads, setThreads] = useState([])
  const [categories, setCategories] = useState([])
  const [selected, setSelected] = useState(null)
  const [replies, setReplies] = useState([])
  const [error, setError] = useState('')

  const fetchThreads = async () => {
    const { data, error } = await supabase.from('forum_threads').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setThreads(data)
  }

  const fetchReplies = async threadId => {
    const { data, error } = await supabase.from('forum_replies').select('*').eq('thread_id', threadId).order('created_at')
    if (error) setError(error.message)
    else setReplies(data)
  }

  useEffect(() => {
    fetchThreads()
    supabase.from('forum_categories').select('*').order('id').then(({ data, error }) => {
      if (error) setError(error.message)
      else setCategories(data)
    })
  }, [])

  const openThread = thread => {
    setReplies([])
    setSelected(thread)
    fetchReplies(thread.id)
  }

  const createThread = async ({ title, author, content, categoryId, files, youtube }) => {
    const media_urls = await buildMedia(files, youtube)
    const { error } = await supabase.from('forum_threads').insert([{ title, author_name: author, content, category_id: categoryId, media_urls }])
    if (error) throw error
    await fetchThreads()
  }

  const createReply = async ({ author, content, files, youtube }) => {
    const media_urls = await buildMedia(files, youtube)
    const { error } = await supabase.from('forum_replies').insert([{ thread_id: selected.id, author_name: author, content, media_urls }])
    if (error) throw error
    await fetchReplies(selected.id)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>💬 Guild Forum</h1>
      {error && <div role="alert" style={{ color: '#FF6B6B', marginBottom: '20px', fontWeight: 'bold' }}>❌ {error}</div>}

      {!selected ? (
        <>
          <div className="card" style={{ marginBottom: '32px' }}>
            <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>✍️ Create New Thread</h2>
            <PostForm withTitle categories={categories} submitLabel="Publish Thread" onSubmit={createThread} />
          </div>
          <div className="card">
            <h2 style={{ marginBottom: '16px', color: '#FFD700' }}>📜 All Threads</h2>
            {threads.length === 0 && <p style={{ color: '#8B96B0' }}>No threads yet. Be the first!</p>}
            {threads.map(t => (
              <button key={t.id} onClick={() => openThread(t)} style={{ ...inputStyle, display: 'block', width: '100%', textAlign: 'left', padding: '16px', marginBottom: '12px', cursor: 'pointer', background: 'rgba(10,14,26,0.7)' }}>
                <strong style={{ fontFamily: 'Cinzel, serif', color: '#E6EAF2', fontSize: '16px' }}>{t.title}</strong>
                <p style={{ fontSize: '14px', color: '#8B96B0', marginTop: '6px' }}>by {t.author_name || 'Anonymous'} • {new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '24px' }}>
            <button onClick={() => setSelected(null)} className="btn ghost" style={{ marginBottom: '16px', padding: '6px 12px', fontSize: '12px' }}>← Back to all threads</button>
            <h2>{selected.title}</h2>
            <p style={{ color: '#8B96B0', marginBottom: '12px', fontSize: '13px' }}>by {selected.author_name} • {new Date(selected.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            <p style={{ color: '#B8C2D9', whiteSpace: 'pre-wrap', lineHeight: '1.7' }}>{selected.content}</p>
            <Media value={selected.media_urls} />
          </div>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ color: '#9C27B0', marginBottom: '16px' }}>💬 Replies ({replies.length})</h3>
            {replies.length === 0 && <p style={{ color: '#8B96B0' }}>No replies yet.</p>}
            {replies.map(r => (
              <div key={r.id} style={{ padding: '12px', background: 'rgba(10,14,26,0.6)', borderRadius: '6px', marginBottom: '12px', border: '1px solid #1E2A45' }}>
                <strong style={{ color: '#4C8DFF' }}>{r.author_name}</strong>
                <p style={{ color: '#B8C2D9', whiteSpace: 'pre-wrap', marginTop: '6px' }}>{r.content}</p>
                <Media value={r.media_urls} />
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ color: '#4C8DFF', marginBottom: '16px' }}>✍️ Write a Reply</h3>
            <PostForm key={selected.id} submitLabel="Publish Reply" onSubmit={createReply} />
          </div>
        </>
      )}
    </div>
  )
}