import React, { useState } from 'react'
import { Ico } from '../icons'
import { getCamp, fmtDate, rgba } from '../utils'

const CTRY_FLAG = { AR: '🇦🇷', MX: '🇲🇽', LATAM: '🌎', CL: '🇨🇱' }

export default function PostPreview({ piece, campaigns, mediaCache, coverCache, onClose, onEdit }) {
  const [slide, setSlide] = useState(0)
  const media = mediaCache[piece.id] || []
  const cover = coverCache?.[piece.id] || null
  const camp = getCamp(campaigns, piece.c)
  const isCarrusel = media.length > 1
  const cur = media[slide]
  // For video slides, use cover image if available on slide 0
  const curUrl = (slide === 0 && cover) ? cover : cur?.url
  const curIsImage = (slide === 0 && cover) ? true : (cur && !cur.type?.startsWith('video/'))

  function prev(e) { e.stopPropagation(); setSlide(s => Math.max(0, s - 1)) }
  function next(e) { e.stopPropagation(); setSlide(s => Math.min(media.length - 1, s + 1)) }

  const copyLines = (piece.copy || '').split('\n')

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.92)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Close */}
      <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,.1)', border: 'none', color: '#fff', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10 }}>
        <Ico name="x" size={18} color="#fff" />
      </button>

      {/* IG Post card */}
      <div style={{ width: '100%', maxWidth: 420, background: '#000', borderRadius: 4, overflow: 'hidden', maxHeight: '92vh', overflowY: 'auto' }}>

        {/* Post header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg,${camp.color},#b06bff)`, flexShrink: 0, border: '2px solid #333' }} />
          <div style={{ flex: 1 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>redragon_ar</div>
            <div style={{ color: '#888', fontSize: 11 }}>{fmtDate(piece.date)} · {(piece.countries || []).map(c => CTRY_FLAG[c] || c).join(' ')}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ background: rgba(camp.color, .2), color: camp.color, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 4, border: `1px solid ${rgba(camp.color, .35)}` }}>{camp.name}</span>
            <button onClick={() => onEdit(piece)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: 4 }} title="Editar">
              <Ico name="edit" size={14} color="#888" />
            </button>
          </div>
        </div>

        {/* Media */}
        <div style={{ position: 'relative', background: '#111', aspectRatio: '1/1', overflow: 'hidden' }}>
          {curUrl ? (
            curIsImage
              ? <img src={curUrl} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }} />
              : <video src={curUrl} controls style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg,${rgba(camp.color,.8)},${rgba(camp.color,.4)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <div style={{ fontSize: 48, opacity: .5 }}>{(piece.f||'').toLowerCase().includes('carrusel') ? '⊞' : (piece.f||'').toLowerCase().includes('video') ? '▶' : '◻'}</div>
              <div style={{ color: 'rgba(255,255,255,.6)', fontSize: 13, fontWeight: 600 }}>{piece.f}</div>
              <div style={{ color: 'rgba(255,255,255,.35)', fontSize: 11 }}>Sin archivos subidos</div>
            </div>
          )}

          {/* Carousel arrows */}
          {isCarrusel && slide > 0 && (
            <button onClick={prev} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,.85)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Ico name="chev_l" size={16} color="#000" />
            </button>
          )}
          {isCarrusel && slide < media.length - 1 && (
            <button onClick={next} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,.85)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Ico name="chev_r" size={16} color="#000" />
            </button>
          )}

          {/* Dots */}
          {isCarrusel && (
            <div style={{ position: 'absolute', bottom: 10, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4 }}>
              {media.map((_, i) => (
                <div key={i} onClick={e => { e.stopPropagation(); setSlide(i) }}
                  style={{ width: i === slide ? 16 : 6, height: 6, borderRadius: 99, background: i === slide ? '#0095f6' : 'rgba(255,255,255,.45)', transition: 'all .2s', cursor: 'pointer' }} />
              ))}
            </div>
          )}

          {/* Carrusel label */}
          {isCarrusel && (
            <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 99 }}>
              {slide + 1}/{media.length}
            </div>
          )}
        </div>

        {/* Action bar */}
        <div style={{ padding: '10px 12px 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 14 }}>
            {['❤️', '💬', '✈️'].map(e => (
              <span key={e} style={{ fontSize: 22, cursor: 'default', userSelect: 'none', opacity: .5 }}>{e}</span>
            ))}
          </div>
          <span style={{ fontSize: 22, cursor: 'default', userSelect: 'none', opacity: .5 }}>🔖</span>
        </div>

        {/* Caption */}
        <div style={{ padding: '2px 12px 14px' }}>
          {piece.copy ? (
            <div style={{ color: '#fff', fontSize: 13, lineHeight: 1.5 }}>
              <span style={{ fontWeight: 700 }}>redragon_ar </span>
              {copyLines.map((line, i) => (
                <span key={i}>{line}{i < copyLines.length - 1 ? <br /> : null}</span>
              ))}
            </div>
          ) : (
            <div style={{ color: '#444', fontSize: 12, fontStyle: 'italic' }}>Sin copy</div>
          )}

          {/* Format tag */}
          <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ color: '#888', fontSize: 11 }}>{piece.f}</span>
            {(piece.ch || []).map(ch => (
              <span key={ch} style={{ color: '#0095f6', fontSize: 11 }}>#{ch.toLowerCase()}</span>
            ))}
          </div>
          <div style={{ color: '#555', fontSize: 11, marginTop: 6 }}>{fmtDate(piece.date)}</div>
        </div>
      </div>
    </div>
  )
}
