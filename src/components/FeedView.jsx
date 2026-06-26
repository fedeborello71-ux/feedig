import React from 'react'
import FeedCell from './FeedCell'
import { Ico } from '../icons'

function PhoneFrame({ children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 20px' }}>
      <div style={{ width: 300, background: '#111', borderRadius: 38, border: '2px solid #1e1e1e', boxShadow: '0 0 0 1px #161616, 0 28px 56px rgba(0,0,0,.9)', overflow: 'hidden' }}>
        <div style={{ height: 24, background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 64, height: 5, background: '#1c1c1c', borderRadius: 99 }} />
        </div>
        <div style={{ background: '#0a0a0a', padding: '3px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>9:41</span>
          <div style={{ width: 18, height: 8, border: '1.5px solid rgba(255,255,255,.35)', borderRadius: 2, padding: 1, display: 'flex', alignItems: 'stretch' }}>
            <div style={{ width: '75%', background: '#fff', borderRadius: 1 }} />
          </div>
        </div>
        <div style={{ background: '#0a0a0a', borderBottom: '1px solid #181818', padding: '6px 11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 13, fontFamily: 'serif' }}>redragon_ar</span>
          <div style={{ display: 'flex', gap: 11 }}><Ico name="plus" size={16} color="#fff" /><Ico name="list" size={16} color="#fff" /></div>
        </div>
        <div style={{ background: '#0a0a0a', padding: '7px 11px 8px', borderBottom: '1px solid #181818' }}>
          <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#ff3b46,#b06bff)', flexShrink: 0 }} />
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 11 }}>Redragon</div>
              <div style={{ color: '#777', fontSize: 9, marginTop: 1 }}>Gaming gear oficial 🎮</div>
            </div>
          </div>
        </div>
        <div style={{ background: '#0a0a0a', display: 'flex', borderBottom: '1px solid #181818' }}>
          <div style={{ flex: 1, padding: '6px 0', display: 'flex', justifyContent: 'center', borderBottom: '1.5px solid #fff' }}><Ico name="grid" size={13} color="#fff" /></div>
          <div style={{ flex: 1, padding: '6px 0', display: 'flex', justifyContent: 'center', opacity: .3 }}><Ico name="list" size={13} color="#fff" /></div>
        </div>
        <div className="phone-screen">{children}</div>
        <div style={{ background: '#0a0a0a', padding: '7px 0 6px', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 80, height: 3, background: '#252525', borderRadius: 99 }} />
        </div>
      </div>
    </div>
  )
}

function FeedGrid({ pieces, campaigns, mediaCache, coverCache, onEdit, onDelete, onSwap, onPreview, cols }) {
  if (!pieces.length) {
    return <div style={{ padding: 32, textAlign: 'center', color: '#444', fontSize: 13 }}>Sin publicaciones de IG para este país</div>
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 2 }}>
      {pieces.map(p => (
        <FeedCell
          key={p.id}
          piece={p}
          campaigns={campaigns}
          media={mediaCache[p.id] || []}
          cover={coverCache?.[p.id] || null}
          onEdit={onEdit}
          onDelete={onDelete}
          onSwap={onSwap}
          onPreview={onPreview}
          compact={cols > 3}
        />
      ))}
    </div>
  )
}

export default function FeedView({ pieces, campaigns, mediaCache, coverCache, view, onViewChange, onEdit, onDelete, onSwap, onPreview }) {
  const viewBtns = [
    { val: 'phone', icon: 'phone', label: 'Celular (3 col)' },
    { val: 'pc',    icon: 'mon',   label: 'PC (5 col)' },
  ]

  const grid3 = <FeedGrid pieces={pieces} campaigns={campaigns} mediaCache={mediaCache} coverCache={coverCache} onEdit={onEdit} onDelete={onDelete} onSwap={onSwap} onPreview={onPreview} cols={3} />
  const grid5 = <FeedGrid pieces={pieces} campaigns={campaigns} mediaCache={mediaCache} coverCache={coverCache} onEdit={onEdit} onDelete={onDelete} onSwap={onSwap} onPreview={onPreview} cols={5} />

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 13 }}>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 13, marginBottom: 2 }}>Feed Instagram</div>
          <div style={{ color: '#3a3a3a', fontSize: 10 }}>Solo IG · sin historias · más nuevo arriba-izquierda · arrastrá para reordenar</div>
        </div>
        <div style={{ display: 'flex', gap: 2, background: '#161616', borderRadius: 8, padding: 3, border: '1px solid #1e1e1e' }}>
          {viewBtns.map(({ val, icon, label }) => (
            <button key={val} onClick={() => onViewChange(val)}
              style={{ padding: '4px 10px', borderRadius: 5, border: 'none', fontSize: 11, fontWeight: 500, background: view === val ? '#252525' : 'transparent', color: view === val ? '#fff' : '#555', display: 'flex', alignItems: 'center', gap: 4, transition: 'all .15s' }}>
              <Ico name={icon} size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      {view === 'phone' ? (
        <PhoneFrame>{grid3}</PhoneFrame>
      ) : (
        <div style={{ background: '#0c0c0c', border: '1px solid #181818', borderRadius: 10, padding: 18 }}>
          <div style={{ borderBottom: '1px solid #181818', paddingBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontFamily: 'serif', fontSize: 18, color: '#fff', fontWeight: 700 }}>redragon_ar</span>
            <div><b style={{ color: '#fff' }}>{pieces.length}</b> <span style={{ color: '#777', fontSize: 12 }}>posts en feed</span></div>
          </div>
          {grid5}
        </div>
      )}
    </div>
  )
}
