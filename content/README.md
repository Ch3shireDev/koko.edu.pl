# Zadania w YAML

Każdy przedmiot ma folder. `subject.yml` zawiera nazwę, kolor, ikonę i etapy szkolne (`stages`), a każdy gotowy dział to osobny plik `<dział>.yml`. W `topics` etapu nazwa pliku to gotowy dział, a `title` z `description` to placeholder. Żeby go uzupełnić, dodaj plik i zamień placeholder na jego nazwę. Po zmianach uruchom `npm run check`: test wyłapie błędne wzory, powtórzone id i brakujące odpowiedzi.

## Zwykłe zadania

```yaml
title: Sole
description: Krótki opis działu.
icon: 🧂
requires: [acids, bases] # opcjonalnie: działy, które dobrze poznać wcześniej (kolejność na mapie)
exam: true # opcjonalnie: arkusz, każde zadanie raz i po kolei
tasks:
  - id: salts-01 # unikalne w całym projekcie, nie zmieniaj po publikacji
    level: 1 # 1 łatwe, 2 średnie, 3 trudne (tylko poziom zaawansowany)
    question: 'Jaki jest wzór chlorku sodu?'
    answer: '$NaCl$'
    wrong: ['$NaClO$', '$Na_2Cl$', '$NaCl_2$'] # dokładnie 3
    explanation: 'Sód i chlor są jednowartościowe.'

  - id: salts-02
    level: 1
    question: Czy chlorek sodu dobrze rozpuszcza się w wodzie?
    answer: true # prawda / fałsz, bez pola wrong
    explanation: Tak, około 36 g w 100 g wody.
```

- Błędne odpowiedzi bierz z tego samego działu. Mają być wiarygodną pomyłką, a nie czymś z innej bajki.
- Opcjonalne `label` to dopisek nad zadaniem, np. „Część 1 z 2”.
- Odpowiedzi są tasowane, więc nie pisz „A i C są poprawne”.
- Odpowiedzi w zadaniu powinny mieć podobną długość. Poprawna nie może być zwykle najdłuższa ani zwykle najkrótsza.
- Wzory: `$...$` w LaTeX. Pogrubienie: `**...**`. HTML nie działa.
- Program, zapytanie i kroki algorytmu pisz w bloku kodu: wiersz ` ``` ` przed i po. Kroki zaczynaj od `- `, a numeruj tylko wtedy, gdy treść odwołuje się do numeru. Wnętrze pętli wcinaj dwiema spacjami.
- Teksty ze wzorami bierz w pojedynczy cudzysłów. Liczby jako odpowiedzi też: `'91'`.
- Opcjonalne `results` to teksty na koniec lekcji dla 100%, od 80%, od 50% i poniżej.

## Układanie w kolejności

Zamiast `answer` i `wrong` podaj `order`: elementy we właściwej kolejności. Aplikacja je tasuje, a uczeń stuka po kolei.

```yaml
  - id: programming-29
    level: 2
    question: Ułóż program, który wypisze średnią liczb z listy t.
    code: true # opcjonalnie: wiersze programu, czcionka i wcięcia jak w kodzie
    order: # co najmniej 3 różne elementy, najlepiej 4-6
      - 's = 0'
      - 'for x in t:'
      - '  s = s + x'
      - 'print(s / len(t))'
    explanation: Suma musi mieć wartość 0 przed pętlą.
```

- Poprawna jest tylko jedna kolejność. Jeśli dwa kroki da się zamienić bez zmiany wyniku, połącz je, przenieś jeden do treści albo zrób zwykłe zadanie.
- Program uruchom we wszystkich kolejnościach i sprawdź, że działa tylko ta jedna.
- Wiersz z `code: true` ma do 30 znaków, a wcięcie to dwie spacje. Gdy każdy wiersz ma inne wcięcie, ono zdradza odpowiedź.

## Materiał do kilku zadań

`material` to opis doświadczenia, tabela lub wykres nad pytaniem. Zapisz go raz z kotwicą YAML (`&nazwa`), a w kolejnych zadaniach wstaw `*nazwa`. Zadania z tym samym materiałem idą w lekcji po kolei, więc daj ich 2-4.

```yaml
  - id: animal-physiology-23
    level: 2
    material: &rozwielitka
      text: Uczniowie liczyli uderzenia serca rozwielitki...
      figure: { ... } # opcjonalnie, jak w rozdziale Rysunki
    question: Jaki problem badawczy sprawdzali uczniowie?
    ...
  - id: animal-physiology-24
    level: 2
    material: *rozwielitka
