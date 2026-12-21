Live: [https://chaidaarr.github.io/berita-kini/](https://chaidaarr.github.io/berita-kini/)

# Berita Kini

Website berita statis (React + Vite) yang memakai API Berita Indonesia.

## Jalankan di lokal
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil build di folder dist
```

## Deploy ke GitHub Pages
1. Buat repository kosong di GitHub, misalnya `berita-kini` (Public).
2. Di folder proyek, jalankan:
   ```bash
   git init
   git add .
   git commit -m "Berita Kini"
   git branch -M main
   git remote add origin https://github.com/USERNAME/berita-kini.git
   git push -u origin main
   ```
3. Di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Buka tab **Actions**, tunggu workflow "Deploy to GitHub Pages" selesai (hijau).
5. Website aktif di `https://USERNAME.github.io/berita-kini/`.

Setiap `git push` ke branch `main` akan men-deploy ulang otomatis.
