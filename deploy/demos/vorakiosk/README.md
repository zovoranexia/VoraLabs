# Live demo: Vora Kiosk (kiosk1.vorakai.com)

Repo: <https://github.com/voracode/vorakiosk> (Go 1.24, PostgreSQL 17, Redis 8, Next.js 14; agen desa menjual token listrik prabayar EDTL untuk pembeli tunai, dan setiap dolar tercatat di buku besar *double-entry*:
situs publik, **Back Office** staf `/back-office` (Live NOC, transaksi, *manual review*, treasury dengan *maker/checker*, rekonsiliasi, agen dan perangkat, log audit berantai hash) dan **Web POS** agen `/pos` (4 bahasa, PIN agen, setiap permintaan ditandatangani kunci perangkat)).

`docker-compose.yml` bawaan repo adalah tumpukan **pengembangan** (situs terbuka di `0.0.0.0:3000`, password database tetap, rahasia bawaan), jadi tidak dipakai. Kit ini membawa penggantinya tanpa mengubah berkas repo, sehingga `git pull` tidak pernah berbenturan:

| Berkas | Fungsi |
|---|---|
| `docker-compose.demo.yml` | PostgreSQL 17, Redis 8, simulator EDTL, migrasi, API agen, back office, worker, dan situs Next.js; semua port hanya di `127.0.0.1`. Dipilih lewat `COMPOSE_FILE` di `.env` |
| `create-demo-users.sh` | menjalankan seed bawaan repo (`vkctl seed-dev`): 7 staf, 5 agen, saldo awal |
| `reset-demo.sh` | menghapus database demo dan mengisinya lagi (dijalankan cron setiap malam) |
| `demo-access.html` | halaman publik `/demo-access`: daftar login demo beserta **kode authenticator yang berjalan**, langkah mendaftarkan Web POS, dan nomor meter uji |
| `Caddyfile.example` | blok Caddy untuk `kiosk1.vorakai.com` (+ izin tampil di viewer Vora Labs) |

| Alamat | Isi | Port lokal |
|---|---|---|
| `https://kiosk1.vorakai.com` | situs publik, `/back-office` (login di `/back-office/login`), `/pos` | 3113 (Next.js) |
| `https://kiosk1.vorakai.com/api/bo/*` | layanan back office (Go), diarahkan langsung oleh Caddy | 3114 |
| `https://kiosk1.vorakai.com/api/agent/*` | API agen (Go), diarahkan langsung oleh Caddy | 3115 |
| `https://kiosk1.vorakai.com/demo-access` | halaman login demo (berkas statis, dilayani Caddy) | — |
| (internal) | PostgreSQL, Redis, simulator EDTL, worker | tidak dipublikasikan |

### Mengapa mode development

Dengan `VK_ENV=production` layanan menolak start tanpa sertifikat mTLS EDTL yang asli, dan demo publik memang tidak boleh terhubung ke EDTL sungguhan. Mode development mengirim setiap pembayaran ke **simulator EDTL** bawaan repo (`edtl-sim`), jadi tidak ada uang atau token sungguhan. Rahasia yang dalam mode development akan memakai nilai bawaan (kunci back office, *keyring* token, HMAC EDTL) diisi dari `.env`. Log tetap menulis `running in development mode: built-in development keys are in use`: pesan itu selalu muncul di mode development, nilai dari `.env` tetap dipakai.

### Mengapa ada halaman `/demo-access`

Vora Kiosk **selalu** meminta kode authenticator (TOTP) saat staf masuk, dan sekali lagi sebelum menampilkan token, menyetujui, atau mengubah pengaturan. Seed bawaan repo memberi setiap staf password dan *seed* TOTP yang **tetap** (sudah tercantum di repo publik), jadi halaman ini menghitung kodenya di browser pengunjung (SHA-1, 6 digit, 30 detik) dan tidak mengirim apa pun ke server. Kode yang sama dipakai bersama oleh semua pengunjung; satu kode hanya bisa dipakai sekali per akun, karena itu halaman juga menampilkan **kode berikutnya** (diterima langsung).

## Langkah

1. **DNS**: A record `kiosk1` → IP VPS (sudah dibuat, mengarah ke `148.72.247.159`).
2. **Ambil kode** (repo publik) dan salin berkas kit

   ```bash
   sudo install -d -o deploy -g deploy /opt/demos/kiosk1 && cd /opt/demos/kiosk1
   git clone https://github.com/voracode/vorakiosk.git .
   K=/opt/voralabs/deploy/demos/vorakiosk
   cp $K/docker-compose.demo.yml $K/create-demo-users.sh $K/reset-demo.sh .
   chmod +x create-demo-users.sh reset-demo.sh
   ```

