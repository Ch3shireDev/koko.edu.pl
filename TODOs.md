# Do zrobienia

## Matematyka: zgodność z podstawą programową

Stan z 27 grudnia 2026. Porównano wymagania z listą zadań i generatorów w `content/math/`. Ocena dotyczy obecności tematów, a nie tego, czy zadań jest dość do ich opanowania.

Źródła:

- [klasy 4-8, dotychczasowa podstawa](https://zpe.gov.pl/podstawa-programowa/szkola-podstawowa/matematyka): w roku 2026/2027 klasy 5-8
- [klasy 4-8, nowa podstawa](https://eli.gov.pl/api/acts/DU/2026/378/text.pdf) (Dz.U. 2026 poz. 378): klasa 4 od 2026/2027, potem co rok kolejna klasa
- [liceum i technikum, dotychczasowa podstawa](https://zpe.gov.pl/podstawa-programowa/szkola-ponadpodstawowa/matematyka): nowa ma ruszyć [od klas pierwszych we wrześniu 2027](https://www.gov.pl/web/priorytety/p47)

### Porównanie z prawdziwymi arkuszami (28 grudnia 2026)

Zadania dopisano na podstawie typów z tych arkuszy, z własnymi liczbami i treścią:

- egzamin ósmoklasisty: `data/` (terminy główne 2021-2025, dodatkowe 2024 i 2025, próbne z grudnia 2024 i stycznia 2026) oraz [maj 2026](https://cke.gov.pl/egzamin-osmoklasisty/arkusze/2026-2/)
- matura podstawowa 2024-2026 i rozszerzona 2025-2026 (Formuła 2023, CKE)
- klasa 6: [sprawdzian](https://www.cen.lomza.pl/files/1205122697/file/sprawdzian_kl.6_I_s..pdf) i karty pracy CEN w Łomży, [Diagnoza Umiejętności Matematycznych IBE](https://www.ibe.edu.pl/images/prasa/DUMa_zestaw_zadan_M1.pdf); klasa 7: karty pracy CEN w Łomży

- [ ] sprawdziany dla klas 4, 5 i 8: nie udało się znaleźć otwartych plików, które da się odczytać
- [ ] arkusz `exam` z zadań typu maj 2026 i próbna matura jako osobne działy
- [ ] rozszerzenie: dopisano tylko po jednym zadaniu w pięciu działach, zadania dowodowe i wieloetapowe czekają

### Fizyka: prawdziwe arkusze (28 grudnia 2026)

Matura rozszerzona 2024-2026 (Formuła 2023, CKE), sprawdziany z ruchu i dynamiki dla klasy 7 i z optyki dla klasy 8, etapy szkolne konkursów kuratoryjnych 2025/2026 (Warszawa, Kraków, Olsztyn). Matury podstawowej z fizyki nie ma.

- [ ] zadania maturalne z rysowaniem i wyprowadzaniem wzorów nie mają odpowiednika w Koko

### Chemia: prawdziwe arkusze (28 grudnia 2026)

Matura rozszerzona 2025 i 2026 (Formuła 2023, CKE) oraz konkursy kuratoryjne 2025/2026 dla szkoły podstawowej (Olsztyn: etap szkolny i wojewódzki, Warszawa: model odpowiedzi etapu szkolnego). Sprawdzianów z lekcji nie udało się znaleźć w otwartym dostępie.

- [ ] zdjęcia probówek i wzory do narysowania: prawie każdy arkusz je ma, a w Koko są tylko opisy

### Informatyka: prawdziwe arkusze (28 grudnia 2026)

Matura rozszerzona 2024-2026 (Formuła 2023, CKE) i konkursy kuratoryjne dla szkoły podstawowej (Kraków: etap szkolny, Olsztyn: etap szkolny i wojewódzki). Sprawdzianów z lekcji nie udało się znaleźć w otwartym dostępie.

- [ ] zadania maturalne z plikami danych (program lub arkusz do napisania samodzielnie) nie mają odpowiednika w Koko

### 1. Równania w klasach 7-8 (`linear-equations`)

- [x] niewiadoma po obu stronach
- [x] równania z nawiasami
- [x] zadania tekstowe, także z procentami
- [ ] sprawdzanie, czy liczba jest rozwiązaniem równania (także stopnia 2 i 3)
- [x] przekształcanie wzorów geometrycznych i fizycznych

### 2. Ułamki w klasach 4-6 (`fractions`)

- [x] działania na liczbach mieszanych
- [x] dłuższe wyrażenia z ułamkami i kolejnością działań
- [x] kwadraty i sześciany ułamków
- [x] zaokrąglanie ułamków dziesiętnych
- [x] rozwinięcia dziesiętne nieskończone
- [x] powiększanie i pomniejszanie liczby o jej część

### 3. Treści obowiązkowe ukryte na poziomie podstawowym

Mają zadania tylko z `level: 3`, więc na poziomie podstawowym ich nie widać. Trzeba dodać łatwiejsze zadania albo poprawić `level`.

- [x] mnożenie dwumianów (`expressions`)
- [x] wyłączanie liczby przed pierwiastek i mnożenie pierwiastków (`powers`)
- [x] notacja wykładnicza małych liczb (`powers`)
- [x] dwukrotna podwyżka lub obniżka ceny (`percentages`)
- [x] reszty z dzielenia i podzielność (`real-numbers`)

### 4. Pozostałe braki w klasach 4-8

- [x] pole trapezu w klasach 4-6 (`geometry-calculations`)
- [x] promień i średnica z długości okręgu lub pola koła (`areas`)
- [x] mnożenie potęg o tym samym wykładniku i różnych podstawach (`powers`)
- [ ] włączanie liczby pod pierwiastek, dzielenie pierwiastków, pierwiastek z ilorazu (`powers`)
- [x] zbiory typu `x ≥ 1,5` na osi liczbowej (`coordinates`)
- [x] zliczanie obiektów o danej własności (`statistics`)

### 5. Liceum i technikum

- [x] proste równania wymierne w zakresie podstawowym (`equations-inequalities`)
- [ ] dowody geometryczne (`circles-similarity`) i dowody podzielności (`real-numbers`)
- [ ] ortocentrum i jego własności (`circles-similarity`)
- [ ] zastosowania funkcji logarytmicznej (`function-properties`)
- [ ] rozpoznawanie, czy przyporządkowanie jest funkcją (`function-properties`)
- [ ] rozszerzenie: wykres tangensa (`trigonometric-functions`)

### 6. Nowa podstawa dla klas 4-6

Część tych tematów jest już w działach dla klas 7-8.

- [ ] układ współrzędnych: punkty kratowe i odległość w poziomie lub pionie
- [ ] średnia arytmetyczna (dziś jedno zadanie)
- [ ] kąty odpowiadające, naprzemianległe i wklęsłe
- [ ] suma kątów czworokąta
- [ ] finanse: cena jednostkowa, opłacalność zakupu, budżet, waluty, paragony

Klasy 7-8 przechodzą na nową podstawę od 2029/2030. Dojdą wtedy między innymi wykładnik ujemny, trójkąty 30°-60°-90°, kąt wewnętrzny wielokąta foremnego, reguła mnożenia i finanse (kredyt, podatek, inflacja).
