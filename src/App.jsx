import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { Ico } from './icons'
import { SEED, ALL_COUNTRIES, LS_KEY } from './seed'
import { dbGetAll, dbDelete, bufToUrl } from './db'
import { getCamp, rgba, today } from './utils'
import FeedView from './components/FeedView'
import ListView from './components/ListView'
import CalendarView from './components/CalendarView'
import CalendarSidebar from './components/CalendarSidebar'
import Modal from './components/Modal'
import PostPreview from './components/PostPreview'
import DayView from './components/DayView'
import CampaignManager from './components/CampaignManager'
import HtmlExport from './components/HtmlExport'

const CTRY_LABELS = { AR: '🇦🇷 AR', MX: '🇲🇽 MX', LATAM: '🌎 LATAM', CL: '🇨🇱 CL' }

function loadData() {
  try { const r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r) } catch {}
  return JSON.parse(JSON.stringify(SEED))
}
function persist(d) { try { localStorage.setItem(LS_KEY, JSON.stringify(d)) } catch {} }

export default function App() {
  const [data, setData] = useState(loadData)
  const [mediaCache, setMediaCache] = useState({})   // id -> [{url,type,name}]
  const [coverCache, setCoverCache] = useState({})   // id -> url string
  const [country, setCountry] = useState('AR')
  const [tab, setTab] = useState('feed')
  const [view, setView] = useState('phone')
  const [modal, setModal] = useState(null)
  const [preview, setPreview] = useState(null)
  const [dayView, setDayView] = useState(null)
  const [showCampMgr, setShowCampMgr] = useState(false)
  const [showHtmlExport, setShowHtmlExport] = useState(false)
  const [campFilter, setCampFilter] = useState([]) // [] = all
  const [listPage, setListPage] = useState(0)
  const [calMonth, setCalMonth] = useState(() => new Date().toISOString().slice(0, 7))

  // Load from IndexedDB on mount
  useEffect(() => {
    dbGetAll().then(records => {
      const mc = {}, cc = {}
      records.forEach(r => {
        try {
          if (r.files?.length) {
            mc[r.id] = r.files.map(f => ({ url: bufToUrl(f.buffer, f.type), type: f.type, name: f.name }))
          }
          if (r.cover?.buffer) {
            cc[r.id] = bufToUrl(r.cover.buffer, 'image/jpeg')
          }
        } catch (err) { console.warn(`Media pieza ${r.id}:`, err) }
      })
      setMediaCache(mc)
      setCoverCache(cc)
    }).catch(err => console.error('IDB:', err))
  }, [])

  const updateData = useCallback(updater => {
    setData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      persist(next); return next
    })
  }, [])

  const campFilterFn = useCallback(p =>
    campFilter.length === 0 || campFilter.includes(p.c)
  , [campFilter])

  const feedPieces = useMemo(() =>
    data.pieces
      .filter(p => (p.countries || []).includes(country) && (p.ch || []).includes('IG') && !p.story && campFilterFn(p))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  , [data.pieces, country, campFilterFn])

  const listPieces = useMemo(() =>
    data.pieces
      .filter(p => (p.countries || []).includes(country))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  , [data.pieces, country])

  const countryPieces = useMemo(() =>
    data.pieces.filter(p => (p.countries || []).includes(country) && campFilterFn(p))
  , [data.pieces, country, campFilterFn])

  const stats = useMemo(() => {
    const t = today()
    return {
      total: countryPieces.length,
      feed: feedPieces.length,
      stories: countryPieces.filter(p => p.story).length,
      upcoming: countryPieces.filter(p => p.date >= t).length,
    }
  }, [countryPieces, feedPieces])

  const handleSwap = useCallback((srcId, tgtId) => {
    updateData(prev => {
      const s = prev.pieces.find(p => p.id === srcId)?.date
      const t = prev.pieces.find(p => p.id === tgtId)?.date
      if (!s || !t) return prev
      return { ...prev, pieces: prev.pieces.map(p => p.id === srcId ? { ...p, date: t } : p.id === tgtId ? { ...p, date: s } : p) }
    })
  }, [updateData])

  const handleEdit = useCallback(piece => { setPreview(null); setDayView(null); setModal(piece) }, [])
  const handleNew = useCallback(() => setModal('new'), [])
  const handleClose = useCallback(() => setModal(null), [])

  const handleSave = useCallback(form => {
    const isEdit = modal && modal !== 'new'
    updateData(prev => {
      if (isEdit) return { ...prev, pieces: prev.pieces.map(p => p.id === modal.id ? { ...p, ...form } : p) }
      return { ...prev, pieces: [...prev.pieces, { ...form, id: prev.nextId }], nextId: prev.nextId + 1 }
    })
    setModal(null)
  }, [modal, updateData])

  const handleDelete = useCallback(async id => {
    if (!confirm(`¿Eliminar pieza #${id}?`)) return
    try { await dbDelete(id) } catch (err) { console.warn(err) }
    setMediaCache(prev => {
      const next = { ...prev }
      if (next[id]) { next[id].forEach(m => { try { URL.revokeObjectURL(m.url) } catch {} }); delete next[id] }
      return next
    })
    setCoverCache(prev => {
      const next = { ...prev }
      if (next[id]) { try { URL.revokeObjectURL(next[id]) } catch {}; delete next[id] }
      return next
    })
    updateData(prev => ({ ...prev, pieces: prev.pieces.filter(p => p.id !== id) }))
  }, [updateData])

  const handleMediaChange = useCallback((id, urls) => setMediaCache(prev => ({ ...prev, [id]: urls })), [])
  const handleCoverChange = useCallback((id, url) => setCoverCache(prev => ({ ...prev, [id]: url })), [])

  const handleToggleCountry = useCallback((id, co) => {
    updateData(prev => ({
      ...prev,
      pieces: prev.pieces.map(p => {
        if (p.id !== id) return p
        const countries = p.countries || []
        return {
          ...p,
          countries: countries.includes(co)
            ? countries.filter(c => c !== co)
            : [...countries, co],
        }
      }),
    }))
  }, [updateData])
  const handlePreview = useCallback(piece => setPreview(piece), [])
  const handleDayClick = useCallback((date, pieces) => { if (pieces.length) setDayView({ date, pieces }) }, [])

  const handleSaveCampaigns = useCallback(newCampaigns => {
    updateData(prev => ({ ...prev, campaigns: newCampaigns }))
  }, [updateData])

  function toggleCampFilter(key) {
    setCampFilter(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key])
  }

  const fileRef = React.useRef()
  function handleExport() {
    const b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(b); a.download = `redragon_${today()}.json`
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
  }
  function handleImportFile(e) {
    const file = e.target.files[0]; if (!file) return
    const r = new FileReader()
    r.onload = ev => {
      try {
        const d = JSON.parse(ev.target.result)
        if (!d.pieces || !d.campaigns) { alert('JSON inválido.'); return }
        if (!confirm('¿Importar? Se reemplaza el estado actual.')) return
        updateData(d)
      } catch { alert('Error al leer el archivo.') }
    }
    r.readAsText(file); e.target.value = ''
  }

  const tabs = [
    { val: 'feed',     icon: 'grid', label: 'Feed IG' },
    { val: 'list',     icon: 'list', label: 'Lista' },
    { val: 'calendar', icon: 'cal',  label: 'Calendario' },
  ]

  return (
    <>
      {/* HEADER */}
      <header style={{ background: '#0c0c0c', borderBottom: '1px solid #171717', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 18px', height: 52, display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#ff3b46,#b06bff)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(255,59,70,.3)', fontSize: 16 }}>🎮</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: 12, letterSpacing: '.07em' }}>REDRAGON</div>
              <div style={{ color: '#3a3a3a', fontSize: 8, fontWeight: 600, letterSpacing: '.15em', marginTop: 1 }}>FEED PLANNER</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 2, background: '#161616', borderRadius: 9, padding: 3, border: '1px solid #1e1e1e' }}>
            {ALL_COUNTRIES.map(c => (
              <button key={c} onClick={() => { setCountry(c); setListPage(0) }}
                style={{ padding: '4px 10px', borderRadius: 6, border: 'none', fontSize: 11, fontWeight: 600, background: country === c ? '#ff3b46' : 'transparent', color: country === c ? '#fff' : '#555', transition: 'all .15s', whiteSpace: 'nowrap' }}>
                {CTRY_LABELS[c]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn-ghost" onClick={() => setShowHtmlExport(true)} title="Exportar planificación para CM">
              <Ico name="layers" size={11} /> Para CM
            </button>
            <button className="btn-ghost" onClick={() => fileRef.current?.click()}><Ico name="up" size={11} /> Importar</button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportFile} />
            <button className="btn-ghost" onClick={handleExport}><Ico name="down" size={11} /> Exportar</button>
            <button className="btn-red" onClick={handleNew}><Ico name="plus" size={13} color="#fff" /> Nueva pieza</button>
          </div>
        </div>

        {/* Stats + campaign filters */}
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 18px 10px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {[['Total', stats.total, '#888'], ['Feed IG', stats.feed, '#e1306c'], ['Stories', stats.stories, '#b06bff'], ['Próximas', stats.upcoming, '#28c8ee']].map(([l, v, c]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
              <span style={{ color: c, fontWeight: 700, fontSize: 13 }}>{v}</span>
              <span style={{ color: '#333', fontSize: 10 }}>{l}</span>
            </div>
          ))}
          <div style={{ width: 1, height: 14, background: '#222', flexShrink: 0 }} />
          {/* Campaign filter pills */}
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ color: '#2e2e2e', fontSize: 9, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>Campaña</span>
            {data.campaigns.map(c => {
              const on = campFilter.includes(c.key)
              return (
                <button key={c.key} onClick={() => toggleCampFilter(c.key)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 5, border: `1px solid ${on ? c.color : '#222'}`, background: on ? rgba(c.color, .18) : 'transparent', color: on ? '#fff' : '#3a3a3a', fontWeight: on ? 700 : 400, fontSize: 10, cursor: 'pointer', transition: 'all .12s' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: c.color }} />
                  {c.name}
                </button>
              )
            })}
            {campFilter.length > 0 && (
              <button onClick={() => setCampFilter([])}
                style={{ padding: '2px 7px', borderRadius: 5, border: '1px solid #2a2a2a', background: 'transparent', color: '#555', fontSize: 10, cursor: 'pointer' }}>
                ✕ Limpiar
              </button>
            )}
            <button onClick={() => setShowCampMgr(true)}
              style={{ padding: '2px 7px', borderRadius: 5, border: '1px solid #1e1e1e', background: 'transparent', color: '#333', fontSize: 10, cursor: 'pointer' }}>
              + Gestionar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 18px', display: 'flex', borderBottom: '1px solid #181818' }}>
          {tabs.map(({ val, icon, label }) => (
            <button key={val} className={`tab-btn${tab === val ? ' active' : ''}`} onClick={() => setTab(val)}>
              <Ico name={icon} size={13} /> {label}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN — content + sidebar */}
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '20px 18px 40px', display: 'flex', gap: 18, alignItems: 'flex-start' }}>
        {/* Main content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {tab === 'feed' && (
            <FeedView
              pieces={feedPieces}
              campaigns={data.campaigns}
              mediaCache={mediaCache}
              coverCache={coverCache}
              view={view}
              onViewChange={setView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSwap={handleSwap}
              onPreview={handlePreview}
            />
          )}
          {tab === 'list' && (
            <ListView
              pieces={data.pieces}
              campaigns={data.campaigns}
              mediaCache={mediaCache}
              page={listPage}
              onPageChange={setListPage}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleCountry={handleToggleCountry}
            />
          )}
          {tab === 'calendar' && (
            <CalendarView
              pieces={countryPieces}
              campaigns={data.campaigns}
              country={country}
              calMonth={calMonth}
              onMonthChange={setCalMonth}
              onEdit={handleEdit}
              onDayClick={handleDayClick}
            />
          )}
        </div>

        {/* Sidebar calendar — always visible */}
        <CalendarSidebar
          pieces={countryPieces}
          campaigns={data.campaigns}
          country={country}
          onDayClick={handleDayClick}
        />
      </div>

      <div style={{ textAlign: 'center', padding: 16, color: '#1e1e1e', fontSize: 10, borderTop: '1px solid #111' }}>
        Redragon Feed Planner · localStorage + IndexedDB
      </div>

      {/* Overlays */}
      {modal && (
        <Modal
          piece={modal === 'new' ? null : modal}
          campaigns={data.campaigns}
          mediaCache={mediaCache}
          coverCache={coverCache}
          onSave={handleSave}
          onClose={handleClose}
          onMediaChange={handleMediaChange}
          onCoverChange={handleCoverChange}
        />
      )}

      {preview && !modal && (
        <PostPreview
          piece={preview}
          campaigns={data.campaigns}
          mediaCache={mediaCache}
          coverCache={coverCache}
          onClose={() => setPreview(null)}
          onEdit={handleEdit}
        />
      )}

      {dayView && !modal && !preview && (
        <DayView
          date={dayView.date}
          pieces={dayView.pieces}
          campaigns={data.campaigns}
          mediaCache={mediaCache}
          onClose={() => setDayView(null)}
          onEdit={handleEdit}
        />
      )}

      {showCampMgr && (
        <CampaignManager
          campaigns={data.campaigns}
          onSave={handleSaveCampaigns}
          onClose={() => setShowCampMgr(false)}
        />
      )}

      {showHtmlExport && (
        <HtmlExport
          pieces={data.pieces}
          campaigns={data.campaigns}
          mediaCache={mediaCache}
          coverCache={coverCache}
          onClose={() => setShowHtmlExport(false)}
        />
      )}
    </>
  )
}
