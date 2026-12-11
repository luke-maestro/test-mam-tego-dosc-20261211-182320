<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Suma minut pod listą treningów

- **Plan**: context/changes/wpis-treningu/plan.md
- **Scope**: Phase 1–2 of 2
- **Date**: 2026-12-11
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical 1 warnings 2 observations

## Findings

### F1 — `Buffer` w `html()` nie istnieje w Workerze bez `nodejs_compat`: `GET /` da błąd 500 po wgraniu

- **Severity**: ⚠️ WARNING
- **Location**: src/odpowiedz.js:3
- **Detail**: `html()` woła `Buffer.byteLength(tresc, "utf8")`. W Workerze Cloudflare `Buffer` nie jest globalny bez flagi `nodejs_compat`, a `wrangler.toml` jej nie ma (tylko `compatibility_date`, `workers_dev`, `preview_urls`). Linia pochodzi z commitu 504e446 sprzed intencji (zostaje bez zmian: C5 i `**Ograniczenia.**`), ale każde `GET /` przechodzi przez `html()`, więc nowa suma nie dotrze do Ani. Testy `node --test` i starter z `PORT` biegną w Node, gdzie `Buffer` jest globalny, więc tego nie wykrywają; wykryje to dopiero starter bez `PORT` na adresie wersji bez włączenia.
- **Example**: `GET /` na wersji wgranej przez `wgranie.yml` → oczekiwane (scenariusz człowieka, krok 2; C3): 200 i „Suma: 87 min”; kod: `ReferenceError: Buffer is not defined`, odpowiedź 500 (błąd Workera) bez listy i bez sumy.
- **Fix A ⭐ Recommended**: Zamienić w `src/odpowiedz.js` `Buffer.byteLength(tresc, "utf8")` na `new TextEncoder().encode(tresc).length` (ta sama długość w bajtach, bez Node'a).
  - Intent: changes C5 i „Ograniczenia: 504e446 zostaje bez zmian”
- **Fix B**: Dodać `compatibility_flags = ["nodejs_compat"]` do `wrangler.toml`.
  - Intent: changes „Ograniczenia: bez nowych zależności i bez zmian poza kawałkiem” (zmienia konfigurację wdrożenia, której plan nie obejmuje)
- **Decision**: AUTO-FIX (normalne używanie): `Buffer.byteLength` w `src/odpowiedz.js:3` zgłasza w Workerze bez `nodejs_compat` `ReferenceError`, więc `GET /` zwraca 500. Ania nie zobaczy więc sumy (scenariusz, krok 2) i C3 nie jest spełnione na wgranej wersji. Fix A zmienia `src/odpowiedz.js`, a to łamie C5, „Czego nie robimy” i Ograniczenie o commicie 504e446. Fix B zmienia tylko `wrangler.toml`, więc mieści się w intencji i jej obietnicach. Nie jest to nowa zależność, nie rusza `## Wdrożenie` ani `## Dostępy`, niczego nie upublicznia i nie dotyka ścieżek z `docs/zgoda-czlowieka.md`. (Option: Fix B)

### F2 — Linia samonaprawy po porażce sprawdzenia nie ma trzech części

- **Severity**: 👁 OBSERVATION
- **Location**: context/changes/wpis-treningu/change.md:76
- **Detail**: Linia kroku impl-review w `## Zatrzymania autopilota` idzie po porażce sprawdzenia (`powód: brak nowego raportu impl-review*.md…`), a jej pole `zrobiono` ma postać „samonaprawa: dopisano PC1 … reguła 6 validate_change.py przechodzi” bez części „Fałszywe założenie”, „Co jeszcze je łamie” i „Poprawka” (docs/zgody-i-bramki.md, „Zapis działania w linii zatrzymania”). Poprawka dotyczy dokumentu (plan.md), nie programu, więc test nie jest wymagany.
- **Fix**: Przepisać pole `zrobiono` tej linii na trzy części: fałszywe założenie (plik sprzed planu nie wymaga wpisu w Plan Changes), co jeszcze je łamie (inne pliki zmienione przez commity sprzed planu) i poprawka (PC1 w `## Plan Changes`).
- **Decision**: AUTO-SKIP (styl): to forma zapisu linii zatrzymania w dokumencie `change.md` (brak trzech części pola `zrobiono`). Nie wpływa na działanie strony ani na kryteria akceptacji, a recenzent sam zaznaczył, że nie wymaga to testu.

### F3 — Powód „strona odpowiada HTTP 200” gdy brakuje sumy minut wprowadza w błąd

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo_suma.js:26
- **Detail**: Gdy strona odpowiada 200, ale bez „Suma: N min”, wynik to „nie przeszło” z powodem `strona odpowiada HTTP 200`. Warunek jest poprawny; tylko powód nie mówi, czego brakuje. Ten sam wzorzec jest w `narzedzia/na_zywo.js`, a C4 wymaga zgodności z tym wzorem.
- **Fix**: Zmienić powód na „strona odpowiada HTTP <status> bez sumy minut”.
- **Decision**: AUTO-SKIP (styl): to tylko treść komunikatu powodu, bo warunek „nie przeszło” działa poprawnie. Ten sam wzorzec ma `narzedzia/na_zywo.js`, a C4 wymaga zgodności z tym wzorem, więc zmiana tekstu odsunęłaby plik od wzoru.
