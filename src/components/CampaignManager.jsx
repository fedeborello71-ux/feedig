import React, { useState } from 'react'
import { Ico } from '../icons'
import { rgba } from '../utils'

const PRESET_COLORS = [
  '#ff3b46','#ff6b35','#f7c948','#42ff4f','#28c8ee','#0095f6','#b06bff','#ff69b4',
  '#e1306c','#ff4500','#9146ff','#1877f2','#ff0000','#888','#1da1f2','#aaa'
]

export default function CampaignManager({ campaigns, onSave, onClose }) {
  const [list, setList] = useState(() => campaigns.map(c => ({ ...c })))
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#ff3b46')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')

  function addCampaign() {
    if (!newName.trim()) return
    const key = newName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') + '_' + Date.now()
    setList(l => [...l, { key, name: newName.trim(), color: newColor }])
    setNewName('')
    setNewColor('#ff3b46')
  }

  function startEdit(c) {
    setEditId(c.key)
    setEditName(c.name)
    setEditColor(c.color)
  }

  function saveEdit() {
    if (!editName.trim()) return
    setList(l => l.map(c => c.key === editId ? { ...c, name: editName.trim(), color: editColor } : c))
    setEditId(null)
  }

  function deleteCamp(key) {
    if (!confirm('¿Eliminar campaña? Los posts que la usen quedarán sin campaña asignada.')) return
    setList(l => l.filter(c => c.key !== key))
  }

  function moveUp(i) {
    if (i === 0) return
    setList(l => { const a = [...l]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a })
  }

  return (
    <div className="modal-bg" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: 460 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>Gestionar campañas</h2>
          <button className="icon-btn" onClick={onClose}><Ico name="x" size={16} /></button>
        </div>

        {/* Campaign list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 18, maxHeight: 320, overflowY: 'auto' }}>
          {list.map((c, i) => (
            <div key={c.key}>
              {editId === c.key ? (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', background: '#161616', borderRadius: 8, padding: '8px 10px', border: '1px solid #333' }}>
                  <input type="color" value={editColor} onChange={e => setEditColor(e.target.value)}
                    style={{ width: 28, height: 28, border: 'none', borderRadius: 5, cursor: 'pointer', background: 'none', padding: 0 }} />
                  <input className="inp" value={editName} onChange={e => setEditName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && saveEdit()}
                    style={{ flex: 1 }} autoFocus />
                  <button className="btn-red" onClick={saveEdit} style={{ padding: '4px 10px', fontSize: 11 }}>OK</button>
                  <button className="btn-ghost" onClick={() => setEditId(null)} style={{ padding: '4px 8px', fontSize: 11 }}>✕</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#111', borderRadius: 7, padding: '7px 10px', border: '1px solid #1a1a1a' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, color: '#ccc', fontSize: 13 }}>{c.name}</span>
                  <span style={{ color: '#333', fontSize: 10, fontFamily: 'monospace' }}>{c.key}</span>
                  <button onClick={() => moveUp(i)} style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer', fontSize: 12, padding: 2 }} title="Subir">↑</button>
                  <button className="icon-btn" onClick={() => startEdit(c)}><Ico name="edit" size={12} /></button>
                  <button className="icon-btn del" onClick={() => deleteCamp(c.key)}><Ico name="trash" size={12} /></button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Add new */}
        <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: 14, marginBottom: 6 }}>
          <label className="lbl" style={{ marginBottom: 8, display: 'block' }}>Nueva campaña</label>
          <div style={{ display: 'flex', gap: 7, alignItems: 'center', marginBottom: 8 }}>
            <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)}
              style={{ width: 32, height: 32, border: 'none', borderRadius: 6, cursor: 'pointer', background: 'none', padding: 0, flexShrink: 0 }} />
            <input className="inp" value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="Nombre de la campaña…"
              onKeyDown={e => e.key === 'Enter' && addCampaign()}
              style={{ flex: 1 }} />
            <button className="btn-red" onClick={addCampaign} style={{ flexShrink: 0 }}>
              <Ico name="plus" size={13} color="#fff" /> Agregar
            </button>
          </div>
          {/* Color presets */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {PRESET_COLORS.map(col => (
              <button key={col} onClick={() => setNewColor(col)}
                style={{ width: 18, height: 18, borderRadius: '50%', background: col, border: newColor === col ? '2px solid #fff' : '2px solid transparent', cursor: 'pointer', padding: 0 }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 7, justifyContent: 'flex-end', paddingTop: 14, borderTop: '1px solid #1a1a1a' }}>
          <button className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn-red" onClick={() => { onSave(list); onClose() }}>Guardar campañas</button>
        </div>
      </div>
    </div>
  )
}
