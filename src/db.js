// Record format in IDB: { id, files: [{buffer, type, name}], cover?: {buffer} }

let _db = null

function openDB() {
  if (_db) return Promise.resolve(_db)
  return new Promise((res, rej) => {
    const req = indexedDB.open('redragon_media_v2', 1)
    req.onupgradeneeded = e => e.target.result.createObjectStore('media', { keyPath: 'id' })
    req.onsuccess = e => { _db = e.target.result; res(_db) }
    req.onerror = e => rej(e)
  })
}

function idbReq(req) {
  return new Promise((res, rej) => {
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  })
}

async function putRaw(record) {
  const db = await openDB()
  return new Promise((res, rej) => {
    const t = db.transaction('media', 'readwrite')
    t.objectStore('media').put(record)
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}

export async function dbGet(id) {
  const db = await openDB()
  const t = db.transaction('media', 'readonly')
  return idbReq(t.objectStore('media').get(id))
}

export async function dbGetAll() {
  const db = await openDB()
  const t = db.transaction('media', 'readonly')
  return idbReq(t.objectStore('media').getAll())
}

// Save files (preserves existing cover)
export async function dbSaveFiles(id, files) {
  const existing = await dbGet(id)
  await putRaw({ id, files, ...(existing?.cover ? { cover: existing.cover } : {}) })
}

// Save cover image (preserves existing files)
export async function dbSaveCover(id, coverBuffer) {
  const existing = await dbGet(id)
  await putRaw({
    id,
    files: existing?.files || [],
    cover: coverBuffer ? { buffer: coverBuffer } : null,
  })
}

export async function dbDelete(id) {
  const db = await openDB()
  return new Promise((res, rej) => {
    const t = db.transaction('media', 'readwrite')
    t.objectStore('media').delete(id)
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}

export function fileToBuffer(file) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = e => res({ buffer: e.target.result, type: file.type, name: file.name })
    r.onerror = () => rej(new Error(`Error leyendo ${file.name}`))
    r.readAsArrayBuffer(file)
  })
}

export function bufToUrl(buf, type) {
  return URL.createObjectURL(new Blob([buf], { type }))
}
