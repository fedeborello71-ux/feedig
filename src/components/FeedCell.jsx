import React, { useRef } from 'react'
import { Ico } from '../icons'
import { getCamp, fmtDate, rgba } from '../utils'

export default function FeedCell({ piece, campaigns, media, cover, onEdit, onDelete, onSwap, onPreview, compact }) {
  const dragRef = useRef(null)
  const didDrag = useRef(false)

  const camp = getCamp(campaigns, piece.c)
  const col = camp.color || '#444'
  const isCarrusel = (piece.f || '').toLowerCase().includes('carrusel')
  const isVideo = ['video', 'reel'].some(k => (piece.f || '').toLowerCase().includes(k))
  const first = media?.[0]
  // For videos: show cover image if available, else the video element
  const displayUrl = cover || first?.url
  const displayIsImage = !!cover || (first && !first.type?.startsWith('video/'))

  function handleDragStart(e) {
    didDrag.current = true
    dragRef.current = piece.id
    e.currentTarget.classList.add('drag-src')
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(piece.id))
  }

  function handleClick() {
    if (didDrag.current) { didDrag.current = false; return }
    onPreview(piece)
  }
  function handleDragOver(e) {
    e.preventDefault()
    e.currentTarget.classList.add('drag-over')
  }
  function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over')
  }
  function handleDrop(e) {
    e.preventDefault()
    e.currentTarget.classList.remove('drag-over')
    const srcId = parseInt(e.dataTransfer.getData('text/plain'))
    if (srcId && srcId !== piece.id) onSwap(srcId, piece.id)
  }
  function handleDragEnd(e) {
    e.currentTarget.classList.remove('drag-src', 'drag-over')
    setTimeout(() => { didDrag.current = false }, 50)
  }

  return (
    <div
      className="feed-cell"
      draggable
      onClick={handleClick}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      style={{ borderRadius: compact ? 2 : 0 }}
    >
      {/* Background */}
      <div style={{
        position: 'absolute', inset: 0,
        background: first
          ? 'transparent'
          : `linear-gradient(145deg,${rgba(col, .9)} 0%,${rgba(col, .5)} 100%)`
      }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(0,0,0,.6) 0%,transparent 50%)' }} />

      {/* Media — cover image takes priority over video autoplay */}
      {displayUrl && (
        displayIsImage
          ? <img src={displayUrl} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          : <video src={displayUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      )}

      {/* Multi-file badge */}
      {first && media.length > 1 && (
        <div style={{ position: 'absolute', top: 4, right: 4, zIndex: 3, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Ico name="layers" size={9} color="#fff" /> {media.length}
        </div>
      )}

      {/* Format icon (no media) */}
      {!first && isCarrusel && <div style={{ position: 'absolute', top: 4, right: 4, zIndex: 2, opacity: .9 }}><Ico name="layers" size={compact ? 10 : 13} /></div>}
      {!first && isVideo && !isCarrusel && <div style={{ position: 'absolute', top: 4, right: 4, zIndex: 2, opacity: .9 }}><Ico name="video" size={compact ? 10 : 13} /></div>}

      {/* ID badge */}
      <div style={{ position: 'absolute', top: 3, left: 3, zIndex: 3, background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: compact ? 7 : 8, fontWeight: 700, padding: '1px 3px', borderRadius: 2 }}>
        #{piece.id}
      </div>

      {/* Bottom info */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: compact ? 3 : 5, zIndex: 3 }}>
        <div style={{ color: 'rgba(255,255,255,.65)', fontSize: compact ? 7 : 8, fontWeight: 500 }}>{fmtDate(piece.date)}</div>
        {!compact && (
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 9, marginTop: 1, lineHeight: 1.2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {piece.f}
          </div>
        )}
      </div>

      {/* Hover overlay */}
      <div className="ov">
        <button className="icon-btn" onClick={e => { e.stopPropagation(); onEdit(piece) }}
          style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>
          <Ico name="edit" size={12} color="#fff" />
        </button>
        <button className="icon-btn del" onClick={e => { e.stopPropagation(); onDelete(piece.id) }}
          style={{ background: 'rgba(255,60,60,.25)', color: '#ff7777' }}>
          <Ico name="trash" size={12} color="#ff7777" />
        </button>
        {piece.url && (
          <a href={piece.url} target="_blank" rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            style={{ padding: 4, background: 'rgba(255,255,255,.15)', color: '#fff', borderRadius: 4, display: 'flex' }}>
            <Ico name="link" size={12} color="#fff" />
          </a>
        )}
      </div>
    </div>
  )
}
