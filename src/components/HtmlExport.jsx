import React, { useState, useMemo } from 'react'
import { Ico } from '../icons'
import { getCamp } from '../utils'
import { MO, ALL_COUNTRIES } from '../seed'

const CTRY_FLAG = { AR: '🇦🇷', MX: '🇲🇽', LATAM: '🌎', CL: '🇨🇱' }
const CH_COLORS_HEX = { IG:'#e1306c', FB:'#1877f2', YT:'#ff0000', TT:'#555', X:'#1da1f2', Twitch:'#9146ff', Reddit:'#ff4500' }

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16)
  return `${r},${g},${b}`
}

async function blobUrlToBase64(url) {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return await new Promise(resolve => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.readAsDataURL(blob)
    })
  } catch { return null }
}

// Build imageMap: { [pieceId]: base64DataUrl } from mediaCache + coverCache
async function buildImageMap(pieces, mediaCache, coverCache, includeImages) {
  if (!includeImages) return {}
  const map = {}
  await Promise.all(pieces.map(async p => {
    const cover = coverCache?.[p.id]
    const media = mediaCache?.[p.id] || []
    const url = cover || media[0]?.url
    if (url) {
      const b64 = await blobUrlToBase64(url)
      if (b64) map[p.id] = b64
    }
  }))
  return map
}