```

- Tekst do około 40 słów. Dane, których nie wziąłeś ze źródła, nazwij przykładowymi.
- Każde pytanie musi mieć sens osobno, bo w powtórkach wraca pojedynczo. Nie odwołuj się do poprzedniego i nie zdradzaj w nim odpowiedzi na inne.
- Pytaj o problem badawczy, hipotezę, próbę kontrolną, wniosek i ograniczenia badania, a nie o samo odczytanie liczby.

## Odpowiedź z uzasadnieniem

Uczeń wybiera odpowiedź i osobno jej powód. Zalicza się tylko dobra para.

```yaml
    question: Jak zmieni się zużycie tlenu przez to zwierzę?
    answer: wzrośnie
    wrong: [zmaleje] # dokładnie 1
    reason: # czytane po słowie „ponieważ”
      answer: jego metabolizm przyspiesza razem z temperaturą ciała
      wrong: # dokładnie 2
        - musi wytworzyć więcej ciepła, żeby ogrzać swoje ciało
        - w cieplejszej wodzie rozpuszcza się więcej tlenu
```

Błędne powody to fałszywe zdania albo prawdziwe, które niczego tu nie wyjaśniają. Sprawdź, czy żadna inna para też nie pasuje.

## Rysunki

Zadanie, generator i przykład (`examples` oraz `try`) mogą mieć pole `figure`. Rysunek opisujesz we współrzędnych, a kolory i czcionkę dobiera aplikacja.

```yaml
figure:
  alt: Trójkąt prostokątny o przyprostokątnych 4 i 3 # dla osób, które nie widzą; bez odpowiedzi
  box: [-1, -1, 5, 4] # lewy dolny i prawy górny róg: x0, y0, x1, y1
  ratio: 0.7 # opcjonalnie: wysokość do szerokości; bez tego jednostki na osiach są równe
  axes: ['t [s]', 's [m]'] # opcjonalnie: osie z siatką i liczbami
  step: [1, 10] # co ile liczba na osi, 0 to oś bez liczb
  draw:
    - { area: [[0, 0], [4, 0], [4, 3]] } # zamalowany wielokąt
    - { line: [[0, 0], [4, 3]], arrow: true, dash: true } # łamana; strzałka na końcu
    - { curve: [[0, 0], [1, 2], [3, 3]] } # gładka krzywa przez te punkty, x musi rosnąć; ostre załamania i skoki rysuj jako line
    - { circle: [2, 2, 1], fill: true } # środek i promień; fill zamalowuje
    - { angle: [[4, 0], [0, 0], [4, 3]], is: α } # ramię, wierzchołek, ramię; prosty bez podpisu to kwadracik
    - { dot: [1, 1], is: P }
    - { text: [2, -0.5], is: 4 cm } # zwykły tekst, bez wzorów $
    - { plot: 'x*x - 4' } # wykres funkcji; działają też sin(x) i sqrt(x)
    - { bars: { pon.: 4, wt.: 7 } } # słupki; box od 0 do ich liczby
```

`tone: accent` daje kolor przedmiotu, `tone: muted` szary. W generatorze współrzędne mogą być wyrażeniami (`[0, a + b]`), a w `alt`, `is` i `plot` działa `<a>`. Test pilnuje, żeby wszystko mieściło się w `box`. Rysunek ma najwyżej około 270 px wysokości.

## Przykłady

Tworzą Wprowadzenie do działu. Po błędzie przypominają się tylko przy zadaniach z listy `for`: wpisuj tam te, które rozwiązuje się tym samym sposobem. Bez `for` przykład jest tylko we Wprowadzeniu. Najpierw rozwiązany przykład, potem podobny z luką.

```yaml
examples:
  - title: Ułamek liczby
    for: [fraction-of, fraction-whole] # id zadań i generatorów z tego działu
    problem: 'Ile to jest $\frac{3}{4}$ liczby 20?'
    steps: # co najmniej 2, uczeń odkrywa je po kolei
      - 'Dzielimy na 4 części: $20 : 4 = 5$.'
      - 'Bierzemy 3 części: $3 \cdot 5 = 15$.'
    try:
      problem: 'Ile to jest $\frac{2}{3}$ liczby 18?'
      steps: # ostatni krok ma lukę \boxed{?}
        - 'Jedna część: $18 : 3 = 6$.'
        - 'Dwie części: $2 \cdot 6 = \boxed{?}$'
      answer: '12'
      wrong: ['6', '9', '27']
      explanation: 'Bierzemy dwie części po 6.'
