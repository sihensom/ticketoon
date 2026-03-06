<p align="center">
  <h1 align="center">🎬 TICKETOON</h1>
  <p align="center"><strong>Cinema Ticket Booking System — Single-Tenant</strong></p>
  <p align="center">
    Sistem pemesanan tiket bioskop terintegrasi dengan 3 komponen:<br/>
    <b>Mobile App (Kasir)</b> • <b>Web Admin Dashboard</b> • <b>REST API Backend</b>
  </p>
</p>

---

## 📑 Daftar Isi

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Database Schema](#-database-schema)
- [Flow Aplikasi](#-flow-aplikasi)
- [Prasyarat](#-prasyarat)
- [Setup & Instalasi](#-setup--instalasi)
  - [1. Setup Database (MySQL)](#1-setup-database-mysql)
  - [2. Setup Backend API](#2-setup-backend-api)
  - [3. Setup Web Admin](#3-setup-web-admin)
  - [4. Setup Mobile App (Flutter)](#4-setup-mobile-app-flutter)
- [Menghubungkan HP Fisik ke Localhost](#-menghubungkan-hp-fisik-ke-localhost)
  - [Metode 1: IP Address (Jaringan WiFi Sama)](#metode-1-ip-address-jaringan-wifi-sama---direkomendasikan)
  - [Metode 2: Ngrok (Tunnel Internet)](#metode-2-ngrok-tunnel-internet)
- [Migrasi ke Komputer Lain](#-migrasi-ke-komputer-lain)
- [API Endpoints](#-api-endpoints)
- [Socket.IO Events](#-socketio-events)
- [Real-time API Monitor](#-real-time-api-monitor)
- [Akun Default](#-akun-default)
- [Troubleshooting](#-troubleshooting)

---

## 🔭 Overview

**Ticketoon** adalah sistem pemesanan tiket bioskop single-tenant (satu bioskop) yang terdiri dari 3 komponen utama:

| Komponen | Deskripsi | Pengguna |
|---|---|---|
| **ticketoon** (Mobile App) | Aplikasi Flutter untuk kasir melakukan pemesanan tiket & makanan, memilih kursi real-time, dan mencetak struk via thermal printer | **Kasir** |
| **ticketoon-web** (Web Dashboard) | Dashboard admin berbasis React untuk mengelola film, studio, jadwal tayang, makanan/minuman, dan melihat laporan pesanan | **Admin** |
| **ticketoon-api** (Backend API) | REST API sebagai backend utama yang menangani autentikasi, CRUD data, real-time seat update, dan logika bisnis | **Semua** |

---

## 🛠 Tech Stack

### Backend API (`ticketoon-api/`)
| Teknologi | Versi | Fungsi |
|---|---|---|
| **Node.js** | ≥18 | Runtime JavaScript |
| **Express.js** | 5.x | Web framework |
| **Prisma ORM** | 5.22 | Object-Relational Mapping |
| **MySQL** | 8.x | Database relasional |
| **Socket.IO** | 4.x | Real-time communication (seat updates) |
| **JWT** | - | Autentikasi token-based |
| **node-cron** | - | Scheduled tasks (auto-expire orders) |

### Web Admin Dashboard (`ticketoon-web/`)
| Teknologi | Versi | Fungsi |
|---|---|---|
| **React** | 19.x | UI library |
| **Vite** | 7.x | Build tool & dev server |
| **TailwindCSS** | 4.x | Utility-first CSS framework |
| **React Router** | 7.x | Client-side routing |

### Mobile App (`ticketoon/`)
| Teknologi | Versi | Fungsi |
|---|---|---|
| **Flutter** | 3.x | Cross-platform mobile framework |
| **Provider** | 6.x | State management |
| **Dio** | 5.x | HTTP client |
| **Socket.IO Client** | 2.x | Real-time communication |

---

## 🚀 Setup & Instalasi

### 1. Setup Database (MySQL)
1. Buat database baru bernama `cinema` di MySQL/phpMyAdmin.
2. Import file `database/ticketoon_db.sql`.

### 2. Setup Backend API
```bash
cd ticketoon-api
npm install
# Edit .env (sesuaikan DATABASE_URL)
node src/server.js
```

### 3. Setup Web Admin
```bash
cd ticketoon-web
npm install
npm run dev
```

### 4. Setup Mobile App (Flutter)
```bash
cd ticketoon
flutter pub get
# Edit lib/config/api_config.dart (sesuaikan IP/URL API)
flutter run
```

---

## 🔌 Socket.IO Events

Aplikasi menggunakan Socket.IO untuk sinkronisasi kursi real-time.

### Client → Server
- `join_showtime`: Bergabung ke room jadwal tertentu.
  ```javascript
  socket.emit('join_showtime', { showtimeId: 1 });
  ```

### Server → Client
- `seat_update`: Diterima ketika ada perubahan status kursi (pindah/bayar/batal).
  ```javascript
  socket.on('seat_update', (data) => {
    // data: { showtimeId, seats: [...] }
  });
  ```

---

## 📊 Real-time API Monitor

Dapatkan visibilitas penuh terhadap performa API Anda secara langsung di terminal.

- **Banner Info**: Menampilkan status server, port, dan penggunaan memori saat startup.
- **Request Logging**: Setiap HTTP request dicatat secara real-time dengan status code dan latensi.
- **Error Tracking**: Detailed error reporting untuk internal server errors (5xx).
- **Periodic Stats**: Ringkasan performa (CPU, Memory, RPS, Errors) setiap 60 detik.

---

## 🔑 API Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/api/auth/login` | Autentikasi User |
| GET | `/api/films` | Daftar Film |
| GET | `/api/studios` | Daftar Studio |
| GET | `/api/showtimes` | Jadwal Tayang |
| POST | `/api/orders` | Buat Pesanan Baru |
| GET | `/api/foods` | Daftar Makanan |

---

## 👤 Akun Default

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@cinema.com` | `admin123` |
| **Kasir** | `kasir1@cinema.com` | `kasir123` |

---

## 🔧 Troubleshooting
- **Koneksi Database Gagal**: Pastikan MySQL berjalan (XAMPP/Docker) dan port 3306 terbuka.
- **HP Tidak Bisa Konek API**: Pastikan HP dan Laptop di WiFi yang sama, gunakan alamat IP Laptop di `api_config.dart`.
- **Kursi Tidak Update**: Cek apakah Socket.IO terblokir oleh firewall atau URL `socketUrl` salah.
