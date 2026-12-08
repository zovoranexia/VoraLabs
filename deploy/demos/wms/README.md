# Live demo: WMS Integrated (warehouse1.vorakai.com)

Repo: <https://github.com/zovoranexia/wms-webapps> (Next.js 16, React 19, TypeScript, Prisma 7, PostgreSQL 16, Redis + BullMQ, Auth.js v5;
sistem manajemen gudang: penerimaan, putaway, stok FIFO/FEFO, transfer, cycle count, pengeluaran dengan picking dan packing terverifikasi, RMA, Integration Hub
(outbox, webhook, DLQ), analitik, 5 peran, 4 bahasa).

Repo **tidak punya Dockerfile**, dan `docker-compose.yml`-nya hanya menyalakan PostgreSQL + Redis untuk pengembangan lokal. Kit ini membawa yang kurang
(disalin ke folder kloning, berkas compose bawaan repo **tidak ditimpa** supaya `git pull` tidak berbenturan):

| Berkas | Fungsi |
|---|---|
| `Dockerfile` | satu image untuk aplikasi web, worker Integration Hub, migrasi, dan skrip data demo |
| `docker-compose.demo.yml` | PostgreSQL + Redis + migrasi + aplikasi di `127.0.0.1:3111` + worker; dipilih lewat `COMPOSE_FILE` di `.env` |
| `.dockerignore` | menjaga konteks build tetap kecil |
| `create-demo-users.ts` + `create-demo-users.sh` | mengisi data demo (gudang, SKU, PO, stok, pesanan, pengiriman, RMA) dan mengatur password login publik |
| `Caddyfile.example` | blok Caddy untuk `warehouse1.vorakai.com` (+ izin tampil di viewer Vora Labs) |

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://warehouse1.vorakai.com` | aplikasi back office (login di `/login`) | 3111 |
| (internal) | PostgreSQL, Redis, worker | tidak dipublikasikan |

## Langkah

1. **DNS**: A record `warehouse1` → IP VPS (sudah dibuat).
2. **Ambil kode** (repo publik) dan salin berkas kit

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/warehouse1 && cd /opt/demos/warehouse1
   git clone https://github.com/zovoranexia/wms-webapps.git .
   K=/opt/voralabs/deploy/demos/wms
   cp $K/Dockerfile $K/docker-compose.demo.yml $K/.dockerignore $K/create-demo-users.ts $K/create-demo-users.sh .
   chmod +x create-demo-users.sh
   ```

3. **`.env`** (rahasia dibuat otomatis; Compose membaca berkas bernama `.env`)

   ```bash
   cat > .env <<EOF
   COMPOSE_FILE=docker-compose.demo.yml
   APP_PORT=3111
   NEXT_PUBLIC_APP_URL=https://warehouse1.vorakai.com
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   REDIS_PASSWORD=$(openssl rand -hex 16)
   AUTH_SECRET=$(openssl rand -base64 32)
   ENCRYPTION_KEY=$(openssl rand -base64 32)
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan `db`, `redis`, `migrate`, `worker`, `app`.
   `ENCRYPTION_KEY` mengenkripsi rahasia penandatangan webhook di database: setelah dibuat, jangan diganti. Mengganti `AUTH_SECRET` hanya membuat semua pengguna keluar.

4. **Build dan jalankan** (beberapa menit dan banyak RAM, heap Node hingga 3 GB; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose ps
   curl -s http://127.0.0.1:3111/api/health
   ```

   `migrate` berjalan otomatis lebih dulu (tabel, trigger, dan batasan database), lalu `app` dan `worker` start. `/api/health` harus menjawab `"status":"ok"`
   (`degraded` berarti Redis atau worker belum siap; tunggu satu menit lalu ulangi).

5. **Data demo dan akun**

   ```bash
   ./create-demo-users.sh
   ```

   Skrip mengisi 2 gudang, SKU, bin, PO, stok, pesanan, pengiriman, RMA, dan cycle count contoh, lalu mengatur password:

   | Email | Password | Peran |
   |---|---|---|
   | `admin@wms.local` | `admin12345` | SUPER_ADMIN |
   | `manager@wms.local` | `staff12345` | WAREHOUSE_MANAGER |
   | `controller@wms.local` | `staff12345` | INVENTORY_CONTROLLER |
   | `operator1@wms.local`, `operator2@`, `operator3@` | `staff12345` | OPERATOR (layar pemindai) |
   | `auditor@wms.local` | `staff12345` | FINANCE_AUDITOR |

   Seed juga mencetak beberapa **API key demo satu kali saja** (hanya hash-nya yang disimpan); salin dari keluaran skrip bila ingin mencoba REST API.
   Skrip aman diulang: data demo hanya dibuat di database yang masih kosong, ulangan hanya mengatur ulang password dan membuka kunci akun.

6. **Caddy**: periksa dulu bahwa blok belum ada (dua salinan membuat Caddy menolak seluruh berkas), lalu tambahkan:

   ```bash
   if grep -q "^warehouse1.vorakai.com" /etc/caddy/Caddyfile; then echo "SUDAH ADA - jangan ditambah lagi"; else sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/wms/Caddyfile.example >/dev/null; fi
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://warehouse1.vorakai.com | grep -iE "^HTTP|content-security-policy|x-frame-options"
   ```

   Yang diharapkan: `HTTP/2 307` (alihan ke `/login`) atau `200`, tidak ada `x-frame-options`, dan CSP berisi `frame-ancestors 'self' https://labs.vorakai.com`.
   Jika blok sudah ada dari percobaan sebelumnya, pastikan isinya `reverse_proxy 127.0.0.1:3111`. Sertifikat Let's Encrypt baru terbit setelah blok Caddy aktif.

## Catatan

- **Mengapa seed berjalan di jaringan database:** seed repo ini menganggap database di host selain `localhost` (atau `NODE_ENV=production`) sebagai database *sungguhan*, lalu menolak membuat data demo dan password bersama. Layanan `tools` memakai
  `network_mode: service:db` sehingga seed melihat database di `localhost`. Ini disengaja untuk demo; jangan dipakai untuk produksi sungguhan.
- Login dikunci 15 menit setelah 5 password salah berturut-turut (per akun); menjalankan ulang `./create-demo-users.sh` membukanya.
- Integrasi keluar (webhook ke ERP/marketplace) hanya berisi contoh dari seed: tidak ada layanan luar yang dihubungi, dan alamat jaringan privat diblokir (`WEBHOOK_ALLOW_PRIVATE_NETWORKS=false`).
- Waktu disimpan dalam UTC dan ditampilkan dalam Asia/Dili; mata uang USD. Bahasa diganti dari dalam aplikasi (cookie), bukan lewat awalan URL.
- Perbarui kode: `cd /opt/demos/warehouse1 && git pull && docker compose up -d --build` (migrasi berjalan otomatis).
- Reset data demo: `docker compose down -v && docker compose up -d --build && ./create-demo-users.sh`.
- Panduan pengguna bawaan repo ada di `docs/WMS-Integrated-User-Guide.pdf`.
