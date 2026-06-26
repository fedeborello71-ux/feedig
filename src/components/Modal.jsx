import React, { useState, useEffect, useRef } from 'react'
import { Ico } from '../icons'
import { rgba, today } from '../utils'
import { ALL_CH, ALL_COUNTRIES, CH_COLORS, FMTS } from '../seed'
import { dbGet, dbSaveFiles, dbSaveCover, dbDelete, fileToBuffer, bufToUrl } from '../db'

export default function Modal({ piece, campaigns, mediaCache, coverCache, onSave, onClose, onMediaChange, onCoverChange }) {
  const isEdit = !!piece
  const [form, setForm] = useState(() => piece
    ? { date: piece.date || '', c: piece.c || '', s: piece.s || 'l', countries: [...(piece.countries || ['AR'])], f: piece.f || '', ch: [...(piece.ch || [])], story: !!piece.story, url: piece.url || '', copy: piece.copy || '' }
    : { date: today(), c: '', s: 'l', countries: ['AR'], f: '', ch: ['IG'], story: false, url: '', copy: '' }
  )
  const [localMedia, setLocalMedia] = useState([])
  const [localCover, setLocalCover] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const [framePickerVideo, setFramePickerVideo] = useState(null) // url of video to pick frame from
  const fileRef = useRef()
  const videoRef = useRef()
  const canvasRef = useRef()

  useEffect(() => {
    if (piece) {
      setLocalMedia(mediaCache[piece.id] || [])
      setLocalCover(coverCache[piece.id] || null)
    }
  }, [piece?.id])

  function set(patch) { setForm(f => ({ ...f, ...patch })) }
  function toggleArr(key, val) {
    setForm(f => {
      const arr = f[key] || []
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] }
    })
  }

  function handleSubmit() {
    if (!form.date || !form.c || !form.f) { alert('Completá fecha, campaña y formato.'); return }
    onSave(form)
  }

  async function handleFiles(rawFiles) {
    if (!piece || !rawFiles.length) return
    setUploading(true); setUploadError(null)
    try {
      const newBuffers = await Promise.all(Array.from(rawFiles).map(fileToBuffer))
      const existing = await dbGet(piece.id)
      const allFiles = [...(existing?.files || []), ...newBuffers]
      await dbSaveFiles(piece.id, allFiles)
      const urls = allFiles.map(f => ({ url: bufToUrl(f.buffer, f.type), type: f.type, name: f.name }))
      setLocalMedia(urls)
      onMediaChange(piece.id, urls)
    } catch (err) {
      setUploadError(`Error: ${err.message}`)
    } finally { setUploading(false) }
  }

  async function handleDelMedia(idx) {
    if (!piece) return
    try {
      const existing = await dbGet(piece.id)
      if (!existing) return
      if (localMedia[idx]) URL.revokeObjectURL(localMedia[idx].url)
      const files = existing.files.filter((_, i) => i !== idx)
      if (files.length === 0) {
        await dbDelete(piece.id)
        setLocalMedia([]); onMediaChange(piece.id, [])
      } else {
        await dbSaveFiles(piece.id, files)
        const urls = files.map(f => ({ url: bufToUrl(f.buffer, f.type), type: f.type, name: f.name }))
        setLocalMedia(urls); onMediaChange(piece.id, urls)
      }
    } catch (err) { console.error(err) }
  }

  async function captureFrame() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !piece) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob(async blob => {
      const buf = await blob.arrayBuffer()
      await dbSaveCover(piece.id, buf)
      const url = URL.createObjectURL(blob)
      if (localCover) URL.revokeObjectURL(localCover)
      setLocalCover(url)
      onCoverChange(piece.id, url)
    }, 'image/jpeg', 0.92)
  }

  async function clearCover() {
    if (!piece) return
    await dbSaveCover(piece.id, null)
    if (localCover) URL.revokeObjectURL(localCover)
    setLocalCover(null)
    onCoverChange(piece.id, null)
    setFramePickerVideo(null)
  }

  const videos = localMedia.filter(m => m.type.startsWith('video/'))

  return (
    <div className="modal-bg" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{isEdit ? `Editar Pieza #${piece.id}` : 'Nueva Pieza'}</h2>
          <button className="icon-btn" onClick={onClose}><Ico name="x" size={16} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          {/* Date + Stage */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
            <div>
              <label className="lbl">Fecha</label>
              <input className="inp" type="date" value={form.date} onChange={e => set({ date: e.target.value })} style={{ display: 'block' }} />
            </div>
            <div>
              <label className="lbl">Etapa</label>
              <select className="inp" value={form.s} onChange={e => set({ s: e.target.value })} style={{ display: 'block' }}>
                <option value="l">Lanzamiento</option>
                <option value="m">Mid</option>
                <option value="h">Hype</option>
              </select>
            </div>
          </div>

          {/* Campaign */}
          <div>
            <label className="lbl">Campaña</label>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {campaigns.map(camp => {
                const on = form.c === camp.key
                return (
                  <button key={camp.key} onClick={() => set({ c: camp.key })}
                    style={{ padding: '4px 11px', borderRadius: 7, border: `1px solid ${on ? camp.color : '#242424'}`, background: on ? rgba(camp.color, .2) : '#161616', color: on ? '#fff' : '#555', fontWeight: on ? 600 : 400, fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: camp.color }} />
                    {camp.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Format */}
          <div>
            <label className="lbl">Formato</label>
            <input className="inp" list="fmts" value={form.f} onChange={e => set({ f: e.target.value })} placeholder="Ej: Video Lanzamiento, Carrusel…" style={{ display: 'block' }} />
            <datalist id="fmts">{FMTS.map(o => <option key={o} value={o} />)}</datalist>
          </div>

          {/* Channels */}
          <div>
            <label className="lbl">Canales</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {ALL_CH.map(ch => {
                const on = (form.ch || []).includes(ch)
                return (
                  <button key={ch} className={`chip${on ? ' on' : ''}`} onClick={() => toggleArr('ch', ch)}
                    style={{ border: `1px solid ${on ? CH_COLORS[ch] || '#555' : '#2a2a2a'}`, background: on ? rgba(CH_COLORS[ch] || '#555', .18) : '#1a1a1a', color: on ? '#fff' : '#666', fontWeight: on ? 600 : 400 }}>
                    {ch}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Countries + Story */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, alignItems: 'start' }}>
            <div>
              <label className="lbl">Países</label>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {ALL_COUNTRIES.map(co => {
                  const on = (form.countries || []).includes(co)
                  return (
                    <button key={co} className={`chip${on ? ' on' : ''}`} onClick={() => toggleArr('countries', co)}
                      style={{ border: `1px solid ${on ? '#888' : '#2a2a2a'}`, background: on ? '#2a2a2a' : '#1a1a1a', color: on ? '#fff' : '#666', fontWeight: on ? 600 : 400 }}>
                      {co}
                    </button>
                  )
                })}
              </div>
            </div>
            <div style={{ paddingTop: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }} onClick={() => set({ story: !form.story })}>
                <div style={{ width: 34, height: 19, borderRadius: 99, background: form.story ? '#ff3b46' : '#2a2a2a', position: 'relative', flexShrink: 0, transition: 'background .2s' }}>
                  <div style={{ position: 'absolute', top: 2, left: form.story ? 16 : 2, width: 15, height: 15, background: '#fff', borderRadius: '50%', transition: 'left .18s', boxShadow: '0 1px 3px rgba(0,0,0,.4)' }} />
                </div>
                <span style={{ color: '#888', fontSize: 13 }}>¿Es Historia?</span>
              </div>
            </div>
          </div>

          {/* Drive URL */}
          <div>
            <label className="lbl">Link de Drive</label>
            <input className="inp" type="url" value={form.url} onChange={e => set({ url: e.target.value })} placeholder="https://drive.google.com/…" style={{ display: 'block' }} />
          </div>

          {/* Copy */}
          <div>
            <label className="lbl">Copy</label>
            <textarea className="inp" rows={4} value={form.copy} onChange={e => set({ copy: e.target.value })} placeholder="Caption de la publicación…" />
          </div>

          {/* Media upload */}
          {isEdit ? (
            <div>
              <label className="lbl">Archivos</label>
              <div className="upload-area" onClick={() => !uploading && fileRef.current?.click()}
                style={{ marginBottom: 6, opacity: uploading ? .5 : 1 }}>
                <div style={{ color: '#555', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Ico name="upload" size={16} color="#555" />
                  {uploading ? 'Guardando…' : 'Subir imagen, video o múltiples archivos (carrusel)'}
                </div>
              </div>
              <input ref={fileRef} type="file" multiple accept="image/*,video/*" style={{ display: 'none' }}
                onChange={e => { handleFiles(e.target.files); e.target.value = '' }} />
              {uploadError && (
                <div style={{ color: '#ff5555', fontSize: 11, marginBottom: 6, background: 'rgba(255,85,85,.1)', padding: '6px 9px', borderRadius: 6 }}>
                  ⚠ {uploadError}
                </div>
              )}
              {localMedia.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, marginTop: 6 }}>
                  {localMedia.map((m, i) => (
                    <div key={i} className="media-thumb">
                      {m.type.startsWith('video/')
                        ? <video src={m.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                        : <img src={m.url} alt="" draggable={false} />}
                      <button className="del-media" onClick={() => handleDelMedia(i)}>
                        <Ico name="x" size={10} color="#ff7777" />
                      </button>
                      {/* Pick cover button for videos */}
                      {m.type.startsWith('video/') && (
                        <button onClick={() => setFramePickerVideo(m.url)}
                          style={{ position: 'absolute', bottom: 3, left: 3, background: 'rgba(0,0,0,.7)', border: 'none', color: '#fff', borderRadius: 3, fontSize: 8, padding: '1px 4px', cursor: 'pointer' }}>
                          📷
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Cover preview */}
              {localCover && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img src={localCover} alt="portada" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 5, border: '1.5px solid #ff3b46' }} />
                  <div>
                    <div style={{ color: '#ccc', fontSize: 11, fontWeight: 600 }}>Portada del video</div>
                    <button onClick={clearCover} style={{ background: 'none', border: 'none', color: '#ff5555', fontSize: 10, cursor: 'pointer', padding: 0, marginTop: 2 }}>✕ Quitar portada</button>
                  </div>
                </div>
              )}

              {/* Frame picker */}
              {framePickerVideo && (
                <div style={{ marginTop: 10, background: '#141414', borderRadius: 8, border: '1px solid #2a2a2a', padding: 10 }}>
                  <div style={{ color: '#888', fontSize: 11, marginBottom: 6, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Navegá el video y capturá el frame que quieras usar como portada</span>
                    <button onClick={() => setFramePickerVideo(null)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer' }}>✕</button>
                  </div>
                  <video ref={videoRef} src={framePickerVideo} controls
                    style={{ width: '100%', maxHeight: 220, background: '#000', borderRadius: 5, display: 'block' }} />
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                  <button onClick={captureFrame}
                    style={{ marginTop: 8, width: '100%', padding: '7px 0', background: '#ff3b46', border: 'none', color: '#fff', fontWeight: 700, fontSize: 12, borderRadius: 6, cursor: 'pointer' }}>
                    📷 Capturar este frame como portada
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: 8, background: '#141414', borderRadius: 6, border: '1px solid #1e1e1e' }}>
              <div style={{ color: '#555', fontSize: 11 }}>💡 Guardá la pieza primero, luego podrás subir archivos al editarla.</div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 7, justifyContent: 'flex-end', paddingTop: 4, borderTop: '1px solid #1a1a1a' }}>
            <button className="btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn-red" onClick={handleSubmit}>{isEdit ? 'Guardar cambios' : 'Crear pieza'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
