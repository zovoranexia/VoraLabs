# Live demo: Timor Plaza (store1.vorakai.com)

Repo: <https://github.com/voracode/timor-plaza> (Next.js 16, React 19, TypeScript, Prisma 7, PostgreSQL 16, Better Auth; platform web pusat perbelanjaan dan perkantoran Timor Plaza - Dili Central:
direktori toko dan perusahaan, peta bangunan, bioskop dan jadwal tayang, promo dan berita, ruang sewa dengan CRM leasing, lowongan kerja dengan pelamar, back office `/admin` dengan 6 peran, 2FA, log audit, 13 bahasa).

Repo ini **sudah punya** `Dockerfile` dan `docker-compose.yml` produksi (PostgreSQL + migrasi + aplikasi di `127.0.0.1` + penjadwal 15 menit), jadi dipakai apa adanya dan kit ini hanya menambah yang kurang:

| Berkas | Fungsi |
|---|---|
| `create-demo-users.ts` + `create-demo-users.sh` | mengisi data contoh (bioskop, ruang sewa, promo, lowongan) dan membuat login publik |
| `Caddyfile.example` | blok Caddy untuk `store1.vorakai.com` (+ izin tampil di viewer Vora Labs) |

Berkas bawaan repo **tidak diubah**, jadi `git pull` tidak pernah berbenturan.

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://store1.vorakai.com` | situs publik (13 bahasa, mis. `/en`) dan back office di `/admin` (login di `/admin/login`) | 3112 |
| (internal) | PostgreSQL, penjadwal | tidak dipublikasikan |

## Langkah

1. **DNS**: A record `store1` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik) dan salin berkas kit

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/store1 && cd /opt/demos/store1
   git clone https://github.com/voracode/timor-plaza.git .
   K=/opt/voralabs/deploy/demos/timorplaza
   cp $K/create-demo-users.ts $K/create-demo-users.sh .
   chmod +x create-demo-users.sh
   ```

3. **`.env`** (rahasia dibuat otomatis; Compose membaca berkas bernama `.env`)

   ```bash
   cat > .env <<EOF
   NEXT_PUBLIC_SITE_URL=https://store1.vorakai.com
   BETTER_AUTH_URL=https://store1.vorakai.com
   APP_PORT=3112
   CLIENT_IP_HEADER=x-real-ip
   SEED_ON_DEPLOY=1
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   BETTER_AUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   CRON_SECRET=$(openssl rand -hex 16)
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan `db`, `migrate`, `app`, `cron`.
   `NEXT_PUBLIC_SITE_URL` ikut tertanam ke hasil build (tautan kanonis, sitemap, hreflang): jika alamat diganti, build ulang. Mengganti `BETTER_AUTH_SECRET` hanya membuat semua staf keluar.

4. **Build dan jalankan** (beberapa menit dan banyak RAM; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose ps
   curl -s http://127.0.0.1:3112/api/health
   ```

   `migrate` berjalan otomatis lebih dulu (tabel, lalu seed bawaan: bangunan, kategori, toko dan perusahaan, acara, lowongan), kemudian `app` start. `/api/health` harus menjawab 200.

5. **Data contoh dan akun**

   ```bash
   ./create-demo-users.sh
   ```

   Skrip menjalankan `seed-demo` bawaan repo (bioskop dengan jadwal tayang, 3 ruang sewa, satu promo, satu berita, satu lowongan, satu kafe, jam buka mal; semuanya berlabel **DEMO** oleh repo) lalu membuat login publik:

   | Email | Password | Peran |
   |---|---|---|
   | `admin@timorplaza.demo` | `admin12345` | SUPER_ADMIN (semua menu, termasuk Users, Settings, Audit logs) |
   | `marketing@timorplaza.demo` | `staff12345` | MARKETING_MANAGER (acara, promo, bioskop, newsletter) |
   | `leasing@timorplaza.demo` | `staff12345` | DIRECTORY_LEASING_OFFICER (toko, bangunan, ruang sewa, CRM leasing) |
   | `hr@timorplaza.demo` | `staff12345` | HR_RECRUITER (lowongan dan pelamar) |
   | `concierge@timorplaza.demo` | `staff12345` | CONCIERGE_SUPPORT (pertanyaan umum) |
   | `viewer@timorplaza.demo` | `staff12345` | VIEWER_AUDITOR (hanya baca, analitik, log audit) |

   Skrip aman diulang dan **perlu diulang sesekali**: promo, jadwal tayang, dan lowongan contoh kedaluwarsa dalam beberapa hari (penjadwal bawaan mengarsipkan yang lewat), sedangkan menjalankannya lagi menyegarkan semuanya.
   Ulangan juga mengembalikan password demo, membuka akun yang dinonaktifkan, dan menghapus 2FA yang mungkin diaktifkan pengunjung pada akun bersama.

6. **Caddy**: periksa dulu bahwa blok belum ada (dua salinan membuat Caddy menolak seluruh berkas), lalu tambahkan:

   ```bash
   if grep -q "^store1.vorakai.com" /etc/caddy/Caddyfile; then echo "SUDAH ADA - jangan ditambah lagi"; else sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/timorplaza/Caddyfile.example >/dev/null; fi
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://store1.vorakai.com | grep -iE "^HTTP|content-security-policy|x-frame-options"
   ```

   Yang diharapkan: `HTTP/2 307` (alihan ke `/en`) atau `200`, tidak ada `x-frame-options`, dan CSP berisi `frame-ancestors 'self' https://labs.vorakai.com`.
   Jika blok sudah ada dari percobaan sebelumnya, pastikan isinya `reverse_proxy 127.0.0.1:3112`. Sertifikat Let's Encrypt baru terbit setelah blok Caddy aktif.

## Catatan

- **Mengapa password demo hanya 11 karakter:** CLI `admin:create` milik repo menolak password di bawah 12 karakter, tetapi login sendiri tidak memeriksa panjangnya (hanya pendaftaran dan ganti password). Skrip kit menulis hash Argon2id langsung dengan parameter yang sama seperti aplikasi, supaya login publik `admin12345` / `staff12345` bisa dipakai.
- Batas login bawaan: 5 percobaan per menit per alamat IP. Alamat asli pengunjung dibaca dari `X-Real-IP` yang dipasang Caddy (`CLIENT_IP_HEADER=x-real-ip`).
- Surel (SMTP), Telegram, dan penyimpanan S3 sengaja tidak dipasang: formulir kontak, leasing, dan lamaran tetap tersimpan di database dan tampil di back office, tetapi tidak ada surel atau notifikasi yang dikirim. Unggahan (logo, poster, CV) disimpan di volume `uploads`.
- Pengunjung boleh mengubah data lewat login demo. Reset penuh: `docker compose down -v && docker compose up -d --build && ./create-demo-users.sh`.
- Perbarui kode: `cd /opt/demos/store1 && git pull && docker compose up -d --build` (migrasi berjalan otomatis).
- Cadangan dan pemulihan bawaan repo ada di `deploy/scripts/backup.sh`; `deploy/nginx/` dan `ufw-cloudflare.sh` tidak dipakai di sini karena Caddy yang berada di depan.
