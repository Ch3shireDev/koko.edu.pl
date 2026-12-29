# Koko

Darmowa platforma do nauki przedmiotów ścisłych przez rozwiązywanie wielu krótkich zadań. Ma wciągać jak gra i uczyć jak dobry korepetytor.

**Stan:** nowa aplikacja (React, PWA, działa offline) ma ponad 4600 zadań i prawie 700 generatorów w 220 działach, od klasy 4 do matury. W chemii jest trening całego układu okresowego. Na próbę są też końcówki szachowe, czytanie nut na znanych melodiach i egzamin z ochrony przyrody dla ekologów. Ponad 600 z nich ma rysunek, wykres lub schemat. Są przykłady krok po kroku, krótkie lekcje, trudność dobierana do ucznia, powtórki w odstępach, seria dni i kopia postępu. Działy tworzą mapę krain z medalami, a za naukę są skrzynki z kartami do albumu. Maskotką jest kura Koko.

## Założenia

- **Wiedza przed retencją.** Aplikacja ma wciągać po to, żeby uczeń umiał jak najwięcej w dłuższym czasie.
- **Mobile first.** Projektujemy na telefon trzymany w jednej ręce.
- **Ostra gamifikacja.** Serie, punkty, skrzynki, osiągnięcia i mapa krain nakręcają do kolejnych zadań.
- **Non profit.** Bez płatnych skrzynek, abonamentu i limitów nauki. Jedyny koszt to domena.
- **Bez konta i serwera.** Strona statyczna na GitHub Pages, postęp zapisany w przeglądarce.
- **Pięć przedmiotów:** matematyka, fizyka, chemia, biologia, informatyka.

## Research

1. [Jak gamifikacja trzyma ucznia](research/01-retencja-gamifikacja.md)
2. [Co sprawia, że powtarzalna nauka jest przyjemna i skuteczna](research/02-przyjemna-powtarzalna-nauka.md)
3. [Katalog mechanik dla Koko](research/03-katalog-mechanik.md)

## Domena

Strona działa pod **koko.edu.pl** (ustawienia GitHub Pages, DNS w home.pl). Dawna nazwa projektu to Cerebri (cerebri.pl).

## Uruchomienie

Potrzebny jest Node 24.

```bash
npm install
npm run dev
```

- `npm run check`: typy i testy, w tym sprawdzenie wszystkich zadań
- `npm run build` i `npm run preview`: wersja produkcyjna. Tryb offline działa tylko w niej.

Push na `master` publikuje stronę pod koko.edu.pl przez GitHub Actions.

## Co jest w repozytorium

| Folder | Zawartość |
|---|---|
| `content/` | Zadania w YAML, [opis formatu](content/README.md) |
| `src/` | Aplikacja React |
| `public/` | Ikony i przekierowanie ze starych adresów |
| `data/` | Arkusze egzaminacyjne z matematyki (PDF i HTML), jeszcze nieprzerobione na zadania |
| `azure/` | Osobny moduł: quiz i artykuły do egzaminu Azure AI-200, kopia [repozytorium azure](https://github.com/Ch3shireDev/azure) |
| `research/` | Obserwacje i decyzje projektowe |

## Plan

1. ~~Research i zasady~~
2. ~~React, PWA i zadania w YAML~~
3. ~~Silnik lekcji: krótkie lekcje, powrót błędnych zadań, powtórki, seria dni, eksport postępu~~
4. ~~Skrzynki i mapa działów~~, osiągnięcia
5. ~~Program od klasy 4 do matury~~ według [podstawy programowej](https://zpe.gov.pl/podstawa-programowa) na rok 2025/2026
6. ~~Zadania z rysunkami w 206 działach~~
7. Powiadomienia push
