#!/bin/bash

echo "============================================"
echo "  TICKETOON - Setup Otomatis (Linux/Mac)"
echo "============================================"
echo ""

# Cek dependencies
command -v node >/dev/null 2>&1 || { echo "[ERROR] Node.js belum terinstall! Download di: https://nodejs.org/"; exit 1; }
command -v mysql >/dev/null 2>&1 || echo "[WARNING] MySQL CLI tidak ditemukan. Import database manual via phpMyAdmin."

# Ambil root directory
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "[1/6] Mengimport database..."
echo ""
read -p "Masukkan MySQL username (default: root): " MYSQL_USER
MYSQL_USER=${MYSQL_USER:-root}

read -sp "Masukkan MySQL password (kosongkan jika tidak ada): " MYSQL_PASS
echo ""

if [ -z "$MYSQL_PASS" ]; then
    mysql -u "$MYSQL_USER" < database/ticketoon_db.sql
else
    mysql -u "$MYSQL_USER" -p"$MYSQL_PASS" < database/ticketoon_db.sql
fi

if [ $? -ne 0 ]; then
    echo "[ERROR] Gagal import database! Pastikan MySQL sudah running."
    echo "Anda juga bisa import manual via phpMyAdmin."
else
    echo "[OK] Database berhasil diimport!"
fi
echo ""

echo "[2/6] Setup Backend API..."
cd ticketoon-api

echo "Mengupdate .env..."
if [ -z "$MYSQL_PASS" ]; then
    sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"mysql://${MYSQL_USER}:@localhost:3306/cinema\"|" .env
else
    sed -i "s|DATABASE_URL=.*|DATABASE_URL=\"mysql://${MYSQL_USER}:${MYSQL_PASS}@localhost:3306/cinema\"|" .env
fi

echo "[3/6] Install dependencies API..."
npm install
echo ""

echo "[4/6] Generate Prisma Client..."
npx prisma generate
echo ""

cd "$ROOT_DIR"

echo "[5/6] Setup Web Admin..."
cd ticketoon-web
npm install
cd "$ROOT_DIR"
echo ""

echo "[6/6] Setup Mobile App..."
cd ticketoon
if command -v flutter >/dev/null 2>&1; then
    flutter pub get
else
    echo "[WARNING] Flutter belum terinstall."
    echo "Download di: https://flutter.dev/docs/get-started/install"
    echo "Setelah install, jalankan: flutter pub get"
fi
cd "$ROOT_DIR"
echo ""

echo "============================================"
echo "  SETUP SELESAI!"
echo "============================================"
echo ""
echo "Cara menjalankan:"
echo ""
echo "  1. Backend API:"
echo "     cd ticketoon-api"
echo "     node src/server.js"
echo ""
echo "  2. Web Admin (terminal baru):"
echo "     cd ticketoon-web"
echo "     npm run dev"
echo ""
echo "  3. Mobile App (terminal baru):"
echo "     cd ticketoon"
echo "     flutter run"
echo ""
echo "Akun Default:"
echo "  Admin  : admin@cinema.com / admin123"
echo "  Kasir 1: kasir1@cinema.com / kasir123"
echo "  Kasir 2: kasir2@cinema.com / kasir123"
echo "============================================"
