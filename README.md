# Trident Remote

Neoficiálny ovládač pre multiefekt **NUX Trident (NME-5)** v prehliadači, určený hlavne pre iPhone a iPad.

**Stránka:** https://petodobsinsky-wq.github.io/trident-remote/

## Ako použiť na iPhone / iPade

1. Pripojte Trident cez adaptér Lightning na USB (alebo USB-C kábel).
2. Otvorte stránku v aplikácii **MIDIWeb Browser** z App Store. Safari Web MIDI nepodporuje.
3. Kliknite na **Pripojiť**.

Funguje aj v Chrome alebo Edge na PC či Macu.

## Čo vie

- Všetky bloky (NG, BST, FX, S/R, AMP, CAB, MOD, DLY, RVB): zapnutie, výber modelu, parametre posuvníkmi s presnou hodnotou a tlačidlami −/+.
- S/R blok: režim SERIAL / PARAL. / BRANCH (riadok 35, ako v originálnom editore).
- **Nastavenia pedálu** (krémová karta): USB Recording Level, Playback Level a Routing Mode (správa 14, ako v originálnom editore) a zobrazenie všetkých 25 bajtov globálneho bloku na mapovanie ďalších nastavení.
- Späť a porovnanie A/B (uložený zvuk vs. vaše úpravy), záloha a obnova všetkých presetov do súboru v iPhone, animácie krabičiek.
- **Presety zo súboru .tridentpatch** (súbory originálneho editora NUX): jeden preset aj AllPatch so všetkými presetmi, aj starší formát z firmvéru 1.x (prevod ako v originálnom editore). Ak preset obsahuje vlastnú IR, nahrá sa s ním. Aktuálny preset sa dá uložiť ako .tridentpatch, aj s vlastnou IR, ak bola nahratá cez túto stránku (kópia v zariadení, ako to robí originálny editor).
- EQ: 7-BAND EQ (100 Hz–6.4 kHz a LEVEL, ±15 dB) aj PARA EQ (Low, Mid, Mid 2, High: frekvencia, zisk ±18 dB, Q), ako v originálnom editore. Graf krivky s bodmi, ktoré sa dajú ťahať prstom.
- Grafika: každý amp, krabička a kabinet má vlastný vzhľad, WAH a PITCH BENDER ako šliapák, expression pedál s krivkou a živou polohou.
- **Nota delayu (SUB D)** pre všetky delaye: 1/32, 1/8 T, 1/16, 1/4 T, 1/8, 1/8 D, 1/4.
- **Expression pedál** presetu: Module, Para, Taper, Min, Max.
- **Uloženie presetu** (tlačidlo Uložiť hore): premenovanie (max. 16 znakov), uloženie do aktuálneho miesta alebo na iné miesto (správy 0B 01 a 07 01 ako v originálnom editore), s dvojitým potvrdením a overením.
- **Prehľad reťazca** hore: krabičky v poradí z pedálu (LED = zapnutý), ťuknutím sa otvorí daný blok. Otvorený je vždy len jeden blok, so šípkami na prechod k susednému.
- **Poradie efektov:** tlačidlo ✎ Poradie zobrazí šípky ▲ ▼ v hlavičkách blokov (správa 0D z originálneho editora).
- **Import vlastnej IR** (blok CAB): WAV sa prepočíta na 48 kHz mono, použije sa 2048 vzoriek, hlasitosť sa upraví ako v originálnom editore a nahrá sa do aktuálneho presetu (správy 10 01 a 09 01) alebo do jedného z 32 miest knižnice IR (6A 01 a 6C 01, zoznam názvov 6C 00). IR presetu sa dá poslať na iné presety (Send To, správa 08 01 ako v originálnom editore). IR z knižnice sa vyberá ako kabinet „Knižnica IR 01–32“ (čísla kabinetu 30–61, ako v originálnom editore).
- **CAB:** Low Cut a High Cut sa zobrazujú v Hz, Level v dB (tabuľky z originálneho editora).
- **Prepínanie presetov** (◀ ▶ alebo zoznam s názvami všetkých presetov).
- Patch Level a smerovanie **Delay / Reverb** (Parallel / DLY → RVB / RVB → DLY).
- Po každej zmene si preset znova prečíta a ukáže, či ju pedál prijal (✓ / ✗).

Zmeny sa robia v aktuálnom presete. Natrvalo ich uložíte uložením presetu na pedáli.

- **Harmony:** tónina (KEY, C až B, riadok 25) a MAJOR / MINOR (riadok 28).

## Ako to funguje

Zmeny sa posielajú ako MIDI CC podľa tabuľky CC, ktorú si stránka prečíta z pedálu. Aktuálny preset sa číta cez SysEx (`F0 43 58 70 0C 00 F7`).
Zoznamy modelov, ovládače, rozsahy a pozície parametrov v presete boli zistené z oficiálneho editora NUX Trident 2.0.1 a overené na hardvéri.
Stránka neobsahuje žiadny kód ani grafiku od NUX.

## Úpravy

Zdroj je v `src/`. Po zmene spustite `python3 src/build.py`, ktorý vytvorí `index.html`.

Projekt nie je spojený so spoločnosťou NUX / Cherub Technology. Používate ho na vlastné riziko.
