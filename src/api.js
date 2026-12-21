import { useEffect, useState, useSyncExternalStore } from 'react'

// API Backup. Kalau mati, ganti ke https://api-berita-indonesia.vercel.app
const BASE = 'https://api-berita-indonesia-iota.vercel.app'

export const NAV = [
  { id: 'beranda', label: 'Beranda' }, { id: 'kesehatan', label: 'Kesehatan' },
  { id: 'otomotif', label: 'Otomotif' }, { id: 'politik', label: 'Politik' },
  { id: 'olahraga', label: 'Olahraga' }, { id: 'nasional', label: 'Nasional' },
  { id: 'internasional', label: 'Internasional' },
]

// Setiap kategori menggabungkan 2+ sumber: [sumber, kategori-API, label chip]
const FEEDS = {
  beranda: [['antara', 'politik', 'Politik'], ['cnn', 'nasional', 'Nasional'], ['cnn', 'olahraga', 'Olahraga'], ['antara', 'dunia', 'Internasional']],
  kesehatan: [['suara', 'health', 'Kesehatan'], ['merdeka', 'sehat', 'Kesehatan']],
  otomotif: [['antara', 'otomotif', 'Otomotif'], ['okezone', 'otomotif', 'Otomotif']],
  politik: [['antara', 'politik', 'Politik'], ['tempo', 'nasional', 'Politik']],
  olahraga: [['antara', 'olahraga', 'Olahraga'], ['cnn', 'olahraga', 'Olahraga']],
  nasional: [['cnn', 'nasional', 'Nasional'], ['sindonews', 'nasional', 'Nasional']],
  internasional: [['cnn', 'internasional', 'Internasional'], ['antara', 'dunia', 'Internasional']],
}
export const labelOf = (id) => NAV.find((n) => n.id === id)?.label ?? 'Berita'

const hash = (s) => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36) }
const memory = {}

function remember(list) {
  try {
    const store = JSON.parse(sessionStorage.getItem('bk') || '{}')
    list.forEach((a) => (store[a.id] = a))
    sessionStorage.setItem('bk', JSON.stringify(store))
  } catch { /* abaikan */ }
}
export function getArticle(id) {
  try { const a = JSON.parse(sessionStorage.getItem('bk') || '{}')[id]; if (a) return a } catch { /* abaikan */ }
  return saved.find((x) => x.id === id)
}

async function fetchFeed([source, cat, label]) {
  const res = await fetch(`${BASE}/${source}/${cat}`)
  if (!res.ok) throw new Error(res.status)
  const json = await res.json()
  return (json?.data?.posts ?? []).filter((p) => p.title && p.link).map((p) => ({
    id: hash(p.link), title: p.title.trim(), link: p.link, date: p.pubDate,
    description: (p.description || '').trim(), image: p.thumbnail || '',
    category: label, source,
  }))
}

export async function fetchCategory(id) {
  if (memory[id]) return memory[id]
  const results = await Promise.allSettled(FEEDS[id].map(fetchFeed))
  const ok = results.filter((r) => r.status === 'fulfilled')
  if (!ok.length) throw new Error('Gagal memuat berita')
  const seen = new Set()
  const list = ok.flatMap((r) => r.value)
    .filter((a) => !seen.has(a.id) && seen.add(a.id))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
  remember(list)
  return (memory[id] = list)
}

export function useNews(id) {
  const [state, set] = useState({ status: 'loading', list: [] })
  const [n, setN] = useState(0)
  useEffect(() => {
    let live = true
    set({ status: 'loading', list: [] })
    fetchCategory(id).then((list) => live && set({ status: 'ok', list })).catch(() => live && set({ status: 'error', list: [] }))
    return () => { live = false }
  }, [id, n])
  return { ...state, retry: () => { delete memory[id]; setN((x) => x + 1) } }
}

export const fmtDate = (iso) => {
  const d = new Date(iso)
  return isNaN(d) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ---- Berita tersimpan (localStorage) ----
const KEY = 'bk-saved'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
let saved = load()
const subs = new Set()
const commit = (next) => { saved = next; try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* penuh/diblokir */ } subs.forEach((f) => f()) }
export const toggleSaved = (a) => commit(saved.some((x) => x.id === a.id) ? saved.filter((x) => x.id !== a.id) : [a, ...saved])
export const clearSaved = () => commit([])
export const useSaved = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb) }, () => saved)
