# Koko: wytyczne dla Claude

Platforma edukacyjna (matematyka, fizyka, chemia, biologia, informatyka) z ostrą gamifikacją, non profit. Opis i plan: [README.md](README.md). Przed projektowaniem mechaniki lub lekcji przeczytaj [research/](research/).

## Stan

React, TypeScript i Vite, PWA działająca w pełni offline. Na start wczytuje się tylko spis działów, a zadania przedmiotu po jego otwarciu (`load()` w `src/content.ts`). Układanie lekcji i powtórek jest w `src/plan.ts`, a pamięć zadań, seria dni i zapis w `src/progress.ts`. Skrzynki i kryształy są w `src/loot.ts`. Maskotka to kura Koko (`src/Koko.tsx`), a na ikonie aplikacji jest ta sama Koko z bliska (`public/icon.svg`, kształty z `src/Koko.tsx`, z niego są PNG i ICO).

Mapę przedmiotu rysuje `src/WorldMap.tsx`: `requires` decyduje tylko o kolejności i podpowiedziach, a wejść można wszędzie. Chmury („Nieznany teren”) ma każdy dział, w którym uczeń jeszcze nie był (`visited()` w `src/plan.ts`); wejście odkrywa tylko ten jeden. Zaczęty dział pokazuje licznik umianych zadań („9 z 23”), ukończony (od brązu) jest zielony, a zrobiony co do zadania złoty. Dział z `examples` ma ekran wyboru (`src/TopicPage.tsx`): nieobowiązkowe Wprowadzenie (`Intro` w `src/Examples.tsx`) i Quiz. Poziom ucznia w dziale liczy `src/skill.ts` (jak Elo, zapis tylko w telefonie), a kolejne zadanie wybiera `choose()` w `src/plan.ts` po każdej odpowiedzi.

Powtórki w przedmiocie (w lekcji i po niej, adres `#/powtorka/<przedmiot>`) są tylko z tego przedmiotu; wszystkie razem są tylko na ekranie startowym (`#/powtorka`). Powtórkę można pominąć: wraca jutro, bez nagrody i bez kary.