3. **`.env`** (rahasia dibuat otomatis; Compose membaca berkas bernama `.env`)

   ```bash
   cat > .env <<EOF
   COMPOSE_FILE=docker-compose.demo.yml
   POSTGRES_PASSWORD=$(openssl rand -hex 16)
   VK_BO_SECRET_KEY=$(openssl rand -base64 32)
   VK_TOKEN_KEYRING=demo-1:$(openssl rand -base64 32)
   VK_TOKEN_ACTIVE_KEY=demo-1
   VK_EDTL_HMAC_SECRET=$(openssl rand -hex 32)
   EOF
   chmod 600 .env
   docker compose config --services
   ```

   Perintah terakhir harus menampilkan `postgres`, `migrate`, `redis`, `edtl-sim`, `api`, `backoffice`, `worker`, `web` (urutannya boleh berbeda).
   Mengganti `VK_BO_SECRET_KEY` membuat kode authenticator yang tersimpan tidak terbaca lagi: setelah menggantinya, jalankan `./reset-demo.sh`.

4. **Build dan jalankan** (beberapa menit dan banyak RAM; jangan membangun proyek lain bersamaan)

   ```bash
   docker compose up -d --build
   docker compose ps
   curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3113/
   ```

   Bila RAM VPS sempit, build image di mesin lain lalu kirim (`docker save vorakioskdemo-backend vorakioskdemo-web -o vk.tar`, salin, `docker load -i vk.tar`) dan jalankan `docker compose up -d` tanpa `--build`; begitulah pemasangan pertama di `kiosk1` dilakukan.

   `migrate` berjalan lebih dulu (tabel, *trigger*, dan invarian buku besar), lalu layanan lain start. Situs harus menjawab `200`.
   Satu image backend dipakai bersama oleh semua layanan Go, jadi Compose menampilkan `Built` beberapa kali untuk image yang sama.

5. **Data contoh dan akun**

   ```bash
   ./create-demo-users.sh
   ```

   Skrip menjalankan seed bawaan repo (`vkctl seed-dev`): modal awal, *prefund* EDTL USD 50.000 (simulasi), 5 agen dengan *float* awal, dan 7 staf. Login publik:

   | Akun | Kredensial | Peran |
   |---|---|---|
   | `aadmin` | password `vorakiosk-dev-2026` + kode di `/demo-access` | admin (staf, pengaturan; tidak bisa memindahkan uang) |
   | `sadmin` | sama | admin, reviewer |
   | `lbelo` | sama | operator NOC, reviewer |
   | `mguterres` | sama | approver, treasury checker, rekonsiliasi |
   | `adasilva` | sama | treasury maker, rekonsiliasi |
   | `itilman`, `jsoares` | sama | helpdesk (agen, mendaftarkan Web POS) |
   | agen `MA-DIL-0001`, `SA-DIL-0001`, `SA-DIL-0002`, `MA-BAU-0001`, `SA-BAU-0001` | PIN `246810` | Web POS |

   Skrip aman diulang (seed tidak melakukan apa pun bila agen sudah ada), tetapi **tidak** memulihkan perubahan pengunjung. Untuk itu ada `reset-demo.sh` (langkah 7).

6. **Halaman `/demo-access` dan Caddy**: salin halamannya ke folder yang dibaca Caddy, periksa dulu bahwa blok belum ada (dua salinan membuat Caddy menolak seluruh berkas), lalu tambahkan:

   ```bash
   install -d /opt/demos/kiosk1/demo-access
   cp /opt/voralabs/deploy/demos/vorakiosk/demo-access.html /opt/demos/kiosk1/demo-access/index.html
   if grep -q "^kiosk1.vorakai.com" /etc/caddy/Caddyfile; then echo "SUDAH ADA - jangan ditambah lagi"; else sudo tee -a /etc/caddy/Caddyfile < /opt/voralabs/deploy/demos/vorakiosk/Caddyfile.example >/dev/null; fi
   sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   curl -sI https://kiosk1.vorakai.com | grep -iE "^HTTP|content-security-policy|x-frame-options"
   curl -s -o /dev/null -w "%{http_code}\n" https://kiosk1.vorakai.com/demo-access
   ```

   Yang diharapkan: `HTTP/2 200`, tidak ada `x-frame-options`, CSP berisi `frame-ancestors 'self' https://labs.vorakai.com`, dan `/demo-access` menjawab `200`.
   Jika blok sudah ada dari percobaan sebelumnya, pastikan isinya mengarah ke port 3113, 3114, dan 3115. Sertifikat Let's Encrypt baru terbit setelah blok Caddy aktif.
   Pengguna `caddy` harus bisa membaca `/opt/demos/kiosk1/demo-access/index.html` (izin bawaan `755`/`644` sudah cukup; `.env` di folder induk tetap `600` dan tidak pernah dilayani).

