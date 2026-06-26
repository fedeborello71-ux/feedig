import React, { useState } from 'react'
import { Ico } from '../icons'
import { getCamp, rgba } from '../utils'
import { MO } from '../seed'

const MIN_MONTH = '2026-01'
const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

function StoryRing({ camp, size = 32, children }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `linear-gradient(45deg, ${camp.color}, #b06bff, #ff3b46)`,
      padding: 2, flexShrink: 0,
    }}>
      <div style={{
        width: '100%', height: '100%', borderRadius: '50%',
        background: '#0e0e0e', display: 'flex', alignItems: 'center',
        justifyContent: 'center', overflow: 'hidden',
      }}>
        {children}
      </div>
    </div>
  )
}

export default function CalendarSidebar({ pieces, campaigns, country, onDayClick }) {
  const now = new Date()
  const initMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const [month, setMonth] = useState(initMonth < MIN_MONTH ? MIN_MONTH : initMonth)
  const [selectedDate, setSelectedDate] = useState(null)

  const [year, mo] = month.split('-').map(Number)
  const monthLabel = `${MO[mo - 1].charAt(0).toUpperCase() + MO[mo - 1].slice(1)} ${year}`

  // First day of month (0=Sun → convert to Mon-based: 0=Mon)
  const firstDow = new Date(year, mo - 1, 1).getDay()
  const offset = firstDow === 0 ? 6 : firstDow - 1 // Mon=0 … Sun=6
  const daysInMonth = new Date(year, mo, 0).getDate()
  const todayStr = new Date().toISOString().slice(0, 10)

  // Group pieces by date string
  const byDay = {}
  pieces.forEach(p => {
    if (!p.date) return
    if (!byDay[p.date]) byDay[p.date] = []
    byDay[p.date].push(p)
  })

  function prevMonth() {
    const [y, m] = month.split('-').map(Number)
    const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`
    if (prev >= MIN_MONTH) setMonth(prev)
  }
  function nextMonth() {
    const [y, m] = month.split('-').map(Number)
    const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
    setMonth(next)
  }

  function handleDayClick(dateStr, dayPieces) {
    if (!dayPieces.length) return
    setSelectedDate(dateStr)
    onDayClick(dateStr, dayPieces)
  }

  // Build cells
  const cells = []
  for (let i = 0; i < offset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ d, ds, pieces: byDay[ds] || [] })
  }

  return (
    <div style={{
      width: 220, flexShrink: 0,
      background: '#0a0a0a',
      border: '1px solid #181818',
      borderRadius: 12,
      padding: '14px 12px',
      height: 'fit-content',
      position: 'sticky',
      top: 162,
    }}>
      {/* Month nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <button onClick={prevMonth} disabled={month <= MIN_MONTH}
          style={{ background: 'none', border: 'none', color: month <= MIN_MONTH ? '#2a2a2a' : '#666', cursor: month <= MIN_MONTH ? 'default' : 'pointer', padding: 2 }}>
          <Ico name="chev_l" size={14} />
        </button>
        <span style={{ color: '#ddd', fontWeight: 700, fontSize: 12 }}>{monthLabel}</span>
        <button onClick={nextMonth}
          style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 2 }}>
          <Ico name="chev_r" size={14} />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: 4 }}>
        {DAY_NAMES.map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 9, fontWeight: 600, color: '#333', padding: '2px 0' }}>{d}</div>
        ))}
      </div>

      {/* Day grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '3px 0' }}>
        {cells.map((cell, i) => {
          if (!cell) return <div key={`e-${i}`} />

          const { d, ds, pieces: dp } = cell
          const isToday = ds === todayStr
          const isSelected = ds === selectedDate
          const hasStories = dp.some(p => p.story)
          const hasFeed = dp.some(p => !p.story)
          const hasAny = dp.length > 0

          // Pick dominant campaign for ring color
          const firstCamp = dp.length > 0 ? getCamp(campaigns, dp[0].c) : null

          return (
            <div key={ds}
              onClick={() => handleDayClick(ds, dp)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'flex-start', padding: '2px 0',
                cursor: hasAny ? 'pointer' : 'default',
                borderRadius: 6,
                background: isSelected ? 'rgba(255,59,70,.12)' : 'transparent',
              }}
            >
              {hasStories && firstCamp ? (
                /* Story ring around profile avatar */
                <StoryRing camp={firstCamp} size={26}>
                  <span style={{ fontSize: 11, color: '#fff', fontWeight: 700 }}>{d}</span>
                </StoryRing>
              ) : (
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isToday ? '#ff3b46' : isSelected ? 'rgba(255,255,255,.1)' : 'transparent',
                  border: hasFeed && !isToday ? `1px solid ${firstCamp ? rgba(firstCamp.color, .4) : '#2a2a2a'}` : 'none',
                }}>
                  <span style={{
                    fontSize: 10, fontWeight: isToday ? 700 : 500,
                    color: isToday ? '#fff' : hasAny ? '#ccc' : '#333',
                  }}>{d}</span>
                </div>
              )}

              {/* Piece count dot */}
              {dp.length > 0 && (
                <div style={{ display: 'flex', gap: 1, marginTop: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                  {dp.slice(0, 3).map((p, pi) => {
                    const c = getCamp(campaigns, p.c)
                    return <div key={pi} style={{ width: 3, height: 3, borderRadius: '50%', background: c.color }} />
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #181818' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'linear-gradient(45deg,#ff3b46,#b06bff)', padding: 1.5 }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#0e0e0e' }} />
            </div>
            <span style={{ color: '#444', fontSize: 9 }}>Día con historias</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', border: '1px solid #444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 8, color: '#666' }}>12</span>
            </div>
            <span style={{ color: '#444', fontSize: 9 }}>Día con feed</span>
          </div>
        </div>
      </div>
    </div>
  )
}
