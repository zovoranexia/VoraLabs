# Live demo: Lorosa'e Express (travel1.vorakai.com)

Repo: <https://github.com/zovoranexia/lorosae-express> (pnpm monorepo: NestJS API, Next.js customer site, Next.js back-office, PostgreSQL + PostGIS, Redis, S3).
Repo ini tidak punya Dockerfile untuk aplikasinya, jadi paket ini menambahkannya **tanpa mengubah repo**.

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://travel1.vorakai.com` | situs pelanggan (ditampilkan di viewer Vora Labs) | 3104 |
| `https://travel1-api.vorakai.com` | API (dipanggil langsung oleh browser pengunjung) | 3106 |
| `https://travel1-admin.vorakai.com` | back-office staf | 3105 |

Aplikasi Conductor (PWA kru) **tidak** disertakan: ia butuh pengaturan host tambahan dan tidak diperlukan untuk demo.

## Langkah

1. **DNS** — tiga A record ke IP VPS: `travel1` (sudah ada), `travel1-api`, `travel1-admin`.
2. **Cek kapasitas VPS** — stack ini sekitar 6 container dan build-nya berat: `free -h` (disarankan ≥ 4 GB RAM + swap) dan `df -h /` (≥ 8 GB kosong).
3. **Ambil kode dan paket ini**

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/travel1 && cd /opt/demos/travel1
   git clone https://github.com/zovoranexia/lorosae-express.git src
   cp /opt/voralabs/deploy/demos/lorosae-express/{docker-compose.yml,.env.example,create-demo-users.sh,Caddyfile.example} .
   cp /opt/voralabs/deploy/demos/lorosae-express/Dockerfile src/Dockerfile.demo
   chmod +x create-demo-users.sh
   ```

4. **`.env`** (rahasia dibuat otomatis)

   ```bash
   cp .env.example .env
   # kata sandi database: hex (aman di dalam URL koneksi)
   sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 16)|" .env
   # empat kunci aplikasi: base64 32 byte (huruf `|` tidak muncul di base64, jadi aman sebagai pemisah sed)
   for v in PII_ENCRYPTION_KEY TICKET_SIGNING_KEY PII_BLIND_INDEX_KEY STAFF_TOKEN_KEY; do
     sed -i "s|^$v=.*|$v=$(openssl rand -base64 32)|" .env
   done
   grep -c '=$' .env   # harus 0 (tidak ada nilai kosong)
   ```

5. **Build dan jalankan** (build memakan beberapa menit dan banyak RAM; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose build api
   docker compose up -d
   docker compose ps
   curl -s http://127.0.0.1:3106/ | head -c 200
   ```

6. **Akun demo back-office** (setelah API jalan sekali)

   ```bash
   ./create-demo-users.sh
   ```

   | Email | Password | Peran |
   |---|---|---|
   | `admin@lorosae.test` | `admin12345` | SUPER_ADMIN |
   | `user@lorosae.test` | `user12345` | AGENT (loket) |

7. **Caddy** — salin tiga blok dari `Caddyfile.example` ke akhir `/etc/caddy/Caddyfile` (`sudo tee -a`), lalu
   `sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy`.

## Catatan

- Mode **production**: kunci enkripsi wajib (dibuat di langkah 4), dan akun dev `*@lorosae.test` bawaan repo tidak dibuat otomatis — karena itu ada `create-demo-users.sh`.
- Pembayaran adalah **simulator** (tidak ada uang bergerak). Email/WhatsApp tidak terkirim (SMTP/Twilio tidak diatur): pesan menunggu di outbox.
- Foto paspor tersimpan di S3Mock di dalam stack; tautan pratinjau foto di back-office memakai alamat internal, jadi **tidak bisa dibuka dari browser**. Unggahan dan alur pemesanan tetap berfungsi.
- Perbarui kode: `cd src && git pull && cd .. && docker compose build api && docker compose up -d`.
- Reset data demo: `docker compose down -v && docker compose up -d && ./create-demo-users.sh`.