7. **Reset otomatis setiap malam** (akun dipakai bersama, jadi pengunjung bisa mengganti password, mendaftar ulang authenticator, atau mengunci akun):

   ```bash
   ( crontab -l 2>/dev/null | grep -v kiosk1/reset-demo.sh; echo "30 3 * * * /opt/demos/kiosk1/reset-demo.sh >> /opt/demos/kiosk1/reset.log 2>&1" ) | crontab -
   ```

   Jam VPS memakai `Asia/Dili` (`timedatectl show -p Timezone --value`), jadi `30 3 * * *` = 03.30 waktu Dili. Jika jam server UTC, pakai `30 18 * * *`. Reset menghapus **hanya** kontainer dan volume proyek Compose `vorakioskdemo`, lalu mengisi data lagi; image tidak di-build ulang. Halaman `/demo-access` sudah memberi tahu pengunjung bahwa demo direset setiap malam.

## Uji coba (sudah dijalankan di mesin pengembangan)

Kit ini sudah diuji ujung-ke-ujung dengan Docker dan Caddy sungguhan di depannya (alamat lokal, bukan `kiosk1`): build, migrasi, seed, kode di `/demo-access` sama dengan `vkctl totp`, login `itilman` dengan kode tersebut, Live NOC menyala (stream lewat Caddy), Web POS didaftarkan dari *Agents → SA-DIL-0001 → Devices → Register Web POS* dengan check code yang cocok, penjualan USD 5 ke meter `14123456780` menghasilkan token dan saldo agen turun dari USD 300 ke USD 295, `/api/bo/metrics` dan `/api/agent/readyz` menjawab 404, `X-Frame-Options` hilang dan CSP `frame-ancestors` terpasang, serta reset mengembalikan database ke 5 agen, 7 staf, dan 0 perangkat.

Di VPS, ulangi pemeriksaan itu lewat `https://kiosk1.vorakai.com`.

## Catatan

- **Web POS per browser**: kunci penandatangan dibuat di browser dan tidak bisa diekspor, jadi setiap pengunjung mendaftarkan browsernya sendiri lewat akun helpdesk. Langkahnya ada di `/demo-access`. POS terbuka dalam bahasa Tetun; setelah terpasang, bahasa diganti di *Konfigurasaun → Lian*.
- **Nomor meter uji**: minimal 11 digit; dua digit terakhir memilih skenario simulator (`51` ditolak, `68` tertunda lalu berhasil, `69` berakhir di *manual review*, `25` pembayaran hilang, `99` jawaban terlambat, `77` tanda tangan palsu, `14` meter tidak valid, `91` EDTL tidak tersedia). Daftar lengkapnya ada di `/demo-access` dan `backend/internal/edtl/sim.go`.
- **Batas percobaan bawaan**: PIN agen terkunci setelah 5 kali salah; login staf juga terkunci setelah beberapa kali salah. Alamat asli pengunjung sampai ke layanan karena Caddy menimpa `X-Forwarded-For`, dan layanan hanya memercayainya dari alamat privat (`VK_TRUSTED_PROXIES`).
- **Tidak ada SMS, USSD, surel, atau bank sungguhan.** Rilis repo ini baru punya kanal Web POS; pernyataan rekening bank untuk rekonsiliasi bisa diunggah manual (maks. 20 MB).
- Reset penuh kapan saja: `./reset-demo.sh`.
- Perbarui kode: `cd /opt/demos/kiosk1 && git pull && docker compose up -d --build` (migrasi berjalan otomatis). Jika repo mengubah seed atau skema secara besar, lanjutkan dengan `./reset-demo.sh`.
- `deploy/` bawaan repo (nginx dengan Cloudflare mTLS, systemd, pgBackRest, Prometheus) untuk produksi sungguhan dan tidak dipakai di sini, karena Caddy yang berada di depan.
- Kartu portofolio (kategori yang dipilih nanti) ditambahkan terpisah setelah situs live dan bisa diambil tangkapan layarnya, supaya tidak pernah menampilkan gambar rusak.
