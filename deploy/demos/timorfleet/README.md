# Live demo: Timor Fleet (car1.vorakai.com)

Repo: <https://github.com/voracode/timor-fleet> (Next.js 16, React 19, TypeScript, Prisma 7, PostgreSQL, Redis; sistem informasi rental mobil untuk Timor-Leste:
ketersediaan berdasarkan waktu Dili, anti pemesanan ganda lewat constraint PostgreSQL, Stripe / transfer bank / tunai, unggah KYC, back office `/admin`, aplikasi pengemudi `/driver`, 4 bahasa).

Repo **tidak punya Dockerfile maupun docker-compose**, jadi kit ini membawanya (disalin ke folder kloning):

| Berkas | Fungsi |
|---|---|
| `Dockerfile` | membangun satu image yang dipakai untuk aplikasi, migrasi, dan skrip data demo |
| `docker-compose.yml` | PostgreSQL + Redis (wajib di produksi) + migrasi + aplikasi di `127.0.0.1:3110` + penjadwal 1 menit (melepas pemesanan yang tak dibayar) |
| `.dockerignore` | menjaga konteks build tetap kecil |
| `create-demo-users.ts` + `create-demo-users.sh` | mengisi armada contoh, data demo, dan dua login publik |
| `Caddyfile.example` | blok Caddy untuk `car1.vorakai.com` (+ izin tampil di viewer Vora Labs) |

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://car1.vorakai.com` | situs pelanggan + `/login` → `/account`; staf → `/admin`; pengemudi → `/driver` | 3110 |
| (internal) | PostgreSQL, Redis, penjadwal | tidak dipublikasikan |

## Langkah

1. **DNS**: A record `car1` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik) dan salin berkas kit

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/car1 && cd /opt/demos/car1
   git clone https://github.com/voracode/timor-fleet.git .
   K=/opt/voralabs/deploy/demos/timorfleet
   cp $K/Dockerfile $K/docker-compose.yml $K/.dockerignore $K/create-demo-users.ts $K/create-demo-users.sh .
   chmod +x create-demo-users.sh
   ```

3. **`.env`** (rahasia dibuat otomatis; Compose membaca berkas bernama `.env`)

   ```bash
   cat > .env <<EOF
   APP_PORT=3110
   NEXT_PUBLIC_APP_URL=https://car1.vorakai.com
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   REDIS_PASSWORD=$(openssl rand -hex 16)
   AUTH_SECRET=$(openssl rand -base64 48 | tr -d '\n')
   NIK_HASH_PEPPER=$(openssl rand -hex 16)
   CRON_SECRET=$(openssl rand -hex 16)
   BANK_ACCOUNT_INFO=Akun demo: tidak ada rekening sungguhan, jangan transfer apa pun.
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan `db`, `redis`, `migrate`, `app`, `scheduler`.
   `NIK_HASH_PEPPER` dipakai untuk hash nomor identitas pelanggan: setelah dibuat, jangan diganti (hash lama tidak cocok lagi).

4. **Build dan jalankan** (beberapa menit dan banyak RAM, heap Node hingga 3 GB; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose ps
   curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3110/
   ```

   `migrate` berjalan otomatis lebih dulu (membuat tabel dan constraint anti pemesanan ganda), lalu `app` start. Perintah `curl` harus menampilkan `200`.

5. **Data demo dan akun**

   ```bash
   ./create-demo-users.sh
   ```

   Skrip mengisi 8 kendaraan contoh (lengkap dengan foto), pemesanan di setiap status (supaya dasbor, timeline, dan laporan tidak kosong), lalu membuat dua login publik:

   | Email | Password | Peran | Dipakai di |
   |---|---|---|---|
   | `admin@timorfleet.demo` | `admin12345` | OWNER | `/login` → `/admin` (termasuk Reports keuangan) |
   | `user@timorfleet.demo` | `user12345` | CUSTOMER | `/login` → `/account` (pelanggan dengan pemesanan) |

   Akun demo bawaan repo lainnya ikut dibuat dengan password `TimorFleet#2026`: `admin@timorfleet.test` (ADMIN), `driver@timorfleet.test` (DRIVER, buka `/driver`), dan `joao@timorfleet.test` (CUSTOMER).
   Skrip aman diulang: hanya mengatur ulang dua password di atas.

6. **Caddy**: periksa dulu bahwa blok belum ada (dua salinan membuat Caddy menolak seluruh berkas), lalu tambahkan:

   ```bash
   if grep -q "^car1.vorakai.com" /etc/caddy/Caddyfile; then echo "SUDAH ADA - jangan ditambah lagi"; else sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/timorfleet/Caddyfile.example >/dev/null; fi
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://car1.vorakai.com | grep -iE "^HTTP|content-security-policy"
   ```

   Yang diharapkan: `HTTP/2 200` (atau 307) dan CSP berisi `frame-ancestors 'self' https://labs.vorakai.com`.
   Jika blok sudah ada dari percobaan sebelumnya, pastikan isinya `reverse_proxy 127.0.0.1:3110`. Sertifikat Let's Encrypt baru terbit setelah blok Caddy aktif.

## Catatan

- **Pembayaran dan unggah:** Stripe dan penyimpanan S3 sengaja tidak dipasang. Pilihan kartu tampil "tidak tersedia", sedangkan transfer bank menampilkan `BANK_ACCOUNT_INFO`, dan tunai dicatat oleh staf.
  Unggah KYC (KTP/SIM) dan bukti transfer menjawab "storage not configured" karena butuh penyimpanan S3 (isi `S3_*` dan `STRIPE_*` di `.env`, lalu `docker compose up -d`). Foto KYC contoh di dasbor staf tidak bisa dibuka karena alasan yang sama.
- Pemesanan baru menahan kendaraan 15 menit (`BOOKING_HOLD_MINUTES`); penjadwal melepas yang kedaluwarsa tiap menit.
- Foto kendaraan memakai lisensi bebas Wikimedia Commons (kredit ada di `public/vehicles/ATTRIBUTION.md`); kredit CC BY-SA ditampilkan oleh aplikasi.
- Perbarui kode: `cd /opt/demos/car1 && git pull && docker compose up -d --build`.
- Reset data demo: `docker compose down -v && docker compose up -d --build && ./create-demo-users.sh`.
