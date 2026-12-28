# Co sprawia, że powtarzalne lekcje są przyjemne i skuteczne

Stan na 2026-12-26. [01](01-retencja-gamifikacja.md) mówi, jak sprowadzić ucznia z powrotem. Ten plik mówi, co ma się dziać w lekcji, żeby coś z niej zostało.

Większość liczb pochodzi ze streszczeń i abstraktów. Przed cytowaniem na zewnątrz sprawdź pełne teksty.

## Najważniejsze

1. Rozwiązywanie zadań i rozkładanie ich w czasie to dwie techniki nauki o najwyższej ocenie w dużym przeglądzie badań [1]. Pomysł „dużo zadań, codziennie po trochu” jest więc trafny.
2. **Mieszaj typy zadań.** Seria dwudziestu identycznych równań jest przyjemna, ale uczy słabiej.
3. Trudność ma być taka, żeby uczeń trafiał mniej więcej 3-4 razy na 5.
4. Gamifikacja pomaga średnio umiarkowanie, a losowe nagrody nie podniosły wyników w dużej próbie szkolnej.

## Zasady lekcji

### Mieszanie typów zadań

W próbie z 54 klasami siódmymi uczniowie, którzy ćwiczyli głównie na zadaniach wymieszanych, mieli w niezapowiedzianym teście miesiąc później 61% wobec 38% (d = 0,83) [2]. Mieszanie zmusza do rozpoznania, **której metody użyć**, a tego wymaga egzamin.

W praktyce: nowy temat zaczyna się od krótkiego bloku jednego typu, potem dochodzi mieszanka ze starszymi.

### Powtórki w odstępach

Zadanie wraca, gdy uczeń zaczyna zapominać. Gotowy algorytm FSRS ma otwartą implementację [ts-fsrs](https://open-spaced-repetition.github.io/ts-fsrs/), która powinna działać w całości w przeglądarce. Przy matematyce powtarzamy **umiejętność** z nowymi liczbami, a nie to samo zadanie, bo uczeń zapamięta odpowiedź.

### Trudność w punkt

Math Garden dobiera zadania tak, by średnia szansa sukcesu wynosiła 75% [3]. Znana „reguła 85%” wynika z modeli uczenia na prostych zadaniach, a jej autor nie przenosi jej wprost na szkołę [4]. Na start celujemy w **75-85%** i korygujemy na podstawie własnych danych.

### Najpierw przykład, potem zadanie

Rozwiązane przykłady poprawiają wyniki z matematyki (g = 0,48) [5]. Nowa umiejętność zaczyna się więc od przykładu krok po kroku, potem przykładu z luką, a na końcu samodzielnego zadania.

### Informacja zwrotna, która tłumaczy

Informacja zwrotna działa średnio (d = 0,48), a jej siła zależy od ilości treści. Same pochwały i nagrody działają słabo [6]. Po błędzie pokazujemy dlaczego, najlepiej z odniesieniem do wybranej złej odpowiedzi („tu trzeba pomnożyć, a nie podzielić”). Błędne zadanie wraca pod koniec lekcji.

## Co daje przyjemność

- **Natychmiastowa reakcja** na każde stuknięcie: kolor, ruch, krótki dźwięk, wibracja tam, gdzie telefon ją obsługuje.
- **Rozgrzewka i mocny finał.** Pierwsze zadanie łatwe, ostatnie do wygrania.
- **Widoczny postęp** w lekcji i na mapie umiejętności.
- **Combo** za kolejne poprawne odpowiedzi. Obecne quizy już to mają i warto to zachować.
- **Różne formy zadań**, żeby ta sama umiejętność nie wyglądała tak samo.
- **Zero tarcia**: od otwarcia strony do pierwszego zadania najwyżej dwa stuknięcia, bez konta.

To zasady projektowe, a nie wyniki badań.

## Mobile first

Projektujemy na telefon trzymany w jednej ręce, od 360 px szerokości. Komputer jest dodatkiem.

- Lekcja 2-5 minut, 8-12 zadań, jedno zadanie na ekran bez przewijania.
- Odpowiedzi i przycisk „Dalej” w dolnej części ekranu, pod kciukiem. Elementy dotykowe co najmniej 44 × 44 px.
- Unikamy klawiatury systemowej. Do liczb i wzorów własna klawiatura na ekranie.
- Przerwana lekcja wraca w tym samym miejscu.
- Wzory nie mogą wymuszać przewijania w poziomie.
- Wszystko działa bez dźwięku, a animacje szanują `prefers-reduced-motion`.

| Typ zadania | Na telefonie | Do czego |
|---|---|---|
| Wybór jednej z 4 | Świetnie | Pojęcia, szybkie rachunki |
| Prawda / fałsz | Świetnie, ale 50% to zgadywanie | Rozgrzewka |
| Łączenie w pary | Świetnie | Wzór i nazwa, wielkość i jednostka |
| Układanie z kafelków | Bardzo dobrze | Przekształcenia, równania reakcji, kod |
| Znajdź błąd w rozwiązaniu | Bardzo dobrze | Rozumowanie |
| Wpisanie liczby | Dobrze z własną klawiaturą | Obliczenia; nie da się zgadnąć |
| Wskazanie na rysunku | Dobrze | Biologia, geometria, wykresy |

## Co badania mówią o samej gamifikacji

- Metaanaliza Sailera i Homner: małe, dodatnie efekty na wiedzę (g = 0,49) i motywację (g = 0,36). Efekt na wiedzę jest stabilniejszy [7]. Inne metaanalizy podają wyniki od 0,26 do ponad 0,8, więc wielkość jest niepewna.
- W jednym badaniu semestralnym kurs z odznakami i rankingiem wypadł gorzej niż ten sam kurs bez nich: niższa motywacja i wyniki egzaminu [8]. To 71 studentów, więc jest to ostrzeżenie, a nie wyrok.
- Nagrody obiecane za samo wykonanie czynności osłabiają późniejszą chęć robienia jej dla siebie (d od -0,28 do -0,40) [9].
- **Losowe nagrody.** Małe badania pokazywały większe emocje i zaangażowanie. Duża próba w Anglii (4976 uczniów, 197 szkół) dała -1 miesiąc postępu względem zwykłych lekcji. Wersja z grą nie wypadła lepiej niż wersja z samymi testami [10].

**Wniosek:** losowa skrzynka może sprawić, że uczeń otworzy stronę i zrobi kolejną lekcję. Sama niczego nie uczy. Uczy to, co jest w lekcji.

## Źródła

1. [Dunlosky i in., 2013, omówienie autora](https://www.aft.org/ae/fall2013/dunlosky)
2. [IES, Interleaved Mathematics Practice](https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice) (Rohrer i in., 2020)
3. Klinkenberg i in., 2011, opisane m.in. w [PMC10299571](https://pmc.ncbi.nlm.nih.gov/articles/PMC10299571)
4. [Wilson i in., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579), [zastrzeżenie autora](https://news.arizona.edu/news/learning-optimized-when-we-fail-15-time)
5. [Barbieri i in., 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf)
6. [Wisniewski, Zierer, Hattie, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456)
7. [Sailer, Homner, 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)
8. Hanus, Fox, 2015, *Computers & Education* 80, 152-161
9. [Deci, Koestner, Ryan, 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/)
10. [EEF, Sci-napse](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/engaging-the-brains-reward-system), 2019
