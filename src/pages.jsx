import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, Navigate, useNavigate } from 'react-router-dom'
import { NAV, clearSaved, getArticle, fetchCategory, fmtDate, labelOf, toggleSaved, useNews, useSaved } from './api.js'
import museum from './assets/museum.jpg'
import kota from './assets/kota.jpg'
import kebun from './assets/kebun.jpg'
import { BookmarkIcon, Card, Img, Loading, Meta, Popular, Title } from './components.jsx'

const PER = 8
const SLIDES = [
  { t: 'Petualangan Edukatif bersama Malang Mbois City Tour!', s: 'Petualangan Edukatif bersama Malang Mbois City Tour!', photos: true },
  { t: 'Jelajahi Berita Terbaik Setiap Hari', s: 'Baca berita terkini dari berbagai sumber terpercaya di Berita Kini.' },
  { t: 'Berlangganan Newsletter Berita Kini', s: 'Dapatkan ringkasan berita pilihan langsung di email kamu.' },
]

function Hero({ items }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const x0 = useRef(null)
  const n = items.length
  const go = (d) => setI((v) => (v + d + n) % n)
  useEffect(() => {
    if (paused || n < 2) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000)
    return () => clearInterval(t)
  }, [paused, n])
  const a = items[i]
  if (!a) return null
  return (
    <section className="wrap hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
      <div className="hero-text">
        <span className="kicker"><i />Headline · {a.category}</span>
        <h1><Link to={`/berita/${a.id}`}>{a.title}</Link></h1>
        <p>{a.description}</p>
        <div className="date">▢ {fmtDate(a.date)}</div>
        <Link className="more" to={`/berita/${a.id}`}>Baca Selengkapnya ↗</Link>
        <div className="pager">
          <button onClick={() => go(-1)} aria-label="Berita sebelumnya">‹</button>
          <span aria-live="polite">{i + 1} / {n}</span>
          <button onClick={() => go(1)} aria-label="Berita berikutnya">›</button>
        </div>
      </div>
      <Link to={`/berita/${a.id}`} className="hero-img" tabIndex={-1}><Img src={a.image} alt={a.title} /></Link>
    </section>
  )
}

function Banner() {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 6000); return () => clearInterval(t) }, [])
  const s = SLIDES[i]
  return (
    <section className="wrap">
      <div className="banner" key={i}>
        <div className="b-text"><h3>{s.t}</h3><p>{s.s}</p></div>
        <div className={`collage${s.photos ? '' : ' empty'}`} aria-hidden={!s.photos}>
          <svg className="deco" viewBox="0 0 470 300" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1" aria-hidden="true">
            <path strokeDasharray="4 4" d="M8 70C0 28 70 4 140 24c55 15 95 40 130 30" />
            <path strokeDasharray="4 4" d="M16 50C30 80 60 100 110 92" />
            <path strokeDasharray="4 4" d="M418 168c8 52-22 100-80 108-24 3-48 6-64 6" />
            <path d="M276 22l42-14-16 36-9-13-17 9z M302 31l16-23" />
          </svg>
          <i className="sq s1" /><i className="sq s2" /><i className="dot" />
          {s.photos && (
            <>
              <figure className="f1"><img src={museum} alt="Musium Brawijaya" /><figcaption>Musium Brawijaya</figcaption></figure>
              <figure className="f2"><img src={kota} alt="Kayoetangan" /><figcaption>Kayoetangan</figcaption></figure>
              <figure className="f3"><img src={kebun} alt="Kebun Binatang" /><figcaption>Kebun Binatang</figcaption></figure>
            </>
          )}
        </div>
      </div>
      <div className="dots">{SLIDES.map((_, n) => <button key={n} className={n === i ? 'on' : ''} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} />)}</div>
    </section>
  )
}

