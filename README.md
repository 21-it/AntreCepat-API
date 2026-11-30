# 🍱 AntreCepat API — Sistem Pre-Order Kantin Sekolah

**AntreCepat** adalah aplikasi *Backend REST API* untuk layanan pemesanan makanan (*pre-order*) di kantin sekolah. Aplikasi ini dibangun menggunakan **NestJS**, **TypeORM**, dan **PostgreSQL (Supabase)** sebagai bagian dari *Project Akhir Backend Development* kelas XI RPL, sekaligus menjadi fondasi API untuk pengembangan frontend pada semester genap.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-FE0803?style=for-the-badge&logo=typeorm&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

---

## 🔗 Lampiran Google Drive (ERD & Video Presentasi)

Seluruh dokumen pendukung tugas dapat diakses melalui tautan Google Drive berikut:

* **📁 Folder Utama Google Drive:** [Klik di sini untuk membuka Folder Lampiran](https://drive.google.com/drive/folders/1Fd3PXnMT_rb8l2CFaQKiNWOJk0EabsP4?usp=drive_link)
* **🗂️ File ERD (PNG / PDF / DBML):** [Klik di sini untuk melihat File ERD](https://drive.google.com/file/d/1878y2_uppUuT1VyEOTsFgzF0qfR1XhJL/view?usp=sharing)
* **🎥 Video Presentasi & Demo API:** [Klik di sini untuk menonton Video Presentasi](https://drive.google.com/file/d/MASUKKAN_ID_FILE_VIDEO_DI_SINI/view)

> *Pastikan akses berbagi Google Drive sudah diatur ke **"Siapa saja yang memiliki link (Viewer)"**.*

---

## 🎯 Latar Belakang & Tujuan

### Permasalahan
Waktu istirahat sekolah relatif singkat (15–30 menit), namun sering kali habis hanya untuk mengantre di kantin atau makanan yang diinginkan sudah terjual habis. Di sisi lain, penjual kantin kewalahan menerima pesanan yang menumpuk secara bersamaan.

### Tujuan & Manfaat
1. **Efisiensi Waktu Siswa:** Siswa dapat memesan makanan sebelum jam istirahat dan memilih slot waktu pengambilan (`BREAK_1` atau `BREAK_2`).
2. **Manajemen Stok Real-Time bagi Penjual:** Penjual kantin (*merchant*) dapat mengatur stok harian dan memproses pesanan masuk secara terstruktur.
3. **Keamanan Data & Transaksi:** Mengurangi risiko *overselling* (stok minus) melalui mekanisme transaksi database (*atomic transaction*).

---

## ✨ Fitur Utama

* **Autentikasi & Otorisasi (JWT + RBAC):** Registrasi, login dengan password terenkripsi (`bcrypt`), dan pembatasan akses berdasarkan role (`STUDENT`, `MERCHANT`, `ADMIN`).
* **Manajemen Lapak Kantin (`Stalls`):** Pembuatan profil lapak, pembaruan informasi, serta pengaturan status buka/tutup lapak.
* **Manajemen Menu & Stok (`Menus`):** CRUD menu makanan/minuman, filter berdasarkan lapak & ketersediaan, serta endpoint khusus untuk update cepat stok harian.
* **Pre-Order dengan Database Transaction (`Orders`):**
  * Pemesanan multi-item dalam satu lapak pada slot waktu istirahat tertentu.
  * Validasi stok otomatis menggunakan *pessimistic write lock* (mencegah *race condition*) dan pengurangan stok dalam satu transaksi.
  * Penyimpanan *snapshot* harga (`price_at_order`) agar riwayat transaksi aman jika harga menu berubah di kemudian hari.
  * Pembaruan status pesanan bertahap (`PENDING` → `PREPARING` → `READY` → `COMPLETED`).
  * Pembatalan pesanan oleh siswa (selama masih `PENDING`) yang otomatis mengembalikan stok menu.
* **Validasi Global & Dokumentasi Swagger:** Validasi payload otomatis dengan `class-validator` dan dokumentasi interaktif OpenAPI/Swagger di `/api/docs`.

---

## 🗄️ Rancangan Database (ERD)

Database menggunakan **PostgreSQL di Supabase** dengan 5 tabel utama:

| Tabel | Fungsi Utama | Relasi |
| :--- | :--- | :--- |
| `users` | Data pengguna (`STUDENT`, `MERCHANT`, `ADMIN`) | 1-to-1 ke `stalls`, 1-to-Many ke `orders` |
| `stalls` | Profil lapak kantin milik merchant | 1-to-Many ke `menus` dan `orders` |
| `menus` | Daftar menu, harga, dan stok harian tiap lapak | Many-to-One ke `stalls`, 1-to-Many ke `order_items` |
| `orders` | Transaksi pre-order, slot ambil, total harga, dan status | Many-to-One ke `users` & `stalls`, 1-to-Many ke `order_items` |
| `order_items` | Rincian item menu, jumlah, dan harga saat dipesan | Many-to-One ke `orders` (Cascade) & `menus` |

*ERD AntreCepat-api*

![ERD AntreCepat](./docs/erd.png)


---

## 📁 Struktur Folder Project

```text
src/
├── common/
│   ├── decorators/     # @Roles() dan @CurrentUser()
│   ├── enums/          # UserRole, PickupSlot, OrderStatus
│   └── guards/         # JwtAuthGuard dan RolesGuard
├── auth/               # Register, Login, JWT Strategy
├── users/              # Entity & Service User
├── stalls/             # CRUD Lapak Kantin
├── menus/              # CRUD Menu & Update Stok
├── orders/             # Transaksi Pre-Order, Status, & Pembatalan
├── app.module.ts       # Konfigurasi TypeORM Supabase & Registrasi Modul
└── main.ts             # Global ValidationPipe, CORS, & Setup Swagger
```

---

## 🚀 Step-by-Step Instalasi & Menjalankan Project

### Prasyarat
Pastikan perangkatmu sudah terpasang:
* [Node.js](https://nodejs.org/) v18 LTS atau lebih baru
* `npm` atau `yarn`
* Akun [Supabase](https://supabase.com/dashboard/org/qfgdblhintdspvslfpwo) (PostgreSQL)

### Langkah 1: Clone Repository
```bash
git clone [https://github.com/USERNAME_GITHUB/antrecepat-api.git](https://github.com/USERNAME_GITHUB/antrecepat-api.git)
cd antrecepat-api
```

### Langkah 2: Install Dependencies
```bash
npm install
```

### Langkah 3: Konfigurasi Environment Variable (`.env`)
1. Buka dashboard project **Supabase** → klik tombol **Connect** → pilih **Connection String** dengan metode **Session Pooler** (IPv4, port `5432`).
2. Duplikat file `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
3. Isi file `.env` dengan kredensial milikmu:
   ```env
   PORT=3000
   DATABASE_URL=postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres](https://aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres)
   JWT_SECRET=ganti_dengan_secret_key_panjang_dan_aman
   JWT_EXPIRES_IN=1d
   ```

### Langkah 4: Jalankan Server Development
```bash
npm run start:dev
```
Saat server berjalan pertama kali, TypeORM (`synchronize: true`) akan otomatis membuat ke-5 tabel dan tipe enum ke database PostgreSQL di Supabase.

### Langkah 5: Akses Dokumentasi Swagger
Buka browser dan kunjungi:
* **Base URL API:** `http://localhost:3000`
* **Swagger UI:** `http://localhost:3000/api/docs`

---

## 📚 Daftar Endpoint REST API

### 1. Auth
| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Publik | Registrasi akun baru (`STUDENT` / `MERCHANT`) |
| `POST` | `/auth/login` | Publik | Login dan mendapatkan JWT Access Token |
| `GET` | `/auth/me` | Login | Menampilkan profil user yang sedang login |

### 2. Stalls (Lapak Kantin)
| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/stalls` | Publik | Daftar semua lapak (filter `?isOpen=true`) |
| `GET` | `/stalls/:id` | Publik | Detail lapak beserta daftar menunya |
| `POST` | `/stalls` | `MERCHANT` | Membuat profil lapak baru (maks. 1 lapak/merchant) |
| `PATCH` | `/stalls/:id` | `MERCHANT` / `ADMIN` | Mengubah info atau status buka/tutup lapak |
| `DELETE` | `/stalls/:id` | `MERCHANT` / `ADMIN` | Menghapus lapak |

### 3. Menus
| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/menus` | Publik | Daftar menu (filter `?stallId=...&available=true`) |
| `GET` | `/menus/:id` | Publik | Detail satu menu |
| `POST` | `/menus` | `MERCHANT` | Menambahkan menu baru ke lapak sendiri |
| `PATCH` | `/menus/:id` | `MERCHANT` | Mengedit detail menu milik sendiri |
| `PATCH` | `/menus/:id/stock` | `MERCHANT` | Update cepat stok harian menu |
| `DELETE` | `/menus/:id` | `MERCHANT` | Menghapus menu milik sendiri |

### 4. Orders (Pre-Order)
| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | `STUDENT` | Membuat pre-order baru (potong stok otomatis via transaksi) |
| `GET` | `/orders` | `STUDENT` / `MERCHANT` | Melihat riwayat pesanan siswa / pesanan masuk merchant (`?slot=&status=`) |
| `GET` | `/orders/:id` | Pemilik / Merchant | Detail satu pesanan lengkap dengan rincian item |
| `PATCH` | `/orders/:id/status` | `MERCHANT` | Ubah status bertahap: `PREPARING` → `READY` → `COMPLETED` |
| `PATCH` | `/orders/:id/cancel` | `STUDENT` | Batalkan pesanan berstatus `PENDING` & kembalikan stok |

---

## 🧪 Step-by-Step Pengujian API (Swagger)

Ikuti alur skenario berikut di `http://localhost:3000/api/docs` untuk menguji seluruh fitur secara end-to-end:

1. **Buat Akun Merchant:** Jalankan `POST /auth/register` dengan `role: "MERCHANT"`, lalu salin `accessToken` dari response.
2. **Otorisasi Merchant:** Klik tombol **Authorize** di kanan atas Swagger, masukkan token merchant, lalu klik **Authorize**.
3. **Buat Lapak & Menu:**
   * Jalankan `POST /stalls` untuk membuat lapak (salin `id` lapak).
   * Jalankan `POST /menus` untuk menambahkan menu dengan `stock: 10` (salin `id` menu).
4. **Buat Akun Siswa:** Jalankan `POST /auth/register` dengan `role: "STUDENT"`, salin `accessToken` siswa, lalu klik **Authorize** → **Logout** → masukkan token siswa.
5. **Uji Transaksi Pre-Order:**
   * Jalankan `POST /orders` dengan `stallId`, `pickupSlot: "BREAK_1"`, dan `quantity: 2`.
   * Jalankan `GET /menus` untuk memastikan stok otomatis berkurang dari `10` menjadi `8`.
6. **Uji Pembatalan (Opsional):** Jalankan `PATCH /orders/:id/cancel` pada pesanan `PENDING`, lalu cek `GET /menus` untuk memastikan stok kembali menjadi `10`.
7. **Uji Update Status Merchant:** Buat satu order lagi, ganti token Swagger kembali ke token **Merchant**, lalu uji `PATCH /orders/:id/status` secara berurutan: `PREPARING` → `READY` → `COMPLETED`.

### 📸 Bukti Pengujian Swagger
*(Simpan screenshot hasil uji endpoint di folder `docs/screenshots/` lalu tampilkan di sini)*

| Skenario Pengujian | Bukti Screenshot |
| :--- | :--- |
| Halaman Utama Swagger UI | ![Swagger UI](./docs/screenshots/swagger-overview.png) |
| Register | ![Auth Test Register](./docs/screenshots/test-register-auth.png) |
| Login (JWT Token) | ![Auth Test Login](./docs/screenshots/test-login-auth.png) |
| Lapak Kantin | ![Test Lapak Kantin](./docs/screenshots/detail-lapak.png) |
| Update Lapak Kantin | ![Test Update Lapak Kantin](./docs/screenshots/update-lapak.png) |
| Daftar Menu | ![Test Daftar Menu Lapak](./docs/screenshots/detail-menu.png) |
| Update Daftar Menu | ![Test Update Daftar Menu](./docs/screenshots/update-menu.png) |
| Create Pre-Order | ![Pre-Order Test](./docs/screenshots/buat-pre-order.png) |
| Update Stock | ![Test Update Stock](./docs/screenshots/update-stok-menu.png) |
| Batalkan Pesanan | ![Test Batalkan Pesanan](./docs/screenshots/batalkan-pesanan.png) |

---

## 👤 Identitas Pembuat

* **Nama:** Asril Ilham Nur Firmansyah
* **Kelas:** XI RPL 1
* **Sekolah:** SMK TELKOM MALANG
* **GitHub:** [@username-github](https://github.com/21-it)
