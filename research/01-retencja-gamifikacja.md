# Jak gamifikacja trzyma ucznia

Stan na 2026-12-26. Pytanie: co konkretnie sprawia, że ludzie wracają codziennie, i co z tego jest zmierzone, a co tylko opowiadane.

Oznaczenia: **[Ź]** przeczytane u źródła, **[S]** znane ze streszczenia lub wyników wyszukiwania (przed cytowaniem dalej sprawdź oryginał), **[W]** nasz wniosek.

## Najważniejsze

1. Duża aplikacja z gamifikacją urosła głównie na **powrotach obecnych użytkowników**, a nie na zdobywaniu nowych.
2. Największe udokumentowane efekty dały **ligi** i **seria dni (streak)**. Reszta to dziesiątki małych poprawek po 1-3%.
3. Mechanika skopiowana bez zrozumienia nie działa. Licznik ruchów wzięty z gry Gardenscapes dał wynik „całkowicie neutralny”.
4. Prawie wszystkie liczby mierzą **powroty i czas w aplikacji, a nie wiedzę**. Co z tego wynika dla nauki, opisuje [02](02-przyjemna-powtarzalna-nauka.md).

## Wskaźnik, którym sterowali

Zespół tej aplikacji podzielił użytkowników na nowych, obecnych, reaktywowanych i wskrzeszonych. Potem zasymulował, który wskaźnik najmocniej rusza dzienną aktywność. Wygrał CURR (current user retention rate), czyli szansa, że obecny użytkownik wróci. Miał około 5 razy większy wpływ niż drugi w kolejności. W cztery lata CURR wzrósł o 21%, a liczba aktywnych dziennie 4,5 raza. [Ź, 1]

## Mechaniki i zmierzone efekty

| Mechanika | Jak działa | Zmierzony efekt |
|---|---|---|
| Liga tygodniowa | Automatyczny zapis, grupa osób o podobnej aktywności, awans i spadek co tydzień | Czas nauki +17%; liczba bardzo aktywnych uczniów wzrosła trzykrotnie [Ź, 1] |
| Seria dni | Jedna lekcja dziennie podtrzymuje serię | Uczeń z serią 7 dni ma 2,4 raza większą szansę wrócić jutro. To korelacja: wytrwali i tak częściej mają serie [Ź, 2] |
| Oddzielenie serii od celu dnia | Wystarczy jedna lekcja, nawet przy ambitnym celu | Powroty po 14 dniach +3,3%, uczniowie z serią +10,5%. Mniej osób realizowało jednak cel dnia [Ź, 2] |
| Zamrożenie serii | Do dwóch dni przerwy bez utraty serii | Aktywni dziennie +0,38% [Ź, 3] |
| Animacja serii | Święto po lekcji, większe przy okrągłych dniach | Szansa, że nowy uczeń jest aktywny po 7 dniach: +1,7% [Ź, 3] |
| Zakład o serię | Stawiasz walutę, że wytrzymasz 7 dni | Powroty po 7 dniach +14% [S, 4] |
| Powiadomienie ratujące serię | Przypomnienie, gdy seria zaraz przepadnie | „Pierwsza duża wygrana” zespołu serii, bez podanej liczby [Ź, 1] |
| Zachęta poleceniami | Darmowy miesiąc za znajomego | Tylko +3% nowych użytkowników [Ź, 1] |

Wzrosty procentowe z testów tej aplikacji są względne.

### Dlaczego seria działa

Na początku motywuje przyrost: przejście z 2 na 3 dni to +50%. Przy 200 dniach kolejny dzień to +0,5%, więc zaczyna pracować **niechęć do straty** [Ź, 3]. Wniosek: nowy uczeń potrzebuje szybkich, widocznych kamieni milowych, a zaawansowany ochrony przed katastrofą. Utrata długiej serii bywa momentem odejścia. [W]

### Dlaczego liga działa

Porównujesz się z ludźmi w zasięgu, a nie z mistrzem świata. Co tydzień jest nowy start, więc porażka nie boli długo. Stawka jest podwójna: awans albo spadek. [Ź, 1 i 5; W]

### Powiadomienia

Zasada brzmiała „chroń kanał”. Treść i porę można było testować dowolnie, ale zwiększenie liczby powiadomień wymagało mocnego uzasadnienia i zgody prezesa. Kto raz wyłączy powiadomienia, ten nie wróci. [Ź, 1]

### Budowa sesji

Lekcja trwa 3-5 minut, a pojedynczy krok 10-20 sekund. Do tego dochodzą skrzynki związane z porą dnia i okresy podwójnych punktów. To zewnętrzna analiza, a nie dane firmy. [Ź, 6]

## Co się im nie udało albo budzi sprzeciw

- **Serca karały za błąd.** Początkującym dwa razy częściej kończyły się w trakcie lekcji. Firma sama z nich rezygnuje. [Ź, 7]
- **Energia** zużywa się przy każdej lekcji, także bezbłędnej. Reakcje są w dużej części negatywne; powstały petycje, a niektórzy odeszli po ponad 700 dniach serii. [S, 8] Limit ma sens głównie wtedy, gdy sprzedaje się abonament. [W]
- **Farmienie punktów.** Badanie wpisów z forum i 15 wywiadów opisuje powtarzanie najłatwiejszych lekcji dla pozycji w lidze, oszukiwanie i „binge” bez zapamiętywania. Skutki: rozczarowanie, spadek zainteresowania i odejścia. Autorzy zalecają, by nagroda zależała od trudności, a gamifikację dało się wyłączyć. [Ź, 9]

## Inne aplikacje

| Aplikacja | Co wziąć |
|---|---|
| Khan Academy | Poziomy opanowania umiejętności; błąd może obniżyć poziom [S] |
| Brilliant | Najpierw zadanie, potem teoria; zero długich wykładów [S] |
| Anki | Powtórka w chwili, gdy zaczynasz zapominać [S] |
| Math Academy | Powtórki rozłożone po drzewie zależnych umiejętności [S] |
| Math Garden | Trudność dobierana systemem Elo: uczeń „gra” przeciwko zadaniu [S] |

## Źródła

Pozycje 1-8 dotyczą jednej aplikacji i są podane opisowo, bez linków.

1. J. Mazal, artykuł o powrocie do wzrostu dzięki gamifikacji, Lenny's Newsletter, 2023
2. Blog firmowy: ulepszanie serii dni, 2020
3. Blog firmowy: badania nad nawykami stojące za serią dni, 2022
4. Blog firmowy: jak serie dni podtrzymują zaangażowanie
5. Blog firmowy: jak działają ligi, 2023
6. Deconstructor of Fun, analiza mechanik z gier w aplikacji do nauki, 2025
7. Blog firmowy: system energii, 2025
8. Android Authority o systemie energii i petycja użytkowników
9. [Mogavi i in., When Gamification Spoils Your Learning](https://arxiv.org/abs/2203.16175), 2022
