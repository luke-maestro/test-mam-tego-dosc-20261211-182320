# Suma minut pod listą treningów — Plan

## Overview

Strona `/` dostaje pod listą treningów akapit `<p id="suma">Suma: N min</p>` liczony z przekazanej listy. Faza 1 dodaje akapit i testy; faza 2 dodaje sprawdzenie na żywo „suma”.

**Co usuwa albo zastępuje.** Nic, bo zmiana tylko dodaje akapit i sprawdzenie na żywo; `src/odpowiedz.js` zostaje bez zmian.

## Części

- Strona — `src/index.js`
- Testy — `test/strona.test.js`
- Sprawdzenie na żywo — `narzedzia/na_zywo_suma.js`, `CLAUDE.md` (tylko `## Sprawdzenie na żywo`)

Zmienia układ: nie

## Decyzje planu

- Suma jest liczona w osobnej małej funkcji z listy przekazanej do `strona`, bo C2 wymaga innej listy niż `TRENINGI`.
- Starter `na_zywo_suma.js` jest kopią wzoru `na_zywo.js` z innym warunkiem i nazwą w dowodzie, bo C4 wymaga zgodności z tym wzorem.

## What We're NOT Doing

- Dopisywania treningów, zapisu, bazy.
- Sumy tygodniowej i innych statystyk.
- Zmian w `src/odpowiedz.js`, w nagłówkach odpowiedzi, w `## Wdrożenie` i `## Dostępy`.

## Phase 1: Akapit z sumą

**Criteria**: C1, C2, C3, C5

### Changes Required:

**File**: `src/index.js`
**Intent**: `strona` dodaje po `</ul>` akapit `<p id="suma">Suma: N min</p>`, gdzie N to suma minut z przekazanej listy (0 dla pustej).

**File**: `test/strona.test.js`
**Intent**: testy o nazwach zawierających „suma”: strona z `TRENINGI` (87 min, akapit po `</ul>`), listy 10/20/5 i pusta, odpowiedź Workera na `GET /` (200 i „Suma: 87 min”).

### Success Criteria:

#### Automated Verification:

- [ ] Przypadki sumy przechodzą: `node --test --test-name-pattern=suma`
- [ ] `src/odpowiedz.js` bez zmian: `git diff --exit-code 504e446 -- src/odpowiedz.js`

## Phase 2: Sprawdzenie na żywo „suma”

**Criteria**: C4

### Changes Required:

**File**: `narzedzia/na_zywo_suma.js`
**Intent**: starter według wzoru `narzedzia/na_zywo.js` (instancja z `PORT` przez `instancja`, wynik w `NA_ZYWO_WYNIK`); „przeszło” tylko gdy HTTP 200 i strona ma „Suma: ” z liczbą minut.

**File**: `CLAUDE.md`
**Intent**: w `## Sprawdzenie na żywo` dodać linię ``- suma: `node narzedzia/na_zywo_suma.js` ``.

### Success Criteria:

#### Automated Verification:

- [ ] Pełny zestaw testów: `node --test`
- [ ] Starter kończy się poprawnie na instancji lokalnej: `PORT=18791 NA_ZYWO_ADRES=http://127.0.0.1:18791 NA_ZYWO_WYNIK=/tmp/wynik-suma.json node narzedzia/na_zywo_suma.js`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: `src/odpowiedz.js` zmienił commit 504e446, który leżał na gałęzi przed intencją i planem; kawałek go nie przerabia i plik zostaje bez zmian.
  - **Why**: człowiek kazał dokończyć kawałek na istniejącej gałęzi i nie przerabiać tego, co już na niej jest; kryterium C5 pilnuje, że plik jest taki jak w 504e446.
  - **Criteria**: C5
  - **Files**: `src/odpowiedz.js`
- **PC2 (Phase 1)**: `wrangler.toml` dostaje `compatibility_flags = ["nodejs_compat"]` (poprawka AUTO z przeglądu impl-review, F1).
  - **Why**: `src/odpowiedz.js` (commit 504e446, bez zmian wg C5) używa `Buffer.byteLength`, którego Worker bez tej flagi nie ma, więc `GET /` na wgranej wersji dawałby 500 zamiast „Suma: 87 min” (C3).
  - **Criteria**: C3
  - **Files**: `wrangler.toml`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Akapit z sumą

#### Automated

- [x] 1.1 Przypadki sumy przechodzą — 5f5f586
- [x] 1.2 `src/odpowiedz.js` bez zmian — 5f5f586

### Phase 2: Sprawdzenie na żywo „suma”

#### Automated

- [x] 2.1 Pełny zestaw testów — 3783a49
- [x] 2.2 Starter kończy się poprawnie na instancji lokalnej — 3783a49
