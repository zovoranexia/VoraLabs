# Panduan Instalasi, Konfigurasi & Pengujian Live Demos (Portofolio)

Panduan ini menjelaskan cara kerja **Live Demos** — kartu **DEMO** di portofolio (Pixelhaus, Daily Meridian, Nexora, dll.; plus Brew & Bubble, Kafe Atsabe, Lorosa'e Express, dan Aura Dili, FoneHaus, Timor Marina Square, Timor Fleet, WMS Integrated, dan Timor Plaza sebagai demo sungguhan di `cafe1`, `cafe2`, `travel1`, `shop1`, `shop2`, `hotel1`, `car1`, `warehouse1`, dan `store1`) — dan cara memasang, mengonfigurasi, menambah, mengganti dengan aplikasi demo sungguhan, serta **menguji** situs/dashboard tersebut di VPS.

Panduan ini melengkapi [`panduan-instalasi-ubuntu-vps.md`](panduan-instalasi-ubuntu-vps.md). Domain contoh: **`labs.vorakai.com`**.

> **Status pengujian.** Bagian 2, 3, dan 6 (demo bawaan, `deploy/smoke-test.sh`, pemeriksaan unit) sudah dijalankan di mesin pengembangan: 75 pemeriksaan smoke test lulus dan 16 pemeriksaan unit lulus. Blok Caddy untuk demo eksternal (bagian 5) divalidasi dengan Caddy sungguhan. **Aplikasi demo eksternal yang berdiri sendiri belum ada** — bagian 5 adalah templat yang belum diuji ujung-ke-ujung.

**Daftar isi**

1. [Cara kerja live demos](#1-cara-kerja-live-demos)
2. [Instalasi demo bawaan di VPS](#2-instalasi-demo-bawaan-di-vps)
3. [Mengelola demo bawaan di CMS](#3-mengelola-demo-bawaan-di-cms)
4. [Mengubah isi & menambah demo bawaan baru](#4-mengubah-isi--menambah-demo-bawaan-baru)
5. [Demo fungsional sebagai aplikasi terpisah (subdomain)](#5-demo-fungsional-sebagai-aplikasi-terpisah-subdomain)
6. [Pengujian situs & dashboard demo](#6-pengujian-situs--dashboard-demo)
7. [Pemecahan masalah](#7-pemecahan-masalah)
8. [Checklist live demos](#8-checklist-live-demos)

---

## 1. Cara kerja live demos

```
Kartu portofolio ──[DEMO]──▶ /{bahasa}/portfolio/{slug}/preview      (viewer: bilah atas + pilihan Desktop/Tablet/Mobile)
                                   │  <iframe src="{Demo URL proyek}">
                                   ▼
        Demo bawaan:  /demo/{slug}                 → halaman di aplikasi yang SAMA (tanpa instalasi terpisah)
        Demo eksternal: https://demo-xxx.vorakai.com → aplikasi lain milik Anda (Bagian 5)
```

- **Viewer** menampilkan demo di `iframe` dengan lebar `100%` (Desktop), `768px` (Tablet), `375px` (Mobile). Karena lebar iframe benar-benar berubah, *media query* demo ikut berubah — tampilan responsif yang Anda lihat nyata, bukan gambar.
- **Alamat demo** disimpan per proyek di database (kolom **Demo URL**, diedit di CMS). Nilainya `/demo/<slug>` (demo bawaan) atau URL `https://…` (demo eksternal).
- Bilah viewer juga punya **Open in new tab** (membuka demo penuh), **Request Similar Build** (membuka formulir kuota dengan proyek terisi otomatis), dan tombol kembali ke studi kasus.
- Iframe memakai `sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"` dan `referrerPolicy="no-referrer"`.

### Apa yang sebenarnya ada di demo bawaan (jujur soal batasnya)

Empat demo bawaan di bawah adalah **situs tiruan responsif yang dirender server** dari konfigurasi di `src/lib/demo-sites.ts`. Mereka **tidak** punya database, login, atau data langsung: tombol bersifat dekoratif (`href="#"`) dan angka di dalamnya adalah **contoh statis**. Sembilan proyek lain (Brew & Bubble di `cafe1`, Kafe Atsabe di `cafe2`, Lorosa'e Express di `travel1`, Aura Dili di `shop1`, FoneHaus di `shop2`, Timor Marina Square di `hotel1`, Timor Fleet di `car1`, WMS Integrated di `warehouse1`, Timor Plaza di `store1`) adalah **aplikasi sungguhan** di subdomain sendiri. Tujuannya: memperlihatkan desain, tata letak, dan responsivitas. Jika Anda butuh dashboard yang benar-benar bisa dipakai (login, filter, data berubah), gunakan [Bagian 5](#5-demo-fungsional-sebagai-aplikasi-terpisah-subdomain).

| Proyek | Slug / alamat demo | Jenis tampilan |
|---|---|---|
| Pixelhaus — Creative Agency | `/demo/pixelhaus-creative-agency` | `content` |
| Daily Meridian — News & Magazine | `/demo/daily-meridian-news-magazine` | `content` |
| Nexora Group — Corporate & Client Portal | `/demo/nexora-corporate-web-app` | `content` |
| Lorosa'e Academy — Online School | `/demo/lorosae-academy-online-school` | `content` |

Alamat produksi: `https://labs.vorakai.com/demo/<slug>`. Isi demo berbahasa Inggris (bingkai situs di sekitarnya dan viewer tersedia dalam 13 bahasa).

---

## 2. Instalasi demo bawaan di VPS

**Tidak ada instalasi terpisah.** Demo bawaan adalah bagian dari aplikasi; begitu Langkah 7 di [panduan VPS](panduan-instalasi-ubuntu-vps.md#7-build--menjalankan-aplikasi) selesai, demo sudah aktif. Yang perlu Anda pastikan:

1. **Seed sudah dijalankan** (Langkah 8 panduan VPS) agar 8 proyek, thumbnail, dan `Demo URL` `/demo/<slug>` ada di database. Tanpa seed, portofolio kosong.
2. **Caddy meneruskan semua path** ke aplikasi (Caddyfile bawaan sudah begitu) — `/demo/*` tidak butuh aturan khusus.
3. **Jalankan smoke test** setelah instalasi/update:

```bash
cd /opt/voralabs
./deploy/smoke-test.sh                          # lewat localhost:3000 di server
./deploy/smoke-test.sh https://labs.vorakai.com # lewat domain publik (dari laptop atau server)
```

Contoh keluaran yang diharapkan (ringkas):

```
Live demos (portfolio projects)
  ✔ 8 published project(s) in the sitemap
  pixelhaus-creative-agency
  ✔ case study page (200)
  ✔ live preview viewer (200)
  ✔ built-in demo /demo/pixelhaus-creative-agency (200)
  ✔ embeddable by this site only (X-Frame-Options: SAMEORIGIN)
  ✔ noindex (not shown in search engines)
  ✔ responsive viewport meta tag present
…
Result: 75 passed, 0 failed, 0 warning(s)
```

### Konfigurasi bawaan yang relevan (tidak perlu diubah)

| Hal | Nilai | Alasan |
|---|---|---|
| Header `X-Frame-Options` | `SAMEORIGIN` (semua halaman) | Demo bawaan satu origin dengan viewer sehingga boleh di-embed; situs lain **tidak** bisa membingkai halaman Anda (anti-*clickjacking*). |
| Meta robots demo | `noindex, nofollow` | Demo bukan konten untuk mesin pencari. |
| `robots.txt` | `Disallow: /demo/` | Sama; demo juga tidak masuk `sitemap.xml`. |
| Cache | `no-store` pada mode dev; halaman demo statis saat build produksi | — |
| Routing bahasa | `/demo` dikecualikan dari awalan `/{bahasa}` | Demo bukan halaman yang diterjemahkan. |
| Lencana | "Demo site · built by Vora Labs" di pojok kanan bawah | Memperjelas bahwa ini contoh. |

---

## 3. Mengelola demo bawaan di CMS

Admin → **Portfolio** → pilih proyek → bagian **Media & live demo**:

| Field | Fungsi |
|---|---|
| **Demo URL** | `/demo/<slug>` untuk demo bawaan, atau `https://…` untuk demo eksternal (Bagian 5). Wajib diisi. |
| Card thumbnail / Desktop / Mobile / Screenshots | Gambar kartu dan studi kasus. Ganti dengan tangkapan layar nyata bila ada. |
| Status | `Draft` menyembunyikan proyek (dan tombol DEMO-nya) dari situs; `Published` menampilkannya. |

Catatan penting:

- Mengubah **Demo URL** tidak mengubah *isi* demo bawaan — isinya ada di kode (`src/lib/demo-sites.ts`, Bagian 4). Mengisi `/demo/slug-yang-tidak-ada` membuat viewer menampilkan halaman 404.
- Untuk menyembunyikan satu demo sementara: ubah proyek menjadi **Unpublish**.
- Perubahan di CMS langsung tampil (cache dibersihkan otomatis).

### 3.1 Catatan aktivitas demo (Admin → Demo activity)

Setiap kali orang membuka viewer (`/portfolio/<slug>/preview`), situs mencatat satu baris di tabel `DemoVisit`. Halaman **Admin → Demo activity** (khusus ADMIN) menampilkan ringkasan per demo (tampilan, pengunjung unik per hari, buka di tab baru, melihat login, menyalin login), perangkat, negara, dan daftar aktivitas terbaru dengan filter demo, periode, dan jenis kejadian, plus **Export CSV**.

Yang dicatat: waktu, demo, jenis kejadian (`view`, `open_new_tab`, `show_logins`, `copy_login`, `viewport`), IP, negara, browser/OS/perangkat, asal kunjungan (tanpa query string), bahasa, dan ID pengunjung harian (hash bergaram yang berganti tiap hari, jadi tidak bisa mengikuti satu orang lintas hari). Password demo yang disalin **tidak** disimpan, hanya "login mana, kolom apa".

| Pengaturan (`.env`) | Bawaan | Arti |
|---|---|---|
| `DEMO_LOG_FULL_IP` | `false` | IP disimpan **dipersingkat** (`203.0.113.57` → `203.0.113.0`; IPv6 hanya 3 grup pertama). Isi `true` untuk menyimpan IP utuh. |
| `DEMO_LOG_RETENTION_DAYS` | `90` | Baris yang lebih lama dihapus otomatis (dibersihkan paling sering sekali per jam). |

Batasan dan catatan:

- Hanya **viewer di labs** yang tercatat. Apa yang dilakukan pengunjung *di dalam* demo (aplikasi dan database terpisah) tidak terlihat di sini; untuk itu pakai log akses Caddy per subdomain atau log audit aplikasi demo itu sendiri.
- Pengunjung yang mengirim **Do-Not-Track** atau **Global Privacy Control** tidak dicatat sama sekali. Crawler dan bot pratinjau tautan ditandai `Bot` dan disembunyikan secara bawaan (centang *Include bots* untuk melihatnya).
- **Negara** hanya terisi bila labs berada di belakang proxy Cloudflare (header `CF-IPCountry`); tanpa itu kolomnya kosong.
- Tabel baru dibuat oleh migrasi `20261208120000_demo_visit`, yang berjalan otomatis saat kontainer start (`prisma migrate deploy`).
- IP adalah data pribadi: cantumkan pencatatan ini di kebijakan privasi situs.

---

## 4. Mengubah isi & menambah demo bawaan baru

Demo bawaan didefinisikan di **kode**, jadi mengubah isinya = ubah file lalu deploy ulang.

### 4.1 Mengubah isi demo yang ada

Edit entri slug-nya di [`src/lib/demo-sites.ts`](../src/lib/demo-sites.ts):

| Field | Pengaruh |
|---|---|
| `brand`, `nav[]`, `cta` | Nama merek, menu atas, tombol pojok kanan atas |
| `eyebrow`, `headline`, `sub`, `primaryCta`, `secondaryCta` | Bagian hero |
| `stats[]` | Strip angka (di dashboard: 4 ubin KPI) |
| `sectionTitle`, `cards[]` | Daftar kartu/produk (di dashboard: baris tabel pengiriman) |
| `aboutTitle`, `aboutText` | Blok "tentang" (di dashboard: kartu samping) |
| `bandTitle`, `bandCta`, `footerNote` | Pita ajakan dan footer |
| `pal` | Palet warna `#RRGGBB`: `bg, surface, ink, muted, accent, accent2, line, onAccent` |
| `kind` | `content` (hero + kartu), `store` (grid produk), `dashboard` (sidebar + KPI + grafik + tabel) |

### 4.2 Menambah demo baru (contoh: `acme-booking-app`)

1. **Tambah konfigurasi** — salin salah satu entri di `demoSites` (`src/lib/demo-sites.ts`), ganti `slug: "acme-booking-app"` dan isinya.
2. **Thumbnail** — pilih salah satu:
   - (a) tambahkan spesifikasi di array `projects` pada `scripts/generate-previews.mjs` (field `kind`: `dashboard | realestate | agency | store | magazine | coffee | corporate | education`), lalu `npm run previews:generate` → membuat `public/projects/acme-booking-app/{desktop,inner,mobile}.svg`; atau
   - (b) unggah tangkapan layar nyata lewat CMS (disarankan).
3. **Buat proyek di CMS** — Admin → Portfolio → *New project*; isi **Demo URL** `/demo/acme-booking-app`, kategori, harga, dll.; status *Published*.
4. **Uji & deploy:**

```bash
npm run test:unit            # memastikan konfigurasi demo valid (slug unik, palet #RRGGBB, jumlah item)
git add -A && git commit -m "Add acme-booking-app demo" && git push
# di VPS:
cd /opt/voralabs && ./deploy/update.sh
./deploy/smoke-test.sh https://labs.vorakai.com
```

> Demo bawaan dikompilasi ke dalam aplikasi, jadi menambahkan/mengubahnya **memerlukan build ulang** (`update.sh` melakukannya). Berbeda dengan Demo URL di CMS yang berlaku seketika.

Pemeriksaan unit `every seeded project has a built-in demo…` menjaga agar setiap proyek seed punya demo dan setiap demo berformat benar.

---

## 5. Demo fungsional sebagai aplikasi terpisah (subdomain)

Gunakan ini bila demo harus **benar-benar berfungsi** — mis. dashboard Vektra dengan login contoh, filter, dan data yang bisa diubah — atau bila Anda ingin menampilkan situs klien/produk asli.

### 5.1 Pola yang disarankan

| Hal | Rekomendasi |
|---|---|
| Lokasi | `/opt/demos/<nama>` per demo, **proyek Docker Compose sendiri** (`name: demo-<nama>`) |
| Jaringan | Aplikasi di `127.0.0.1:310X` (X unik per demo), publik hanya lewat Caddy |
| Domain | Subdomain `demo-<nama>.vorakai.com` — **sub-domain dari domain terdaftar yang sama (`vorakai.com`)** agar cookie login tetap berfungsi di dalam iframe (dianggap *same-site*, bukan pihak ketiga). Domain yang sama sekali berbeda akan terkena blokir cookie pihak ketiga di Safari/Chrome. |
| Data | Database **terpisah**, kredensial berbeda dari database produksi, **hanya data fiktif** |
| Reset | Data demo direset otomatis tiap malam (5.4) |
| Sumber daya | Batasi memori/CPU agar demo tidak mengganggu situs utama |

### 5.2 DNS

Tambahkan record untuk tiap demo (contoh Vektra):

| Tipe | Nama | Nilai |
|---|---|---|
| `A` | `demo-vektra` | IPv4 VPS |
| `AAAA` | `demo-vektra` | IPv6 VPS (jika ada) |

### 5.3 Templat Docker Compose (aplikasi Node/Next.js)

Berkas `/opt/demos/vektra/docker-compose.yml` — **templat**, sesuaikan dengan aplikasi demo Anda (yang punya `Dockerfile` sendiri):

```yaml
name: demo-vektra

services:
  web:
    build: .
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      NODE_ENV: production
      DEMO_MODE: "true"                        # nonaktifkan email/pembayaran nyata di kode demo
      DATABASE_URL: postgresql://demo:${DEMO_DB_PASSWORD}@db:5432/demo
    ports:
      - "127.0.0.1:3101:3000"                  # hanya localhost
    mem_limit: 512m

  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: demo
      POSTGRES_PASSWORD: ${DEMO_DB_PASSWORD}
      POSTGRES_DB: demo
    volumes:
      - demo_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U demo -d demo"]
      interval: 5s
      retries: 10
    mem_limit: 256m

volumes:
  demo_pgdata:
```

```bash
sudo install -d -o deploy -g deploy /opt/demos/vektra && cd /opt/demos/vektra
echo "DEMO_DB_PASSWORD=$(openssl rand -hex 16)" > .env && chmod 600 .env
# …salin kode aplikasi demo ke folder ini, lalu:
docker compose up -d --build
curl -s http://127.0.0.1:3101/ | head -c 200
```

### 5.4 Data fiktif, akun demo, dan reset harian

- Buat **akun demo publik** (mis. `demo@vorakai.com` / kata sandi sederhana) dengan hak **minimal** dan tampilkan kredensialnya di halaman login demo. Jangan pernah memakai data atau kata sandi nyata.
- Pasang **spanduk "Demo — data contoh"** dan nonaktifkan pengiriman email, pembayaran, dan unggahan yang tersimpan permanen.
- Reset otomatis (cron, 03:00 waktu Dili = 18:00 UTC). Sesuaikan perintah dengan skrip reset/seed aplikasi demo Anda:

```bash
sudo tee /etc/cron.d/demo-vektra-reset >/dev/null <<'EOF'
0 18 * * * deploy cd /opt/demos/vektra && docker compose run --rm -T web npm run demo:reset >> /var/log/demo-vektra-reset.log 2>&1
EOF
sudo touch /var/log/demo-vektra-reset.log && sudo chown deploy:deploy /var/log/demo-vektra-reset.log
```

### 5.5 Mengizinkan demo di-embed di viewer

Browser menolak menampilkan halaman dalam iframe bila halaman itu mengirim `X-Frame-Options: DENY/SAMEORIGIN` atau CSP `frame-ancestors` yang tidak mencantumkan situs pembingkai. Solusinya: **hapus `X-Frame-Options`** dan **izinkan hanya** `labs.vorakai.com` lewat `frame-ancestors`.

**Di Caddy** — tambahkan blok dari [`deploy/Caddyfile.demo.example`](../deploy/Caddyfile.demo.example) ke `/etc/caddy/Caddyfile` (sudah divalidasi dengan Caddy):

```caddyfile
demo-vektra.vorakai.com {
	encode zstd gzip

	header {
		Content-Security-Policy "frame-ancestors 'self' https://labs.vorakai.com"
		X-Robots-Tag "noindex, nofollow"
		X-Content-Type-Options "nosniff"
		-Server
	}

	reverse_proxy 127.0.0.1:3101 {
		header_down -X-Frame-Options
	}
}
```

> **Jangan pasang `health_uri` di blok demo.** Caddy menganggap backend sehat hanya jika membalas **2xx**. Aplikasi Next.js dengan prefiks bahasa mengalihkan `/` ke `/en` (307), sehingga health check `/` membuat Caddy menandai backend "tidak sehat" dan membalas **503** (`no upstreams available`), padahal aplikasinya jalan. Jika tetap ingin health check, arahkan ke path yang langsung membalas 200, misalnya `health_uri /en` atau `/api/health`, dan uji dulu dengan `curl -sI http://127.0.0.1:310X/path`.

```bash
sudo -u caddy caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
```

(Gunakan `sudo -u caddy`, bukan root: validasi sebagai root dapat membuat file log Caddy berpemilik root sehingga service gagal start.)

**Jika aplikasi demo-nya Next.js**, pastikan `next.config.ts`-nya tidak mengirim `X-Frame-Options` dan boleh juga menetapkan CSP sendiri:

```ts
async headers() {
  return [{ source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' https://labs.vorakai.com" }] }];
}
```

Verifikasi dari terminal — **tidak boleh** ada `x-frame-options`, **harus** ada `frame-ancestors` yang menyebut situs Anda:

```bash
curl -sI https://demo-vektra.vorakai.com | grep -iE "x-frame-options|content-security-policy|x-robots-tag"
```

### 5.6 Mendaftarkan demo di CMS

Admin → Portfolio → proyek Vektra → **Demo URL** = `https://demo-vektra.vorakai.com` → *Save*. Sejak itu tombol **DEMO** memuatnya di viewer; tombol *Open in new tab* membuka aplikasi penuh.

- Gunakan **`https://`** (halaman `https` tidak boleh memuat iframe `http` — diblokir sebagai *mixed content*).
- Pastikan demo eksternal memakai `<meta name="viewport" content="width=device-width, initial-scale=1">` dan CSS responsif; kalau tidak, pilihan Tablet/Mobile di viewer tidak akan terlihat berbeda.
- Jalankan ulang `./deploy/smoke-test.sh`: untuk proyek berdemo eksternal, `/demo/<slug>` memberi peringatan (bukan kegagalan) "expected if this project uses an external Demo URL".

### 5.7 Alternatif: demo di path yang sama (`labs.vorakai.com/live/vektra`)

Satu domain, tanpa pengaturan header iframe (satu origin) dan tanpa soal cookie pihak ketiga — tetapi aplikasi demo harus mendukung **`basePath`** (mis. Next.js `basePath: "/live/vektra"`). Tambahkan di Caddyfile utama, **di atas** `reverse_proxy` aplikasi utama:

```caddyfile
labs.vorakai.com {
	# …
	handle /live/vektra/* {
		reverse_proxy 127.0.0.1:3101
	}
	handle {
		reverse_proxy 127.0.0.1:3000
	}
}
```

Lalu Demo URL = `/live/vektra`. Catatan: validasi Demo URL di CMS saat ini hanya menerima `/demo/<slug>` atau `https://…`, jadi untuk jalur ini isi URL lengkap `https://labs.vorakai.com/live/vektra`. Header `X-Frame-Options: SAMEORIGIN` bawaan situs utama sudah cukup.

---

## 6. Pengujian situs & dashboard demo

### 6.1 Pengujian otomatis

| Perintah | Menguji |
|---|---|
| `./deploy/smoke-test.sh [URL]` | Kesehatan DB, 6 halaman beranda, halaman utama, robots/sitemap/ikon, **untuk tiap proyek:** studi kasus, viewer, demo bawaan (200, `X-Frame-Options`, `noindex`, meta viewport), serta gerbang keamanan (admin/CSV/unggahan/lampiran harus ditolak tanpa login) |
| `npm run test:unit` | 16 pemeriksaan logika: harga estimator, slot Dili, ICS, sniffing unggahan, validasi, **konfigurasi demo** |
| `npm run i18n:check` | Konsistensi 13 bahasa |
| `npx tsc --noEmit` | Tipe |

Saran jadwal: jalankan `smoke-test.sh` **setiap selesai `update.sh`** dan lewat cron/pemantau (mis. tiap jam dengan notifikasi bila gagal).

```bash
# /etc/cron.d/voralabs-smoke — tiap jam; catat ke syslog bila ada kegagalan
sudo tee /etc/cron.d/voralabs-smoke >/dev/null <<'EOF'
0 * * * * deploy /opt/voralabs/deploy/smoke-test.sh https://labs.vorakai.com > /tmp/smoke.last 2>&1 || logger -t voralabs "smoke test FAILED, see /tmp/smoke.last"
EOF
```

### 6.2 Checklist manual viewer (per demo)

Buka `https://labs.vorakai.com/en/portfolio/<slug>/preview`:

| Cek | Hasil yang benar |
|---|---|
| Tombol **Desktop / Tablet / Mobile** | Lebar kanvas berubah (100% / 768 / 375 px); demo menyesuaikan tata letak (menu menjadi ringkas, kolom bertumpuk) |
| **Open in new tab** | Demo penuh terbuka di tab baru |
| **Request Similar Build** | Formulir kuota terbuka dengan "Reference project: …" terisi; setelah dikirim, lead di CMS menampilkan proyek rujukan |
| **Kembali ke studi kasus / ×** | Kembali ke halaman studi kasus |
| Indikator memuat | "Loading demo…" hilang setelah demo tampil (jika tidak: lihat [bagian 7](#7-pemecahan-masalah)) |
| Mode gelap & 13 bahasa | Bilah viewer ikut berubah; isi demo tetap (tema sendiri, bahasa Inggris) |
| Ponsel sungguhan | Buka viewer dan demo langsung dari HP lewat HTTPS publik |

### 6.3 Uji responsif langsung pada demo

Buka `/demo/<slug>` langsung dan ubah ukuran jendela / mode perangkat di DevTools pada lebar **1280, 1024, 768, 375 px**. Periksa: tidak ada gulir horizontal, teks tidak terpotong, tombol cukup besar disentuh (≥ 44 px), dan di dashboard tabel bisa digulir.

Cek gulir horizontal cepat (Console DevTools): `document.documentElement.scrollWidth <= innerWidth` → `true`.

### 6.4 Performa (Lighthouse)

```bash
# butuh Chrome terpasang; hasil HTML dibuka di browser
npx lighthouse https://labs.vorakai.com/demo/pixelhaus-creative-agency --form-factor=mobile --output=html --output-path=./lh-pixelhaus.html
npx lighthouse https://labs.vorakai.com/demo/pixelhaus-creative-agency --preset=desktop --output=html --output-path=./lh-pixelhaus.html
```

Acuan Core Web Vitals yang dipakai di studi kasus: **LCP ≤ 2,5 detik, INP ≤ 200 ms, CLS ≤ 0,1**.

> ⚠️ **Angka performa di studi kasus (mis. Performance 96, LCP 1,3 s) pada data seed hanyalah contoh ilustrasi** untuk proyek fiktif, bukan hasil pengukuran. Demo bawaan adalah halaman tiruan ringan, jadi skornya tidak mewakili proyek klien. **Jangan menampilkan angka yang tidak Anda ukur sebagai fakta.** Ukur sendiri (perintah di atas atau PageSpeed Insights), lalu isi di CMS (Portfolio → proyek → *Performance snapshot*) — atau kosongkan/ubah ke nilai nyata sebelum publikasi.

### 6.5 Uji beban ringan

Hanya terhadap server **Anda sendiri**, di luar jam sibuk, dan **jangan** menembak endpoint formulir (ada pembatasan laju per IP):

```bash
npx autocannon -c 20 -d 20 https://labs.vorakai.com/en
npx autocannon -c 20 -d 20 https://labs.vorakai.com/demo/pixelhaus-creative-agency
docker stats --no-stream          # pantau CPU/RAM selama uji (di VPS)
```

Acuan awal: tidak ada error 5xx dan latensi p99 wajar. Uji ini hanya sanity check; VPS kecil memang punya batas.

### 6.6 Uji keamanan iframe

1. **Demo bawaan tidak boleh bisa dibingkai situs lain.** Di komputer Anda, simpan sebagai `test-frame.html`, lalu buka lewat `file://` atau `python -m http.server`:

   ```html
   <iframe src="https://labs.vorakai.com/demo/pixelhaus-creative-agency" width="600" height="400"></iframe>
   ```

   Iframe harus **kosong/ditolak** (konsol: *refused to display … X-Frame-Options*). Itu bukti perlindungan clickjacking bekerja.
2. **Demo eksternal hanya boleh dibingkai `labs.vorakai.com`**: ulangi uji yang sama dengan URL demo eksternal → harus kosong; sedangkan di viewer harus tampil.
3. Pastikan `smoke-test.sh` bagian *Security gates* semua ✔.

### 6.7 Uji alur bisnis dari demo

1. Viewer → **Request Similar Build** → kirim formulir (isi sungguhan, lampirkan PDF kecil).
2. Admin → **Leads**: lead baru muncul dengan sumber *Quote request*, lampiran bisa diunduh, dan proyek rujukan tercantum.
3. Ubah status ke *Contacted* dan tambahkan catatan.

---

## 7. Pemecahan masalah

| Gejala | Penyebab & solusi |
|---|---|
| Viewer terus menampilkan "Loading demo…" / kosong | (a) Demo eksternal mengirim `X-Frame-Options`/CSP yang melarang embed → ikuti 5.5. (b) Demo `http://` di situs `https` (mixed content) → pakai `https://`. (c) Demo mati → buka *Open in new tab* dan periksa `docker compose ps` demo itu. |
| Konsol: `Refused to display … in a frame` | Header pada demo (lihat 5.5). Cek dengan `curl -sI <demo> | grep -iE "frame|content-security"`. |
| `/demo/<slug>` 404 | Slug tidak ada di `src/lib/demo-sites.ts`, atau Anda menambahnya tetapi belum deploy ulang (butuh build). Cek ejaan slug dan Demo URL proyek. |
| Tablet/Mobile terlihat sama dengan Desktop | Demo eksternal tidak responsif atau tidak punya `<meta viewport>`. Demo bawaan responsif. |
| Login di demo eksternal tidak bertahan dalam iframe | Cookie dianggap pihak ketiga. Pakai subdomain `*.vorakai.com` (bukan domain lain) dan `SameSite=Lax`; hindari `SameSite=Strict` pada cookie sesi demo. |
| Tombol DEMO tidak tampil di kartu | Proyek berstatus *Draft*, atau cache publik belum segar — simpan ulang di CMS (cache dibersihkan otomatis). |
| Thumbnail kartu pecah | Path `previewImage` salah; unggah ulang gambar di CMS. |
| `smoke-test.sh` melaporkan `!` untuk `/demo/<slug>` | Normal bila proyek memakai Demo URL eksternal; periksa manual di viewer. |
| `smoke-test.sh`: "no published projects found in sitemap.xml" | Database belum di-seed atau semua proyek *Draft*; jalankan seed (Langkah 8 panduan VPS). |
| Demo terlihat lama setelah mengubah `demo-sites.ts` | Demo bawaan dikompilasi saat build → `./deploy/update.sh` (atau `docker compose up -d --build`). |

---

## 8. Checklist live demos

**Bawaan**
- [ ] Seed dijalankan; 8 proyek terbit; `./deploy/smoke-test.sh https://labs.vorakai.com` → **0 failed**
- [ ] Setiap proyek: tombol **DEMO** membuka viewer; Desktop/Tablet/Mobile berfungsi; *Open in new tab* dan *Request Similar Build* bekerja
- [ ] Demo `noindex`, tidak masuk sitemap, `robots.txt` memblokir `/demo/`
- [ ] Uji iframe dari situs lain **ditolak** (6.6)

**Konten & kejujuran**
- [ ] Thumbnail/tangkapan layar diganti dengan yang nyata bila ada
- [ ] **Angka performa dan KPI hasil proyek di studi kasus diganti dengan data nyata atau dihapus** (data seed hanya ilustrasi)
- [ ] Nama klien, testimoni, dan hasil pada proyek fiktif tidak dipresentasikan sebagai klien asli

**Demo eksternal (jika dipakai)**
- [ ] Subdomain `demo-*.vorakai.com` + sertifikat; aplikasi di `127.0.0.1`, database terpisah, data fiktif, reset harian
- [ ] Header: tanpa `X-Frame-Options`, `frame-ancestors` hanya `labs.vorakai.com`, `X-Robots-Tag: noindex`
- [ ] Demo URL di CMS memakai `https://`; uji responsif Tablet/Mobile
- [ ] Kredensial demo publik berhak minimal dan tidak dipakai di tempat lain

**Referensi:** [`panduan-instalasi-ubuntu-vps.md`](panduan-instalasi-ubuntu-vps.md) · [`../deploy/smoke-test.sh`](../deploy/smoke-test.sh) · [`../deploy/Caddyfile.demo.example`](../deploy/Caddyfile.demo.example) · [`../src/lib/demo-sites.ts`](../src/lib/demo-sites.ts)
