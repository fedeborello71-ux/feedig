import React from 'react'
import { Ico } from '../icons'
import { getCamp, rgba, today } from '../utils'
import { MO } from '../seed'

const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export default function CalendarView({ pieces, campaigns, country, calMonth, onMonthChange, onEdit, onDayClick }) {
  const [year, month] = calMonth.split('-').map(Number)
  const monthLabel = `${MO[month - 1].charAt(0).toUpperCase() + MO[month - 1].slice(1)} ${year}`
  const firstDay = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()
  const todayStr = today()

  // Group pieces by day
  const dayMap = {}
  pieces.forEach(p => {
    if (!p.date) return
    const [py, pm, pd] = p.date.split('-').map(Number)
    if (py === year && pm === month) {
      const d = pd
      if (!dayMap[d]) dayMap[d] = []
      dayMap[d].push(p)
    }
  })

  const prevMonth = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`
  const nextMonth = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`

  // Build cells
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push({ empty: true, key: `e-${i}` })
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ day: d, dateStr, isToday: dateStr === todayStr, pieces: dayMap[d] || [] })
  }
  const trailing = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7)
  for (let i = 0; i < trailing; i++) cells.push({ empty: true, key: `t-${i}` })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 13, marginBottom: 2 }}>Calendario · {country}</div>
          <div style={{ color: '#3a3a3a', fontSize: 10 }}>Vista mensual de todas las publicaciones</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-ghost" onClick={() => onMonthChange(prevMonth)}><Ico name="chev_l" size={14} /></button>
          <span style={{ color: '#fff', fontWeight: 600, fontSize: 14, minWidth: 120, textAlign: 'center' }}>{monthLabel}</span>
          <button className="btn-ghost" onClick={() => onMonthChange(nextMonth)}><Ico name="chev_r" size={14} /></button>
        </div>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 2 }}>
        {DAY_NAMES.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, color: '#444', padding: '4px 0' }}>{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
        {cells.map((cell, i) => {
          if (cell.empty) return <div key={cell.key || i} className="cal-day other-month" />
          return (
            <div key={cell.dateStr} className={`cal-day${cell.isToday ? ' today' : ''}`}
              onClick={() => onDayClick(cell.dateStr, cell.pieces)}
              style={{ cursor: cell.pieces.length > 0 ? 'pointer' : 'default' }}
              onMouseEnter={e => { if (cell.pieces.length) e.currentTarget.style.borderColor = '#333' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = cell.isToday ? '#ff3b46' : '#1a1a1a' }}
            >
              <div style={{ fontSize: 11, fontWeight: cell.isToday ? 700 : 500, color: cell.isToday ? '#ff3b46' : '#777', marginBottom: 3 }}>{cell.day}</div>
              {cell.pieces.slice(0, 4).map(p => {
                const camp = getCamp(campaigns, p.c)
                const label = (p.f || '').length > 18 ? (p.f || '').slice(0, 18) + '…' : (p.f || '')
                return (
                  <div key={p.id} className="cal-piece"
                    onClick={e => { e.stopPropagation(); onDayClick(cell.dateStr, cell.pieces) }}
                    style={{ background: rgba(camp.color, .25), color: camp.color, border: `1px solid ${rgba(camp.color, .3)}` }}
                    title={p.f}>
                    {p.story ? '◈ ' : ''}{label}
                  </div>
                )
              })}
              {cell.pieces.length > 4 && (
                <div style={{ color: '#555', fontSize: 9 }}>+{cell.pieces.length - 4} más</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
