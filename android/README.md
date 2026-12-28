# Aplikacja na Androida

To lekkie opakowanie (Trusted Web Activity): otwiera koko.edu.pl na pełnym ekranie w Chrome. Nie ma osobnego kodu, więc każdy push na `master` od razu zmienia też aplikację. Po pierwszym uruchomieniu działa offline.

Ustawienia są w `twa-manifest.json`. Projekt Androida powstaje przy budowaniu i nie trafia do repo. Nazwy pakietu `pl.edu.koko.app` nie da się zmienić po publikacji.

## Klucz (robi właściciel, raz)

Klucz i hasła tworzy i przechowuje tylko właściciel. Kopia w menedżerze haseł, nigdy w repo.

```bash
keytool -genkeypair -keystore koko-upload.keystore -alias koko-upload -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Koko"
```

Na GitHubie, w *Settings → Secrets and variables → Actions*:

- sekret `ANDROID_KEYSTORE_BASE64`: wynik `base64 -w0 koko-upload.keystore`,
- sekrety `ANDROID_KEYSTORE_PASSWORD` i `ANDROID_KEY_PASSWORD`,
- zmienna `ANDROID_CERT_SHA256`: odcisk z `keytool -list -v -keystore koko-upload.keystore`, a po dodaniu aplikacji do Sklepu po przecinku także odcisk klucza podpisywania z Play Console. Potem trzeba ponowić publikację strony. Bez tego aplikacja pokazuje pasek adresu.

## Budowanie

*Actions → Android → Run workflow*. Wynik: `koko.aab` do Play Console i `koko.apk` do instalacji wprost na telefonie.

## Google Play

Zasady sprawdzone 28.12.2026:

- [Families](https://support.google.com/googleplay/android-developer/answer/9893335): opakowanie strony jest dozwolone, gdy zgadza się jej właściciel. Trzeba zadeklarować grupę wiekową i wypełnić ankietę o treści (IARC). Skrzynki z losowaniem opisz w niej zgodnie z prawdą.
- [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469): formularz jest obowiązkowy także bez zbierania danych. Polityka prywatności: https://koko.edu.pl/prywatnosc.html
- [Testy](https://support.google.com/googleplay/android-developer/answer/14151465): konto prywatne założone po 13.11.2023 potrzebuje testu zamkniętego, w którym co najmniej 12 osób bierze udział nieprzerwanie przez 14 dni.
- [Android 16 (API 36)](https://support.google.com/googleplay/android-developer/answer/11926878) to wymagany target.
