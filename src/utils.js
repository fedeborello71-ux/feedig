import { MO } from './seed'

export const fmtDate = d => {
  if (!d) return '—'
  const [, m, dy] = d.split('-')
  return `${parseInt(dy)} ${MO[parseInt(m) - 1]}`
}

export const rgba = (hex, a) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${a})`
}

export const today = () => new Date().toISOString().slice(0, 10)

export const getCamp = (campaigns, key) =>
  campaigns.find(c => c.key === key) || { name: key, color: '#444', key }
