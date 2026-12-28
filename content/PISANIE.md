# Jak pisać działy

Instrukcja dla autorów, także dla agentów. Format plików: [README.md](README.md). Wzory stylu: `biology/weather.yml`, `biology/ecosystems.yml`, `chemistry/reactions.yml`, `math/areas.yml`.

## Zakres

- Najpierw przeczytaj wymagania działu w [podstawie programowej](https://zpe.gov.pl/podstawa-programowa) i trzymaj się etapu. Szkoła podstawowa: `/szkola-podstawowa/<przedmiot>`, liceum: `/szkola-ponadpodstawowa/<przedmiot>`.
- Plik nazwij po angielsku, unikalnie w całym `content/`. Podmień placeholder w `subject.yml` na nazwę pliku, w tym samym miejscu.
- Dział ma tytuł, opis, własną ikonę, 1-2 przykłady (jeśli jest co liczyć lub układać), 16-24 zadania i 1-4 generatory wszędzie, gdzie da się losować liczby.
- `requires` tylko tam, gdzie bez wcześniejszego działu nie da się ruszyć. Bez cykli i tylko w tym samym przedmiocie.
- Id zadania to `<nazwa-pliku>-01`. Id generatora jest unikalne w całym projekcie.
- Około 30% zadań łatwych, 45% średnich i 25% trudnych. Na poziomach 1-2 musi być co najmniej 10 zadań i generatorów.

## Jakość

1. Każdą odpowiedź sprawdź dwa razy, a liczbową skryptem. Poprawna jest dokładnie jedna. Wszystkie dane są w treści albo na [rysunku](README.md#rysunki).
2. Błędne odpowiedzi to wiarygodne pomyłki z tego samego działu. Jeśli odpowiedź odpada bez wiedzy, wymień ją.
3. Poprawna odpowiedź jest najdłuższa w około 25% zadań i najkrótsza w około 25%. Szczegóły idą do `explanation`.
4. Pytaj o zastosowanie, analizę sytuacji lub doświadczenia, szukanie błędu i skutki, a nie głównie o definicje.
5. W jednym dziale dwa zadania nie mogą pytać o to samo, także zwykłe zadanie i generator. Wyjątek to celowy trening rachunków. Podobny temat w późniejszym dziale jest w porządku, ale nie to samo pytanie.
6. Odpowiedzi są tasowane: bez „A i C” i „wszystkie powyższe”. Prawda/fałsz najwyżej dwa razy w dziale.
7. Wyjaśnienie to 1-2 krótkie zdania: dlaczego tak, najlepiej z nazwaniem typowego błędu.
8. Zwracaj się na „ty”, bez form zdradzających płeć ucznia. Słowa dobierz do wieku. Bez długich myślników.
9. W tekście `2,5`, we wzorach `2{,}5`, dzielenie `:`. Wzory w `$...$`, jednostki poza wzorem.
10. Generator daje liczby całkowite i 4 różne odpowiedzi dla każdego losowania. Podaj 5-6 błędnych wyrażeń opartych na typowych pomyłkach. Najwyżej 20 000 możliwych losowań. Pytanie musi brzmieć poprawnie po polsku dla każdej liczby.
11. Tekst w yml z `:` lub `#` bierz w cudzysłów. Liczby jako odpowiedzi też.

12. Rysunek dodaj tam, gdzie uczeń ma coś z niego odczytać: wykres, figurę, obwód, schemat, wzór strukturalny. Ozdobny nic nie daje. Po dodaniu obejrzyj go przy 360 px.
13. Gdy pytasz o kolejność kroków, wierszy programu lub odwiedzania, użyj [układania](README.md#układanie-w-kolejności) zamiast czterech gotowych kolejności.

Po każdych 2-3 działach uruchom `npm run check`. Gdy test długości nie przechodzi, popraw odpowiedzi, a nie test. Na koniec przeczytaj wszystko jeszcze raz okiem surowego nauczyciela.