function generateHTML(pieces, campaigns, { from, to, countries, campKeys }, imageMap) {
  const filtered = pieces.filter(p => {
    if (from && p.date < from) return false
    if (to && p.date > to) return false
    if (countries.length && !(p.countries||[]).some(c => countries.includes(c))) return false
    if (campKeys.length && !campKeys.includes(p.c)) return false
    return true
  }).sort((a,b) => (a.date||'').localeCompare(b.date||''))

  const byDate = {}
  filtered.forEach(p => { if (!byDate[p.date]) byDate[p.date] = []; byDate[p.date].push(p) })
  const dates = Object.keys(byDate).sort()

  const [fy, fm, fd] = (from||'').split('-').map(Number)
  const [ty, tm, td] = (to||'').split('-').map(Number)
  const fromLabel = from ? `${fd} ${MO[fm-1]} ${fy}` : ''
  const toLabel = to ? `${td} ${MO[tm-1]} ${ty}` : ''
  const periodLabel = from && to ? `${fromLabel} — ${toLabel}` : from ? `Desde ${fromLabel}` : to ? `Hasta ${toLabel}` : 'Período completo'
  const countriesLabel = countries.length ? countries.map(c => `${CTRY_FLAG[c]} ${c}`).join(' · ') : 'Todos los países'
  const today = new Date().toLocaleDateString('es-AR', { day:'numeric', month:'long', year:'numeric' })
  const hasImages = Object.keys(imageMap).length > 0

  const renderPost = (p, isStory) => {
    const camp = getCamp(campaigns, p.c)
    const rgb = hexToRgb(camp.color)
    const b64 = imageMap[p.id]

    const chTags = (p.ch||[]).map(ch =>
      `<span style="display:inline-block;padding:2px 7px;border-radius:4px;background:${CH_COLORS_HEX[ch]||'#555'};color:#fff;font-size:10px;font-weight:700;margin:0 2px 2px 0">${ch}</span>`
    ).join('')
    const ctryTags = (p.countries||[]).map(c =>
      `<span style="display:inline-block;padding:2px 6px;border-radius:4px;background:#f0f0f0;color:#555;font-size:10px;font-weight:600;margin:0 2px 2px 0">${CTRY_FLAG[c]} ${c}</span>`
    ).join('')
    const copyHtml = p.copy ? `<div style="margin:10px 0 8px;padding:10px 12px;background:#fafafa;border-radius:6px;font-size:13px;line-height:1.7;color:#333;white-space:pre-line;border-left:3px solid rgba(${rgb},.4)">${p.copy.replace(/</g,'&lt;').replace(/>/g,'&gt;')}</div>` : ''
    const driveLink = p.url ? `<a href="${p.url}" target="_blank" style="display:inline-flex;align-items:center;gap:5px;color:#1a73e8;font-size:11px;text-decoration:none;background:#e8f0fe;padding:3px 9px;border-radius:5px;font-weight:600">📁 Ver archivos en Drive</a>` : ''

    const imgHtml = b64 ? `<div style="flex-shrink:0;width:${isStory ? 60 : 80}px;height:${isStory ? 107 : 80}px;border-radius:6px;overflow:hidden;background:#eee"><img src="${b64}" style="width:100%;height:100%;object-fit:cover" /></div>` : ''

    return `
    <div style="margin:8px 0;border-radius:8px;border:1px solid #e8e8e8;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)">
      <div style="display:flex;gap:12px;padding:10px 14px 10px;border-left:4px solid ${camp.color};background:#fff">
        ${imgHtml}
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span style="background:rgba(${rgb},.12);color:${camp.color};font-size:11px;font-weight:700;padding:2px 8px;border-radius:5px;border:1px solid rgba(${rgb},.25)">${camp.name}</span>
              ${isStory ? '<span style="background:#f3e8ff;color:#7c3aed;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px">◈ Historia</span>' : '<span style="background:#fff7ed;color:#ea580c;font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px">▦ Feed</span>'}
              <span style="color:#555;font-size:12px;font-weight:600">${p.f||''}</span>
            </div>
            <span style="color:#bbb;font-size:10px;white-space:nowrap">#${p.id}</span>
          </div>
          <div style="margin-bottom:6px">${chTags}${ctryTags}</div>
          ${copyHtml}
          ${driveLink ? `<div style="margin-top:6px">${driveLink}</div>` : ''}
        </div>
      </div>
    </div>`
  }

  const postsHTML = dates.map(date => {
    const [y, m, d] = date.split('-').map(Number)
    const dateLabel = `${d} de ${MO[m-1]} ${y}`
    const dow = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'][new Date(y, m-1, d).getDay()]
    const ps = byDate[date]
    const stories = ps.filter(p => p.story)
    const feed = ps.filter(p => !p.story)

    return `
    <div style="margin-bottom:28px;break-inside:avoid">
      <div style="display:flex;align-items:baseline;gap:10px;padding:8px 0 10px;border-bottom:2px solid #111;margin-bottom:10px">
        <span style="font-size:20px;font-weight:800;color:#111">${dateLabel}</span>
        <span style="font-size:13px;color:#999;font-weight:500">${dow}</span>
        <span style="margin-left:auto;font-size:11px;background:#f0f0f0;color:#666;padding:2px 8px;border-radius:10px">${ps.length} publicación${ps.length!==1?'es':''}</span>
      </div>
      ${stories.length ? `<div style="margin-bottom:8px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#7c3aed;margin-bottom:4px">◈ Historias (${stories.length})</div>${stories.map(p => renderPost(p, true)).join('')}</div>` : ''}
      ${feed.length ? `<div><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#ea580c;margin-bottom:4px">▦ Feed (${feed.length})</div>${feed.map(p => renderPost(p, false)).join('')}</div>` : ''}
    </div>`
  }).join('')

  const campLegend = campaigns.map(c =>
    `<div style="display:flex;align-items:center;gap:6px"><div style="width:10px;height:10px;border-radius:50%;background:${c.color}"></div><span style="font-size:11px;color:#555">${c.name}</span></div>`
  ).join('')

  // Feed grid: only IG non-story posts, sorted newest first
  const igFeed = filtered
    .filter(p => !p.story && (p.ch||[]).includes('IG'))
    .sort((a,b) => (b.date||'').localeCompare(a.date||''))

  const feedCells = igFeed.map(p => {
    const camp = getCamp(campaigns, p.c)
    const b64 = imageMap[p.id]
    const [py, pm, pd] = (p.date||'').split('-').map(Number)
    const dateLabel = p.date ? `${pd} ${MO[pm-1]}` : ''
    const icon = (p.f||'').toLowerCase().includes('carrusel') ? '⊞' : (p.f||'').toLowerCase().includes('video') ? '▶' : '◻'

    return `<div style="position:relative;aspect-ratio:1/1;background:${b64 ? '#000' : `linear-gradient(135deg,${camp.color}55,${camp.color}22)`};overflow:hidden">
      ${b64
        ? `<img src="${b64}" style="width:100%;height:100%;object-fit:cover;display:block"/>`
        : `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
            <div style="font-size:22px;opacity:.5;color:${camp.color}">${icon}</div>
            <div style="font-size:8px;color:${camp.color};font-weight:700;opacity:.8;text-align:center;padding:0 4px">${p.f||''}</div>
           </div>`}
      <div style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,.7));padding:4px 4px 3px">
        <div style="font-size:8px;color:#fff;font-weight:700;opacity:.9">${dateLabel}</div>
        <div style="width:100%;height:2px;background:${camp.color};border-radius:1px;margin-top:2px"></div>
      </div>
      ${(p.f||'').toLowerCase().includes('carrusel') ? '<div style="position:absolute;top:4px;right:4px;background:rgba(0,0,0,.6);border-radius:3px;padding:1px 4px;font-size:8px;color:#fff">⊞</div>' : ''}
    </div>`
  }).join('')

  const phoneHTML = igFeed.length === 0 ? '' : `
  <div style="margin:40px auto 0;max-width:820px;padding:0 24px">
    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#aaa;margin-bottom:16px">Vista del Feed Instagram</div>
    <div style="display:flex;justify-content:center">
      <div style="width:300px;background:#111;border-radius:38px;border:2px solid #2a2a2a;box-shadow:0 0 0 1px #1a1a1a,0 28px 56px rgba(0,0,0,.5);overflow:hidden">
        <!-- notch -->
        <div style="height:22px;background:#0a0a0a;display:flex;align-items:center;justify-content:center">
          <div style="width:60px;height:5px;background:#1c1c1c;border-radius:99px"></div>
        </div>
        <!-- status bar -->
        <div style="background:#0a0a0a;padding:3px 14px;display:flex;justify-content:space-between;align-items:center">
          <span style="color:#fff;font-size:10px;font-weight:700">9:41</span>
          <div style="width:18px;height:8px;border:1.5px solid rgba(255,255,255,.35);border-radius:2px;padding:1px;display:flex">
            <div style="width:75%;background:#fff;border-radius:1px"></div>
          </div>
        </div>
        <!-- ig header -->
        <div style="background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:7px 12px;display:flex;justify-content:space-between;align-items:center">
          <span style="color:#fff;font-weight:800;font-size:14px;font-family:Georgia,serif">redragon_ar</span>
          <div style="display:flex;gap:12px;opacity:.7">
            <span style="color:#fff;font-size:16px">+</span>
            <span style="color:#fff;font-size:16px">≡</span>
          </div>
        </div>
        <!-- profile row -->
        <div style="background:#0a0a0a;padding:8px 12px 10px;border-bottom:1px solid #181818">
          <div style="display:flex;gap:10px;align-items:center">
            <div style="width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ff3b46,#b06bff);flex-shrink:0;border:2px solid #222"></div>
            <div>
              <div style="color:#fff;font-weight:700;font-size:12px">Redragon</div>
              <div style="color:#666;font-size:9px;margin-top:1px">Gaming gear oficial 🎮</div>
            </div>
          </div>
        </div>
        <!-- tabs -->
        <div style="background:#0a0a0a;display:flex;border-bottom:1px solid #181818">
          <div style="flex:1;padding:7px 0;display:flex;justify-content:center;border-bottom:1.5px solid #fff">
            <span style="color:#fff;font-size:13px">⊞</span>
          </div>
          <div style="flex:1;padding:7px 0;display:flex;justify-content:center;opacity:.3">
            <span style="color:#fff;font-size:13px">☰</span>
          </div>
        </div>
        <!-- grid -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#181818">
          ${feedCells}
        </div>
        <!-- home bar -->
        <div style="background:#0a0a0a;padding:8px 0 7px;display:flex;justify-content:center">
          <div style="width:80px;height:3px;background:#252525;border-radius:99px"></div>
        </div>
      </div>
    </div>
    <div style="text-align:center;margin-top:10px;color:#bbb;font-size:10px">${igFeed.length} posts en el feed · más nuevo arriba-izquierda</div>
  </div>`

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Redragon · Planificación ${periodLabel}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8f8f8;color:#111}
  @media print{body{background:#fff}.no-print{display:none!important}}
  @page{margin:20mm 15mm}
</style>
</head>
<body>
<div style="background:linear-gradient(135deg,#111 0%,#1a1a1a 100%);color:#fff;padding:40px 48px 36px;position:relative;overflow:hidden">
  <div style="position:absolute;top:0;right:0;width:300px;height:300px;background:radial-gradient(circle,rgba(255,59,70,.2),transparent 70%);pointer-events:none"></div>
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
    <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#ff3b46,#b06bff);display:flex;align-items:center;justify-content:center;font-size:22px">🎮</div>
    <div>
      <div style="font-size:18px;font-weight:800;letter-spacing:.08em">REDRAGON</div>
      <div style="font-size:10px;color:rgba(255,255,255,.4);letter-spacing:.15em;font-weight:600">PLANIFICACIÓN DE CONTENIDO</div>
    </div>
  </div>
  <h1 style="font-size:28px;font-weight:800;margin-bottom:6px">${periodLabel}</h1>
  <div style="color:rgba(255,255,255,.5);font-size:13px;margin-bottom:20px">${countriesLabel} · Generado el ${today}${hasImages ? ' · con imágenes' : ''}</div>
  <div style="display:flex;gap:24px;flex-wrap:wrap">
    <div><span style="font-size:28px;font-weight:800;color:#ff3b46">${filtered.length}</span><br/><span style="font-size:11px;color:rgba(255,255,255,.5)">publicaciones</span></div>
    <div><span style="font-size:28px;font-weight:800;color:#b06bff">${dates.length}</span><br/><span style="font-size:11px;color:rgba(255,255,255,.5)">días activos</span></div>
    <div><span style="font-size:28px;font-weight:800;color:#28c8ee">${filtered.filter(p=>p.story).length}</span><br/><span style="font-size:11px;color:rgba(255,255,255,.5)">historias</span></div>
    <div><span style="font-size:28px;font-weight:800;color:#42ff4f">${igFeed.length}</span><br/><span style="font-size:11px;color:rgba(255,255,255,.5)">posts feed IG</span></div>
  </div>
</div>
<div style="background:#fff;border-bottom:1px solid #eee;padding:14px 48px;display:flex;gap:20px;align-items:center;flex-wrap:wrap">
  <span style="font-size:10px;font-weight:700;color:#aaa;text-transform:uppercase;letter-spacing:.1em">Campañas</span>
  ${campLegend}
</div>
${phoneHTML}
<div style="max-width:820px;margin:0 auto;padding:40px 24px 32px">
  <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#aaa;margin-bottom:20px;padding-bottom:10px;border-bottom:1px solid #eee">Detalle por fecha</div>
  ${filtered.length === 0
    ? '<div style="text-align:center;padding:60px;color:#aaa;font-size:16px">Sin publicaciones para el período seleccionado</div>'
    : postsHTML}
</div>
<div style="text-align:center;padding:24px;color:#ccc;font-size:11px;border-top:1px solid #eee">
  Redragon Feed Planner · Documento generado el ${today}
</div>
</body>
</html>`
}

