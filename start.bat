@echo off
echo === Budzet Domowy – uruchamianie ===
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo BLAD: Nie znaleziono Node.js.
  echo Pobierz i zainstaluj Node.js ze strony: https://nodejs.org
  echo Wybierz wersje LTS (zalecana).
  pause
  exit /b 1
)

echo Node.js:
node -v
echo.

if not exist node_modules (
  echo Instaluje potrzebne pakiety (to moze chwile potrwac przy pierwszym uruchomieniu)...
  call npm install
  echo.
)

echo Uruchamiam aplikacje...
echo Po chwili otworz przegladarke i wejdz na adres: http://localhost:3000
echo.
echo Aby zatrzymac aplikacje, nacisnij Ctrl+C
echo.

call npm run dev
pause
