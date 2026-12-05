# Live demo: Aura Dili (shop1.vorakai.com)

Repo: <https://github.com/zovoranexia/AuraDili> (Next.js 16, Prisma, PostgreSQL; toko fashion untuk Dili dengan panel admin RBAC, 4 bahasa, pembayaran Timor-Leste).
Repo sudah punya `Dockerfile` dan `docker-compose.yml` (aplikasi + PostgreSQL), jadi **tidak perlu berkas override**. Paket ini hanya menambah blok Caddy
(agar demo boleh ditampilkan di viewer Vora Labs) dan skrip akun demo.

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://shop1.vorakai.com` | toko + `/admin/login` | 3107 |

## Langkah

1. **DNS** — A record `shop1` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik)

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/shop1 && cd /opt/demos/shop1
   git clone https://github.com/zovoranexia/AuraDili.git .
   ```

3. **`.env`** (rahasia dibuat otomatis; kata sandi admin awal hanya sementara, nanti diganti skrip langkah 5)

   ```bash
   cat > .env <<EOF
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   AUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   APP_URL=https://shop1.vorakai.com
   APP_PORT=3107
   TRUST_PROXY=1
   SEED_ADMIN_EMAIL=admin@auradili.local
   SEED_ADMIN_PASSWORD=$(openssl rand -hex 12)
   EOF
   chmod 600 .env
   ```

4. **Build dan jalankan** (beberapa menit dan banyak RAM; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose logs --tail=20 app
   curl -s http://127.0.0.1:3107/api/health
   ```

   Log harus memuat `applying database migrations`, `seeding reference data`, dan `starting Aura Dili`.
   Jika `npm ci` gagal dengan `Missing: ... from lock file`, bangun ulang dengan Node lebih baru tanpa mengubah berkas:
   `NODE_IMAGE=node:24-alpine docker compose up -d --build`.

5. **Akun demo**

   ```bash
   cp /opt/voralabs/deploy/demos/auradili/create-demo-users.sh . && chmod +x create-demo-users.sh
   ./create-demo-users.sh
   ```

   | Email | Password | Peran | Dipakai di |
   |---|---|---|---|
   | `admin@auradili.local` | `admin12345` | SUPER_ADMIN | `/admin/login` |
   | `user@auradili.local` | `user12345` | CUSTOMER | `/login` (akun pelanggan) |

6. **Caddy** — tambahkan blok dari `Caddyfile.example` (pastikan belum ada: `grep -n "^shop1" /etc/caddy/Caddyfile` harus kosong):

   ```bash
   sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/auradili/Caddyfile.example >/dev/null
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://shop1.vorakai.com | grep -iE "^HTTP|x-frame-options|content-security-policy"
   ```

   Yang diharapkan: `HTTP/2 200` (atau 307), tidak ada `x-frame-options`, dan CSP memuat `frame-ancestors 'self' https://labs.vorakai.com`.

## Catatan

- Mode **production**: akun demo bawaan repo (`SEED_DEMO_STAFF`) tidak dibuat; karena itu ada `create-demo-users.sh`. Seed katalog (6 kategori, 8 produk, kupon `WELCOME10`) ikut terisi karena `SEED_CATALOG=1`.
- Pembayaran adalah transfer bank/dompet dengan **unggah bukti** yang diverifikasi staf (tidak ada gateway nyata). Email tidak terkirim (SMTP kosong): isinya muncul di log (`docker compose logs app`).
- Pratinjau bukti pembayaran di admin memakai bingkai internal yang mengizinkan hanya asalnya sendiri; di dalam viewer Vora Labs pratinjau itu bisa diblokir — buka demo di tab baru untuk fitur tersebut.
- Perbarui kode: `cd /opt/demos/shop1 && git pull && docker compose up -d --build`.
- Reset data demo: `docker compose down -v && docker compose up -d && ./create-demo-users.sh`.
