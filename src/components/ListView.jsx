import React, { useState, useMemo } from 'react'
import { Ico } from '../icons'
import { getCamp, fmtDate, rgba } from '../utils'
import { CH_COLORS, ALL_COUNTRIES, PAGE_SIZE } from '../seed'

const CTRY_FLAG = { AR: '🇦🇷', MX: '🇲🇽', LATAM: '🌎', CL: '🇨🇱' }

export default function ListView({ pieces, campaigns, mediaCache, page, onPageChange, onEdit, onDelete, onToggleCountry }) {
  const [search, setSearch] = useState('')
  const [filterCountry, setFilterCountry] = useState('all') // 'all' | country code

  // All pieces, globally, filtered by search and optional country filter
  const filtered = useMemo(() => {
    let ps = [...pieces].sort((a, b) => (a.date || '').localeCompare(b.date || ''))
    if (filterCountry !== 'all') {
      ps = ps.filter(p => (p.countries || []).includes(filterCountry))
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      ps = ps.filter(p =>
        (p.f || '').toLowerCase().includes(q) ||
        (p.copy || '').toLowerCase().includes(q) ||
        (p.date || '').includes(q) ||
        getCamp(campaigns, p.c).name.toLowerCase().includes(q)
      )
    }
    return ps
  }, [pieces, search, filterCountry, campaigns])

  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, pages - 1)
  const slice = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 13, marginBottom: 2 }}>Lista global de publicaciones</div>
          <div style={{ color: '#3a3a3a', fontSize: 10 }}>{total} piezas · activá los países directamente en cada fila</div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Country filter */}
          <div style={{ display: 'flex', gap: 2, background: '#161616', borderRadius: 7, padding: 2, border: '1px solid #1e1e1e' }}>
            <button onClick={() => { setFilterCountry('all'); onPageChange(0) }}
              style={{ padding: '3px 8px', borderRadius: 5, border: 'none', fontSize: 10, fontWeight: 600, background: filterCountry === 'all' ? '#252525' : 'transparent', color: filterCountry === 'all' ? '#fff' : '#555', cursor: 'pointer' }}>
              Todos
            </button>
            {ALL_COUNTRIES.map(c => (
              <button key={c} onClick={() => { setFilterCountry(c); onPageChange(0) }}
                style={{ padding: '3px 8px', borderRadius: 5, border: 'none', fontSize: 10, fontWeight: 600, background: filterCountry === c ? '#252525' : 'transparent', color: filterCountry === c ? '#fff' : '#555', cursor: 'pointer' }}>
                {CTRY_FLAG[c]} {c}
              </button>
            ))}
          </div>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); onPageChange(0) }}
              placeholder="Buscar…"
              style={{ background: '#161616', border: '1px solid #1e1e1e', borderRadius: 7, color: '#fff', padding: '5px 9px', fontSize: 12, width: 140 }}
            />
            {search && (
              <button onClick={() => setSearch('')}
                style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}>×</button>
            )}
          </div>
        </div>
      </div>

      {/* List */}
      <div style={{ maxHeight: '68vh', overflowY: 'auto', paddingRight: 2 }}>
        {slice.length === 0 && (
          <div style={{ textAlign: 'center', color: '#444', padding: 40, fontSize: 13 }}>
            {search ? 'Sin resultados para esa búsqueda' : 'No hay piezas'}
          </div>
        )}
        {slice.map(p => {
          const camp = getCamp(campaigns, p.c)
          const media = mediaCache[p.id] || []
          const thumb = media[0]
          const copyPrev = (p.copy || '').length > 80 ? (p.copy || '').slice(0, 80) + '…' : (p.copy || '')
          const pCountries = p.countries || []

          return (
            <div key={p.id} className="list-row"
              style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: '#111', borderLeft: `3px solid ${camp.color}`, borderRadius: '0 6px 6px 0', padding: '9px 11px', marginBottom: 2 }}>

              {/* Thumb */}
              <div style={{ width: 44, height: 44, borderRadius: 5, flexShrink: 0, overflow: 'hidden', background: rgba(camp.color, .2) }}>
                {thumb
                  ? thumb.type.startsWith('video/')
                    ? <video src={thumb.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
                    : <img src={thumb.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable={false} alt="" />
                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: camp.color }}>
                      {(p.f || '').toLowerCase().includes('carrusel') ? '⊞' : (p.f || '').toLowerCase().includes('video') ? '▶' : '◻'}
                    </div>
                }
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap', marginBottom: 3 }}>
                  <span style={{ color: '#666', fontSize: 11, fontWeight: 500 }}>{fmtDate(p.date)}</span>
                  <span style={{ background: rgba(camp.color, .18), color: camp.color, fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, border: `1px solid ${rgba(camp.color, .3)}` }}>{camp.name}</span>
                  {p.story && <span style={{ background: '#1f1f1f', color: '#666', fontSize: 9, fontWeight: 600, padding: '1px 4px', borderRadius: 3 }}>Story</span>}
                  <span style={{ color: '#2e2e2e', fontSize: 9 }}>#{p.id}</span>
                </div>
                <div style={{ color: '#e0e0e0', fontWeight: 600, fontSize: 12, marginBottom: 2 }}>{p.f || '—'}</div>
                {copyPrev && <div style={{ color: '#555', fontSize: 11, lineHeight: 1.4, marginBottom: 5 }}>{copyPrev}</div>}

                {/* Channel badges */}
                <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
                  {(p.ch || []).map(ch => (
                    <span key={ch} style={{ background: CH_COLORS[ch] || '#444', fontSize: 9, padding: '1px 4px', borderRadius: 3, color: '#fff', fontWeight: 700 }}>{ch}</span>
                  ))}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" style={{ color: '#3a3a3a', fontSize: 10, display: 'flex', alignItems: 'center', gap: 2, marginLeft: 2 }}>
                      <Ico name="link" size={9} /> Drive
                    </a>
                  )}
                </div>

                {/* ── COUNTRY TOGGLES ── */}
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ color: '#333', fontSize: 9, fontWeight: 600, marginRight: 2 }}>PAÍSES:</span>
                  {ALL_COUNTRIES.map(co => {
                    const active = pCountries.includes(co)
                    return (
                      <button
                        key={co}
                        onClick={() => onToggleCountry(p.id, co)}
                        title={active ? `Quitar de ${co}` : `Agregar a ${co}`}
                        style={{
                          padding: '2px 8px',
                          borderRadius: 5,
                          border: `1.5px solid ${active ? '#555' : '#222'}`,
                          background: active ? '#252525' : 'transparent',
                          color: active ? '#fff' : '#333',
                          fontWeight: active ? 700 : 400,
                          fontSize: 10,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                          transition: 'all .12s',
                        }}
                      >
                        {active && <span style={{ color: '#4caf50', fontSize: 9 }}>✓</span>}
                        {CTRY_FLAG[co]} {co}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                <button className="icon-btn" onClick={() => onEdit(p)}><Ico name="edit" size={12} /></button>
                <button className="icon-btn del" onClick={() => onDelete(p.id)}><Ico name="trash" size={12} /></button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid #1a1a1a' }}>
          <button className="btn-ghost" onClick={() => onPageChange(safePage - 1)} disabled={safePage === 0} style={{ opacity: safePage === 0 ? .35 : 1 }}>
            <Ico name="chev_l" size={14} /> Ant
          </button>
          <span style={{ color: '#555', fontSize: 12 }}>{safePage + 1} / {pages}</span>
          <button className="btn-ghost" onClick={() => onPageChange(safePage + 1)} disabled={safePage >= pages - 1} style={{ opacity: safePage >= pages - 1 ? .35 : 1 }}>
            Sig <Ico name="chev_r" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
