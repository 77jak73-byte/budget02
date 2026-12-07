# Budżet Domowy

Nowoczesna, responsywna aplikacja webowa do zarządzania budżetem domowym.

## Funkcje

- Panel główny z saldem, przychodami, wydatkami i oszczędnościami
- Dodawanie / edycja / usuwanie transakcji (przychód / wydatek)
- Kategorie z ikonami i kolorami (wbudowane + możliwość rozszerzenia)
- Budżety miesięczne z limitami i paskami postępu
- Cele oszczędnościowe z postępem
- Raporty i eksport do CSV
- Transakcje cykliczne (oznaczenie)
- Proste konto użytkownika (logowanie / rejestracja – dane lokalne)
- Tryb jasny / ciemny
- Responsywny interfejs: boczne menu na desktopie, dolna nawigacja na mobile
- Przykładowe dane demonstracyjne

## Uruchomienie lokalne

```bash
cd budget-app
npm install
npm run dev
```

Otwórz http://localhost:3000

## Wdrożenie

Wgraj na GitHub i połącz z Vercel (instrukcja w poprzednich wersjach README lub standardowa dla Next.js).

## Uwagi

- Dane przechowywane lokalnie w przeglądarce (localStorage). 
- W wersji produkcyjnej z prawdziwym kontem i bazą danych można podłączyć Supabase / Firebase / własne API.
- Aplikacja jest w pełni funkcjonalna jako MVP+ i gotowa do dalszego rozwijania.