- `npm run check` (typy i testy zadań) uruchom przed każdym commitem. Zmiany w wyglądzie sprawdź w przeglądarce przy 360 px.
- **Pierwiastki** (`src/elements.ts`, `src/PeriodicTable.tsx`): trzy działy w chemii układają pytania z danych w `content/elements.yml`. Każda rzecz (nazwa, liczba, masa, miejsce) ma osobną kartę powtórki. Od średniego poziomu część odpowiedzi wpisuje się na własnych klawiszach (`Keypad`). Masy są całkowite, tylko chlor ma 35,5.
- **Końcówki szachowe** (przedmiot `chess`, eksperyment): szachownica jest w `src/Board.tsx` (`react-chessboard` i `chess.js`, wczytywane dopiero z zadaniem). Zadania `puzzles` pochodzą z bazy lichess.org (CC0), a wynik pozycji w `tasks` z polem `board` sprawdź na tablebase.lichess.ovh. Zły ruch zostaje na szachownicy: przeciwnik rozgrywa dalszy ciąg (`replies`) w wolnym pokazie z opisem słowami, bez zapisu szachowego (`src/narrate.ts`), uczeń widzi skutek i próbuje jeszcze raz, a rozwiązanie jest na życzenie po drugim błędzie.
- **Muzyka** (przedmiot `music`): dział to melodia z domeny publicznej podzielona na fragmenty (`phrases`), od samej pięciolinii do wielu linii dodanych. Na początku fragment sam gra w rytmie i tempie działu (`tempo`). Uczeń wybiera na kole nazwy nut, polskie z H. Po pomyłce widzi na małej pięciolinii wybraną nutę obok właściwej. Pięciolinia i koło są w `src/Staff.tsx` (wczytywane dopiero z zadaniem), nazwy i wysokości w `src/notes.ts`, a dźwięk pianina liczy `src/piano.ts`, bez nagrań. Fragment jest zaliczony, gdy najwyżej 20% nut wymagało poprawki. Format w [content/README.md](content/README.md#muzyka).
- **Ochrona przyrody** (przedmiot `conservation`): egzamin dla zawodowych ekologów w pięciu arkuszach (`exam: true`) po 12 zadań. Prawo według tekstu jednolitego Dz.U. 2026 poz. 1315; po zmianie ustawy lub rozporządzeń sprawdź `conservation-law` i `conservation-species`.
- **Program szkolny** od klasy 4 do matury jest w `content/*/subject.yml`, w etapach (`stages`). Działy z samym tytułem i opisem to placeholdery do uzupełnienia.
- **Poziom** wybiera się w przedmiocie (`progress.advanced`). Podstawowy to zadania `level` 1-2, zaawansowany dokłada `level: 3` i etapy z `advanced: true`. Każdy dział musi mieć na poziomie podstawowym pełną lekcję; pilnuje tego test.
- **Profil** (`src/shop.ts`, `src/Profile.tsx`): stały pasek u góry (`TopBar`) przypomina, ile brakuje do kolejnego poziomu; punkty z zadań podnoszą poziom (`xp`) i są walutą (`points`) na wygląd Koko, papier i układ. Punkty są tylko za zadania i skupienie w Pomodoro. Rysunki rzeczy są w `src/Koko.tsx`.
- **Combo** (`multiplier()` w `src/skill.ts`, pasek i efekty w `src/LessonBar.tsx`): 3 dobre z rzędu to punkty x2, a 6 to x3. Błąd zeruje serię.
- **Ustawienia** (`src/Settings.tsx`, adres `#/ustawienia/<rozdział>`): poziom, wygląd i tryb jasny/ciemny, maskotka, nauka, dane. Sklep (`Shop`) jest w rozdziałach Wygląd i Maskotka. Gdy pojawi się serwer lub usługa z zewnątrz, zaktualizuj tekst o prywatności w rozdziale Dane.
- **Tryb testowy** (`src/debug.ts`, `src/DebugPanel.tsx`): adres `#/debug` albo pięć stuknięć w wersję w ustawieniach. Właściciel wkleja z niego zgłoszenia w JSON: `uwaga`, `ekran`, `zadanie`, `lekcja`, `zdarzenia`, `postep`. Najpierw odtwórz sytuację z tych danych, potem naprawiaj.
- **Układanie w kolejności** (`order` w zadaniu, `Order` w `src/Examples.tsx`): uczeń stuka elementy po kolei. Tylko jedna kolejność może być poprawna; format w [content/README.md](content/README.md#układanie-w-kolejności).
- **Materiał** (`material`) i **odpowiedź z uzasadnieniem** (`reason`, `Because` w `src/Examples.tsx`): na próbę w `biology/animal-physiology`. Zadania z tym samym materiałem idą po kolei (`choose()`); format w [content/README.md](content/README.md#materiał-do-kilku-zadań).
- **Azure** (eksperyment, `src/AzureScreen.tsx`, adres `#/azure`): moduł po angielsku z osobnego repozytorium [azure](https://github.com/Ch3shireDev/azure), które działa też samo pod azure.koko.edu.pl. Koko otwiera je w ramce (`?koko`). Z Azure są tylko pytania i artykuły. Pasek poziomu, pasek lekcji i combo (`LessonHeader`), punkty, seria, skrzynki, powtórki i kolory są z Koko, więc ich zmiany działają tam od razu; nie kopiuj ich do azure. Ramka rozmawia przez `postMessage`: `view` i `lesson` mówią, co pokazać w paskach, a `answer`, `finish` i `reset` liczy i zapisuje `src/azure.ts` (karty `azure/<id>`). Druga strona to `src/lib/koko.ts` w azure; przy zmianie wiadomości najpierw publikuj Azure. Lokalnie: `VITE_AZURE=http://localhost:<port>`.
- **Pomodoro** (`src/PomodoroScreen.tsx`, adres `#/pomodoro`): minutnik z osobnego repozytorium [pomodoro](https://github.com/Ch3shireDev/pomodoro), które działa też samo pod pomodoro.koko.edu.pl. Koko instaluje je jako paczkę z konkretnego commita, więc działa offline, a zmiany w minutniku wymagają podbicia wersji (polecenie w README pomodoro). Czas biegnie w całej aplikacji i widać go w górnym pasku. Nagrodę po skupieniu liczy `src/pomodoro.ts`: punkty za minuty, a od 20 minut także seria dni i skrzynka. Pominięta faza nic nie daje. Kolor tła zależy od fazy (`COLORS` w pomodoro).
- **Pułapki myślenia** (`src/BiasesScreen.tsx`, adres `#/biases`): kurs i quiz o błędach poznawczych z osobnego repozytorium [cognitive-biases](https://github.com/Ch3shireDev/cognitive-biases), które działa też samo pod biases.koko.edu.pl. Treść (YAML) i ekrany są tam, a instaluje się je jak Pomodoro: jako paczkę z konkretnego commita (polecenie w README cognitive-biases). Paski, combo, punkty, skrzynki, powtórki (karty `biases/<id>`) i scenki są z Koko: łączy je obiekt `host` i `src/biases.ts`. Uczeń przy każdej odpowiedzi zaznacza pewność i widzi, czy pasuje do trafności; na punkty to nie wpływa. Powtórki są tylko w module, nie na ekranie startowym.
- **Rysunki** w zadaniach (`figure`) opisuje się w YAML: format w [content/README.md](content/README.md#rysunki), kod w `src/figure.ts` i `src/FigureView.tsx`.
- `npm run build && npm run preview`: test offline i service workera.

## Priorytet: wiedza przed retencją

Najważniejsze jest, żeby uczeń **jak najwięcej się nauczył**. Gdy trzeba wybrać między większą retencją a większą wiedzą, wybieramy wiedzę.

Liczy się jednak wiedza zdobyta **w dłuższym czasie**, a nie w jednej sesji. Rozwiązanie, które daje jednorazowy skok, ale zniechęca do powrotu, też jest złe. Retencja jest środkiem: uczeń, który odszedł, niczego więcej się tu nie nauczy.

Przy dylemacie pytaj: *w którym wariancie uczeń będzie umiał więcej za kilka miesięcy?*

- Mieszane zadania są mniej przyjemne niż seria jednakowych, ale uczą lepiej: mieszamy.
- Godzinny blok najtrudniejszych zadań może uczyć więcej na raz, ale zniechęca: dzielimy go na krótkie lekcje.
- Skrzynka zwiększa liczbę powrotów, ale odciąga od zadań: zmieniamy ją lub usuwamy.

## Zasady produktu

- **Mobile first.** Projektuj i sprawdzaj najpierw przy 360-390 px. Jedno zadanie na ekran, akcje pod kciukiem, elementy dotykowe min. 44 × 44 px, bez klawiatury systemowej, gdy da się jej uniknąć.
- **Nagroda zawsze za naukę.** Jeśli da się ją zdobyć bez ćwiczenia, mechanika jest zła. XP zależy od trudności względem ucznia.
- **Nigdy nie blokuj nauki.** Bez energii, limitu serc i zamkniętych działów. Błąd zeruje combo i daje wyjaśnienie.
- **Hazard bez pieniędzy i bez kłamstw.** Skrzynki i zakłady tak; płatna waluta, fałszywi gracze i zmyślone liczniki nie. Szanse są jawne.
- **Nie zawstydzaj ucznia.** Dotyczy tekstów, maskotki i powiadomień.
- Nową mechanikę sprawdź z [katalogiem](research/03-katalog-mechanik.md) i dopisz tam decyzję.

## Wygląd

- Jeden motyw: **komiksowy zeszyt**. Papier w tle, kontur tuszem (`--ink`, ten sam co u Koko) i twardy cień, który znika po wciśnięciu. Nowe elementy dołączaj do wspólnej reguły „naklejki” w `src/style.css`.
- Niuanse: przedmiot ma własny kolor (`subject.yml`) i wzór papieru (`--pattern`), a dział lekko przesunięty odcień (`theme()` w `src/App.tsx`) i ikonę w tle lekcji. Układ i kształty są wszędzie takie same.
- Koko ma pozy `happy`, `think`, `cheer`, `cool`, `oops`, `sleep`, `peck`. Pozę rysuje `src/Koko.tsx`, ruch jest w CSS. Animacja nie może opóźniać przejścia do kolejnego zadania.
- W trakcie zadania Koko odgrywa losowe scenki przedmiotu (`src/Scene.tsx`, ruch w `src/scene.css`): zwykle 9 s scenki (`time` to zmienia), 5 s spokoju. Nowy przedmiot musi mieć co najmniej dwie. Scenka mieści się w wolnym miejscu (`.perch`), nie podpowiada odpowiedzi i bez animacji wygląda dobrze jako obrazek.
- Po odpowiedzi „Dalej” chwilę się „ładuje” (`readingTime()`), żeby uczeń przeczytał wyjaśnienie: do 2 s po dobrej, do 5 s po błędnej. Nie wydłużaj tego.

## Zasady lekcji

- 8-12 zadań, 2-5 minut, celowana trafność 75-85%. Po zmianie doboru sprawdź symulację w `src/skill.test.ts`.
- Dział bez generatorów słabo dopasowuje trudność, bo szybko kończą się w nim zadania na danym poziomie. Dodawaj generatory, gdzie się da.
- Nowa umiejętność: przykład, przykład z luką, samodzielne zadanie. Potem mieszanie ze starszymi typami.
- Dział, w którym coś się liczy lub układa, ma 1-2 przykłady (`examples`). Tworzą nieobowiązkowe Wprowadzenie i wracają jako przypomnienie po błędzie, ale tylko przy zadaniach z listy `for`. Punkty są raz na dział, za dobrze uzupełnione wszystkie luki; na powtórki to nie wpływa.
- Każde zadanie ma wyjaśnienie. Błędne wraca pod koniec lekcji.
- W powtórkach zmieniaj liczby; powtarzamy umiejętność, a nie konkretne zadanie.

## Treść

- **Quiz z dziedziny to nie Milionerzy.** Błędne odpowiedzi mają być z tego samego działu i być pomyłką, którą uczeń naprawdę mógłby popełnić. Jeśli odpowiedź odpada bez wiedzy, wymień ją.
- Nie pytaj głównie o definicje. Dział układaj według [podstawy programowej](https://zpe.gov.pl/podstawa-programowa): zastosowanie, analiza sytuacji, skutki zmian.
- To samo pytanie nie może być w dwóch działach. Arkusz (`exam: true`) pokazuje każde zadanie raz i bez dogrywki.
- Zadania i generatory trzymamy w **YAML** w `content/`, nigdy w kodzie. Format: [content/README.md](content/README.md), zasady pisania: [content/PISANIE.md](content/PISANIE.md).
- Każdą odpowiedź przelicz samodzielnie. Pliki HTML w `data/` mają błędne odpowiedzi; źródłem są PDF-y.
- **Długość nie może zdradzać odpowiedzi.** Poprawna ma być najdłuższa w około 25% zadań, czyli tak często jak losowo. Szczegóły dopisuj w `explanation`, a błędne odpowiedzi pisz równie konkretnie jak poprawną. Pilnuje tego test.
- Nie zmieniaj `id` opublikowanych zadań. `level` można poprawiać.
- Wzory w LaTeX, polski zapis: przecinek dziesiętny `2{,}4`, dzielenie `:`.
- Teksty po polsku, na „ty”, bez zakładania płci (np. „Dobra robota!” zamiast „Zrobiłeś to!”).

## Technika

- Strona działa pod **koko.edu.pl**. Klucz zapisu w przeglądarce nadal nazywa się `cerebri`; nie zmieniaj go, bo skasuje postęp.
- Wszystko musi działać jako statyczna strona na GitHub Pages. Funkcję wymagającą serwera najpierw uzgodnij.
- **Koszt utrzymania: 0 zł miesięcznie poza domeną**, najwyżej grosze. Stała opłata miesięczna zabija projekt, więc takich usług nie proponuj.
- Dodatkowa usługa (np. push) musi mieć darmowy plan, który po przekroczeniu limitu przestaje działać, zamiast naliczać opłaty. Gdy padnie lub zniknie, nauka działa dalej bez zmian.
- Push na `master` od razu publikuje koko.edu.pl (`.github/workflows/pages.yml`). Po pushu sprawdź, czy workflow przeszedł i strona działa.
- Commity są w imieniu właściciela repo, bez dopisków o współautorstwie. Po każdej zmianie rób commit i push.
- **Offline:** żadnych CDN-ów ani zewnętrznych skryptów; czcionki i biblioteki są w paczce. Nowa wersja nie może przerwać trwającej lekcji.
- Zapis postępu ma numer wersji. Przy zmianie formatu podnieś go i dopisz przejście w `upgrade()`; nigdy nie kasuj postępu.
- Bez Google Analytics i innych narzędzi śledzących dzieci.
- Szanuj `prefers-reduced-motion`; wszystko ma działać bez dźwięku.

## Research

Oddzielaj wynik badania od własnego wniosku i podawaj źródło. Powroty do aplikacji to nie dowód nauki.
