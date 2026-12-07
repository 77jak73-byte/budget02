#!/bin/bash
# Prosty skrypt uruchamiający aplikację Budżet Domowy
# Działa na Linux/Mac. Na Windows użyj start.bat lub instrukcji z README.

echo "=== Budżet Domowy – uruchamianie ==="
echo ""

# Sprawdź czy Node.js jest zainstalowany
if ! command -v node &> /dev/null; then
  echo "BŁĄD: Nie znaleziono Node.js."
  echo "Pobierz i zainstaluj Node.js ze strony: https://nodejs.org"
  echo "Wybierz wersję LTS (zalecana)."
  exit 1
fi

echo "Node.js: $(node -v)"
echo ""

# Zainstaluj zależności jeśli nie ma node_modules
if [ ! -d "node_modules" ]; then
  echo "Instaluję potrzebne pakiety (to może chwilę potrwać przy pierwszym uruchomieniu)..."
  npm install
  echo ""
fi

echo "Uruchamiam aplikację..."
echo "Po chwili otwórz przeglądarkę i wejdź na adres: http://localhost:3000"
echo ""
echo "Aby zatrzymać aplikację, naciśnij Ctrl+C"
echo ""

npm run dev
