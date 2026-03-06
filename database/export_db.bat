@echo off
chcp 65001 >nul
echo ============================================
echo   TICKETOON - Export Database
echo ============================================
echo   Script ini akan mengexport database
echo   "cinema" beserta semua data ke file SQL.
echo ============================================
echo.

set ROOT_DIR=%~dp0

set /p MYSQL_USER=Masukkan MySQL username (default: root): 
if "%MYSQL_USER%"=="" set MYSQL_USER=root

set /p MYSQL_PASS=Masukkan MySQL password (kosongkan jika tidak ada): 

echo.
echo Mengexport database...

if "%MYSQL_PASS%"=="" (
    mysqldump -u %MYSQL_USER% --routines --triggers --single-transaction cinema > "%ROOT_DIR%ticketoon_db_backup.sql"
) else (
    mysqldump -u %MYSQL_USER% -p%MYSQL_PASS% --routines --triggers --single-transaction cinema > "%ROOT_DIR%ticketoon_db_backup.sql"
)

if %ERRORLEVEL% neq 0 (
    echo [ERROR] Gagal export database!
    echo Pastikan MySQL sudah running dan database "cinema" ada.
) else (
    echo [OK] Database berhasil diexport ke:
    echo      %ROOT_DIR%ticketoon_db_backup.sql
)

echo.
pause
