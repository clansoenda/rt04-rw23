# Panduan Deploy PWA RT04/RW23 ke GitHub Pages (Gratis, Android & iPhone)

Folder `pwa-web/` ini menjalankan aplikasi **RT04/RW23** sebagai **PWA (Progressive Web App)** di GitHub Pages dengan **Google Apps Script** sebagai backend API.

### Keunggulan:
- **0 peringatan virus / Google Play Protect** (aman di Samsung, Xiaomi, Oppo, Vivo, dan iPhone).
- **100% bersih tanpa banner "Google Apps Script"**.
- Warga cukup buka 1 tautan → tap **Pasang / Tambahkan ke Layar Utama** → muncul ikon **RT04/RW23** layar penuh.

---

## Langkah 1 — Pastikan `Code.gs` terbaru sudah di-Deploy di Google Apps Script
1. Salin [Code.gs](../Code.gs) (yang sudah memiliki `doPost(e)`) ke **`Code.gs`** di Apps Script Editor.
2. Klik **Save (Cmd+S)**.
3. Klik **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy**.
   *(Pastikan akses Web App: **Who has access: Anyone**.)*

---

## Langkah 2 — Publish `pwa-web/` ke GitHub Pages
Jalankan di Terminal Mac:
```bash
cd /Users/andifelani/Desktop/RT04-V1/pwa-web
gh repo create rt04-rw23 --public --source=. --push
```
*(Catatan: GitHub Pages gratis mensyaratkan repo bersifat **Public** — aman karena tidak ada password atau data warga di sini; semua data tetap di Google Sheets Anda.)*

Lalu aktifkan GitHub Pages:
1. Buka https://github.com/clansoenda/rt04-rw23/settings/pages
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pada **Branch**, pilih **`main`** dan folder **`/ (root)`** → klik **Save**.
4. Tunggu ~1 menit → aplikasi Anda langsung aktif di:
   **`https://clansoenda.github.io/rt04-rw23/`**

---

## Langkah 3 — Cara Warga Pasang di HP
- **Android (Chrome):** Buka `https://clansoenda.github.io/rt04-rw23/` → klik tombol **Pasang** di banner hijau atas (atau menu **⋮ → Install app / Tambahkan ke layar utama**).
- **iPhone (Safari):** Buka `https://clansoenda.github.io/rt04-rw23/` → klik ikon **Bagikan (Share)** di bawah → **Add to Home Screen (Tambahkan ke Layar Utama)**.

---

## Cara Update Tampilan di Masa Depan
Setiap kali Anda mengubah `Styles.html` atau `Scripts.html` di folder utama:
```bash
bash /Users/andifelani/Desktop/RT04-V1/pwa-web/sync-pwa.sh
cd /Users/andifelani/Desktop/RT04-V1/pwa-web
git add -A && git commit -m "Update tampilan" && git push
```