function Pagination({ page, total, set }) {
  const nums = [...new Set([1, page - 1, page, page + 1, total])].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out = []
  nums.forEach((p, k) => { if (k && p - nums[k - 1] > 1) out.push('…' + p); out.push(p) })
  return (
    <nav className="pagination" aria-label="Halaman">
      <button disabled={page === 1} onClick={() => set(page - 1)}>‹ <span>Sebelumnya</span></button>
      {out.map((p) => typeof p === 'string' ? <em key={p}>…</em> : <button key={p} className={`num${p === page ? ' on' : ''}`} aria-current={p === page ? 'page' : undefined} onClick={() => set(p)}>{p}</button>)}
      <span className="m-page">Hal {page} / {total}</span>
      <button disabled={page === total} onClick={() => set(page + 1)}><span>Berikutnya</span> ›</button>
    </nav>
  )
}

export function Home() {
  const { cat = 'beranda' } = useParams()
  const valid = NAV.some((n) => n.id === cat)
  const { status, list, retry } = useNews(valid ? cat : 'beranda')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  useEffect(() => { setQ(''); setPage(1) }, [cat])
  useEffect(() => { document.title = cat === 'beranda' ? 'Berita Kini' : `${labelOf(cat)} · Berita Kini` }, [cat])

  const withImg = list.filter((a) => a.image)
  const hero = withImg.slice(0, 3)
  const popular = withImg.slice(3, 6)
  const used = new Set([...hero, ...popular].map((a) => a.id))
  const rest = useMemo(() => list.filter((a) => !used.has(a.id) && a.title.toLowerCase().includes(q.trim().toLowerCase())), [list, q])
  const total = Math.max(1, Math.ceil(rest.length / PER))
  const shown = rest.slice((page - 1) * PER, page * PER)
  const changePage = (p) => { setPage(p); document.getElementById('rekomendasi')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  if (!valid) return <Navigate to="/" replace />
  if (status !== 'ok') return <Loading status={status} retry={retry} />
  return (
    <>
      <Hero items={hero} />
      <section className="wrap">
        <Title>Berita Terpopuler</Title>
        <div className="pop-row"><Popular items={popular} /></div>
      </section>
      <section className="wrap" id="rekomendasi">
        <div className="rec-head">
          <Title>Rekomendasi Untuk Anda</Title>
          <div className="search-box">
            <input type="search" placeholder="Cari berita…" aria-label="Cari berita" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} />
            {q && <button aria-label="Hapus pencarian" onClick={() => setQ('')}>×</button>}
          </div>
        </div>
        <div className="grid">{shown.map((a, i) => <Card key={a.id} a={a} i={i} />)}</div>
        {!shown.length && (
          <div className="state"><p className="state-t">Berita tidak ditemukan</p><p>Coba kata kunci lain.</p>{q && <button className="btn big" onClick={() => setQ('')}>Hapus pencarian</button>}</div>
        )}
        {shown.length > 0 && (
          <div className="rec-foot">
            <span className="small">Menampilkan {(page - 1) * PER + 1}–{Math.min(page * PER, rest.length)} dari {rest.length} berita</span>
            <Pagination page={page} total={total} set={changePage} />
          </div>
        )}
      </section>
      <Banner />
    </>
  )
}

