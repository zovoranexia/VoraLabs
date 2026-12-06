# Live demo: Timor Marina Square (hotel1.vorakai.com)

Repo: <https://github.com/zovoranexia/hotel-01> (Next.js 15, React 19, Prisma 6, PostgreSQL 16, Redis, Auth.js RBAC;
reservasi hotel, apartemen servis/hunian, ruko dan kantor Grade-A untuk kompleks menara kembar Lecidere, Dili; backoffice `/admin`; 13 bahasa).

Repo sudah punya `docker-compose.prod.yml` lengkap, tetapi paket produksinya membawa **nginx** sendiri yang akan berebut port 80/443 dengan Caddy di VPS ini.
Karena itu paket ini menambah:

| Berkas | Fungsi |
|---|---|
| `docker-compose.demo.yml` | mematikan nginx bawaan dan membuka container `app` hanya di `127.0.0.1:3109` |
| `Caddyfile.example` | blok Caddy untuk `hotel1.vorakai.com` (+ izin tampil di viewer Vora Labs) |
| `create-demo-users.sh` | membuat akun demo `admin12345` / `user12345` |

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://hotel1.vorakai.com` | situs publik + `/login` (tamu dan staf) → `/admin` untuk staf | 3109 (app) |
| (internal) | PostgreSQL, Redis, scheduler | tidak dipublikasikan |

## Langkah

1. **DNS**: A record `hotel1` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik) dan berkas override

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/hotel1 && cd /opt/demos/hotel1
   git clone https://github.com/zovoranexia/hotel-01.git .
   cp /opt/voralabs/deploy/demos/hotel01/docker-compose.demo.yml .
   ```

3. **`.env`** (rahasia dibuat otomatis; Compose membaca berkas bernama `.env`, bukan `.env.production`)

   ```bash
   cat > .env <<EOF
   COMPOSE_FILE=docker-compose.prod.yml:docker-compose.demo.yml
   APP_PORT=3109
   NEXT_PUBLIC_SITE_URL=https://hotel1.vorakai.com
   NEXT_PUBLIC_DEMO_MODE=true
   SERVER_NAME=hotel1.vorakai.com
   POSTGRES_USER=tms
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   POSTGRES_DB=timor_marina_square
   REDIS_PASSWORD=$(openssl rand -hex 16)
   AUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   CRON_SECRET=$(openssl rand -hex 16)
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan `db`, `migrate`, `redis`, `app`, `scheduler` (tanpa `nginx`).
   Jika `nginx` masih muncul, berkas override tidak terbaca: cek `COMPOSE_FILE` di `.env` dan `docker compose version` (butuh v2.24+).

   `NEXT_PUBLIC_DEMO_MODE=true` memasang label "AI image · demo" pada foto dan pita demo (nilai ini ditanam saat build).
   Stripe, SMTP, dan penyimpanan S3 sengaja dikosongkan (lihat Catatan).

4. **Build dan jalankan** (beberapa menit dan banyak RAM: build Next.js memakai heap hingga 4 GB; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose ps
   curl -s http://127.0.0.1:3109/api/health
   ```

   `migrate` berjalan otomatis lebih dulu (menerapkan migrasi database), lalu `app` start. Semua service harus `healthy`/`running`.
   Log `app` boleh memuat peringatan `[config] warning` untuk Stripe, SMTP, dan penyimpanan objek: itu wajar untuk demo.

5. **Data contoh dan akun demo**

   ```bash
   SEED_ADMIN_EMAIL=admin@timormarina.demo docker compose run --rm -e SEED_ADMIN_EMAIL tools npx tsx prisma/seed.ts
   cp /opt/voralabs/deploy/demos/hotel01/create-demo-users.sh . && chmod +x create-demo-users.sh
   ./create-demo-users.sh
   ```

   Seed mengisi kamar, tarif, apartemen, ruko, dan kantor contoh, serta membuat admin dengan password acak yang langsung diganti oleh skrip. Seed aman diulang.

   | Email | Password | Peran | Dipakai di |
   |---|---|---|---|
   | `admin@timormarina.demo` | `admin12345` | SUPER_ADMIN | `/login` → otomatis ke `/admin` |
   | `user@timormarina.demo` | `user12345` | GUEST | `/login` → `/account` (pemesanan tamu) |

6. **Caddy**: tambahkan blok dari `Caddyfile.example` (pastikan belum ada: `grep -n "^hotel1" /etc/caddy/Caddyfile` harus kosong):

   ```bash
   sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/hotel01/Caddyfile.example >/dev/null
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://hotel1.vorakai.com | grep -iE "^HTTP|x-frame-options|content-security-policy"
   ```

   Yang diharapkan: `HTTP/2 200` (atau 307), tidak ada `x-frame-options`, dan CSP berisi `frame-ancestors 'self' https://labs.vorakai.com`.
   Sertifikat Let's Encrypt baru terbit setelah blok Caddy aktif, jadi HTTPS baru bisa dibuka setelah langkah ini.

## Catatan

- **Pembayaran:** Stripe tidak dikonfigurasi, jadi pembayaran kartu menampilkan "belum tersedia"; transfer bank berjalan tetapi **unggah bukti transfer butuh penyimpanan S3** yang tidak dipasang di demo (peringatan `Object storage is not configured`).
  Email tidak terkirim (SMTP kosong). Untuk mencoba semuanya, isi `STRIPE_*`, `S3_*`, dan `SMTP_*` di `.env` lalu `docker compose up -d --build`.
- Login dibatasi 8 percobaan per email per 10 menit (pembatas ada di Redis). Jika terkunci, tunggu 10 menit.
- Jam dan tanggal memakai waktu Dili (UTC+9); uang disimpan dalam sen USD.
- Perbarui kode: `cd /opt/demos/hotel1 && git pull && docker compose up -d --build`.
- Reset data demo: `docker compose down -v && docker compose up -d --build`, lalu ulangi langkah 5.
- Daftar akun staf dan peran: *Admin → Staff & roles*; jejak aktivitas: *Admin → Audit log*.