export default function HtmlExport({ pieces, campaigns, mediaCache, coverCache, onClose }) {
  const todayStr = new Date().toISOString().slice(0, 10)
  const [from, setFrom] = useState(todayStr)
  const [to, setTo] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30)
    return d.toISOString().slice(0, 10)
  })
  const [countries, setCountries] = useState([...ALL_COUNTRIES])
  const [campKeys, setCampKeys] = useState([])
  const [includeImages, setIncludeImages] = useState(true)
  const [loading, setLoading] = useState(false)

  const filtered = useMemo(() => pieces.filter(p => {
    if (from && p.date < from) return false
    if (to && p.date > to) return false
    if (countries.length && !(p.countries||[]).some(c => countries.includes(c))) return false
    if (campKeys.length && !campKeys.includes(p.c)) return false
    return true
  }), [pieces, from, to, countries, campKeys])

  const count = filtered.length
  const withMedia = filtered.filter(p => coverCache?.[p.id] || mediaCache?.[p.id]?.[0]?.url).length

  async function handleDownload() {
    setLoading(true)
    try {
      const imageMap = await buildImageMap(filtered, mediaCache, coverCache, includeImages)
      const html = generateHTML(pieces, campaigns, {
        from, to,
        countries: countries.length ? countries : ALL_COUNTRIES,
        campKeys,
      }, imageMap)
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `redragon_planning_${from}_${to}.html`
      document.body.appendChild(a); a.click(); document.body.removeChild(a)
      URL.revokeObjectURL(a.href)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-bg" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: 480 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>Exportar planificación HTML</h2>
            <div style={{ color: '#555', fontSize: 11, marginTop: 2 }}>Documento autocontenido listo para compartir con el CM</div>
          </div>
          <button className="icon-btn" onClick={onClose}><Ico name="x" size={16} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Date range */}
          <div>
            <label className="lbl">Período</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <div style={{ color: '#555', fontSize: 10, marginBottom: 3 }}>Desde</div>
                <input className="inp" type="date" value={from} onChange={e => setFrom(e.target.value)} style={{ display: 'block' }} />
              </div>
              <div>
                <div style={{ color: '#555', fontSize: 10, marginBottom: 3 }}>Hasta</div>
                <input className="inp" type="date" value={to} onChange={e => setTo(e.target.value)} style={{ display: 'block' }} />
              </div>
            </div>
          </div>

          {/* Countries */}
          <div>
            <label className="lbl">Países incluidos</label>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {ALL_COUNTRIES.map(c => {
                const on = countries.includes(c)
                return (
                  <button key={c} onClick={() => setCountries(cs => on ? cs.filter(x => x !== c) : [...cs, c])}
                    style={{ padding: '4px 11px', borderRadius: 6, border: `1px solid ${on ? '#555' : '#222'}`, background: on ? '#252525' : '#1a1a1a', color: on ? '#fff' : '#444', fontWeight: on ? 600 : 400, fontSize: 12, cursor: 'pointer' }}>
                    {on && <span style={{ color: '#4caf50', marginRight: 3 }}>✓</span>}{CTRY_FLAG[c]} {c}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Campaigns */}
          <div>
            <label className="lbl">Campañas <span style={{ color: '#444', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(vacío = todas)</span></label>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {campaigns.map(c => {
                const on = campKeys.includes(c.key)
                const rgb = hexToRgb(c.color)
                return (
                  <button key={c.key} onClick={() => setCampKeys(ks => on ? ks.filter(x => x !== c.key) : [...ks, c.key])}
                    style={{ padding: '4px 11px', borderRadius: 6, border: `1px solid ${on ? c.color : '#222'}`, background: on ? `rgba(${rgb},.18)` : '#1a1a1a', color: on ? '#fff' : '#444', fontWeight: on ? 700 : 400, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: c.color }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Images toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: '#141414', borderRadius: 8, border: '1px solid #1e1e1e' }}>
            <button onClick={() => setIncludeImages(v => !v)}
              style={{ width: 36, height: 20, borderRadius: 10, border: 'none', background: includeImages ? '#ff3b46' : '#2a2a2a', cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background .2s' }}>
              <div style={{ position: 'absolute', top: 2, left: includeImages ? 18 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left .2s' }} />
            </button>
            <div>
              <div style={{ color: '#ccc', fontSize: 12, fontWeight: 600 }}>Incluir imágenes de portada</div>
              <div style={{ color: '#444', fontSize: 10 }}>
                {includeImages
                  ? `${withMedia} de ${count} publicaciones tienen imagen · el archivo será más grande`
                  : 'El HTML solo incluirá texto, campañas y links'}
              </div>
            </div>
          </div>

          {/* Count summary */}
          <div style={{ background: '#141414', borderRadius: 8, padding: '10px 14px', border: '1px solid #1e1e1e' }}>
            <div style={{ color: count > 0 ? '#fff' : '#555', fontWeight: 600, fontSize: 14 }}>
              {count} publicación{count !== 1 ? 'es' : ''} en el HTML
            </div>
            <div style={{ color: '#444', fontSize: 11, marginTop: 2 }}>
              Incluye: fecha, campaña, formato, canales, países, copy, link de Drive{includeImages ? ' e imagen de portada' : ''}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 7, justifyContent: 'flex-end', paddingTop: 4, borderTop: '1px solid #1a1a1a' }}>
            <button className="btn-ghost" onClick={onClose} disabled={loading}>Cancelar</button>
            <button className="btn-red" onClick={handleDownload} disabled={count === 0 || loading}
              style={{ opacity: (count === 0 || loading) ? .5 : 1, minWidth: 160 }}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ display: 'inline-block', width: 12, height: 12, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite' }} /> Generando…</span>
                : <><Ico name="down" size={13} color="#fff" /> Descargar HTML ({count} posts)</>
              }
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