function ReadProgress() {
  const [w, setW] = useState(0)
  useEffect(() => {
    const on = () => { const h = document.documentElement; setW(Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)) }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <div className="progress" style={{ width: w + '%' }} role="presentation" />
}

export function Saved() {
  const saved = useSaved()
  useEffect(() => { document.title = 'Tersimpan · Berita Kini' }, [])
  return (
    <div className="wrap">
      <div className="rec-head">
        <Title>Berita Tersimpan ({saved.length})</Title>
        {saved.length > 0 && <button className="btn light" onClick={clearSaved}>Hapus semua</button>}
      </div>
      {saved.length === 0 ? (
        <div className="state">
          <div className="empty-ic"><BookmarkIcon /></div>
          <p className="state-t">Belum ada berita tersimpan</p>
          <p>Ketuk ikon bookmark pada berita untuk menyimpannya di sini.</p>
          <Link className="btn big" to="/">Jelajahi berita</Link>
        </div>
      ) : <div className="grid">{saved.map((a, i) => <Card key={a.id} a={a} i={i} />)}</div>}
    </div>
  )
}

function Comments() {
  const [text, setText] = useState('')
  const [items, setItems] = useState([{ n: 'Lorem Ipsum S.Y., Amg', t: '20 Juli 2023 11:15', c: 'Mohon maaf, apakah kami hanya boleh membaca berita ini tanpa bisa mengunduhnya?' }])
  const send = () => { if (!text.trim()) return; setItems([{ n: 'Anda', t: 'Baru saja', c: text.trim() }, ...items]); setText('') }
  return (
    <section className="comments">
      <Title>Komentar ({items.length})</Title>
      <textarea maxLength={500} placeholder="Apa yang ingin Anda tuliskan?" aria-label="Tulis komentar" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="c-foot"><button className="btn big" disabled={!text.trim()} onClick={send}>Kirim</button><span className="small">{text.length}/500</span></div>
      {items.map((c, i) => (
        <div className="comment" key={i}><div className="avatar">{c.n[0]}</div><div><b>{c.n}</b> <span className="small">· {c.t}</span><p>{c.c}</p></div></div>
      ))}
    </section>
  )
}

export function Detail() {
  const { id } = useParams()
  const nav = useNavigate()
  const a = getArticle(id)
  const { list } = useNews('beranda')
  const [related, setRelated] = useState([])
  const [copied, setCopied] = useState(false)
  const isSaved = useSaved().some((x) => x.id === id)
  useEffect(() => { document.title = a ? `${a.title} · Berita Kini` : 'Berita Kini' }, [a])
  useEffect(() => {
    const cat = NAV.find((n) => n.label === a?.category)?.id
    fetchCategory(cat || 'beranda').then((l) => setRelated(l.filter((x) => x.id !== id).slice(0, 3))).catch(() => {})
  }, [id])

  if (!a) return <div className="wrap state"><p className="state-t">Berita tidak ditemukan</p><p>Halaman ini mungkin sudah kedaluwarsa.</p><Link className="btn big" to="/">Kembali ke Beranda</Link></div>
  const popular = list.filter((x) => x.image && x.id !== id).slice(0, 3)
  const catId = NAV.find((n) => n.label === a.category)?.id ?? 'beranda'
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: a.title, url: a.link })
      else { await navigator.clipboard.writeText(a.link); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    } catch { /* dibatalkan */ }
  }
  return (
    <div className="wrap">
      <ReadProgress />
      <div className="crumb">
        <button className="back" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}>← Kembali</button>
        <span className="trail"><Link to="/">Beranda</Link> › <Link to={`/kategori/${catId}`}>{a.category}</Link> › <span>Detail</span></span>
      </div>
      <div className="detail">
        <article>
          <h1>{a.title}</h1>
          <Meta a={a} />
          <div className="d-img"><Img src={a.image} alt={a.title} /></div>
          <p className="caption">{a.title}</p>
          <div className="prose">
            <p>{a.description || 'Ringkasan berita tidak tersedia.'}</p>
            <p className="small">Sumber: {a.source.toUpperCase()}. Baca artikel selengkapnya di situs sumber.</p>
            <div className="actions">
              <a className="btn big" href={a.link} target="_blank" rel="noreferrer">Baca di Sumber ↗</a>
              <button className="btn big light" onClick={share}>{copied ? 'Tautan disalin ✓' : 'Bagikan'}</button>
              <button className={`btn big light${isSaved ? ' on' : ''}`} aria-pressed={isSaved} onClick={() => toggleSaved(a)}><BookmarkIcon filled={isSaved} /> {isSaved ? 'Tersimpan' : 'Simpan'}</button>
            </div>
          </div>
          <Comments />
        </article>
        <aside><Title>Berita Terpopuler</Title><Popular items={popular} /></aside>
      </div>
      <section>
        <div className="rec-head"><Title>Berita Terkait</Title><Link className="btn light" to={`/kategori/${catId}`}>Lihat Semua</Link></div>
        <div className="grid g3">{related.map((r, i) => <Card key={r.id} a={r} i={i} />)}</div>
      </section>
    </div>
  )
}
