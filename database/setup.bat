@echo off
chcp 65001 >nul
echo ============================================
echo   TICKETOON - Setup Otomatis (Windows)
echo ============================================
echo.

:: Cek apakah Node.js terinstall
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js belum terinstall!
    echo Download di: https://nodejs.org/
    pause
    exit /b 1
)

:: Cek apakah MySQL bisa diakses
where mysql >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [WARNING] MySQL CLI tidak ditemukan di PATH.
    echo Pastikan MySQL sudah running (via XAMPP atau MySQL Server).
    echo Anda bisa import database manual via phpMyAdmin.
    echo.
)

:: Ambil root directory (parent dari folder database)
set ROOT_DIR=%~dp0..
cd /d "%ROOT_DIR%"

echo [1/6] Mengimport database...
echo.
set /p MYSQL_USER=Masukkan MySQL username (default: root): 
if "%MYSQL_USER%"=="" set MYSQL_USER=root

set /p MYSQL_PASS=Masukkan MySQL password (kosongkan jika tidak ada): 

if "%MYSQL_PASS%"=="" (
    mysql -u %MYSQL_USER% < database\ticketoon_db.sql
) else (
    mysql -u %MYSQL_USER% -p%MYSQL_PASS% < database\ticketoon_db.sql
)

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gagal import database! Pastikan MySQL sudah running.
    echo Anda juga bisa import manual via phpMyAdmin.
    echo.
) else (
    echo [OK] Database berhasil diimport!
    echo.
)

echo [2/6] Setup Backend API...
cd ticketoon-api

:: Update .env database URL
echo.
echo Mengupdate .env...
if "%MYSQL_PASS%"=="" (
    powershell -Command "(Get-Content .env) -replace 'DATABASE_URL=\"mysql://.*\"', 'DATABASE_URL=\"mysql://%MYSQL_USER%:@localhost:3306/cinema\"' | Set-Content .env"
) else (
    powershell -Command "(Get-Content .env) -replace 'DATABASE_URL=\"mysql://.*\"', 'DATABASE_URL=\"mysql://%MYSQL_USER%:%MYSQL_PASS%@localhost:3306/cinema\"' | Set-Content .env"
)

echo [3/6] Install dependencies API...
call npm install
echo.

echo [4/6] Generate Prisma Client...
call npx prisma generate
echo.

cd ..

echo [5/6] Setup Web Admin...
cd ticketoon-web
call npm install
cd ..
echo.

echo [6/6] Setup Mobile App...
cd ticketoon
where flutter >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Flutter belum terinstall atau tidak di PATH.
    echo Download di: https://flutter.dev/docs/get-started/install
    echo Setelah install, jalankan: flutter pub get
) else (
    call flutter pub get
)
cd ..
echo.

echo ============================================
echo   SETUP SELESAI!
echo ============================================
echo.
echo Cara menjalankan:
echo.
echo   1. Backend API:
echo      cd ticketoon-api
echo      node src/server.js
echo.
echo   2. Web Admin (terminal baru):
echo      cd ticketoon-web
echo      npm run dev
echo.
echo   3. Mobile App (terminal baru):
echo      cd ticketoon
echo      flutter run
echo.
echo Akun Default:
echo   Admin  : admin@cinema.com / admin123
echo   Kasir 1: kasir1@cinema.com / kasir123
echo   Kasir 2: kasir2@cinema.com / kasir123
echo ============================================
pause
