import { useState, useEffect, useRef } from 'react'
import { supabase } from '../supabaseClient'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024   // 10 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024   // 50 MB
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const VIDEO_TYPES = ['video/mp4', 'video/webm']

export default function Forum() {
  const [threads, setThreads] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedThread, setSelectedThread] = useState(null)
  const [replies, setReplies] = useState([])

  // Ny tråd
  const [title, setTitle] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [content, setContent] = useState('')
  const [categoryId, setCategoryId] = useState('')

  // Svar
  const [replyAuthor, setReplyAuthor] = useState('')
  const [replyContent, setReplyContent] = useState('')

  // Media-uppladdning
  const [selectedFiles, setSelectedFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchThreads()
    fetchCategories()
  }, [])

  useEffect(() => {
    if (selectedThread) fetchReplies(selectedThread.id)
  }, [selectedThread])

  const fetchCategories = async () => {
    const { data } = await supabase.from('forum_categories').select('*').order('id')
    if (data) {
      setCategories(data)
      if (data.length > 0) setCategoryId(data[0].id)
    }
  }

  const fetchThreads = async () => {
    const { data } = await supabase.from('forum_threads').select('*').order('created_at', { ascending: false })
    if (data) setThreads(data)
  }

  const fetchReplies = async (threadId) => {
    const { data } = await supabase.from('forum_replies').select('*').eq('thread_id', threadId).order('created_at', { ascending: true })
    if (data) setReplies(data)
  }

  // 📁 Filval
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = []

    files.forEach(file => {
      const isImage = IMAGE_TYPES.includes(file.type)
      const isVideo = VIDEO_TYPES.includes(file.type)

      if (!isImage && !isVideo) {
        setMessage(`❌ "${file.name}" är inte en giltig bild- eller videofil.`)
        return
      }
      if (isImage && file.size > MAX_IMAGE_SIZE) {
        setMessage(`❌ "${file.name}" är för stor (max 10 MB för bilder).`)
        return
      }
      if (isVideo && file.size > MAX_VIDEO_SIZE) {
        setMessage(`❌ "${file.name}" är för stor (max 50 MB för videor).`)
        return
      }
      validFiles.push(file)
    })

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles])
      setMessage('')
    }
    e.target.value = ''
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  // ⬆️ Ladda upp filer till Supabase Storage
  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return []

    const urls = []
    for (const file of selectedFiles) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`
      const filePath = `forum-media/${fileName}`

      const { error } = await supabase.storage.from('forum-media').upload(filePath, file)

      if (!error) {
        const { data } = supabase.storage.from('forum-media').getPublicUrl(filePath)
        urls.push({ url: data.publicUrl, type: file.type })
      }
    }
    return urls
  }

  // 📝 Skapa ny tråd
  const handleSubmitThread = async (e) => {
    e.preventDefault()
    setMessage('')
    setUploading(true)

    let mediaUrls = []
    if (selectedFiles.length > 0) {
      mediaUrls = await uploadFiles()
    }

    const { error } = await supabase.from('forum_threads').insert([{
      title,
      author_name: authorName || 'Anonym',
      content,
      category_id: categoryId,
      media_urls: mediaUrls.length > 0 ? JSON.stringify(mediaUrls) : null
    }])

    if (error) {
      setMessage('❌ ' + error.message)
    } else {
      setMessage('✅ Tråd publicerad!')
      setTitle(''); setAuthorName(''); setContent(''); setSelectedFiles([])
      fetchThreads()
    }
    setUploading(false)
  }

  // 💬 Skapa svar
  const handleSubmitReply = async (e) => {
    e.preventDefault()
    setMessage('')
    setUploading(true)

    let mediaUrls = []
    if (selectedFiles.length > 0) {
      mediaUrls = await uploadFiles()
    }

    const { error } = await supabase.from('forum_replies').insert([{
      thread_id: selectedThread.id,
      author_name: replyAuthor || 'Anonym',
      content: replyContent,
      media_urls: mediaUrls.length > 0 ? JSON.stringify(mediaUrls) : null
    }])

    if (error) {
      setMessage('❌ ' + error.message)
    } else {
      setMessage('✅ Svar publicerat!')
      setReplyAuthor(''); setReplyContent(''); setSelectedFiles([])
      fetchReplies(selectedThread.id)
    }
    setUploading(false)
  }

  const parseMedia = (mediaStr) => {
    if (!mediaStr) return []
    try { return JSON.parse(mediaStr) } catch { return [] }
  }

  const renderMedia = (mediaStr) => {
    const media = parseMedia(mediaStr)
    if (media.length === 0) return null

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px' }}>
        {media.map((m, i) => {
          if (m.type.startsWith('image/')) {
            return (
              <img key={i} src={m.url} alt="Uppladdad bild" className="forum-media-img" onClick={() => window.open(m.url, '_blank')} />
            )
          }
          if (m.type.startsWith('video/')) {
            return <video key={i} src={m.url} controls className="forum-media-video" />
          }
          return null
        })}
      </div>
    )
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    return new Date(dateString).toLocaleDateString('sv-SE', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const inputStyle = {
    padding: '10px',
    background: 'rgba(10, 14, 26, 0.88)',
    border: '1px solid #1E2A45',
    color: 'white',
    borderRadius: '6px',
    fontFamily: 'Lora, serif',
    width: '100%'
  }

  const UploadArea = () => (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button type="button" onClick={() => fileInputRef.current?.click()} className="btn ghost" style={{ padding: '8px 14px', fontSize: '12px' }}>
          📎 Lägg till bild/video
        </button>
        <span style={{ fontSize: '12px', color: '#8B96B0' }}>Bilder max 10 MB · Videor max 50 MB</span>
      </div>
      <input ref={fileInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={handleFileSelect} style={{ display: 'none' }} />
      {selectedFiles.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
          {selectedFiles.map((file, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(10, 14, 26, 0.7)', padding: '6px 10px', borderRadius: '6px', border: '1px solid #1E2A45', fontSize: '13px' }}>
              <span>{file.type.startsWith('video/') ? '🎬' : '🖼️'} {file.name}</span>
              <button type="button" onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', color: '#FF6B6B', cursor: 'pointer', fontSize: '16px' }}>×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '32px' }}>💬 Guild Forum</h1>

      {message && (
        <div style={{ padding: '12px', marginBottom: '20px', borderRadius: '6px', background: message.includes('❌') ? 'rgba(255,107,107,0.1)' : 'rgba(62,207,142,0.1)', border: `1px solid ${message.includes('❌') ? '#FF6B6B' : '#3ECF8E'}`, color: message.includes('❌') ? '#FF6B6B' : '#3ECF8E', fontWeight: 'bold' }}>
          {message}
        </div>
      )}

      {/* === NY TRÅD === */}
      <div className="card" style={{ marginBottom: '32px', borderLeft: '3px solid #4C8DFF', paddingLeft: '20px' }}>
        <h2 style={{ marginBottom: '16px', color: '#4C8DFF' }}>✍️ Skapa ny tråd</h2>
        <form onSubmit={handleSubmitThread} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="text" placeholder="Titel" value={title} onChange={(e) => setTitle(e.target.value)} required style={inputStyle} />
          <input type="text" placeholder="Ditt namn" value={authorName} onChange={(e) => setAuthorName(e.target.value)} style={inputStyle} />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={inputStyle}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <textarea placeholder="Skriv din tråd här..." value={content} onChange={(e) => setContent(e.target.value)} required rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
          <UploadArea />
          <button type="submit" className="btn" disabled={uploading}>{uploading ? 'Laddar upp...' : 'Publicera tråd'}</button>
        </form>
      </div>

      {/* === TRÅDLISTA === */}
      {!selectedThread ? (
        <div className="card" style={{ borderLeft: '3px solid #FFD700', paddingLeft: '20px' }}>
          <h2 style={{ marginBottom: '16px', color: '#FFD700' }}>📜 Alla trådar</h2>
          {threads.length === 0 ? (
            <p className="sub">Inga trådar ännu. Var den första att skriva!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {threads.map(t => (
                <div key={t.id} onClick={() => setSelectedThread(t)} style={{ padding: '16px', background: 'rgba(10, 14, 26, 0.7)', borderRadius: '8px', border: '1px solid #1E2A45', cursor: 'pointer', transition: 'all 0.2s' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <strong style={{ color: '#E6EAF2', fontFamily: 'Cinzel, serif', fontSize: '16px' }}>{t.title}</strong>
                    <span style={{ fontSize: '12px', color: '#8B96B0' }}>{formatDate(t.created_at)}</span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#8B96B0', marginTop: '6px' }}>av {t.author_name || 'Anonym'}</p>
                  {parseMedia(t.media_urls).length > 0 && <span style={{ fontSize: '12px', color: '#4C8DFF' }}>📎 {parseMedia(t.media_urls).length} media</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* === EN TRÅD === */}
          <div className="card" style={{ marginBottom: '24px', borderLeft: '3px solid #3ECF8E', paddingLeft: '20px' }}>
            <button onClick={() => setSelectedThread(null)} className="btn ghost" style={{ marginBottom: '16px', padding: '6px 12px', fontSize: '12px' }}>← Tillbaka till alla trådar</button>
            <h2 style={{ marginBottom: '8px' }}>{selectedThread.title}</h2>
            <p style={{ fontSize: '13px', color: '#8B96B0', marginBottom: '12px' }}>av <strong style={{ color: '#E6EAF2' }}>{selectedThread.author_name || 'Anonym'}</strong> • {formatDate(selectedThread.created_at)}</p>
            <p style={{ color: '#B8C2D9', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{selectedThread.content}</p>
            {renderMedia(selectedThread.media_urls)}
          </div>

          {/* === SVAR === */}
          <div className="card" style={{ marginBottom: '24px', borderLeft: '3px solid #9C27B0', paddingLeft: '20px' }}>
            <h3 style={{ marginBottom: '16px', color: '#9C27B0' }}>💬 Svar ({replies.length})</h3>
            {replies.length === 0 ? (<p className="sub">Inga svar ännu.</p>) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {replies.map(r => (
                  <div key={r.id} style={{ padding: '12px', background: 'rgba(10, 14, 26, 0.6)', borderRadius: '6px', border: '1px solid #1E2A45' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#8B96B0', marginBottom: '6px' }}>
                      <strong style={{ color: '#4C8DFF' }}>{r.author_name || 'Anonym'}</strong>
                      <span>{formatDate(r.created_at)}</span>
                    </div>
                    <p style={{ color: '#B8C2D9', whiteSpace: 'pre-wrap' }}>{r.content}</p>
                    {renderMedia(r.media_urls)}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* === NYTT SVAR === */}
          <div className="card" style={{ borderLeft: '3px solid #4C8DFF', paddingLeft: '20px' }}>
            <h3 style={{ marginBottom: '16px', color: '#4C8DFF' }}>✍️ Skriv ett svar</h3>
            <form onSubmit={handleSubmitReply} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" placeholder="Ditt namn" value={replyAuthor} onChange={(e) => setReplyAuthor(e.target.value)} style={inputStyle} />
              <textarea placeholder="Ditt svar..." value={replyContent} onChange={(e) => setReplyContent(e.target.value)} required rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
              <UploadArea />
              <button type="submit" className="btn" disabled={uploading}>{uploading ? 'Laddar upp...' : 'Publicera svar'}</button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}