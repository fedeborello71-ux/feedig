import React, { useState } from 'react'
import { Ico } from '../icons'
import { getCamp, fmtDate, rgba } from '../utils'
import { MO } from '../seed'
import PostPreview from './PostPreview'

const CTRY_FLAG = { AR: '🇦🇷', MX: '🇲🇽', LATAM: '🌎', CL: '🇨🇱' }

// ─── Story Viewer ───────────────────────────────────────────────────────────
function StoryViewer({ stories, startIdx, campaigns, mediaCache, onClose }) {
  const [idx, setIdx] = useState(startIdx || 0)
  const story = stories[idx]
  const media = mediaCache[story?.id] || []
  const camp = getCamp(campaigns, story?.c)
  const [slideIdx, setSlideIdx] = useState(0)
  const cur = media[slideIdx]

  function goLeft(e) {
    e.stopPropagation()
    if (slideIdx > 0) { setSlideIdx(s => s - 1); return }
    if (idx > 0) { setIdx(i => i - 1); setSlideIdx(0) }
    else onClose()
  }
  function goRight(e) {
    e.stopPropagation()
    if (slideIdx < media.length - 1) { setSlideIdx(s => s + 1); return }
    if (idx < stories.length - 1) { setIdx(i => i + 1); setSlideIdx(0) }
    else onClose()
  }

  if (!story) return null

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>

      {/* Story container — 9:16 */}
      <div style={{ position: 'relative', height: '100vh', maxHeight: 720, aspectRatio: '9/16', background: '#111', overflow: 'hidden', borderRadius: 4 }}>

        {/* Progress bars */}
        <div style={{ position: 'absolute', top: 8, left: 8, right: 8, zIndex: 10, display: 'flex', gap: 3 }}>
          {stories.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 2, borderRadius: 99, background: i < idx ? '#fff' : i === idx ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.3)' }} />
          ))}
        </div>

        {/* Story header */}
        <div style={{ position: 'absolute', top: 18, left: 10, right: 10, zIndex: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: `linear-gradient(135deg,${camp.color},#b06bff)`, border: '1.5px solid rgba(255,255,255,.5)', flexShrink: 0 }} />
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 12, textShadow: '0 1px 3px rgba(0,0,0,.8)' }}>redragon_ar</div>
            <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 10 }}>{fmtDate(story.date)}</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <span style={{ background: rgba(camp.color, .3), color: camp.color, fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 4, border: `1px solid ${rgba(camp.color, .4)}` }}>{camp.name}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,.8)', cursor: 'pointer', padding: 4, display: 'flex' }}>
            <Ico name="x" size={18} color="rgba(255,255,255,.8)" />
          </button>
        </div>

        {/* Media */}
        {cur ? (
          cur.type.startsWith('video/')
            ? <video src={cur.url} autoPlay muted loop style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <img src={cur.url} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: `linear-gradient(160deg,${rgba(camp.color,.7)} 0%,rgba(0,0,0,.9) 100%)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 }}>
            <div style={{ fontSize: 48, opacity: .6 }}>◈</div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, textAlign: 'center' }}>{story.f}</div>
          </div>
        )}

        {/* Multi-slide dots */}
        {media.length > 1 && (
          <div style={{ position: 'absolute', bottom: 80, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 5, zIndex: 5 }}>
            {media.map((_, i) => (
              <div key={i} style={{ width: i === slideIdx ? 14 : 5, height: 5, borderRadius: 99, background: i === slideIdx ? '#fff' : 'rgba(255,255,255,.4)', transition: 'all .2s' }} />
            ))}
          </div>
        )}

        {/* Copy */}
        {story.copy && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '24px 16px 20px', background: 'linear-gradient(to top,rgba(0,0,0,.8) 0%,transparent 100%)', zIndex: 5 }}>
            <div style={{ color: '#fff', fontSize: 13, lineHeight: 1.5, textShadow: '0 1px 4px rgba(0,0,0,.8)', whiteSpace: 'pre-line' }}>{story.copy}</div>
          </div>
        )}

        {/* Tap zones */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 6 }}>
          <div style={{ flex: 1, cursor: 'pointer' }} onClick={goLeft} />
          <div style={{ flex: 1, cursor: 'pointer' }} onClick={goRight} />
        </div>

        {/* Story navigator arrows */}
        {idx > 0 && (
          <button onClick={e => { e.stopPropagation(); setIdx(i => i - 1); setSlideIdx(0) }}
            style={{ position: 'absolute', left: -44, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,.15)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 20, color: '#fff' }}>
            <Ico name="chev_l" size={18} color="#fff" />
          </button>
        )}
        {idx < stories.length - 1 && (
          <button onClick={e => { e.stopPropagation(); setIdx(i => i + 1); setSlideIdx(0) }}
            style={{ position: 'absolute', right: -44, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,.15)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 20, color: '#fff' }}>
            <Ico name="chev_r" size={18} color="#fff" />
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Day View ────────────────────────────────────────────────────────────────
export default function DayView({ date, pieces, campaigns, mediaCache, onClose, onEdit }) {
  const [storyStart, setStoryStart] = useState(null) // null or index
  const [preview, setPreview] = useState(null)       // null or piece

  const stories = pieces.filter(p => p.story)
  const feedItems = pieces.filter(p => !p.story)

  const [d, m] = date ? date.split('-').map(Number) : [0, 0]
  const dateLabel = date ? `${d} de ${MO[m - 1]}` : ''

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.88)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>

        <div style={{ width: '100%', maxWidth: 480, maxHeight: '90vh', background: '#0e0e0e', borderRadius: 14, border: '1px solid #1e1e1e', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

          {/* Header */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>{dateLabel}</div>
              <div style={{ color: '#444', fontSize: 11, marginTop: 1 }}>{pieces.length} publicaciones · {stories.length} historias · {feedItems.length} posts</div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4 }}>
              <Ico name="x" size={18} />
            </button>
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>

            {/* ── STORIES SECTION ── */}
            {stories.length > 0 && (
              <div style={{ borderBottom: '1px solid #1a1a1a', paddingBottom: 14 }}>
                <div style={{ padding: '12px 16px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 3, height: 14, borderRadius: 2, background: '#b06bff' }} />
                  <span style={{ color: '#888', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>Historias del día</span>
                  <span style={{ color: '#333', fontSize: 11 }}>{stories.length}</span>
                </div>

                {/* Story bubbles row */}
                <div style={{ display: 'flex', gap: 14, padding: '0 16px', overflowX: 'auto', paddingBottom: 4 }}>
                  {stories.map((s, i) => {
                    const camp = getCamp(campaigns, s.c)
                    const thumb = (mediaCache[s.id] || [])[0]
                    return (
                      <div key={s.id} onClick={() => setStoryStart(i)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, cursor: 'pointer', flexShrink: 0 }}>
                        {/* Story ring */}
                        <div style={{ width: 56, height: 56, borderRadius: '50%', padding: 2, background: `linear-gradient(45deg,${camp.color},#b06bff,#ff3b46)` }}>
                          <div style={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid #0e0e0e', overflow: 'hidden', background: rgba(camp.color, .3) }}>
                            {thumb ? (
                              thumb.type.startsWith('video/')
                                ? <video src={thumb.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                                : <img src={thumb.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable={false} />
                            ) : (
                              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>◈</div>
                            )}
                          </div>
                        </div>
                        <span style={{ color: '#888', fontSize: 9, maxWidth: 58, textAlign: 'center', lineHeight: 1.2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{s.f}</span>
                      </div>
                    )
                  })}
                </div>

                {/* Story list items */}
                <div style={{ padding: '8px 16px 0' }}>
                  {stories.map(s => {
                    const camp = getCamp(campaigns, s.c)
                    return (
                      <div key={s.id} onClick={() => setPreview(s)}
                        style={{ display: 'flex', gap: 10, padding: '8px 0', borderTop: '1px solid #181818', cursor: 'pointer', alignItems: 'center' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: camp.color, flexShrink: 0, marginTop: 2 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ color: '#ccc', fontWeight: 600, fontSize: 12 }}>{s.f}</div>
                          {s.copy && <div style={{ color: '#555', fontSize: 11, marginTop: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{s.copy.slice(0, 60)}{s.copy.length > 60 ? '…' : ''}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 3 }}>
                          <button onClick={e => { e.stopPropagation(); onEdit(s) }} style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer', padding: 3 }}>
                            <Ico name="edit" size={12} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── FEED SECTION ── */}
            {feedItems.length > 0 && (
              <div>
                <div style={{ padding: '12px 16px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 3, height: 14, borderRadius: 2, background: '#e1306c' }} />
                  <span style={{ color: '#888', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.08em' }}>Feed del día</span>
                  <span style={{ color: '#333', fontSize: 11 }}>{feedItems.length}</span>
                </div>
                <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {feedItems.map(p => {
                    const camp = getCamp(campaigns, p.c)
                    const media = mediaCache[p.id] || []
                    const thumb = media[0]
                    const isCarrusel = media.length > 1 || (p.f || '').toLowerCase().includes('carrusel')
                    return (
                      <div key={p.id} onClick={() => setPreview(p)}
                        style={{ display: 'flex', gap: 10, padding: '10px 10px', background: '#131313', borderRadius: 8, cursor: 'pointer', alignItems: 'center', border: '1px solid #1a1a1a', transition: 'background .12s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#1a1a1a'}
                        onMouseLeave={e => e.currentTarget.style.background = '#131313'}
                      >
                        {/* Thumb */}
                        <div style={{ width: 52, height: 52, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: rgba(camp.color, .2), position: 'relative' }}>
                          {thumb ? (
                            thumb.type.startsWith('video/')
                              ? <video src={thumb.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                              : <img src={thumb.url} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: camp.color }}>
                              {isCarrusel ? '⊞' : (p.f || '').toLowerCase().includes('video') ? '▶' : '◻'}
                            </div>
                          )}
                          {isCarrusel && (
                            <div style={{ position: 'absolute', top: 3, right: 3, background: 'rgba(0,0,0,.65)', borderRadius: 3, padding: '0px 3px', display: 'flex' }}>
                              <Ico name="layers" size={8} color="#fff" />
                            </div>
                          )}
                        </div>
                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', gap: 5, alignItems: 'center', marginBottom: 3 }}>
                            <span style={{ color: camp.color, fontWeight: 700, fontSize: 10, background: rgba(camp.color, .15), padding: '1px 5px', borderRadius: 3 }}>{camp.name}</span>
                            {(p.ch || []).map(ch => <span key={ch} style={{ background: CH_COLORS[ch] || '#333', color: '#fff', fontSize: 8, fontWeight: 700, padding: '1px 3px', borderRadius: 2 }}>{ch}</span>)}
                          </div>
                          <div style={{ color: '#ddd', fontWeight: 600, fontSize: 12 }}>{p.f}</div>
                          {p.copy && <div style={{ color: '#555', fontSize: 11, marginTop: 2, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{p.copy.slice(0, 55)}{p.copy.length > 55 ? '…' : ''}</div>}
                        </div>
                        <button onClick={e => { e.stopPropagation(); onEdit(p) }} style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer', padding: 3, flexShrink: 0 }}>
                          <Ico name="edit" size={13} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {pieces.length === 0 && (
              <div style={{ padding: 40, textAlign: 'center', color: '#444', fontSize: 13 }}>Sin publicaciones para este día</div>
            )}
          </div>
        </div>
      </div>

      {/* Story viewer overlay */}
      {storyStart !== null && (
        <StoryViewer
          stories={stories}
          startIdx={storyStart}
          campaigns={campaigns}
          mediaCache={mediaCache}
          onClose={() => setStoryStart(null)}
        />
      )}

      {/* Post preview overlay */}
      {preview && (
        <PostPreview
          piece={preview}
          campaigns={campaigns}
          mediaCache={mediaCache}
          onClose={() => setPreview(null)}
          onEdit={p => { setPreview(null); onEdit(p) }}
        />
      )}
    </>
  )
}

// Need CH_COLORS in scope
const CH_COLORS = { IG:'#e1306c', FB:'#1877f2', YT:'#ff0000', TT:'#888', X:'#1da1f2', Twitch:'#9146ff', Reddit:'#ff4500' }
