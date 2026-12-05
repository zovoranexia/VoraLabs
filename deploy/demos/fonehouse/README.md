# Live demo: FoneHaus (shop2.vorakai.com)

Repo: <https://github.com/zovoranexia/FoneHouse> (monorepo pnpm: **web** Next.js 15 + **API** NestJS 11, Prisma, PostgreSQL, Redis;
toko ponsel & gadget untuk Timor-Leste dengan panel admin RBAC, 4 bahasa, 5 metode pembayaran).

Repo sudah punya `docker-compose.yml` lengkap, tetapi paket produksinya membawa **nginx + certbot** sendiri yang akan berebut port 80/443
dengan Caddy di VPS ini. Karena itu paket ini menambah:

| Berkas | Fungsi |
|---|---|
| `docker-compose.demo.yml` | mematikan nginx/certbot bawaan, membuka container `web` hanya di `127.0.0.1:3108`, dan memasang folder gambar katalog ke container `migrate` agar seed mengenali gambar produk dan hero |
| `Caddyfile.example` | blok Caddy untuk `shop2.vorakai.com` (+ izin tampil di viewer Vora Labs) |
| `create-demo-users.sh` | membuat akun demo `admin12345` / `user12345` |

Browser hanya bicara ke **satu alamat**: container web (Next.js) meneruskan `/api/*` dan `/uploads/*` ke container API sendiri, jadi API tidak perlu
port publik atau subdomain terpisah.

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://shop2.vorakai.com` | toko + `/admin/login` | 3108 (web) |
| (internal) | PostgreSQL / Redis | 15438 / 16388, hanya `127.0.0.1` |

## Langkah

1. **DNS**: A record `shop2` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik) dan berkas override

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/shop2 && cd /opt/demos/shop2
   git clone https://github.com/zovoranexia/FoneHouse.git .
   cp /opt/voralabs/deploy/demos/fonehouse/docker-compose.demo.yml .
   ```

3. **`.env`** (rahasia dibuat otomatis; kata sandi admin awal hanya sementara, nanti diganti skrip langkah 5)

   ```bash
   cat > .env <<EOF
   COMPOSE_FILE=docker-compose.yml:docker-compose.demo.yml
   COMPOSE_PROFILES=app
   APP_PORT=3108
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   POSTGRES_PORT=15438
   REDIS_PASSWORD=$(openssl rand -hex 16)
   REDIS_PORT=16388
   JWT_ACCESS_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   JWT_REFRESH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   PAYMENT_SECRETS_KEY=$(openssl rand -base64 32)
   WEB_URL=https://shop2.vorakai.com
   CORS_ORIGINS=https://shop2.vorakai.com
   NEXT_PUBLIC_SITE_URL=https://shop2.vorakai.com
   REQUIRE_EMAIL_VERIFICATION=false
   SEED_ADMIN_EMAIL=admin@fonehaus.demo
   SEED_ADMIN_PASSWORD=$(openssl rand -hex 12)
   SEED_SAMPLE_DATA_PROD=true
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan **hanya** `postgres`, `redis`, `migrate`, `api`, `web` (tanpa `nginx`/`certbot`).
   Jika `nginx` masih muncul, berkas override tidak terbaca: cek `COMPOSE_FILE` di `.env` dan versi `docker compose version` (butuh v2.24+).

   `REQUIRE_EMAIL_VERIFICATION=false` karena demo tidak mengirim email: pengunjung bisa mendaftar dan langsung masuk.
   `SEED_SAMPLE_DATA_PROD=true` mengisi katalog contoh (25 produk, kategori, merek, slide hero).

4. **Build dan jalankan** (beberapa menit dan banyak RAM, sekitar 3 GB untuk build web; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose run --rm migrate ./node_modules/.bin/prisma db seed
   docker compose ps
   curl -s http://127.0.0.1:3108/healthz
   ```

   `migrate` berjalan otomatis lebih dulu (menerapkan migrasi). Perintah `prisma db seed` mengisi peran RBAC, akun admin, metode pembayaran, pengaturan,
   zona pengiriman, dan katalog. Seed aman diulang dan tidak menimpa data yang diedit di admin.
   Semua service harus `healthy`/`running` (`web` baru sehat setelah `api` sehat).

   **Gambar produk/hero kosong?** Seed repo ini mengecek gambar di `apps/web/public/catalog`, folder yang tidak ada di image API. Berkas override di atas
   sudah memasangnya ke container `migrate`, tetapi seed **tidak menimpa** baris yang sudah ada. Jika Anda pernah menjalankan seed *sebelum* berkas override
   ini diperbarui, produk lama tetap tanpa gambar: reset datanya (lihat "Reset data demo" di bawah).

5. **Akun demo**

   ```bash
   cp /opt/voralabs/deploy/demos/fonehouse/create-demo-users.sh . && chmod +x create-demo-users.sh
   ./create-demo-users.sh
   ```

   | Email | Password | Peran | Dipakai di |
   |---|---|---|---|
   | `admin@fonehaus.demo` | `admin12345` | SUPER_ADMIN | `/admin/login` |
   | `user@fonehaus.demo` | `user12345` | CUSTOMER | `/login` (akun pelanggan) |

6. **Caddy**: tambahkan blok dari `Caddyfile.example` (pastikan belum ada: `grep -n "^shop2" /etc/caddy/Caddyfile` harus kosong):

   ```bash
   sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/fonehouse/Caddyfile.example >/dev/null
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://shop2.vorakai.com | grep -iE "^HTTP|x-frame-options|content-security-policy"
   ```

   Yang diharapkan: `HTTP/2 200` (atau 307), tidak ada `x-frame-options`, dan CSP memuat `frame-ancestors 'self' https://labs.vorakai.com`.

## Catatan

- Katalog contoh dibuat dari poster produk FoneHaus: hanya produk yang harganya tercetak di poster (4 ponsel Mintt dan 6 earphone JBL) yang berharga dan bisa dibeli;
  produk lain berstatus draf harga 0 sampai diisi di *Admin → Products*.
- Pembayaran adalah transfer bank/dompet (BNCTL, T-Pay, Mosan, bayar di kantor) dengan bukti yang diverifikasi staf, serta PayPal yang **tidak dikonfigurasi** (tanpa kunci PayPal, jangan dipakai untuk demo).
  Email tidak terkirim (SMTP kosong). Isinya muncul di log (`docker compose logs api`).
- Login admin dibatasi 5 percobaan gagal lalu terkunci 15 menit (`LOGIN_MAX_ATTEMPTS`/`LOGIN_LOCK_MINUTES`). Menjalankan ulang `./create-demo-users.sh` membuka kunci akun demo.
- Perbarui kode: `cd /opt/demos/shop2 && git pull && docker compose up -d --build`.
- Reset data demo: `docker compose down -v && docker compose up -d --build && docker compose run --rm migrate ./node_modules/.bin/prisma db seed && ./create-demo-users.sh`.
- Melihat siapa yang masuk sebagai admin: *Admin → Audit logs*.
