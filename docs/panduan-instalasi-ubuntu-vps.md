# Panduan Instalasi & Konfigurasi Vora Labs di VPS Ubuntu 26.04 LTS

Panduan ini membawa Anda dari VPS kosong sampai situs Vora Labs berjalan di domain sendiri dengan HTTPS, admin CMS, backup otomatis, dan prosedur update.

> **Status pengujian.** Bagian khusus proyek (berkas `docker-compose.yml`, variabel `.env`, skrip `deploy/*.sh`, migrasi database, seed, health check) sudah diuji di mesin pengembangan; skrip diperiksa dengan ShellCheck. Langkah-langkah sistem (SSH, UFW, Docker, Caddy) mengikuti dokumentasi resmi masing-masing tetapi **belum dijalankan di VPS Ubuntu 26.04 sungguhan**. Jalankan perlahan, baca keluaran setiap perintah, dan jangan menutup sesi SSH lama sebelum sesi baru terbukti berfungsi.

**Daftar isi**

1. [Gambaran arsitektur & kebutuhan](#1-gambaran-arsitektur--kebutuhan)
2. [Persiapan domain & DNS](#2-persiapan-domain--dns)
3. [Login pertama & pengamanan server](#3-login-pertama--pengamanan-server)
4. [Memasang Docker](#4-memasang-docker)
5. [Mengambil kode aplikasi](#5-mengambil-kode-aplikasi)
6. [Konfigurasi `.env`](#6-konfigurasi-env)
7. [Build & menjalankan aplikasi](#7-build--menjalankan-aplikasi)
8. [Data awal (seed) & akun admin](#8-data-awal-seed--akun-admin)
9. [Reverse proxy & HTTPS dengan Caddy](#9-reverse-proxy--https-dengan-caddy)
10. [Verifikasi & konfigurasi awal CMS](#10-verifikasi--konfigurasi-awal-cms)
11. [Operasional harian: update, backup, restore, log](#11-operasional-harian-update-backup-restore-log)
12. [Konfigurasi lanjutan](#12-konfigurasi-lanjutan)
13. [Alternatif tanpa Docker](#13-alternatif-tanpa-docker)
14. [Pemecahan masalah](#14-pemecahan-masalah)
15. [Checklist go-live](#15-checklist-go-live)

---

## 1. Gambaran arsitektur & kebutuhan

```
Internet ──443/80──▶ Caddy (host, HTTPS otomatis)
                       │  reverse_proxy 127.0.0.1:3000
                       ▼
              Docker Compose (jaringan internal)
              ┌──────────────────────────────────────┐
              │ app  : Next.js (non-root, health chk) │──▶ volume voradev_storage (unggahan)
              │ db   : PostgreSQL 16                  │──▶ volume voradev_pgdata  (database)
              └──────────────────────────────────────┘
```

- Aplikasi **hanya mendengarkan di `127.0.0.1:3000`**; satu-satunya pintu masuk publik adalah Caddy (port 80/443).
- Migrasi database berjalan otomatis setiap kontainer `app` dinyalakan.
- Zona waktu server cukup **UTC**: aplikasi sendiri menampilkan dan menjadwalkan dalam waktu Dili (`Asia/Dili`, UTC+9).

### Spesifikasi VPS

| | Minimum | Disarankan |
|---|---|---|
| CPU | 1 vCPU | 2 vCPU |
| RAM | 2 GB **+ swap 4 GB** | 4 GB |
| Disk | 30 GB SSD (swap 4 GB ikut memakai disk) | 40 GB SSD |
| OS | Ubuntu 26.04 LTS (x86-64 atau arm64) | sama |

`next build` adalah langkah paling berat (puncak memori ±2–3 GB). Pada RAM 2 GB build **harus** memakai swap, kalau tidak proses dibunuh kernel (OOM). Setelah berjalan, aplikasi + database hanya memakai beberapa ratus MB.

### Yang perlu disiapkan

- Akses ke pengaturan DNS domain `vorakai.com` (panduan ini memasang situs di subdomain **`labs.vorakai.com`**).
- Akses SSH ke VPS (IP publik, user `root` atau user sudo awal) dan pasangan kunci SSH di komputer Anda.
- Alamat repositori: `https://github.com/zovoranexia/VoraLabs.git`.
- Nomor WhatsApp bisnis (format internasional, hanya angka), email kontak, dan (opsional) ID GA4 / GTM.

> **Catatan Ubuntu 26.04.** Rilis LTS April 2026, dukungan keamanan standar sampai 2031. `sudo` kini adalah `sudo-rs` (perintah sama, sedikit perbedaan perilaku, kata sandi tampil sebagai `*`), dan OpenSSH 10.x mengaktifkan algoritma pasca-kuantum secara bawaan — klien SSH yang sangat lama bisa menampilkan peringatan.

---

## 2. Persiapan domain & DNS

Di panel DNS `vorakai.com`, tambahkan record untuk subdomain `labs` yang menunjuk ke IP publik VPS (record domain utama `vorakai.com` dan subdomain lain **tidak perlu diubah**):

| Tipe | Nama | Nilai |
|---|---|---|
| `A` | `labs` (menjadi labs.vorakai.com) | IPv4 VPS |
| `AAAA` | `labs` | IPv6 VPS (hanya jika VPS punya IPv6) |

Cek propagasi (dari komputer Anda):

```bash
dig +short labs.vorakai.com
```

Hasilnya harus berupa IP VPS **sebelum** Anda menyalakan Caddy (Langkah 9), karena Let's Encrypt memvalidasi domain lewat port 80/443 di server ini.

> Jika Anda memakai Cloudflare, awalnya biarkan record berstatus **DNS only** (awan abu-abu). Lihat [12.5](#125-memakai-cloudflare) sebelum mengaktifkan proxy.

---

## 3. Login pertama & pengamanan server

### 3.1 Update sistem

```bash
ssh root@IP_VPS
apt update && apt full-upgrade -y
# Jika berkas /var/run/reboot-required muncul, reboot dulu:
[ -f /var/run/reboot-required ] && reboot
```

### 3.2 Buat user non-root

Penyedia VPS memberi akses awal yang berbeda-beda: ada yang langsung `root`, ada yang membuat user sudo bawaan (mis. `voraroot`, `ubuntu`) dan kadang hanya login dengan **kata sandi**, bukan kunci SSH. Ikuti langkah di bawah yang sesuai.

**a. Buat user dan beri hak sudo** (aman diulang; jika `deploy` sudah ada, perintah `adduser` akan menolak dan itu tidak masalah):

```bash
id deploy >/dev/null 2>&1 && echo "user deploy sudah ada" || sudo adduser deploy
sudo usermod -aG sudo deploy
id deploy                       # pastikan grup 'sudo' tercantum
sudo passwd deploy              # (opsional) atur ulang kata sandi bila lupa / belum pernah diatur
```

**b. Pasang kunci SSH untuk `deploy`.** Jalankan sebagai user login awal Anda (mis. `voraroot`), **bukan** setelah `sudo su`; di dalam `sudo su`, `~` bisa menunjuk ke folder yang salah. Cek dulu di mana kunci Anda berada:

```bash
ls -la ~/.ssh/ /root/.ssh/ 2>&1 | head -n 20     # cari berkas bernama authorized_keys
```

- **Kasus 1 — sudah ada `authorized_keys`** (di `~/.ssh` user Anda atau `/root/.ssh`): salin ke `deploy`.

  ```bash
  SRC=~/.ssh/authorized_keys                       # atau: SRC=/root/.ssh/authorized_keys
  sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
  sudo install -m 600 -o deploy -g deploy "$SRC" /home/deploy/.ssh/authorized_keys
  ```

- **Kasus 2 — belum ada kunci (Anda login dengan kata sandi):** buat kunci di **komputer Anda**, lalu pasang kunci publiknya.

  ```powershell
  # Di komputer Anda (Windows PowerShell / macOS / Linux terminal)
  ssh-keygen -t ed25519 -C "voralabs"              # tekan Enter; beri passphrase bila mau
  type $env:USERPROFILE\.ssh\id_ed25519.pub        # macOS/Linux: cat ~/.ssh/id_ed25519.pub
  ```

  ```bash
  # Di server: tempel satu baris kunci publik tadi (diawali "ssh-ed25519 AAAA…")
  sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
  echo 'ssh-ed25519 AAAA...tempel-kunci-publik-anda... voralabs' | sudo tee -a /home/deploy/.ssh/authorized_keys
  sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
  sudo chmod 600 /home/deploy/.ssh/authorized_keys
  ```

  (Alternatif dari komputer Anda bila tersedia: `ssh-copy-id deploy@IP_VPS`.)

**c. Uji dari terminal baru** sebelum melanjutkan (jangan menutup sesi lama):

```bash
ssh deploy@IP_VPS
sudo whoami      # harus mencetak: root
```

> ⛔ **Jangan lanjut ke 3.3 (menonaktifkan login kata sandi) sebelum `ssh deploy@IP_VPS` berhasil dengan kunci.** Jika kunci belum terpasang lalu login kata sandi dimatikan, Anda terkunci dari server (sisa jalan keluar: konsol web penyedia VPS).

Mulai sini semua perintah dijalankan sebagai `deploy` (awali dengan `sudo` bila perlu).

### 3.3 Kunci SSH: hanya kunci, tanpa root

Gunakan awalan `00-` agar berkas ini dibaca **lebih dulu** daripada berkas bawaan penyedia VPS (OpenSSH memakai nilai pertama yang ditemukan; cloud-init sering menaruh `PasswordAuthentication yes` di `50-cloud-init.conf`).

```bash
sudo tee /etc/ssh/sshd_config.d/00-hardening.conf >/dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF

sudo sshd -t && sudo systemctl reload ssh
sudo sshd -T | grep -E '^(permitrootlogin|passwordauthentication|kbdinteractiveauthentication)'
```

Keluaran harus `no` untuk ketiganya. Uji lagi dari terminal ketiga (`ssh deploy@IP_VPS`) sebelum menutup sesi lama.

### 3.4 Firewall (UFW)

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw limit OpenSSH          # izinkan SSH + batasi percobaan beruntun
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

> ⚠️ **Docker mem-bypass UFW.** Port yang "dipublish" oleh Docker (`-p`/`ports:`) dipasang langsung di iptables dan tidak tersaring UFW. Itu sebabnya `docker-compose.yml` proyek ini mengikat aplikasi dan database ke `127.0.0.1`. Jangan mengubah `APP_BIND` ke `0.0.0.0` dan jangan mempublish port database ke publik.

### 3.5 Fail2ban & update keamanan otomatis

```bash
sudo apt install -y fail2ban unattended-upgrades

sudo tee /etc/fail2ban/jail.local >/dev/null <<'EOF'
[DEFAULT]
backend  = systemd
bantime  = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true
EOF
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd

systemctl status unattended-upgrades --no-pager | head -n 5
```

Update keamanan kini terpasang otomatis. Sesekali cek `/var/run/reboot-required` (kernel baru butuh reboot).

### 3.6 Swap 4 GB (wajib pada RAM ≤ 2 GB)

Swap adalah jaring pengaman agar build tidak dibunuh kernel (OOM) saat memori habis. Pastikan disk punya ruang: `df -h /` (swap 4 GB memakai 4 GB disk).

```bash
swapon --show                    # kosong = belum ada swap
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h                          # baris Swap: ±4,0Gi
```

Atur agar server lebih jarang memakai swap (nilai bawaan 60 terlalu agresif untuk server):

```bash
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-swappiness.conf
sudo sysctl --system
cat /proc/sys/vm/swappiness      # harus 10
```

**Jika sudah terlanjur membuat swap 2 GB**, ubah ukurannya (baris di `/etc/fstab` sudah ada, jangan ditambah lagi):

```bash
sudo swapoff /swapfile
sudo rm /swapfile
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
free -h
```

Jika `mkswap` mengeluh *swapfile has holes*, buat berkasnya dengan `sudo dd if=/dev/zero of=/swapfile bs=1M count=4096 status=progress`, lalu ulangi `chmod`, `mkswap`, `swapon`.

### 3.7 Waktu

```bash
timedatectl            # "System clock synchronized: yes" dan "NTP service: active"
```

Biarkan zona waktu server di UTC; log, backup, dan cron di panduan ini memakai UTC.

---

## 4. Memasang Docker

**Cek dulu apakah repositori Docker sudah pernah didaftarkan** (image VPS atau percobaan sebelumnya). Dua definisi untuk repositori yang sama dengan kunci berbeda membuat APT berhenti dengan `Conflicting values set for option Signed-By … The list of sources could not be read`.

```bash
sudo grep -rl "download.docker.com" /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null
# Nonaktifkan (ganti nama, bisa dikembalikan) semua definisi lama KECUALI docker.sources yang akan dibuat di bawah:
for f in $(sudo grep -rl "download.docker.com" /etc/apt/sources.list.d/ 2>/dev/null | grep -v '/docker\.sources$'); do
  echo "menonaktifkan $f"; sudo mv "$f" "$f.disabled"
done
```

Jika `/etc/apt/sources.list` (berkas utama) sendiri yang menyebut `download.docker.com`, beri tanda `#` pada barisnya dengan `sudo nano /etc/apt/sources.list`.

Metode resmi (repositori apt Docker — Docker mendaftarkan Ubuntu 26.04 "resolute" sebagai rilis yang didukung):

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Jika `apt update` mengeluh repositori tidak punya berkas rilis untuk codename Anda, gunakan paket bawaan Ubuntu sebagai cadangan: `sudo apt install -y docker.io docker-compose-v2`.

### Rotasi log kontainer (cegah disk penuh)

Lakukan **sebelum** membuat kontainer:

```bash
sudo tee /etc/docker/daemon.json >/dev/null <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
EOF
sudo systemctl restart docker
```

### Izinkan user `deploy` memakai Docker

```bash
sudo usermod -aG docker deploy
exit                      # logout lalu login lagi agar grup berlaku
ssh deploy@IP_VPS

docker version
docker compose version
docker run --rm hello-world
```

> Anggota grup `docker` setara dengan root di server ini. Jangan tambahkan akun yang tidak Anda percayai.

---

## 5. Mengambil kode aplikasi

```bash
sudo apt install -y git
sudo install -d -o deploy -g deploy /opt/voralabs
```

**Repositori publik:**

```bash
git clone https://github.com/zovoranexia/VoraLabs.git /opt/voralabs
```

**Repositori privat** — pakai *deploy key* (hanya-baca):

```bash
ssh-keygen -t ed25519 -C "voralabs-vps" -f ~/.ssh/voralabs_deploy -N ""
cat ~/.ssh/voralabs_deploy.pub
```

Salin hasilnya ke GitHub → repositori → **Settings → Deploy keys → Add deploy key** (jangan centang *Allow write access*). Lalu:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/voralabs_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
git clone git@github.com:zovoranexia/VoraLabs.git /opt/voralabs
```

Setelah ini:

```bash
cd /opt/voralabs
git log --oneline | head -n 3
```

---

## 6. Konfigurasi `.env`

Semua rahasia dan pengaturan produksi ada di satu berkas `/opt/voralabs/.env` (tidak masuk Git). Buat dengan rahasia yang dibangkitkan otomatis, lalu sunting nilai yang khas domain Anda:

```bash
cd /opt/voralabs
cat > .env <<EOF
# ── Situs ─────────────────────────────────────────────
NEXT_PUBLIC_SITE_URL=https://labs.vorakai.com
NEXT_PUBLIC_WHATSAPP_NUMBER=67077000000
NEXT_PUBLIC_CONTACT_EMAIL=hello@vorakai.com

# ── Rahasia (dibangkitkan otomatis; simpan salinannya di password manager) ──
AUTH_SECRET=$(openssl rand -base64 32)
POSTGRES_PASSWORD=$(openssl rand -hex 24)

# ── Jaringan ──────────────────────────────────────────
APP_BIND=127.0.0.1
APP_PORT=3000

# ── Unggahan ──────────────────────────────────────────
STORAGE_DRIVER=local
UPLOAD_MAX_BYTES=10485760

# ── Seed awal (dihapus setelah Langkah 8) ─────────────
SEED_NODE_ENV=production
SEED_ADMIN_EMAIL=admin@vorakai.com
SEED_ADMIN_PASSWORD=GANTI-DENGAN-KATA-SANDI-KUAT-MIN-12
SEED_EDITOR_PASSWORD=$(openssl rand -hex 16)
EOF
chmod 600 .env
nano .env
```

Yang **wajib** Anda sunting di `nano`: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CONTACT_EMAIL`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.

| Variabel | Fungsi | Catatan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL publik `https://…` untuk canonical, sitemap, Open Graph | **Ditanam saat build** → build ulang jika berubah. Tanpa garis miring di akhir. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Tombol WhatsApp | Hanya angka + kode negara. Bisa juga diatur di CMS tanpa build ulang. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Email di footer | Bisa dioverride dari CMS. |
| `AUTH_SECRET` | Kunci sesi login admin | **Wajib**; kontainer menolak start tanpanya. Mengganti nilainya = semua admin ter-logout. |
| `POSTGRES_PASSWORD` | Kata sandi database | Atur **sebelum `up` pertama**. Database menyimpan kata sandi pertamanya; mengubah `.env` setelah itu tidak mengubah database (lihat [14](#14-pemecahan-masalah)). Gunakan `hex` agar bebas karakter `$`. |
| `APP_BIND` / `APP_PORT` | Alamat/port aplikasi di host | Biarkan `127.0.0.1:3000` di belakang Caddy. |
| `STORAGE_DRIVER` | `local` (volume Docker) atau `s3` | Untuk `s3` lihat [12.1](#121-penyimpanan-unggahan-di-s3--r2--minio). |
| `UPLOAD_MAX_BYTES` | Batas lampiran formulir kuota | Selaraskan dengan `request_body max_size` di Caddyfile. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Site key Cloudflare Turnstile (publik) | Opsional. **Ditanam saat build** → build ulang jika berubah. Lihat kotak Turnstile di bawah. |
| `TURNSTILE_SECRET_KEY` | Secret key Turnstile (rahasia) | Opsional, hanya dibaca server. Tanpa secret key, verifikasi dimatikan. |
| `SEED_*` | Akun admin awal | Hanya dipakai `seed`; hapus setelah Langkah 8. |

> **Cloudflare Turnstile (anti-bot, opsional tetapi disarankan).** Melindungi formulir kuota, booking, live chat (pesan pertama), dan login admin.
>
> 1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) → **Turnstile** → **Add widget**. Isi *Hostname* `labs.vorakai.com`, mode **Managed**.
> 2. Salin **Site Key** dan **Secret Key**, lalu tambahkan ke `/opt/voralabs/.env`:
>
>    ```bash
>    NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAA...
>    TURNSTILE_SECRET_KEY=0x4AAAAAAA...
>    ```
>
> 3. Build ulang (site key ditanam saat build): `cd /opt/voralabs && docker compose up -d --build`.
>
> Jika kedua kunci kosong, perlindungan nonaktif dan semua formulir tetap berfungsi. Bila hanya secret key yang diisi tanpa site key, formulir akan menolak semua kiriman, jadi isi keduanya bersamaan. Kunci uji Cloudflare (selalu lolos): site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`.

> **Autentikasi dua faktor / 2FA (disarankan untuk semua akun admin).** Setiap pengguna CMS bisa mengaktifkannya sendiri: **My account → Two-factor authentication → Set up**. Pindai kode QR dengan aplikasi authenticator (Google Authenticator, Microsoft Authenticator, 1Password, Authy…), ketik kode 6 digit, lalu **simpan 10 kode pemulihan** yang tampil sekali (password manager atau cetak). Sesudahnya login meminta kode 6 digit setelah password.
>
> - **Ponsel hilang:** pakai salah satu kode pemulihan di kolom "Authentication code" (tiap kode hanya berlaku sekali). Buat kode baru di *My account*.
> - **Kode pemulihan juga hilang:** admin lain membuka **Users → (nama) → Reset two-factor**. Jika *semua* admin terkunci, jalankan di VPS (ganti emailnya), lalu login dengan password saja dan daftar ulang:
>
>   ```bash
>   cd /opt/voralabs && docker compose exec db psql -U voradev -d voradev -c "UPDATE \"User\" SET \"totpSecretEnc\"=NULL, \"totpEnabledAt\"=NULL, \"totpLastStep\"=NULL, \"recoveryHashes\"='{}' WHERE email='admin@vorakai.com';"
>   ```
>
> - **Wajibkan untuk semua:** tambahkan `ADMIN_REQUIRE_2FA=true` ke `.env`, lalu `docker compose up -d`. Pengguna yang belum punya 2FA hanya bisa membuka *My account* sampai selesai mendaftar. Aktifkan setelah admin utama sendiri sudah mendaftar.
> - **Jangan ganti `AUTH_SECRET` begitu saja:** rahasia 2FA di database dienkripsi dengan kunci turunan `AUTH_SECRET`. Jika diganti, semua authenticator tidak berlaku dan tiap pengguna harus di-reset lalu mendaftar ulang (juga membuat semua admin logout).
> - Migrasi database untuk 2FA berjalan otomatis saat kontainer start (`prisma migrate deploy`).

> Jangan menaruh kutip/tanda `$` pada nilai kata sandi buatan sendiri. Jika terpaksa memakai `$`, tulis `$$`.

---

## 7. Build & menjalankan aplikasi

```bash
cd /opt/voralabs
docker compose up -d --build
```

Build pertama memakan 5–15 menit (tergantung VPS). Pantau:

```bash
docker compose ps
docker compose logs -f app          # Ctrl+C untuk keluar
```

Keluaran yang benar mengandung:

```
[entrypoint] applying database migrations…
All migrations have been successfully applied.
✓ Ready in …
```

Cek kesehatan dari server:

```bash
curl -s http://127.0.0.1:3000/api/health
# {"status":"ok","db":"up"}
docker compose ps         # app dan db: (healthy)
```

Kedua kontainer memakai `restart: unless-stopped`, jadi otomatis hidup lagi setelah reboot VPS (Docker berjalan sebagai layanan systemd).

---

## 8. Data awal (seed) & akun admin

Jalankan **sekali** pada instalasi baru. Seed membuat kategori, paket layanan, contoh proyek, FAQ, artikel, pengaturan situs, serta akun admin & editor. Skrip aman dijalankan ulang (idempotent), tetapi akan menimpa isi seed dengan nilai bawaan.

```bash
cd /opt/voralabs
docker compose --profile tools run --rm seed
```

Keluaran yang benar: `created admin …` dan `✔ Seed complete.` Image `seed` ikut membangun alat pengembangan sehingga langkah ini cukup berat pada build pertama.

Segera setelah selesai, **hapus kata sandi seed dari `.env`**:

```bash
sed -i '/^SEED_/d' .env
grep -c SEED_ .env        # harus 0
```

Lalu login di `https://labs.vorakai.com/admin` (setelah Langkah 9) dengan email/kata sandi yang Anda tulis, dan:

1. **Akun saya → ganti kata sandi** menjadi kata sandi pribadi (≥ 10 karakter, huruf + angka/simbol).
2. **Users**: ganti email admin ke alamat asli, atau buat admin baru lalu **nonaktifkan/hapus** `editor@voradev.example` jika tidak dipakai (seed membuatnya otomatis).

> ⚠️ **Konten contoh bukan konten Anda.** Seed berisi klien fiktif (Vektra, Aldermont, dll.), testimoni berlabel *Verified client*, angka metrik (120+ klien, 250+ proyek, 99,9% uptime), dan artikel blog contoh. **Ganti atau hapus semuanya di CMS sebelum situs dipublikasikan** — menampilkan testimoni/angka palsu sebagai fakta menyesatkan pengunjung dan melanggar kepercayaan.

---

## 9. Reverse proxy & HTTPS dengan Caddy

Caddy mengurus sertifikat Let's Encrypt (terbit & perpanjang otomatis), redirect HTTP→HTTPS, kompresi, dan header keamanan.

### 9.1 Pasang

Repositori resmi Caddy (stabil):

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

Cadangan jika langkah di atas gagal: `sudo apt install -y caddy` (paket Ubuntu, versi bisa lebih lama), atau lihat https://caddyserver.com/docs/install.

### 9.2 Konfigurasi

```bash
sudo cp /opt/voralabs/deploy/Caddyfile.example /etc/caddy/Caddyfile
sudo nano /etc/caddy/Caddyfile      # domain sudah labs.vorakai.com; periksa email notifikasi sertifikat

sudo install -d -o caddy -g caddy /var/log/caddy
sudo -u caddy caddy validate --config /etc/caddy/Caddyfile   # jalankan sebagai user caddy, bukan root (lihat catatan di bawah)
sudo systemctl enable --now caddy
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager | head -n 12
```

Isi Caddyfile (lihat [`deploy/Caddyfile.example`](../deploy/Caddyfile.example)): `encode zstd gzip`, batas unggahan 12 MB, HSTS & `nosniff`, `reverse_proxy 127.0.0.1:3000` dengan health check ke `/api/health`, dan log akses berotasi.

Caddy meneruskan `X-Forwarded-For` dengan **menimpa** nilai kiriman klien; aplikasi memakainya untuk pembatasan laju (rate limit) per IP, jadi pengunjung tidak bisa memalsukannya.

> **Catatan:** jangan menjalankan `sudo caddy validate` (sebagai root) setelah folder log dibuat. Perintah itu membuat `/var/log/caddy/voralabs.log` dengan pemilik `root`, lalu service gagal start dengan `open /var/log/caddy/voralabs.log: permission denied`. Jika terlanjur: `sudo chown -R caddy:caddy /var/log/caddy && sudo systemctl restart caddy`.

Jika sertifikat belum terbit, lihat log: `sudo journalctl -u caddy -n 50 --no-pager` (penyebab umum: DNS belum menunjuk ke VPS, port 80/443 tertutup).

---

## 10. Verifikasi & konfigurasi awal CMS

### 10.1 Dari terminal

```bash
curl -sI http://labs.vorakai.com | head -n 3          # 308 → https
curl -sI https://labs.vorakai.com/en | head -n 5      # 200, ada strict-transport-security
curl -s  https://labs.vorakai.com/api/health          # {"status":"ok","db":"up"}
curl -s  https://labs.vorakai.com/robots.txt
curl -s  https://labs.vorakai.com/sitemap.xml | grep -c '<loc>'
```

### 10.2 Dari browser

- `https://labs.vorakai.com` → otomatis ke `/en`; ganti bahasa (EN/TET/PT/ID/ZH/KO) dan mode gelap.
- Portofolio → **DEMO** membuka viewer desktop/tablet/mobile.
- Isi **formulir kuota** (dengan lampiran PDF kecil), **booking konsultasi** (unduh `.ics`), dan **chat** — lalu cek di admin: *Leads*, *Consultations*, *Live chat*.
- Sertifikat valid (gembok), tidak ada peringatan *mixed content*.

### 10.3 Konfigurasi di CMS (Admin → SEO & analytics)

| Pengaturan | Tindakan |
|---|---|
| Judul & deskripsi default, gambar Open Graph | Sesuaikan; unggah gambar 1200×630 PNG/JPEG untuk pratinjau tautan |
| Google Search Console | Tempel **token** verifikasi (hanya isi `content`), lalu di Search Console kirim sitemap `https://labs.vorakai.com/sitemap.xml` |
| GA4 / GTM | Isi `G-XXXXXXXXXX` atau `GTM-XXXXXXX`; pastikan kebijakan privasi/persetujuan cookie sesuai hukum pengunjung Anda |
| Kontak | Nomor WhatsApp, email, telepon, alamat (alamat menimpa bawaan di footer) |
| Metrik kepercayaan | **Ganti angka contoh dengan angka nyata** |
| SEO per halaman | Judul/deskripsi/OG khusus; centang *No-index* untuk menyembunyikan halaman dari mesin pencari |

Lalu ganti konten contoh (Langkah 8): Portofolio, Testimoni, Blog, FAQ, Paket layanan (harga!).

> Harga di **paket layanan** (CMS) dan tabel harga **estimator** (`src/lib/pricing.ts`) terpisah. Jika Anda mengubah harga dasar, ubah di keduanya (estimator butuh commit + update, lihat 11.1).

---

## 11. Operasional harian: update, backup, restore, log

### 11.1 Update aplikasi

```bash
cd /opt/voralabs
./deploy/update.sh
```

Skrip: backup → `git pull --ff-only` → `docker compose up -d --build` → tunggu `/api/health` sehat → bersihkan image tak terpakai. Migrasi database berjalan otomatis. Jika health check gagal skrip berhenti dengan pesan; lihat `docker compose logs --tail 100 app`.

Rollback kode: `git log --oneline`, `git checkout <commit-lama>`, `docker compose up -d --build`. Jika migrasi sudah mengubah skema dan Anda perlu mundur penuh, restore backup database (11.4).

Perubahan `NEXT_PUBLIC_*` di `.env` memerlukan build ulang: `docker compose up -d --build`.

### 11.2 Backup otomatis

Siapkan folder dan jadwal harian (02:00 waktu Dili = 17:00 UTC):

```bash
sudo install -d -o deploy -g deploy -m 700 /var/backups/voralabs
sudo touch /var/log/voralabs-backup.log && sudo chown deploy:deploy /var/log/voralabs-backup.log

sudo tee /etc/cron.d/voralabs-backup >/dev/null <<'EOF'
# m h dom mon dow user   command
0 17 * * * deploy cd /opt/voralabs && ./deploy/backup.sh >> /var/log/voralabs-backup.log 2>&1
EOF

# Uji sekali secara manual
cd /opt/voralabs && ./deploy/backup.sh
```

Yang dicadangkan: dump PostgreSQL (`db-*.sql.gz`) dan seluruh unggahan (`storage-*.tar.gz`); 14 hari terakhir disimpan (ubah dengan `KEEP_DAYS`).

**Salin ke luar server** — backup di disk yang sama tidak menyelamatkan Anda jika VPS hilang. Contoh dengan `rclone` ke penyimpanan S3/R2/Drive:

```bash
sudo apt install -y rclone
rclone config                                  # buat remote, misalnya "offsite"
# tambahkan ke akhir baris cron di atas:
#   && rclone copy /var/backups/voralabs offsite:voralabs-backups --max-age 2d
```

Atau gunakan snapshot VPS dari penyedia sebagai lapisan tambahan.

### 11.3 Cek backup bisa dipulihkan (lakukan berkala)

```bash
ls -lh /var/backups/voralabs | tail
gzip -t /var/backups/voralabs/db-*.sql.gz && echo "arsip database utuh"
```

### 11.4 Restore

**Database** (hentikan aplikasi agar tidak ada koneksi aktif):

```bash
cd /opt/voralabs
docker compose stop app
docker compose exec -T db psql -U voradev -d postgres \
  -c "DROP DATABASE IF EXISTS voradev" -c "CREATE DATABASE voradev"
gunzip -c /var/backups/voralabs/db-YYYYMMDD-HHMMSS.sql.gz | docker compose exec -T db psql -U voradev -d voradev
docker compose start app
```

**Unggahan:**

```bash
docker compose stop app
docker run --rm -v voradev_voradev_storage:/data -v /var/backups/voralabs:/backup alpine:3 \
  sh -c "cd /data && tar xzf /backup/storage-YYYYMMDD-HHMMSS.tar.gz"
docker compose start app
```

### 11.5 Log & pemantauan

```bash
docker compose logs --tail 100 -f app          # log aplikasi
docker compose logs --tail 50 db               # log database
sudo journalctl -u caddy -n 100 --no-pager     # Caddy / sertifikat
sudo tail -f /var/log/caddy/voralabs.log       # akses
docker stats --no-stream                       # CPU/RAM kontainer
df -h /  && docker system df                   # ruang disk
```

Pasang pemantau uptime eksternal (UptimeRobot, Better Stack, dll.) pada `https://labs.vorakai.com/api/health` — mengembalikan HTTP 503 bila database tidak terjangkau.

### 11.6 Perawatan berkala

```bash
sudo apt update && sudo apt upgrade -y          # bulanan (keamanan sudah otomatis)
docker image prune -f                           # image dangling
docker builder prune -f                         # cache build lama
```

### 11.7 Lupa kata sandi admin

Dari server, buat hash lalu tulis ke database (ganti email dan kata sandi; gunakan kata sandi yang lolos kebijakan ≥ 10 karakter):

```bash
cd /opt/voralabs
HASH=$(docker compose --profile tools run --rm -T seed node -e "require('bcryptjs').hash(process.argv[1],12).then(h=>console.log(h))" 'KataSandiBaru-123!' | tail -n 1)
docker compose exec -T db psql -U voradev -d voradev \
  -c "UPDATE \"User\" SET \"passwordHash\"='$HASH', active=true WHERE email='admin@vorakai.com'"
```

---

## 12. Konfigurasi lanjutan

### 12.1 Penyimpanan unggahan di S3 / R2 / MinIO

Berguna jika Anda ingin unggahan lepas dari disk VPS (backup & skala lebih mudah). Tambahkan ke `.env`:

```bash
STORAGE_DRIVER=s3
S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com   # kosongkan untuk AWS S3
S3_REGION=auto                                           # atau mis. ap-southeast-1
S3_BUCKET=voralabs-uploads
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
```

Bucket harus **privat**; aplikasi sendiri yang menyajikan gambar CMS (`/api/files/media/…`) dan lampiran (`/api/files/uploads/…`, hanya staf). Jalankan `docker compose up -d` lagi. Berkas yang sudah ada di volume lokal tidak otomatis pindah — salin manual (`rclone`) atau biarkan sampai tidak dibutuhkan.

### 12.2 Mengganti port atau menjalankan beberapa situs

Ubah `APP_PORT` (mis. `3001`) dan arahkan `reverse_proxy` Caddy ke port itu. Untuk dua instalasi di satu server gunakan folder dan **nama project Compose berbeda** (`docker compose -p nama-lain …`); nama volume di `deploy/backup.sh` mengikuti nama project (`STORAGE_VOLUME=…`).

### 12.3 Resource kontainer

Batasi memori jika VPS kecil, lewat berkas override `docker-compose.override.yml`:

```yaml
services:
  app:
    mem_limit: 1g
  db:
    mem_limit: 512m
```

### 12.4 Pembatasan laju (rate limit)

Formulir publik dibatasi per IP di memori aplikasi (kuota 5/jam, booking 6/jam, chat 20/10 menit, login admin 5/15 menit per akun). Batas hilang saat aplikasi restart dan tidak dibagi antar-instance; untuk beberapa instance pindahkan ke Redis.

### 12.5 Memakai Cloudflare

- Pilih mode SSL/TLS **Full (strict)** (Caddy sudah punya sertifikat valid).
- Dengan proxy Cloudflare menyala, Caddy hanya melihat IP Cloudflare sehingga rate limit per-IP akan menggabungkan banyak pengunjung. Solusi sederhana: biarkan record *DNS only*, atau konfigurasikan `trusted_proxies` Cloudflare di Caddy (butuh modul tambahan) agar IP asli terbaca dari `CF-Connecting-IP`.
- Nonaktifkan "Rocket Loader"/minify otomatis yang dapat merusak hidrasi Next.js.

### 12.6 Upgrade PostgreSQL major

Tidak bisa in-place dengan mengganti tag image. Prosedur: backup (11.2) → `docker compose down` → hapus volume `voradev_voradev_pgdata` → ubah `image: postgres:NN-alpine` → `up -d db` → restore dump (11.4).

### 12.7 Email transaksional

Aplikasi saat ini **tidak mengirim email** (konfirmasi booking/kuota tampil di layar, lead dilihat di CMS). Tinjau *Leads* dan *Live chat* secara rutin, atau tambahkan integrasi email/WhatsApp Business API sebagai pengembangan berikutnya.

---

## 13. Alternatif tanpa Docker

> Jalur ini **tidak saya uji** dan lebih banyak perawatan manual; pilih Docker kecuali ada alasan khusus.

**1. Paket dasar**

```bash
sudo apt install -y git build-essential curl postgresql postgresql-contrib
# Node.js LTS (≥ 20.9; 22 atau 24 direkomendasikan), contoh via NodeSource:
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

**2. Database**

```bash
sudo -u postgres psql <<'EOF'
CREATE USER voradev WITH PASSWORD 'GANTI_KATA_SANDI';
CREATE DATABASE voradev OWNER voradev ENCODING 'UTF8';
EOF
```

**3. Aplikasi**

```bash
sudo useradd --system --create-home --home-dir /opt/voralabs --shell /usr/sbin/nologin voralabs
sudo -u voralabs git clone https://github.com/zovoranexia/VoraLabs.git /opt/voralabs/app
cd /opt/voralabs/app
sudo -u voralabs tee .env >/dev/null <<EOF
DATABASE_URL=postgresql://voradev:GANTI_KATA_SANDI@127.0.0.1:5432/voradev?schema=public
NEXT_PUBLIC_SITE_URL=https://labs.vorakai.com
NEXT_PUBLIC_WHATSAPP_NUMBER=67077000000
NEXT_PUBLIC_CONTACT_EMAIL=hello@vorakai.com
AUTH_SECRET=$(openssl rand -base64 32)
AUTH_TRUST_HOST=true
STORAGE_LOCAL_DIR=/opt/voralabs/storage
SEED_ADMIN_EMAIL=admin@vorakai.com
SEED_ADMIN_PASSWORD=GANTI-DENGAN-KATA-SANDI-KUAT
EOF
sudo chmod 600 .env
sudo install -d -o voralabs -g voralabs /opt/voralabs/storage

sudo -u voralabs npm ci
sudo -u voralabs npx prisma migrate deploy
sudo -u voralabs NODE_ENV=production npm run db:seed     # sekali saja
sudo -u voralabs NEXT_BUILD_CPUS=1 NODE_OPTIONS=--max-old-space-size=2560 npm run build
# Mode "standalone" membutuhkan berkas statis disalin ke dalamnya:
sudo -u voralabs cp -r public .next/standalone/public
sudo -u voralabs mkdir -p .next/standalone/.next && sudo -u voralabs cp -r .next/static .next/standalone/.next/static
```

**4. Layanan systemd** (`/etc/systemd/system/voralabs.service`)

```ini
[Unit]
Description=Vora Labs (Next.js)
After=network.target postgresql.service
Requires=postgresql.service

[Service]
User=voralabs
WorkingDirectory=/opt/voralabs/app/.next/standalone
EnvironmentFile=/opt/voralabs/app/.env
Environment=NODE_ENV=production PORT=3000 HOSTNAME=127.0.0.1
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=full
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now voralabs
journalctl -u voralabs -n 50 --no-pager
curl -s http://127.0.0.1:3000/api/health
```

Lanjutkan dengan Caddy (Langkah 9). Update: `git pull`, `npm ci`, `npx prisma migrate deploy`, build + salin statis seperti di atas, `sudo systemctl restart voralabs`. Backup database: `sudo -u postgres pg_dump voradev | gzip > …`; unggahan ada di `/opt/voralabs/storage`.

---

## 14. Pemecahan masalah

| Gejala | Penyebab & solusi |
|---|---|
| Build berhenti/`Killed`/`exit 137` | Kehabisan RAM. Tambah swap (3.6) atau naikkan RAM; pastikan tidak ada proses berat lain. |
| `Conflicting values set for option Signed-By … The list of sources could not be read` | Repositori Docker terdaftar ganda dengan kunci berbeda. Nonaktifkan berkas lama (blok "Cek dulu" di Langkah 4), lalu `sudo apt update`. |
| `permission denied … /var/run/docker.sock` | User belum masuk grup `docker` atau belum login ulang (Langkah 4). |
| `AUTH_SECRET is not set` lalu kontainer berhenti | Isi `AUTH_SECRET` di `.env`, lalu `docker compose up -d`. |
| `password authentication failed for user "voradev"` | `POSTGRES_PASSWORD` diubah setelah database dibuat. Kembalikan nilai lama, atau `docker compose exec db psql -U voradev -c "ALTER USER voradev PASSWORD 'baru'"` lalu samakan `.env`. |
| `Bind for 127.0.0.1:3000 failed: port is already allocated` | Port dipakai proses lain. Ubah `APP_PORT` di `.env` dan Caddyfile. |
| Caddy gagal mendapatkan sertifikat | DNS belum menunjuk ke VPS, port 80/443 tertutup (`ufw status`, firewall penyedia VPS), atau batas Let's Encrypt. Lihat `journalctl -u caddy`. |
| `502 Bad Gateway` | Kontainer `app` belum sehat/mati: `docker compose ps`, `docker compose logs --tail 100 app`, `curl 127.0.0.1:3000/api/health`. |
| Login admin berputar/tidak tersimpan | Akses lewat `http://` bukan `https://`; atau proxy lain mengubah header `Host`/`X-Forwarded-Proto`. Pastikan hanya Caddy di depan dan `AUTH_TRUST_HOST=true`. |
| Unggahan gagal (413 / "File too large") | Naikkan `request_body max_size` di Caddyfile dan `UPLOAD_MAX_BYTES` di `.env`, lalu `docker compose up -d` dan `systemctl reload caddy`. |
| Tampilan/URL lama setelah ubah `NEXT_PUBLIC_*` | Nilai ditanam saat build: `docker compose up -d --build`. |
| Halaman publik kosong tetapi admin jalan | Database belum di-seed (Langkah 8) atau semua konten berstatus Draft. |
| Migrasi gagal saat start | `docker compose logs app`; perbaiki penyebabnya (koneksi/kunci), lalu `docker compose restart app`. Jangan menghapus tabel manual. |
| Disk penuh | `df -h`, `docker system df`, `docker builder prune -f`, `docker image prune -f`, hapus backup lama, periksa `/var/log/caddy`. |
| Docker lambat setelah reboot | Normal beberapa menit pertama (pull/healthcheck); cek `docker compose ps`. |

---

## 15. Checklist go-live

**Server**
- [ ] Login root & kata sandi SSH nonaktif; hanya kunci SSH (`sshd -T` dicek)
- [ ] UFW aktif: hanya SSH, 80, 443; fail2ban berjalan
- [ ] Update keamanan otomatis aktif; swap ada; waktu tersinkron
- [ ] `docker compose ps` → `app` dan `db` **healthy**; port 3000 hanya di `127.0.0.1`

**Aplikasi**
- [ ] `https://labs.vorakai.com` memberi sertifikat valid; `http://` dialihkan ke https
- [ ] `/api/health` → `ok`; `/sitemap.xml` dan `/robots.txt` benar (domain produksi, bukan localhost)
- [ ] `SEED_*` dihapus dari `.env`; `.env` berizin `600`; rahasia tersimpan di password manager
- [ ] Kata sandi admin default diganti; akun `editor@voradev.example` dihapus/dinonaktifkan
- [ ] **Konten contoh (klien, testimoni, metrik, artikel) diganti/dihapus**
- [ ] SEO & analytics terisi (OG, Search Console, GA4/GTM, WhatsApp, email, alamat)
- [ ] Uji formulir kuota + lampiran, booking + `.ics`, chat + balasan admin
- [ ] Uji dari ponsel & dalam beberapa bahasa

**Operasional**
- [ ] Backup harian terjadwal **dan** ada salinan di luar server; restore pernah diuji
- [ ] Pemantau uptime pada `/api/health`
- [ ] Jadwal rutin: cek `/var/run/reboot-required`, `docker system df`, tinjau *Leads* dan *Live chat*

---

### Perintah cepat

```bash
cd /opt/voralabs
docker compose ps                         # status
docker compose logs --tail 100 -f app     # log aplikasi
docker compose restart app                # restart aplikasi
./deploy/update.sh                        # update (backup + build + health check)
./deploy/backup.sh                        # backup manual
docker compose down                       # hentikan (data tetap di volume)
docker compose down -v                    # ⚠️ hentikan DAN HAPUS data (database + unggahan)
```

**Referensi:** [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/) · [Ubuntu 26.04 LTS release notes](https://documentation.ubuntu.com/release-notes/26.04/) · [Instalasi Caddy](https://caddyserver.com/docs/install) · README proyek: [`../README.md`](../README.md)
