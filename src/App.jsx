import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Header, ScrollTop } from './components.jsx'
import { Detail, Home, Saved } from './pages.jsx'

function ToTopOnRoute() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ToTopOnRoute />
      <Header />
      <main id="konten">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kategori/:cat" element={<Home />} />
          <Route path="/tersimpan" element={<Saved />} />
          <Route path="/berita/:id" element={<Detail />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      <ScrollTop />
    </>
  )
}