```

## Karty ze skrzynek

`cards.yml`: `id`, `rarity` (`common`, `rare`, `epic`, `legendary`), `icon`, `title` i `text` z ciekawostką. Szanse i ceny są w `src/loot.ts`.

## Generatory

Losują liczby, więc zadania się nie kończą. Dział może mieć naraz `tasks` i `generators`. Test sprawdza każdy możliwy zestaw liczb. Przykład: [linear-equations.yml](math/linear-equations.yml).

| Pole | Znaczenie |
|---|---|
| `params` | Losowane liczby całkowite: `a: [2, 9]` |
| `variants` | Losowane zestawy tekstów, np. jednostek |
| `require` | Losuj ponownie, dopóki wynik jest równy 0. Widzi też `variants`. Przełącznik typu 0 lub 1 rób przez `variants`, bo łatwe poziomy zwężają `[0, 1]` do 0 |
| `compute` | Wartości obliczone, np. `c: a*x + b` |
| `answer`, `wrong` | Wyrażenia; z `wrong` losowane są 3 różne od odpowiedzi |
| `option` | Wygląd odpowiedzi, np. `'$x = <value>$'` |

Generator nie ma pola `level`. Aplikacja sama zawęża `params`: łatwe zadania mają małe i dodatnie liczby, trudne pełny zakres bez najmniejszych.

`<a>` w tekście wstawia wartość. Wyrażenia znają `+ - * /` i nawiasy. W `wrong` najlepiej wpisywać wyniki typowych błędów.

## Pierwiastki

Dział z polem `elements` (lista symboli) i `cards` (`nazwa`, `liczba`, `masa`, `miejsce`) nie ma własnych zadań. Pytania układa `src/elements.ts` z danych w [elements.yml](elements.yml). Nazwa i symbol są na poziomie podstawowym, reszta na zaawansowanym. `fact` służy też za pytanie, więc musi pasować tylko do jednego pierwiastka.

## Szachy

- `board` w zadaniu to pozycja w zapisie FEN, pokazana nad odpowiedziami. Wynik partii ma dwie błędne odpowiedzi zamiast trzech.
- `puzzles` to zadania z ruchami na szachownicy: `fen`, `moves` (ruchy obu stron w zapisie UCI, pierwszy i ostatni należy do ucznia) i `solution`, czyli to samo w polskim zapisie: K król, H hetman, W wieża, G goniec, S skoczek. `replies` ma dla każdego ruchu ucznia wszystkie złe ruchy z dalszym ciągiem (zaczyna przeciwnik) i skutkiem: `l` wygrywa przeciwnik, `d` remis (oba z tablic końcówek), `a` przewaga przeciwnika, `x` szansa na obronę (oba z oceny silnika).

## Muzyka

Dział z polem `phrases` to jedna melodia. `tempo` to liczba ćwierćnut na minutę w odsłuchu, który gra na początku fragmentu. Fragmenty idą po kolei, a każdy ma `id`, `level`, `notes` i `explanation`.

- `notes` to nuty rozdzielone spacją: nazwa z oktawą i długość, np. `g4 h4/8 c5/2.`. `c4` to c¹, `h4` to h¹ (H, nie B). Długość: `/1` cała nuta, `/2` półnuta, bez dopisku ćwierćnuta, `/8` ósemka. Kropka na końcu wydłuża o połowę.
- Nie ma krzyżyków, bemoli, pauz ani kresek taktowych. Melodię przenieś do tonacji, w której znaki nie są potrzebne.
- Długości nut słychać w odsłuchu, więc fragment musi wypełniać całe takty. Pauzę zastąp dłuższą nutą.
- Tylko melodie z domeny publicznej: autor zmarł ponad 70 lat temu albo melodia jest ludowa. Nie przepisuj współczesnych opracowań.
- Działy układaj od nut na samej pięciolinii do wielu linii dodanych.
