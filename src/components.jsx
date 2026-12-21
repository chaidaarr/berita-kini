import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV, fmtDate, toggleSaved, useSaved } from './api.js'

export const Logo = () => (
  <Link to="/" className="logo" aria-label="Berita Kini, ke beranda">
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="5" width="12" height="12" rx="3" transform="rotate(45 11 11)" /><rect x="15" y="15" width="12" height="12" rx="3" transform="rotate(45 21 21)" />
    </svg>
    <span>Berita Kini</span>
  </Link>
)

const P = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
export const BookmarkIcon = ({ filled }) => <svg {...P} fill={filled ? 'currentColor' : 'none'}><path d="M6 3h12v18l-6-4-6 4z" /></svg>
const Moon = () => <svg {...P}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
const Sun = () => <svg {...P}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>

function useTheme() {
  const [t, setT] = useState(() => document.documentElement.dataset.theme || 'light')
  const toggle = () => {
    const n = t === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = n
    try { localStorage.setItem('bk-theme', n) } catch { /* abaikan */ }
    setT(n)
  }
  return [t, toggle]
}

export function Header() {
  const [theme, toggleTheme] = useTheme()
  const saved = useSaved()
  const [scrolled, setScrolled] = useState(false)
  const nav = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // Pastikan kategori aktif selalu terlihat di strip menu mobile
  useEffect(() => {
    nav.current?.querySelector('.active')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [pathname])
  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <a className="skip" href="#konten">Lewati ke konten</a>
      <div className="wrap bar">
        <Logo />
        <nav className="nav" ref={nav} aria-label="Kategori berita">
          {NAV.map((n) => (
            <NavLink key={n.id} end to={n.id === 'beranda' ? '/' : `/kategori/${n.id}`}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="tools">
          <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'} title="Ganti tema">{theme === 'dark' ? <Sun /> : <Moon />}</button>
          <Link to="/tersimpan" className="icon-btn" aria-label={`Berita tersimpan (${saved.length})`} title="Berita tersimpan"><BookmarkIcon />{saved.length > 0 && <b>{saved.length}</b>}</Link>
        </div>
      </div>
    </header>
  )
}

export function ScrollTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return show ? <button className="to-top" aria-label="Kembali ke atas" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button> : null
}

export function Footer() {
  const [sent, setSent] = useState(false)
  return (
    <footer className="footer">
      <div className="wrap foot">
        <div>
          <Logo />
          <p className="small">© 2023 Berita Kini. All Rights Reserved.</p>
          <p className="follow">Ikuti Kami</p>
          <div className="socials">{['▶', '◎', 'f'].map((s) => <span key={s}>{s}</span>)}</div>
        </div>
        <div><h4>Telusuri</h4>{NAV.map((n) => <Link key={n.id} to={n.id === 'beranda' ? '/' : `/kategori/${n.id}`}>{n.label}</Link>)}</div>
        <div><h4>Bantuan</h4><a href="#/">Kontak Kami</a><a href="#/">Laporan Pembajakan</a><a href="#/">Kebijakan</a></div>
        <div className="sub">
          <h4>Berlangganan Berita Terbaru</h4>
          {sent ? <p className="small">Terima kasih, kamu sudah berlangganan!</p> : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
              <input type="email" required placeholder="Masukkan email" aria-label="Email" />
              <button aria-label="Kirim">➤</button>
            </form>
          )}
        </div>
      </div>
    </footer>
  )
}

export const Img = ({ src, alt = '' }) => {
  const [bad, setBad] = useState(!src)
  return bad ? <div className="ph" role="img" aria-label="Gambar tidak tersedia" /> : <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />
}

export const Meta = ({ a }) => (
  <div className="meta"><span className="chip" data-cat={a.category}>{a.category}</span><i /><span>{fmtDate(a.date)}</span></div>
)

export function Save({ a }) {
  const on = useSaved().some((x) => x.id === a.id)
  return <button className={`save${on ? ' on' : ''}`} aria-pressed={on} aria-label={on ? 'Hapus dari tersimpan' : 'Simpan berita'} onClick={() => toggleSaved(a)}><BookmarkIcon filled={on} /></button>
}

export const Card = ({ a, i = 0 }) => (
  <article className="card" style={{ '--i': i }}>
    <Link to={`/berita/${a.id}`} className="card-link">
      <div className="thumb"><Img src={a.image} /><span className="pill" data-cat={a.category}>{a.category}</span></div>
      <h3>{a.title}</h3>
      <div className="meta"><span>{fmtDate(a.date)}</span><i /><span className="src">{a.source}</span></div>
    </Link>
    <Save a={a} />
  </article>
)

export const Popular = ({ items }) => (
  <>
    {items.map((a, i) => (
      <Link key={a.id} to={`/berita/${a.id}`} className="pop">
        <div className="thumb"><Img src={a.image} /><b>{i + 1}</b></div>
        <div><h4>{a.title}</h4><Meta a={a} /></div>
      </Link>
    ))}
  </>
)

export const Title = ({ children }) => <h2 className="sec">{children}</h2>

export const Skeleton = () => (
  <div className="wrap" aria-busy="true" aria-label="Memuat berita">
    <div className="hero"><div><div className="sk" style={{ height: 14, width: 80 }} /><div className="sk" style={{ height: 90, margin: '16px 0' }} /><div className="sk" style={{ height: 60 }} /></div><div className="sk" style={{ aspectRatio: '16/10', borderRadius: 16 }} /></div>
    <div className="grid" style={{ marginTop: 30 }}>{Array.from({ length: 8 }).map((_, i) => <div key={i}><div className="sk" style={{ aspectRatio: '4/3' }} /><div className="sk" style={{ height: 12, margin: '10px 0 6px' }} /><div className="sk" style={{ height: 12, width: '60%' }} /></div>)}</div>
  </div>
)

export const Loading = ({ status, retry }) =>
  status === 'loading' ? <Skeleton />
  : status === 'error' ? (
    <div className="wrap state">
      <p className="state-t">Berita gagal dimuat</p>
      <p>Periksa koneksi internet kamu, lalu coba lagi.</p>
      <button className="btn big" onClick={retry}>Coba lagi</button>
    </div>
  ) : null
