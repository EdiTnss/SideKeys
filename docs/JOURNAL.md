# SideKeys — JOURNAL.md

Jurnalul sesiunilor, mutat neschimbat din `CLAUDE.md` pe 2026-09-19. Intrările noi se adaugă la final; starea curentă și următorul pas stau în `CLAUDE.md`. Trimiterile la secțiuni din intrările vechi („vezi spec", „secțiunea de realizare") se referă la vechiul `CLAUDE.md`: specificațiile sunt acum în `docs/spec-*.md`.

**Proiectul s-a numit „Voicing Lab" până pe 2026-09-20** (vezi intrarea de la acea dată). Intrările de mai jos **nu** au fost rescrise: un jurnal e o consemnare, nu documentație, iar numele vechi din ele e ce s-a întâmplat atunci. La fel și sesiunile din `harness/sessions/`, care poartă `"app": "voicing-lab"` în antet, pentru că sub numele acela au fost înregistrate.

## Jurnal

- **2026-09-17** — Plan creat împreună cu Claude (chat). Decizii: repo în Claude Code, vanilla JS, fără dependențe, teste cu `node --test`, deploy GitHub Pages + Cloudflare Worker pentru AI. Următorul pas: Faza 0 — rulează `midi-test.html`, confirmă Genos în ambele direcții, inițializează repo-ul.
- **2026-09-17 (mai târziu)** — Adăugat „reharmonize piece": piesa intră ca grilă tastată + melodie cântată pe Genos și înregistrată cu poziția pe măsuri (Faza 2); Claude reharmonizează cu melodia fixă, `piece.js` validează determinist fiecare măsură (Faza 3). Import de fișiere MIDI și lead sheet din imagine — respinse deocamdată, posibil Faza 5.
- **2026-09-17 (seara)** — Reharmonizarea ridicată la arhitectură hibridă: codul face analiza armonică și generează candidații compatibili cu melodia, etichetați pe tehnică; Claude alege doar dintre candidați (`execute`), cu `plan` pe fraze și un `review` separat; scoruri deterministe; `realize.js` transformă grila în aranjament cântabil pe Genos. Faza 3 împărțită în 3a (hibrid minim) și 3b (pipeline complet + voicings). Faza 5 nouă: interactivitate, stiluri ca JSON, few-shot cu reharm-urile proprii, set de evaluare cu metrici și rating-uri. Următorul pas neschimbat: Faza 0.
- **2026-09-17 (noaptea)** — **Faza 0**: `midi-test.html` confirmat pe Genos în ambele direcții. Nume final Voicing Lab (`voicing-lab`), licență MIT, CLAUDE.md public. Repo local inițializat (README, `.gitignore`, `package.json` fără dependențe, LICENSE, primul commit); push după ce Edi creează repo-ul gol pe GitHub. **Decizii**: snapshot armat doar la note-on, nota de „next" interceptată; 60 = C4 peste tot (comentariul din `midi-test.html` corectat); m7 implicit funcție ii; caution ⊆ tensiuni disponibile; listele din tabel sunt complete (restul = wrong), regula generică doar pentru calități fără rând; sus = terța înlocuită cu 2/4, 11 = extensie cu terța prezentă; forma `C6/9`; `C13` = `C7` + 13; `b9` explicit = obligatoriu și 9 wrong; `alt` = 5/9/13 naturale wrong; câmp `required` per calitate; quartal cu 3M tolerată doar de la 4 note. Design aprobat pentru `notes.js` / `chords.js` (semnături + 10 teste); stub-uri și cele 10 teste scrise, roșii, necommise. **Deschise**: rândurile pentru `m6`, `6/9`, `sus4`; b5 obligatoriu pe m7b5 / dim7; ce e obligatoriu pe `alt`; regula b9 extinsă la #9 / b13 / 9 / 13; low interval limits (ce notă se compară, praguri vs tabel pe interval). **Următorul pas**: push, apoi implementarea `notes.js` și `chords.js` până trec cele 10 teste.
- **2026-09-17 (revizie înainte de push)** — Recitit tot planul. **Corectat**: regula de detecție drop 2/3/2&4 (se ridică nota cea mai de jos, nu „a doua de sus"); regula generică de avoid scoasă (tabelul e singura sursă; era moartă după decizia (a)). **Adăugat, aprobat de Edi**: snapshot pentru acorduri staccato (copia setului de dinaintea primului note-off); rootless A/B acceptă alterațiile pe dominante; „bas separat" (root/5 jos + tipul restului); 7 mare e tensiune disponibilă pe `6`; aliasuri Unicode și Real Book (`∆`, `º`, `Ø`, `MA7`, `MI7`), `Calt`, `b5`/`#5` pe dominante, `mMaj7`/triade/`+`/`7#5` în gramatică (rânduri încă deschise); `minorFunction` rămâne enum extensibil (iii, vi mai târziu); recorder-ul folosește `event.timeStamp` aliniat la `AudioContext`. Shell rămâne {3, 7} ± root deocamdată (Bud Powell R–7 / R–3 respins pentru moment). **Repo**: `.gitattributes` (LF), `.gitignore` extins (`.wrangler/`, fișiere de OS), Node ≥ 22, CI planificat în Faza 1. **Deschise, în plus**: rândurile pentru `mMaj7`, triade, `+`, `7#5`.
- **2026-09-17 (înainte de push)** — Edi a ridicat problema vizibilității („nu vreau să-mi fure cineva munca"). Decis: repo **privat până la Faza 4**, apoi public (Pages cere public pe cont gratuit); **fără licență** deocamdată (LICENSE șters, `"license": "UNLICENSED"`), decizia se ia la publicare. Regula „niciun secret în repo" e valabilă și cât e privat, pentru că istoricul devine public integral.
- **2026-09-17 (push)** — **Faza 0 bifată**: MIDI în ambele direcții, repo online (privat). GitHub raportează numele `Voicing-Lab` (cu majuscule); de decis dacă se redenumește în `voicing-lab` (recomandat, URL-ul Pages devine lowercase) sau se actualizează URL-urile din acest fișier. **Faza 1 începută**: commit `test:` cu cele 10 teste și stub-uri (roșu), apoi `feat:` cu `notes.js` (4/4 verzi). Urmează `chords.js` pe cele 6 teste rămase; rândurile deschise din tabel așteaptă răspunsurile lui Edi (întrebările a–j).
- **2026-09-17 (răspunsuri a–j)** — Nume păstrat `Voicing-Lab`; remote și URL-uri actualizate; corectată justificarea (Origin nu conține calea). **Decise**: `6/9` = rândul 6 cu 9 chord tone obligatoriu; `m6` cu tensiuni 9, 11, 7; `mMaj7` = 1 b3 5 7 (C Eb G B) cu tensiuni 9, 11, 13; b5 obligatoriu pe m7b5 și dim7; extensia scrisă explicit e obligatorie și face wrong celelalte forme ale treptei (b9/#9 coexistă); `7#5` = 7 + b13 obligatoriu, 5 și 13 wrong; low interval limits pe nota de jos a perechii, praguri ca tabel pe interval. **Deschise**: (1) convenția etichetelor — Edi citește `7` = septimă mică, `7+` = mare, `-7` = micșorată; tabelul și codul folosesc Berklee (`b7`, `7`, `bb7`); de decis dacă UI-ul afișează Berklee sau are opțiune de afișare europeană; (2) sensul lui `alt` — Edi: „alterat, adică mărit, 1 3 #5"; de clarificat dacă `7alt` rămâne dominanta alterată standard (b9 #9 #11 b13) cu 3, b7 și b13 obligatorii, sau înseamnă doar `7#5`; (3) aliasurile `7+` / `+7` (european = maj7, american = 7#5) și `-7` (american = m7) — de decis ce acceptă parserul; (4) tensiunile pe `sus4`, `maj`, `m`.
- **2026-09-17 (chords.js)** — **Decise**: etichete Berklee peste tot (opțiune de afișare europeană posibilă mai târziu); `7+` / `+7` respinse, `-7` = m7; tensiuni pe `sus4` (9, 13, b7; avoid 3), `maj` (7, 9, #11, 13; avoid 11), `m` (b7, 7, 9, 11, 13). **`chords.js` implementat, 10/10 teste verzi**: tabelul ca date, cea mai lungă potrivire pe aliasuri, prescurtări (`C9`, `Cm11`, `Cmaj13`, `C9sus4`, `Calt`), extensii explicite cu regula de excludere, `b5`/`#5`/`alt` doar pe dominantă, `classifyPc` ca unic loc de decizie. **Deschis**: `alt` — Edi a scris de două ori „C7alt = C E G# Bb"; de clarificat dacă b9/#9/#11 rămân disponibile (standard, implementat acum) sau devin wrong (alt = 7#5). Întrebare mică: `C°` / `Cdim` fără 7 ca alias pentru dim7? **Următorul pas**: testele parserului până la ≥ 20 de simboluri (prescurtări, extensii explicite, ii/i, `classifyPc`, erori), apoi `analyzer.js` test-first.
- **2026-09-17 (parser complet)** — **Decise**: `alt` = dominanta alterată standard cu 3, b7, b13 obligatorii (b9/#9/#11 rămân disponibile); `C°`/`Cdim` = dim7; repo confirmat Private. Parserul are **20/20 teste, 40+ simboluri** (DoD-ul Fazei 1 pentru parser e acoperit). Capcană JS găsită de un test: `Object.keys` pune cheile numerice (`'6'`, `'7'`) primele, deci ordinea tabelului e ținută explicit în `QUALITY_IDS`, verificată la încărcare față de `QUALITIES`. **Următorul pas**: `analyzer.js` — propunere de semnătură, formă a ieșirii și primele teste, apoi implementare după confirmarea lui Edi.
- **2026-09-17 (analyzer)** — Design aprobat de Edi; **`analyzer.js` implementat, 34/34 teste** (14 noi: fiecare tip de voicing cu caz pozitiv și negativ, cum cere DoD-ul). Schimbare de spec descoperită la scrierea testelor: quartal se verifică înaintea drop-urilor (4 cvarte suprapuse sunt și un drop 2). Poziție strânsă = întindere ≤ 12 semitonuri. Din DoD-ul Fazei 1 rămân: `midi/input.js` (snapshot), UI-ul de drill cu claviatură SVG, `index.html`, tasta „next", sesiunea de 20 de minute. **Următorul pas**: propunere pentru `input.js` + UI minimal, apoi implementare.
- **2026-09-17 (drill-ul rulează)** — Aprobat de Edi: captura ca `midi/capture.js` (logică pură, 9 teste pe ceas fals) + `midi/input.js` (cablaj Web MIDI, `parseMidiMessage` testat), „next" = Space sau E1 (MIDI 28, configurabil). Implementat: `ui/drill.js` (setări persistate, teste), `ui/keyboard.js` (SVG E1–G7, 76 de clape ca Genos, colorate pe rol), `ui/render.js`, `app.js`, `index.html`, `styles.css`; CI pe GitHub Actions (Node 22/24) cu badge; hook de debug `window.voicingLab.play(...)` pentru consolă fără clapă. Verificat în browser: rootless A recunoscut, avertismentele în ordine, Space și E1 avansează. **48/48 teste.** Structura din plan s-a schimbat: `midi/capture.js` nou, `src/app.js` e cablajul, `styles.css` la rădăcină (folderul `styles/` rămâne pentru profilurile JSON din Faza 5). **Următorul pas**: sesiunea de 20 de minute a lui Edi pe Genos (DoD Faza 1); bug-urile și observațiile lui intră ca teste.
- **2026-09-17 (Faza 1 bifată)** — Edi a făcut sesiunea pe Genos: fără bug-uri, fără consolă. **DoD Faza 1 îndeplinit** (parser 40+ simboluri, fiecare tip de voicing cu caz pozitiv și negativ, 49 de teste). Singura cerere: în UI, half-diminished și diminished se afișează cu simbolurile lor, `ø7` și `°` fără 7, pentru că simbolul de diminished implică deja septima micșorată (ids-urile interne rămân `m7b5` / `dim7`; setările salvate cu numele vechi migrează). **Următorul pas**: Faza 2, în ordinea: `progressions.js` + parser de grilă text → voice leading (`compareVoicings`) → metronom Web Audio + modul progresie în UI → `output.js` (MIDI out, canalul 1, confirmat în Faza 0) → `recorder.js` + `piece.js` → statistici de sesiune.
- **2026-09-17 (Faza 2, pasul 1)** — Notație finală în drill: `ø7` și `°` (Edi: doar diminished pierde 7-ul). Ordinea Fazei 2 și biblioteca de progresii aprobate. **`progressions.js` implementat, 57/57 teste**: `parseGrid` / `formatGrid` (împărțire egală sau eroare cu numărul măsurii, `%`), `transposeSymbol` / `transposeGrid` (ortografie după tonalitate), `PROGRESSIONS` (ii-V-I, ii-V-i cu Cm6, blues, jazz blues, rhythm changes A, turnaround, Coltrane) și `getProgression(id, key)`. **Următorul pas**: pasul 2, `theory/voiceLeading.js` cu `compareVoicings`, după confirmarea designului.
- **2026-09-17 (Faza 2, pasul 2)** — Designul pașilor 2 și 3 aprobat (pasul 3 cu ambele moduri, free și timed). **`voiceLeading.js` implementat, 64/64 teste**: potrivire cu deplasare minimă (sortată, nu greedy — vezi spec), rating smooth/ok/jumpy, `scoreProgression` cu toleranță pentru schimbările de registru între voicings spread. **Următorul pas**: pasul 3 — `theory/timing.js` (timp ↔ bar/beat, testat), `audio/metronome.js`, modul progresie în UI.
- **2026-09-17 (Faza 2, pasul 3)** — Designul pasului 4 aprobat. **Pasul 3 implementat, 75/75 teste**: `timing.js` (positionAt / timeOf / quantizePosition, cu count-in), captura raportează `startedAt` (primul note-on), `ui/session.js` (sloturi, `locate` cu chorus-uri, cursor free, istoric, `summary`), `audio/metronome.js` (scheduler cu lookahead, click accentuat, count-in, `positionOf` prin `getOutputTimestamp`), UI cu tab-uri Drill / Progression: bibliotecă + grilă editabilă + tonalitate + măsură + tempo + loop, moduri free și timed, grila cu slotul curent și ✓/! pe cele cântate, raport de voice leading la fiecare chorus. Verificat în browser în ambele moduri. **Următorul pas**: pasul 4 (`theory/voicings.js`, `midi/output.js`, buton Play suggestion) și testul lui Edi pe Genos în modul timed.
- **2026-09-17 (Faza 2, pasul 4)** — Designul pașilor 5 și 6 aprobat. **Pasul 4 implementat, 83/83 teste**: `theory/voicings.js` (șabloane, registru E2–A4 în loc de E2–C4 — vezi secțiunea de realizare), `midi/output.js` (mesaje pure testate, `createOutput` cu port și canal), Settings → MIDI out (port + canal, persistate), buton „Play suggestion" / tasta P (apăsată din nou trece la următorul candidat), sugestia conturată punctat pe claviatură peste ce a cântat Edi. Bug-uri găsite la verificarea în browser și rezolvate: panoul de progresie rămânea vizibil în Drill (`display: grid` bătea `hidden`); ordinea sugestiilor favoriza shell-urile de 2 note (acum: întâi aceeași textură). **Următorul pas**: pasul 5 (`theory/piece.js`, `midi/recorder.js`, Record melody / Save / Load / Export), apoi pasul 6 (statistici); de la Edi: testele pe Genos ale modului progresie și ale sugestiilor (sunet pe canalul 1, eventual ecou MIDI înapoi în aplicație).
- **2026-09-17 (Faza 2, pasul 5)** — **Pasul 5 implementat, 94/94 teste**: `theory/piece.js` (model, `addMelody` cu cuantizare la optimi, nota se termină unde începe următoarea, < 60 ms doar în `raw`, note-țintă = timp tare sau ținută ≥ 1 timp și cel puțin o optime; JSON validat; `savePiece` / `loadPiece` / `listPieces` / `deletePiece` în `localStorage`), `midi/recorder.js` (timp muzical, poziții injectate, testat cu ceas fals), UI în panoul de progresie: Record melody (întotdeauna cu metronom, un chorus, oprire automată; captura e pauzată cât se înregistrează), melodia sub grilă (țintă îngroșat, passing estompat), Save (titlu), Load, Delete, Export JSON, Import JSON. Verificat în browser cu note simulate. **Următorul pas**: pasul 6 (`ui/stats.js`), apoi sesiunea DoD a Fazei 2 a lui Edi.
- **2026-09-17 (Faza 2, pasul 6)** — **Pasul 6 implementat, 98/98 teste**: `ui/stats.js` (obiecte imutabile; pe calitate: încercări, curate, trepte lipsă, note greșite, avoid; `weakSpots`, `summaryLine`, `loadStats`/`saveStats` cu try/catch), linia „Session" în antet, cumulativul cu Reset în Settings; fiecare analiză din drill sau progresie intră în ambele. **Toată Faza 2 e implementată**; rămâne DoD-ul, care e al lui Edi: sesiune cu metronom pe jazz blues cu raport de voice leading, o sugestie auzită pe Genos, o piesă înregistrată, salvată și reîncărcată. **Următorul pas**: sesiunea lui Edi; observațiile intră ca teste; apoi Faza 3a (Worker + `ai/client.js` + `analysis.js` / `candidates.js` / `scoring.js`).
- **2026-09-17 (Faza 2 bifată)** — Bug de UI găsit de Edi și rezolvat: dropdown-urile erau ilizibile în tema întunecată pe Windows (fundal alb, text alb moștenit) → culori de sistem `Canvas`/`CanvasText`. Sesiunea DoD pe Genos: jazz blues cu metronom și raport, sugestie auzită pe canalul 1, piesă înregistrată/salvată/reîncărcată — „totul merge bine". Genos **nu** trimite notele primite înapoi (fără ecou), deci nu e nevoie de filtru la MIDI out. **DoD Faza 2 îndeplinit**, 98 de teste. **Următorul pas**: Faza 3a, în ordinea: `analysis.js` → `candidates.js` → `scoring.js` (pure, testabile, fără cont) → `worker/` + `ai/client.js` + `ai/prompts.js` + explain & suggest → pipeline `execute` + UI de reharm. Pregătire pe partea lui Edi: cont Cloudflare și cheie Anthropic (doar în `worker/.dev.vars` și în secretele Worker-ului).
- **2026-09-17 (Faza 3a, pasul 1)** — Ordinea Fazei 3a și designul aprobate (blues: I7 = T, IV7 = S, cadență doar pe V7). **`analysis.js` implementat, 106/106 teste**, pe 8 piese construite manual: ii–V–I cu dominantă secundară, jazz blues în F, ii–V–i minor, tritonal, dim de trecere / iv / backdoor / împrumuturi, pasaj modal fără tonalitate (ghicită), relațiile melodiei, frazele. Spec precizat: backdoor = cadență; I7 din blues nu devine V7/IV. **Următorul pas**: pasul 2, `candidates.js`, după confirmarea designului.
- **2026-09-17 (Faza 3a, pasul 2)** — Design aprobat; avoid pe notă-țintă = păstrat cu warning. **`candidates.js` implementat, 117/117 teste** (un caz pozitiv și unul negativ pe fiecare tehnică, filtre de intensitate, ordonare pe stil, limită). Descoperit la teste: limita de 12 era umplută de schimbările de calitate → selecție round-robin pe tehnici; bug găsit de test: fundamentala lui ii se calcula cu o cvartă în loc de o cvintă. **Următorul pas**: pasul 3, `scoring.js`, după confirmarea designului; apoi pasul 4 (Worker + client + prompts), care are nevoie de contul Cloudflare și de cheia API ale lui Edi.
- **2026-09-17 (Faza 3a, pasul 3)** — Design aprobat (tabelul de costuri al basului inclus). **`scoring.js` implementat, 123/123 teste**, pe grile artificiale: totul original, o substituție tritonală, tabelul de costuri al basului (inclusiv bas de după `/`), clash-uri recalculate din melodie (un acord construit manual ca să se bată cu melodia dă `clashes = 1`; jumătățile unui `related-ii` verificate separat), țintele de densitate pe toate intensitățile, `maxRun` 5 respins sub `heavy`, Coltrane numărat ca două sloturi cu alegerea de pe slotul acoperit ignorată. Pe partea de mediu: plugin-ul Cloudflare pentru Claude Code instalat la nivel de utilizator (skill-urile `wrangler` și `workers-best-practices`, server MCP cu login la prima folosire); CLI-ul aplicației desktop e în `AppData\Roaming\Claude\claude-code\<versiune>`, nu pe PATH. **Următorul pas**: pasul 4 — `worker/` (proxy cu verificare `Origin` și limită pe IP, `wrangler` ca dev dependency izolată, `.dev.vars.example`), `ai/client.js`, `ai/prompts.js` cu `PROMPT_VERSION`, explain & suggest din drill; are nevoie de contul Cloudflare și de cheia Anthropic (doar în `worker/.dev.vars` și în secretele Worker-ului). Apoi pasul 5 (pipeline `execute` + UI de reharm + testul DoD cu `candidateId` inexistent).
- **2026-09-18 (Faza 3a, pasul 4)** — Decizii Edi: Worker-ul apelează Anthropic prin `fetch` direct (fără SDK), modelul e `claude-opus-5`. **Pasul 4 implementat, 140/140 teste** (laptopul lui Edi a dat blue screen la mijloc; repo-ul a rămas intact, verificat cu `git fsck` și cu testele, apoi împins): `worker/` (proxy testat sub `node --test` cu `env` fals; `wrangler` 4.134 ca dev dependency izolată, `wrangler.jsonc` cu binding-ul `ratelimits`, `wrangler deploy --dry-run` și `wrangler dev` verificate local, `.dev.vars.example`; `.gitignore` acoperă `worker/.dev.vars*` și `worker/.env*`), `ai/client.js` (erori pe tipuri), `ai/prompts.js` (`explain` și `execute` versionate, scheme în subsetul structured outputs), `ai/explain.js` (validare prin analizor = DoD 1 ca test), UI: setarea `proxyUrl`, butonul „Ask Claude" / A, tastele 1 / 2. Verificat în browser: fără URL → avertisment; cu `wrangler dev` fără cheie → „Claude: proxy not configured" afișat curat; calea de succes simulată cu un `fetch` fals → lista randată, duplicatul respins cu motiv, tasta 1 conturează clapele, voicing-ul cântat e recunoscut ca tipul promis, blocul rămâne. Capcană de mediu: npm 11 blochează scriptul de post-instalare al `workerd` („allow-scripts"), dar binarul vine din pachetul de platformă și `wrangler dev` merge. **Rămâne pe partea lui Edi**: contul Cloudflare, cheia Anthropic (în `worker/.dev.vars` local și `npx wrangler secret put ANTHROPIC_API_KEY` în cloud), `npm run deploy` din `worker/`, URL-ul Worker-ului în Settings, apoi DoD (1) pe Genos. **Următorul pas**: pasul 5 — `ai/pipeline.js` (`execute`: candidați → apel → validare id-uri → `resolveChoices` → scoruri), validarea din `piece.js`, UI de reharm cu A/B și scoruri, testul DoD (3) cu `candidateId` inexistent.
- **2026-09-18 (Faza 3a, pasul 5)** — Decizii Edi: UI-ul de reharm într-un **tab nou**, iar A/B **trimite grila aleasă în Progression**. **Pasul 5 implementat, 149/149 teste**: `ai/pipeline.js` (`reharmonize`, cu `candidates` ca opțiune pentru lock & regenerate), `checkMelody` + `validateReharm` în `piece.js` (`scoring.js` nu-și mai ține propria copie a verificării melodiei), desfășurarea grilei înapoi în text cu `gridParses`, tab-ul Reharm complet. **DoD (3) bifat**: un `candidateId` inexistent lasă slotul pe original și intră în `problems`, la fel un răspuns fără `bars`, o intrare fără coordonate, un slot inexistent, un slot răspuns de două ori și o alegere pe un slot acoperit. Bug găsit la verificarea în browser: helper-ul `h()` din `render.js` scrie și atributele cu valoare `undefined`, deci `disabled: undefined` dezactiva butonul; acum se pune pe proprietate, nu pe atribut. **Toată Faza 3a e implementată**; rămân DoD-urile (1) și (2), care sunt ale lui Edi, după ce publică Worker-ul. **Următorul pas**: Edi pune cheia și face deploy, apoi sesiunea DoD pe Genos (alternativă cerută din drill, recunoscută de analizor; piesă de 16 măsuri înregistrată, reharmonizată „medium / tritone", exersată în Progression). Observațiile lui intră ca teste. Apoi Faza 3b: `plan` și `review` în pipeline, execuție pe fraze peste 32 de măsuri, `realize.js`.
- **2026-09-18 (Faza 3a, probe pe cheia reală)** — Cheia lui Edi merge (`npm --prefix worker run check-key`, 11 modele, `claude-opus-5` disponibil). Probat cu Worker-ul local: un apel direct prin proxy, „Ask Claude" din drill (două voicings, ambele acceptate de analizor, tipul detectat = cel promis) și o reharmonizare de 16 măsuri în F, stil tritonal, intensitate medie. **Cifre de referință pentru o piesă de 16 măsuri**: 17 sloturi, 204 candidați, prompt ~19 000 de caractere, ~10 900 token-uri de intrare și ~1 400 de ieșire, 16 secunde, în jur de 9 cenți; `clashes` 0, densitate 41% în țintă, `maxRun` 2, bas 0,78, trei tehnici. Găsit la rulare: modelul scurtează uneori id-ul candidatului, iar slotul se pierdea degeaba → recuperare după simboluri (`repairs`) și regulă explicită în prompt, `execute` la `PROMPT_VERSION` 2. **Ergonomie**: `start.cmd` plus o scurtătură pe desktop pornesc pagina, proxy-ul și Chrome dintr-un dublu-clic; pe localhost adresa proxy-ului se completează singură în Settings. Terminalul lui Edi e PowerShell, deci comenzile pentru el nu folosesc `&&`.
- **2026-09-18 (Faza 3a bifată)** — Edi a făcut sesiunile pe Genos: „e ok totul". Jurnalul Worker-ului local (baza de observabilitate a lui `wrangler dev`, interogabilă din `/cdn-cgi/local/explorer/api/local/observability/query`) arată în dimineața de 18 septembrie două `explain` și două `execute`, toate cu status 200. Mărimea de 16 măsuri e acoperită și de proba mea din seara precedentă (`clashes` 0, densitate în țintă). **DoD Faza 3a îndeplinit**: (1) și (2) pe Genos de Edi, (3) prin test automat. 150 de teste. De notat pentru 3b: filtrarea candidaților după intensitate (la `light` doar tehnicile permise) e deja în `candidates.js`, deci punctul acela din Faza 3b e făcut. **Următorul pas**: Faza 3b, după confirmarea ordinii și a designului.
- **2026-09-18 (Faza 3b, pasul 1)** — Decizii Edi: întâi aranjamentul, basul ca fundamentală ținută, trei canale configurabile, mâna stângă fără dublarea melodiei. **Implementat, 163/163 teste**: `theory/realize.js`, `midi/player.js`, `output.sendScheduled` / `silence`, `metronome.performanceTimeOf`, canalele pe voce în Settings, „Play original" / „Play reharm" / „Stop" și bifele pentru voci în tab-ul Reharm, `reharmonized` în rezultatul pipeline-ului. Verificat în browser cu o pagină temporară care dădea aplicației un port MIDI fals, ca să nu sune nimic pe Genos (panoul de browser al lui Claude nu are permisiune Web MIDI; pagina a fost ștearsă, nu e în repo): 50 de mesaje pentru 4 măsuri, primul la ~2,1 s (numărătoarea), ultimul la ~10,1 s, fiecare voce pe canalul ei, mâna stângă oprită dispare de pe canalul 2 și alegerea se păstrează, Stop trimite `clear()` și All Notes Off pe canalele 1–3, claviatura aprinde voicing-ul care sună. Găsit la verificare și reparat test-first: când o notă a melodiei era inevitabilă (F-ul din G7), regula „evită dublarea" renunța cu totul și G7 lua G2 D3 F3 B3, dublând și G-ul; acum alege varianta cu cele mai puține dublări (B2 E3 F3 A3). **De la Edi**: pe Genos, canalele 2 și 3 primesc o voce (pian și bas), apoi „Play original" și „Play reharm" pe o piesă înregistrată — asta e jumătatea „îl auzi pe Genos" din DoD-ul Fazei 3b. **Următorul pas**: `plan` și `review` în pipeline, cu comparația măsurată față de 3a (`bassSmoothness`, `techniqueMix`), apoi execuția pe fraze peste 32 de măsuri.
- **2026-09-18 (Faza 3b, redarea pe Genos)** — Edi a ascultat aranjamentul pe Genos: „merge bine", dar basul suna prea jos și „muddy". Cauza, găsită de Edi: **vocea de bas de pe Genos era setată cu o octavă mai jos**; registrul din cod (E1–D#2) era corect. Între timp am încercat basul o octavă mai sus, iar încercarea a scos la iveală două probleme reale, valabile în orice registru, reparate test-first: mâna stângă putea coborî sub bas (acum stă mereu deasupra lui, la un interval curat), iar un shell forțat de un loc strâmt se lipea de toate acordurile următoare (acum textura plină are prioritate; pe progresia de probă, cu basul sus, 5 din 8 acorduri au 4 note, față de unul singur înainte). Registrul implicit a revenit la E1–D#2, cu A1–G#2 și E2–D#3 ca opțiuni în Settings. **166 de teste.** Edi a adăugat în repo un folder `assets/` (logo, favicon, imagine OG, `BRAND.md`), necommis, pentru Faza 4; neatins. **Următorul pas**: `plan` și `review` în pipeline, cu comparația măsurată față de 3a, apoi execuția pe fraze peste 32 de măsuri.
- **2026-09-19 (Faza 3b, pasul 2: plan și review)** — Decizii Edi: un review care strică o țintă atinsă de ciornă se anulează întreg; bifa „plan & review" e activă implicit; măsurarea cu 3 rulări pe mod. **Implementat, 179 de teste**: `plan` (fraze verificate contra piesei și a meniului), `execute` v3 cu planul, `review` (cel mult 4 schimbări, gardă, ciorna păstrată la eșec), UI-ul din tab-ul Reharm, `eval/compare.js`. Verificat în browser cu un proxy simulat: stadiile cu secundele, planul, cele două rânduri de scoruri, verdictul, măsurile revizuite și motivul lor, anularea afișată, bifa ținută minte. **Măsurat pe piesa de 16 măsuri, tritone / medium, 3 rulări pe mod** (`eval/reports/compare-2026-09-19T13-59-52-398Z.json`): bas **0,85** (0,83–0,90) cu plan + execute + review față de **0,80** (0,78–0,83) cu execute singur; mix de tehnici **4,67** (4–5) față de **3,67** (3–4); `clashes` 0 și densitatea în țintă în toate cele 6 rulări, nicio problemă, nicio recuperare de id. **DoD-ul măsurat al Fazei 3b e îndeplinit.** Cea mai mare parte a câștigului vine din plan (ciorna are deja bas 0,85 și mix 4,0); review-ul a adăugat varietate (a schimbat 0, 2 și 1 măsuri), nu bas. Preț: pipeline-ul complet ia ≈ 59 s și ≈ 25 de cenți pe o piesă de 16 măsuri, față de ≈ 17 s și ≈ 9 cenți pentru execute singur (estimasem 35–40 s și ≈ 20 de cenți; review-ul singur ia ≈ 29 s); măsurarea a costat ≈ 1,02 $, peste estimarea de ≈ 90 de cenți. Trei rulări pe o singură piesă și un singur stil sunt un semnal, nu o statistică; setul din Faza 5 o va confirma sau nu. **De la Edi**: o piesă proprie cu „plan & review" în tab-ul Reharm, ascultată pe Genos (jumătatea „îl auzi" a DoD-ului, cu pipeline-ul complet). **Următorul pas**: execuția pe fraze pentru piese peste 32 de măsuri, cu contextul frazei precedente, apoi Faza 3b e completă.
  - **Stare la închiderea sesiunii**: `main` = `origin/main`, 179 de teste verzi, niciun proces pornit (Worker-ul și serverul de previzualizare oprite, porturile 8787 și 3000 libere pentru `start.cmd`). Necommis doar `assets/` (al lui Edi, pentru Faza 4). Worker-ul încă nu e publicat în cloud (`npx wrangler login`, `npm --prefix worker run deploy`, `npm --prefix worker run secret`), decizia lui Edi, cel târziu în Faza 4.
  - **De decis cu Edi înainte de execuția pe fraze** (designul nu e aprobat încă): cât cuprinde un apel `execute` (o frază de 4 măsuri sau bucăți de până la 32 de măsuri, tăiate la granițe de frază); contextul trimis bucății următoare (spec-ul zice ultimele 2 acorduri alese; poate și scorurile parțiale, ca densitatea să rămână în țintă pe toată piesa); `plan` rămâne un singur apel pe toată piesa; `review` o singură rundă pe toată piesa (spec: fără bucle) sau câte una pe bucată; cum se testează fără cheie (clientul fals din `test/pipeline.test.js` răspunde deja pe acțiune) și pe ce piesă lungă se măsoară.
- **2026-09-19 (documentația spartă)** — Planul de produs s-a schimbat: `docs/PRODUCT.md`, scris de Edi, e sursa de adevăr pentru scop; reharm-ul iese din produs și rămâne în repo și în demo. Făcut un punct din P0, fără cod: `CLAUDE.md` spart în reguli, jurnal și specificații. Mutate neschimbat (verificat cu `diff` pe intervalele de rânduri): jurnalul în `docs/JOURNAL.md`, specificația analizorului în `docs/spec-analyzer.md`, a reharmonizării în `docs/spec-reharm.md`, captura în `docs/spec-capture.md`, fazele 0–5 și vechiul scope guard în `docs/PHASES.md`. În `CLAUDE.md` au rămas scopul (cu prioritate pentru `PRODUCT.md`), regulile de colaborare, convențiile, stack-ul, structura, starea curentă, următorul pas și lista documentelor. **Regulă nouă**: `PRODUCT.md` se citește la începutul fiecărei sesiuni, specificațiile doar când se lucrează la modulul lor; jurnalul se scrie la final și nu se mai citește la început. Cu acordul lui Edi, în același commit: comentariile din `src/midi/capture.js` și `src/theory/chords.js` trimit acum la `docs/spec-capture.md` și `docs/spec-analyzer.md`, iar `Voicing Lab ca produs.pdf` e în `.gitignore` (analiza de piață nu intră în repo). **Rămas deschis**: „Scop dublu" și stack-ul din `CLAUDE.md` (fără framework, fără bundler) contrazic P1 din `PRODUCT.md`, iar vechiul scope guard contrazice și P0 (intrarea pe microfon). **Următorul pas**: execuția pe fraze, după aprobarea designului.
- **2026-09-19 (P0 începe: execuția pe bucăți)** — **Ordinea P0 aprobată de Edi**: execuția pe fraze (închide 3b, apoi `pipeline.js` îngheață) → harness-ul de verificare (port MIDI fals + sesiuni reluate; e și intrarea injectată pe care o va folosi claviatura de pe ecran) → demo mode (claviatură, `audio/synth.js`, piesa demo; de decis atunci: reharm-ul din demo ca rezultat pre-calculat, ca un vizitator să nu coste 9–25 de cenți) → publicarea (istoric fără secrete, licență, repo public, Pages, Worker, README, GIF, video) → prototipul de microfon (în afara lui `src/`, pentru că `basic-pitch-ts` e o dependență npm; adevărul de referință vine din MIDI-ul înregistrat în același timp cu sunetul). **Măsurat înainte de design**: corpul cererii `execute` are 24 KB la 17 sloturi, 46 KB la 34 și 89 KB la 68, iar Worker-ul refuză peste 64 KB; `review` e cu ~13% mai mare. Deci limita ține de sloturi, nu de măsuri: o piesă de 32 de măsuri cu două acorduri pe măsură pica deja. **Decizii Edi** (toate recomandările mele): tăiere la 32 de sloturi, la granițe de frază; aceeași țintă de densitate pe fiecare bucată; un review pe bucată, în paralel, cu garda pe piesa întreagă; o bucată eșuată rămâne pe original și rularea continuă; piesa lungă o scriu eu și o verifică el. **Implementat, 186 de teste** (7 noi, scrise întâi și commise roșii): `splitIntoParts`, `execute` v4 cu `part` (`previousChords`, `changedInARowBefore`), `review` v2 pe bucată, planul pe toată piesa cu plafonul întreg (8192), stadiul și verdictele pe bucăți în tab-ul Reharm, `parts` în raportul lui `compare.js`, `MAX_BODY_BYTES` exportat din Worker și verificat de un test pe cel mai rău caz (64 de măsuri, două acorduri pe măsură, meniuri pline: 22 KB `plan`, 43 KB `execute`, 47 KB `review`). O piesă de până la 32 de sloturi face exact apelurile de dinainte; cele 17 teste vechi ale pipeline-ului au rămas neschimbate. Verificat în browser cu proxy simulat: stadiile numesc bucata, review-urile pleacă deodată, al doilea e anulat singur când strică densitatea, o bucată trunchiată rămâne pe original cu problema afișată, o piesă scurtă arată ca înainte. Găsit la teste: o greșeală de calcul în testul meu (run-ul peste graniță avea 10 sloturi, nu 6), codul era corect. **Piesa de măsurare**: `eval/pieces/study-in-bb-aaba.json`, studiu original, 64 de măsuri AABA în Bb, 73 de sloturi, 3 bucăți (1–24, 25–44, 45–64), cereri de 18–39 KB; construită cu `createPiece` + `addMelody`, toate notele-țintă sunt note ale acordului sau tensiuni pe grila originală. Necommisă până o verifică Edi. Corectat în spec: plafonul de tokeni al Worker-ului e 8192, nu 4096. În timpul sesiunii a apărut `docs/claude-setup/` (gardă de sesiune, `/review`, `/handoff`), neatins, neactivat. **Următorul pas**: Edi verifică piesa (grila, melodia, eventual ascultată cu Import JSON) și confirmă bugetul (~5 $ pentru 3 rulări pe mod, sau ~3,6 $ doar modul complet, plus ~0,35 $ o rulare de control pe `study-in-f`), apoi măsurarea; cu ea, Faza 3b e completă.
- **2026-09-19 (măsurarea pe piesa lungă)** — Edi a aprobat piesa și bugetul de ~4,5 $ (3 rulări pe mod; rularea de control pe `study-in-f` nu intra în sumă, deci n-am făcut-o). **Bug găsit la pornirea Worker-ului și reparat înainte de push**: exportul lui `MAX_BODY_BYTES` din `worker/src/index.js` oprea workerd la pornire („Incorrect type for map entry"), pentru că runtime-ul citește fiecare export numit al modulului principal ca punct de intrare; testele nu-l prindeau, fiindcă rulează handler-ul în Node, nu în workerd. Constanta stă acum în `worker/src/limits.js`, iar un test nou verifică că modulul principal exportă doar handler-ul și funcții. **187 de teste.** **Măsurat** (`eval/reports/compare-2026-09-19T16-37-52-096Z.json`, 64 de măsuri, 73 de sloturi, 3 bucăți, tritone / medium): toate 6 rulările au 0 clash-uri, densitatea în țintă (41–47%), `maxRun` 1–3, nicio cerere refuzată sau trunchiată, nicio problemă. Bas **0,90** cu plan + execute + review față de **0,84** cu execute singur, mix de tehnici **4,67** față de **3,67**; ca la 16 măsuri, câștigul vine din plan. Timp ≈ 82 s față de ≈ 156 s (review-urile în paralel au scurtat rularea completă cu ≈ 67 s); cost ≈ 0,41 $ față de ≈ 1,00 $; toată măsurarea 4,23 $. **Granițele**: 24 → 25 curată în toate rulările; 44 → 45 e Gb7 → Cm7 (triton în bas) în toate 6, dar planul, care vede toată piesa, l-a cerut explicit în toate 3 rulările cu justificări greșite („coboară un semiton în Cm7-ul următor"), iar review-ul l-a lăudat: e o greșeală a modelului pe II7 → ii7, nu un efect al tăierii. Codul o vede (costul de bas), modelul nu primește `bassStepToNext`; notat în spec pentru Faza 5, fără lucru acum (reharm-ul e înghețat). **Toate punctele Fazei 3b sunt implementate și măsurate**; din DoD mai rămâne partea lui Edi: o piesă proprie cu „plan & review", ascultată pe Genos. `pipeline.js` e înghețat de acum. Worker-ul local oprit cu tot arborele de procese; porturile 8787 și 3000 libere. **Următorul pas**: harness-ul de verificare (port MIDI fals + sesiuni înregistrate care se reiau), după aprobarea designului.
- **2026-09-19 (seara: harness-ul de verificare)** — Împinse pe GitHub cele 6 commit-uri ale execuției pe bucăți; rularea de control pe `study-in-f` sărită (decizie Edi). **Design aprobat de Edi** (toate recomandările): portul MIDI virtual, înregistrarea mereu pornită în memorie cu „Save session", notele și pedalele, reluarea în Node și CI cu verdictele ca referință, sesiunile lui Edi în repo, „raportează" = raport de regresie. **Implementat, 206 teste** (19 noi, commise întâi roșii): `midi/virtual.js` și `connectMidi({ access, onMessage })`; `?midi=virtual` în aplicație; `ui/tape.js` (banda, `verdictOf`, `replayTape`, `updateTape`, `formatReport`, `formatSession`), în `ui/` și nu în `midi/` cum spusesem, pentru regula de dependențe; `snapshotTarget` scos din `app.js` în `ui/session.js`, folosit de aplicație și de reluare; butonul „Save session"; `harness/replay.js` (`--update`) și `test/replay.test.js`. **Proba de cap la cap**: în panoul de browser, pe portul virtual, am cântat 6 acorduri în drill, o trecere free și una timed; sesiunea înregistrată de aplicație (175 de evenimente) a ajuns în `harness/sessions/` printr-un receptor local de unică folosință și se reia cu toate cele 13 snapshot-uri la fel. O limită de interval inventată, adăugată doar în memorie, iese în raport ca exact 4 verdicte schimbate. **Găsit pe drum**: (1) fereastra pentru timer-ul întârziat live era 100 ms și ascundea chiar schimbările pe care trebuie să le prindă (un debounce de 30 ms trecea drept „13 same"); măsurat pe sesiune, timer-ul live întârzie 1,6–15,3 ms, deci fereastra e acum 25 ms, cu un test. (2) **Bug în modul timed, confirmat live**: un acord anticipat (apăsat înainte de bara de măsură și ținut peste ea) nu primește niciun verdict, pentru că schimbarea de slot anulează captura; iar dacă n-ar anula, ar fi judecat pe acordul dinainte (poziția vine din prima notă). De decis cu Edi, apoi reparat și verificat pe sesiunile înregistrate. (3) `tools/quiet-report.mjs` (al lui Edi, necommis) nu merge pe Node 24: caută sumarul TAP, dar Node scrie implicit `spec`; se repară cu `--test-reporter=tap` în argumentele lui `spawnSync`. Nu l-am modificat. **De la Edi**: 2–3 sesiuni reale pe Genos (drill ~5 min, jazz blues timed 2 chorusuri, o progresie free), salvate cu „Save session"; cu ele, DoD-ul harness-ului din P0 e îndeplinit. **Următorul pas**: sesiunile lui Edi și decizia despre anticipare, apoi demo mode.
- **2026-09-19 (noaptea: prima sesiune reală)** — Împinse cele 5 commit-uri ale harness-ului. Edi a înregistrat pe Genos o sesiune de 11 minute (drill, jazz blues timed la 120, rhythm changes free) și a salvat-o cu „Save session": 1160 de evenimente, 93 de snapshot-uri, doar note pe canalul 1. **Prima reluare a găsit o problemă în reluare, nu în aplicație**: 92 din 93 la fel, iar un Ebm7 arpegiat lent (321 ms între primele două note) ieșea „missing + extra" cu același verdict. Live, timer-ul primei note rulase cu o singură notă apăsată, ceea ce nu lasă nimic pe bandă, dar mută începutul snapshot-ului pe nota a doua; reluarea luase tăcerea drept timer întârziat. Reparat cu dovada de pe bandă (un snapshot înregistrat care începe exact pe nota care vine), cu un test din cazul real; acum 93 din 93, iar codul de dinainte dă 1 + 1 pe aceeași sesiune. Sesiunea e în `harness/sessions/genos-2026-09-19-drill-blues-rhythm.json` (copiată, originalul a rămas în Downloads). **DoD-ul harness-ului din P0 e îndeplinit**: reia o sesiune reală și raportează. **208 teste.** În partea timed (29 s) nu apare nicio anticipare: toate cele 24 de snapshot-uri încep pe bătaie sau după, deci bug-ul de anticipare n-a lovit sesiunea; decizia despre prag rămâne deschisă. **`tools/quiet-report.mjs` reparat** la cererea lui Edi: cere explicit `--test-reporter=tap` (din Node 23 reporter-ul implicit e `spec`); verificat pe suită (o linie) și pe un test care pică intenționat (numele și diff-ul, cod de ieșire 1). Scriptul, `test:quiet` din `package.json` și rândurile lui din `CLAUDE.md` sunt ale lui Edi, încă necommise; comentariile și mesajele scriptului sunt în română, iar regula repo-ului cere engleză în cod. **Următorul pas**: pragul pentru acordurile anticipate în timed, apoi demo mode.
- **2026-09-19 (noaptea, târziu: anticiparea)** — La cererea lui Edi: `tools/quiet-report.mjs` tradus în engleză și commis cu `test:quiet` și rândurile lui din `CLAUDE.md`; împinse toate commit-urile. **Decizie Edi**: anticiparea începe de la „și"-ul lui 4. Implementată test-first ca regulă generală: `ANTICIPATION_BEATS` = 0,5 în `ui/session.js`, `snapshotTarget` se uită cu jumătate de timp înainte de unde a început voicing-ul, pe orice schimbare (și la mijlocul măsurii, și în 3/4), cu primul acord anticipabil din numărătoare și ultimul păstrându-și voicing-ul fără loop; schimbarea de slot făcută de metronom nu mai anulează captura, iar banda o marchează `cancels: false`, ca sesiunile vechi să se reia cum au fost înregistrate. Verificat în aplicație pe portul virtual (serverul de pe 3000 era al lui Edi, din `start.cmd`, lăsat pornit): Dm7 împins din numărătoare (0:4,62) și Cmaj7 împins peste bara 3 (2:4,73), care înainte se pierdea, primesc acum verdictul pe acordul lor; sesiunea a intrat în `harness/sessions/virtual-timed-anticipation.json`, iar cu regula veche reluarea ei dă exact aceste 2 ca `changed`. Sesiunea reală a lui Edi și cea virtuală se reiau neschimbate. **211 teste.** De știut: sub ~100 bpm, jumătatea de timp trece de debounce, deci un acord anticipat poate primi verdictul înainte ca ecranul să arate acordul lui. **Următorul pas**: demo mode, după aprobarea designului.
- **2026-09-19 (închiderea sesiunii)** — Împinse pe GitHub și ultimele 4 commit-uri (anticiparea); `main` = `origin/main`. **211 teste**, față de 179 la începutul sesiunii. Din P0 sunt făcute execuția pe fraze și harness-ul (cu DoD-ul îndeplinit pe sesiunea reală a lui Edi); `src/theory/` n-a fost atins în toată sesiunea. **De confirmat de Edi**: regula lui a fost „de la «și»-ul lui 4"; am generalizat-o fără să întreb la orice schimbare de acord (și la mijlocul măsurii: G7 pe 3 de la „și"-ul lui 2), la 3/4 („și"-ul lui 3), la numărătoare (primul acord anticipabil) și la sfârșitul unei treceri fără loop (ultimul acord își păstrează voicing-ul). Raportul de predare pentru Cowork e în `docs/session-log/2026-09-19-2258.md`. Porturile 3000 și 8787 sunt ale lui Edi (`start.cmd`), niciun proces al meu nu mai rulează. **Următorul pas**: designul pentru demo mode, propus lui Edi înainte de cod.
- **2026-09-20 (demo mode)** — Design propus și aprobat de Edi înainte de cod, cu patru decizii ale lui: intrarea de pe ecran e **armare + `Enter`** *și* tastatura QWERTY ca pian; piesa demo va fi un **studiu original** al lui, nu o melodie din domeniul public; pagina publicată **pornește în demo**, cu Web MIDI la buton; **`Ask Claude` rămâne live** pe site, cu URL-ul Worker-ului publicat completat implicit. Ideea centrală, acceptată: **demo mode nu e un mod** — clapa desenată e o intrare MIDI virtuală, synth-ul o ieșire în forma unui port MIDI out, iar `mergeAccess` le ține lângă porturile reale, deci captura, banda, statisticile, anticiparea și harness-ul merg neschimbate, fără nicio ramură „dacă e demo". **Implementat**: `audio/context.js` (un singur `AudioContext` pentru metronom și synth, cu conversiile de ceas pure și testate — două contexte ar aluneca, adică aranjamentul s-ar auzi ieșind de pe click), `audio/synth.js`, `midi/virtual.js` (`mergeAccess`, porturi gata făcute ca ieșiri, `idPrefix`), `ui/onscreen.js`, plus legătura din `app.js`, `index.html` și `styles.css`. **Trei lucruri găsite pe drum**: (1) mouse-ul ține o notă, deci un click care ar suna ar da debounce-ului de 300 ms câte un voicing de două note la fiecare click — de aici armarea; (2) clapa desenată nu are corzi: prima probă în browser a dat analiza corectă și **0 oscilatoare**, pentru că ce cânți e intrare, iar synth-ul e ieșire, deci am adăugat ecoul direct spre synth; (3) `type to play` nu pornea singur, dintr-o stare inițială „fără hardware" care nu declanșa niciodată schimbarea. **Cerința fermă 2** (verdictul spune pentru ce acord a fost dat) e făcută: `renderAnalysis` scrie simbolul judecat și marchează anticiparea, iar `isAnticipated` stă **în afara benzii** — un câmp nou în `target` ar fi făcut ca fiecare sesiune salvată să raporteze o schimbare la reluare, pentru o etichetă de prezentare. Odată cu ea, schimbarea de slot făcută de metronom nu mai golește panoul: la anticipare verdictul rămânea pe ecran o clipire (măsurat la 60 bpm în browser). **Cerința fermă 1**: `LIVE_REHARM` doar pe `localhost` sau cu `?reharm=live`; în rest se servește `demo/reharm.json`, cu model, versiune de prompt și dată lângă el, iar fără fișier butonul nu apelează nimic — verificat de pe `http://[::1]:3000`, unde nu pleacă niciun apel. **Verificat în browser** (port virtual): 4 clicuri → E7 „Close position" cu gradele, synth-ul sună (8 oscilatoare pe 4 note), „Play suggestion" iese pe synth, tastele A/D/G țin un acord real, octava se mută cu Z/X, iar o anticipare la 60 bpm primește „Cmaj7, anticipated" și supraviețuiește barei de măsură. **228 de teste** (de la 211); cele trei sesiuni înregistrate, inclusiv cea reală de 11 minute a lui Edi, se reiau 100% la fel. **Rămas**: studiul de 16 măsuri al lui Edi în `demo/piece.json` și un reharm local salvat cu `voicingLab.saveReharm()` în `demo/reharm.json` (format în `demo/README.md`); apoi publicarea. **Următorul pas**: piesa demo de la Edi, apoi publicarea.
- **2026-09-20 (piesa demo iese de pe drumul critic)** — Edi a întrebat de ce mai facem demo-ul de reharm, dacă reharm-ul e scos din produs. Avea dreptate pe accent: `PRODUCT.md` chiar păstrează reharm-ul „în demo-ul public, ca dovadă tehnică", dar **DoD-ul P0 nu-l cere** — scrie doar „demo-ul public merge fără clapă"; „apasă reharmonize pe piesa demo" e în `PHASES.md`, faza veche, iar unde se contrazic câștigă `PRODUCT.md`. Îi descrisesem studiul de 16 măsuri ca și cum rostul lui ar fi să hrănească reharm-ul (cârlige pentru tritone sub, Coltrane), ceea ce contrazice poziționarea produsului. **Decizie Edi**: fără `demo/reharm.json`, **tab-ul Reharm nu apare** pe site-ul publicat; demo-ul arată analiza, drill-ul, progresiile și clapa de ecran, iar dovada arhitecturii hibride rămâne în README. Implementat cu un `HEAD` la fiecare încărcare, deci publicarea răspunsului mai târziu e un fișier, nu o schimbare de cod — verificat în ambele sensuri în browser (fără fișier: „Drill, Progression"; cu un stub: și „Reharm"). Pe `localhost` tab-ul e mereu vizibil, deci sesiunea lui Edi nu se schimbă. **Publicarea nu mai așteaptă nimic de la el**; dacă vrea totuși exemplul salvat, drumul ieftin e o melodie originală scurtă peste o progresie din bibliotecă. **Următorul pas**: publicarea — istoric verificat pentru secrete, licență, README, apoi pașii din contul lui Edi (repo public, Pages, deploy de Worker).
- **2026-09-20 (pregătit de publicare)** — Verificare de secrete pe tot istoricul, înainte de orice: singurele potriviri sunt cheia falsă dintr-un test (`sk-test-not-a-real-key`) și numele variabilei din `worker/check-key.mjs`; `.dev.vars` n-a fost niciodată urmărit, doar `.example` cu valoarea goală, iar `.gitignore` acoperă și variantele pe medii. **Risc ridicat înainte de decizie**: limita Worker-ului e 20 de cereri pe minut pe IP, adică ~12 $/oră dacă cineva o scriptează, chiar și numai pe `explain`. **Decizii Edi**: (1) **licență niciuna**, toate drepturile rezervate, ca să rămână libere opțiunile din P2 — o licență se poate adăuga oricând, nu se poate retrage; `package.json` rămâne `UNLICENSED`, README-ul o spune explicit; (2) **Worker-ul nu se publică**: `PUBLISHED_PROXY_URL` rămâne gol, site-ul publicat nu face niciun apel AI și nu poate costa nimic. Consecința: butonul „Ask Claude" ar fi rămas mort pe site, așa că primește aceeași regulă ca tab-ul Reharm — apare doar când Settings are un proxy, și reapare pe loc dacă cineva lipește URL-ul Worker-ului lui (verificat în browser: pe o gazdă non-localhost rămân „Drill, Progression, Play suggestion, Next"; după ce pui un proxy, „Ask" revine; pe `localhost` totul e neschimbat). **README rescris** în engleză pentru publicare: poziționarea, tabelul cu trei exemple reale de analiză (generate din cod, nu din memorie), diagrama mermaid a lanțului hibrid, „Why not just ask the LLM", cifrele măsurate din `eval/reports/` (0,90 bas față de 0,84 și 4,67 tehnici față de 3,67, trei rulări din fiecare, zero clash-uri), secțiunea despre harness cu sesiunea reală de 11 minute, cum se rulează local, testele, structura și licența. Lipsește doar GIF-ul (comentariu HTML invizibil în README). **Observat, netratat**: `isQuartal` acceptă o 3M plus două 4A (C3 E3 Bb3 E4 iese „Quartal"), pentru că regula cere doar „adiacente de 4P/4A, cu o 3M tolerată de la 4 note". Regula e cea din spec, dar la „So What" terța e sus și cvartele sunt perfecte; dacă vrei, se strânge — e decizie de teorie, deci a lui Edi. **Următorul pas**: repo public + Pages, din contul lui Edi.
- **2026-09-20 (regula quartal strânsă)** — Observația de mai devreme a devenit cerere: `isQuartal` accepta orice adiacente de 4P/4A cu o 3M oriunde, deci `F3 B3 F4 B4` (trei tritoane) ieșea „Quartal". Am pus pe masă ce clasifică azi codul, cu intervalele și cu ce ar deveni fiecare dacă se strânge; **decizie Edi**: cel mult **o 4A** în tot voicing-ul și cel mult **o 3M, numai ca interval de sus**, de la 4 note în sus. Motive, scrise și în `docs/spec-analyzer.md`: două 4A adiacente fac exact o octavă, deci nota extremă e dublată — formă simetrică, nu voicing quartal; terța e capacul din „So What", iar mai jos drop-urile numesc voicing-ul mai bine (`D3 G3 B3 E4` chiar e drop 2 din `G3 B3 D4 E4`). Test întâi, ca la orice atingere a analizorului: testul nou a picat exact pe cazul din sesiune, apoi regula l-a făcut verde. **229 de teste.** **Harness-ul a raportat o diferență voită** și am cerut aprobarea înainte de `--update`, cum cere convenția: un singur verdict schimbat, `D3 G3 B3 E4` pe Em7, `quartal` → `drop-2`, în sesiunea virtuală; sesiunea reală a lui Edi rămâne 93 din 93 neatinsă. **De știut pentru viitor**: `--update` rescrie fișierul din reluare, așa că pe lângă verdictul schimbat au mai apărut două `startedAt` mutate cu 0,1 ms (aceleași verdicte și poziții) — ceasul virtual cade cu o zecime de milisecundă altfel decât cel live, iar toleranța de împerechere e ±1 ms. Nu e derivă.
- **2026-09-20 (redenumire: Voicing Lab → SideKeys)** — Edi a găsit `voicinglab.com`: **VoicingLab Ltd**, companie britanică activă (nr. 17146348, înființată 9 aprilie 2026, deci cu cinci luni înaintea primului nostru commit), cu produs plătit pentru exact aceiași pianiști — 10.674 de voicings, 25 de standarde, practică pe MIDI, conturi de profesor. Numele nostru nu era nici primul, nici apărabil. Am căutat înlocuitor cu patru verificări pe fiecare candidat: domeniul direct la registre (RDAP), urma pe web, registrul de companii britanic (cu „voicinglab" ca test de control, care scoate corect VOICINGLAB LTD) și familia de produse în care ar ateriza. **Ce am învățat pe drum și a tăiat opțiuni**: familia `*Lab` e ocupată (VoicingLab, JazzPianoLab); familia `chord*` e aglomerată (Chordify, Chordana, Chordu, Chorda — de aceea a căzut și **ChorDude**, la două litere de ChordU, propus de Edi și retras după ce i-am arătat coliziunea); „comping" înseamnă în engleza britanică *participare la concursuri cu premii*, e în Cambridge Dictionary și are companii pe numele ăsta, deci **Comping Lab** ar fi adus o ambiguitate nouă; numele scurte sunt parcate de investitori pe toate TLD-urile, deci filtrul de disponibilitate selecta automat variantele urâte. Au mai căzut la verificare Smoothkeys (site de muzică live + artist pe Apple Music), Bigears, Keyside, Touchwise, Bothhands (companii UK), Keypenguin (canale YouTube). **Decizie Edi: SideKeys** — *sidekick* + *keys*, adică exact ideea din ChorDude (un tovarăș care comentează cum cânți) fără să fixeze tonul la „dude" și fără familia `chord*`. `sidekeys.app` liber; `.com` e luat. **Redenumirea în repo**: măturare peste 26 de fișiere urmărite, cu trei excluderi deliberate — `docs/JOURNAL.md` (intrările vechi rămân cum s-au scris; un jurnal e consemnare, nu documentație), `harness/sessions/*.json` (poartă `"app": "voicing-lab"` fiindcă sub numele ăla au fost înregistrate; nimic nu citește câmpul) și `docs/session-log/`. **`src/storage.js`, scris test-întâi**: cheile devin `sidekeys.settings|pieces|stats`, iar ce era salvat sub `voicing-lab.*` se mută singur la prima citire și nu suprascrie niciodată o valoare nouă existentă. Fiecare dintre cele trei module are și un test de cablare, nu doar helper-ul, ca o cablare uitată să pice. **Verificat în browser**, nu doar în teste: cu cele trei chei vechi semănate, după reîncărcare rămân doar `sidekeys.*`, setările păstrează `debounceMs: 450` și `channel: 5`, piesa salvată apare în listă, iar statistica cumulativă arată „All sessions: 77 chords, 40 clean (52%)". **237 de teste**; harness-ul reia toate cele trei sesiuni neschimbat. **De făcut de Edi**: redenumirea repo-ului pe GitHub (link-ul Pages devine `editnss.github.io/SideKeys`), căutare de mărci la EUIPO și UK IPO înainte de a anunța numele, și cumpărarea domeniului. **Următorul pas**: după redenumirea repo-ului, verificat demo-ul pe noul link, apoi GIF și video.
- **2026-09-20 (numele nou e viu)** — Edi a verificat „SideKeys" în TMview: **7 mărci, toate clasa 9, toate moarte** — Siemens le-a depus internațional prin 2003 (probabil pentru tastele laterale de telefon) și le-a lăsat să expire, plus una americană din 1997. Nicio marcă vie, nicăieri. **Ce am adăugat la citire**: TMview caută șirul, nu asemănarea, iar vecinul „Sidekick" are 1.430 de mărci, dintre care 540 înregistrate și 105 depuse, multe în clasa 9 — fonetic și conceptual e aproape, deci **exact acolo** merită o opinie profesionistă, dar abia la P2, când numele are valoare de apărat. **Decizie Edi**: folosim numele acum, înregistrarea vine ulterior. Repo redenumit în `EdiTnss/SideKeys`; remote-ul local actualizat; vechiul link Pages dă 404, cel nou merge. **Verificat pe link-ul publicat**: titlul și h1 sunt SideKeys, tab-urile sunt Drill și Progression (fără Reharm, fără „Ask Claude"), patru clape armate și cântate dau verdict corect (G B D F pe Ebmaj7 → „Wrong note: B", rootless, cu gradele), synth-ul sună, porturile MIDI virtuale se prezintă ca SideKeys. Deployment-ul Pages și workflow-ul de teste sunt verzi pe commit-ul redenumirii. **Următorul pas**: GIF-ul și videoul pentru README, apoi prototipul de microfon.
- **2026-09-20 (manifestul demo-ului)** — Două 404-uri intenționate (`demo/piece.json` și `demo/reharm.json`) apăreau în consola fiecărui vizitator, pentru că aplicația întreba direct de fișiere ca să afle dacă există. Acum întreabă `demo/manifest.json`, care e mereu publicat și le numește, sau are `null`. O singură cerere pe încărcare, consolă curată, iar publicarea fișierelor rămâne o schimbare de date: le adaugi, le treci în manifest, aplicația le ia la următoarea încărcare. `test/demo.test.js` păzește contractul — cheile sunt exact `piece` și `reharm`, fiecare e `null` sau un nume de fișier, iar un nume trecut acolo trebuie să fie un fișier chiar commis, ca manifestul să nu poată promite ce nu există. **Verificat în browser, în ambele sensuri**: cu manifestul gol, zero erori în consolă și singura cerere spre `demo/` e manifestul cu 200; cu un `reharm.json` de probă trecut în manifest, tab-ul Reharm apare pe o gazdă non-localhost fără nicio schimbare de cod. **239 de teste.**
- **2026-09-20 (brief de brand)** — Edi face designul, logo-ul și identitatea în claude.ai/design. Unealta de acolo sincronizează o bibliotecă de componente, nu desenează logo-uri, deci ce ajută cu adevărat e **contextul**: [docs/design/BRIEF.md](design/BRIEF.md), în engleză, fiindcă intră direct în unealtă și produce texte englezești. **Decizie Edi**: kitul din `assets/` era pentru „Voicing Lab" și se aruncă — brandul se face de la zero, deci briefingul nu cere continuitate cu nimic. Ce conține: produsul într-un paragraf, numele și tonul (cald, ușor gamificat, **fără mascotă** — decizie, nu scăpare), cum arată interfața azi (`system-ui`, fără logo, fără favicon, fără imagine OG), livrabilele cu dimensiuni exacte și unde aterizează fiecare, plus link-ul viu ca designerul să vadă produsul în zece secunde. **Constrângerea cea mai importantă, scrisă explicit**: culorile interfeței sunt semantice, nu decorative — verde = chord tone, albastru = tensiune, violet = alterată, chihlimbar = avoid, roșu = wrong, gri = ținut, albastru deschis = armat. Un accent de brand nu are voie să se confunde cu ele; dacă brandul chiar vrea una dintre nuanțe, trebuie propus în aceeași suflare înlocuitorul pentru culoarea de teorie, iar distincția în șapte trebuie să rămână citibilă dintr-o privire, inclusiv pentru daltonism. Alte constrângeri: 16px pentru favicon, variante pentru light și dark (pagina urmează sistemul), vecinii pe care să nu-i semene (VoicingLab, JazzPianoLab, Chordify, Chordana, ChordU, PracticeBird — deci fără baloane de laborator și fără grile generice de acorduri) și wordmark-ul care trebuie să rămână recognoscibil dacă fontul web nu se încarcă.
- **2026-09-22 (brandul legat)** — Edi a făcut identitatea în claude.ai/design; exportul a ajuns ca arhivă în `F:\Proiecte AI\` (nu în repo), l-am despachetat în `assets/`. Setul e exact cel din brief, plus `BRAND.md` cu specificația: accent **magenta** (`#E0489E` / `#C41E7F`), ales pentru că nicio culoare de teorie nu-l revendică; neutre calde; marca din patru bare, ultima coborâtă la margine — „clape lângă tine"; wordmark Sora 600, accent pe „Keys"; **culorile de teorie neatinse**. **Verificat, nu luat pe cuvânt**: dimensiunile PNG-urilor sunt exacte (lockup-uri 1200×480, OG 1200×630); SVG-urile sunt doar dreptunghiuri, fără scripturi sau referințe externe (cei ~8 KB în plus sunt un manifest C2PA de proveniență, în `<metadata>`); CIEDE2000 între accent și cele șapte culori de teorie, la vedere normală și simulat pentru protanopie, deuteranopie și tritanopie (Machado 2009) — la vedere normală orice pereche e peste 23; **punctul slab e deuteranopia**, unde accentul întunecat ajunge la **6,5** de `--held`, neutralizat doar de regula „accentul nu atinge niciodată o clapă", deci regula e portantă și e scrisă ca atare în `styles.css`; contrastul accentului e 5,24:1 pe ambele teme (trece AA). Favicon-ul l-am rasterizat la 16px și 32px: la 16 barele rămân separate, iar bara magenta se vede clar — grija mea dinainte era nejustificată. **Găsit pe imaginea OG**: am reconstruit claviatura pixel cu pixel (două octave cromatice de la Do, clapele negre corect grupate) și am trecut verdictul pictat prin analizor — notele verzi sunt Dm7b5 (sau Fm6, aceleași patru), iar **două clape arată un verdict pe care aplicația nu l-ar da**: Eb4 violet („alterată") unde aplicația spune roșu (wrong), G4 chihlimbar („avoid") unde spune albastru (tensiune); plus un gri „held" amestecat cu verdicte, stare pe care aplicația n-o arată. Înlocuitor verificat de analizor, de dat lui Claude Design: G7 cu B3 verde, F4 verde, A4 albastru, Eb5 violet, F#5 roșu. **Legat în pagină (varianta completă, la cererea lui Edi)**: tokenii de brand pe ambele teme lângă cei de teorie, fundal și cerneală explicite, accentul pe tab-ul activ (subliniere), link-uri și focus; lockup-ul din antet ca text viu plus marcă, cu `<picture>` care alege marca pentru fond deschis; **nu e link**, cum sugera specificația, pentru că un clic pe logo ar reîncărca aplicația și ar pierde sesiunea de studiu; favicon pe ambele pagini; tag-uri Open Graph și Twitter; lockup-ul în antetul README, pe tema cititorului de pe GitHub. **Verificat în browser pe ambele teme**: culorile calculate sunt cele din specificație, marca potrivită e aleasă automat, iar pe clape apar doar alb, negru și culorile de teorie — zero magenta. **239 de teste**, harness-ul reia neschimbat. **Deschise**: banda de clape din imaginea OG, de repictat înainte de primul link trimis; Sora găzduit local — un singur fișier variabil, `latin`, 25 KB, plus textul OFL cerut de licență; până atunci pagina cade pe `system-ui`, cum permite specificația.
- **2026-09-22 (fontul, găzduit local)** — Cu acordul lui Edi pentru descărcare, Sora e acum în repo, cum cerea specificația: fără cerere la Google la fiecare vizită și cu drum deschis spre offline. **O schimbare față de ce aprobase**, spusă explicit: îi cerusem acordul pentru fișierul pe care Google îl dă la „400 și 600" (25 KB), dar acela e **instanțiat doar pe intervalul 400–600**, iar interfața folosește deja 400, 500, 600 și **700** (simbolul mare de acord) — cu el, 700 ar fi fost redus la 600. Am luat fișierul cu axa întreagă (100–800, 33 KB): același font, aceeași sursă, aceeași licență. Lângă el, `OFL.txt`, pe care licența îl cere la redistribuire. Verificate înainte de legare: semnătura `wOF2` și mărimea egală cu cea declarată în antetul fontului; licența e OFL 1.1 pentru Sora. `@font-face` cu `font-display: swap` și `unicode-range` latin, plus un `preload`. **Verificat că e chiar folosit, nu doar declarat**: același text măsoară 217,8px în Sora față de 189,7px în `system-ui`; toate cele patru greutăți sunt reale; o singură cerere pentru font. **Efect secundar găsit și reparat**: Sora e mai lat, iar rândul de sub claviatură s-a rupt — grupul „octave" a căzut pe a doua linie. Acum textul de ajutor e singurul element care cedează (își împarte textul pe două linii), iar controalele rămân pe un rând la 1280px; la 375px nimic nu iese din ecran. Lecție de măsurare: panoul browserului ascuns dă lățimi de 0, iar „`top`-uri distincte" nu înseamnă rânduri distincte când elementele sunt centrate vertical — am numărat rândurile după suprapunere.
- **2026-09-22 (imaginea OG, corectată)** — Edi a repictat banda de clape în claude.ai/design. Noul export a ajuns în `assets/` ca arhivă plus folder despachetat; comparat fișier cu fișier cu ce era legat, **doar `og-image.png` diferea**, restul identic la byte. Claude Design n-a folosit exemplul cu G7 pe care îl propusesem: a păstrat compoziția cu Dm7b5 și a corectat exact cele două clape greșite. **Verificat pixel cu pixel și prin analizor**: toate cele opt clape colorate sunt acum fix verdictul pe care aplicația îl dă pe Dm7b5 — Eb4 roșu (wrong), G4 albastru (tensiune, 11) — iar dunga portocalie de pe marginea lui Mi e `#d97706`, adică exact conturul „caution" al aplicației, pus pe 9, pe care analizorul chiar îl marchează caution pe m7b5. Rămâne un Do gri („held") lângă culori de verdict, stare pe care aplicația n-o arată; nu afirmă însă nimic fals despre teorie, deci n-a meritat încă o rundă. Imaginea e instalată peste `assets/og-image.png`; **copiile de export le-am mutat, nu le-am șters**, în `F:\Proiecte AI\SideKeys-design\`, ca să nu intre din greșeală în commit și ca să nu suprascriu arhiva de dimineață. **Link-ul se poate trimite.**
- **2026-09-22 (închiderea sesiunii)** — Sesiune de trei zile (20–22 septembrie), toată în P0. **Făcute**: demo mode (clapa de ecran ca intrare MIDI virtuală, synth-ul Web Audio ca ieșire în forma unui port, `mergeAccess` care le ține lângă porturile reale — fără nicio ramură „dacă e demo"), cele două cerințe ferme din `PRODUCT.md` (reharm-ul din demo nu apelează nimic live; verdictul spune pentru ce acord a fost dat și marchează anticiparea), manifestul demo, publicarea (istoric verificat pentru secrete, README rescris, repo public, Pages), regula quartal strânsă, redenumirea în **SideKeys** cu migrarea datelor din browser, și brandul din claude.ai/design legat complet, cu Sora găzduit local și imaginea OG corectată. **211 → 239 de teste**; harness-ul reia toate cele trei sesiuni, cu referința virtuală actualizată o dată, cu aprobarea lui Edi. **Deciziile mari au fost ale lui Edi**: licență niciuna, Worker-ul nepublicat, fără tab Reharm și fără „Ask Claude" pe site, regula quartal, numele SideKeys (după ce VoicingLab Ltd a ieșit la iveală) și înregistrarea mărcii abia la P2, brandul de la zero, varianta completă a legării. **La revizuirea de închidere** am găsit și reparat cinci inexactități în documente: `spec-capture.md` descria încă verificarea tab-ului Reharm cu un `HEAD` (de fapt manifestul), README-ul și `CLAUDE.md` spuneau 237 de teste, `demo/README.md` pretindea că există o piesă demo publicată și avea o propoziție în română, iar structura din `CLAUDE.md` nu pomenea `demo/manifest.json`. **Riscul care rămâne**: tot ce am schimbat la pornirea MIDI (porturile virtuale lângă cele reale, ieșirea implicită, literele ca pian) și migrarea din `localStorage` au fost verificate doar pe portul virtual, **niciodată pe Genos**. **Deschise**: verificarea pe Genos; GIF-ul și videoul pentru README; prototipul de microfon; domeniul `sidekeys.app`; opinia de marcă pe familia „Sidekick" la P2; confirmarea generalizării regulii de anticipare (rămasă din sesiunea trecută); Do-ul gri „held" din imaginea OG. **Următorul pas**: verificarea pe Genos, cu Edi la clapă.
- **2026-09-24 (prototipul de microfon: măsurat, închis)** — Punctul din P0 cu `basic-pitch-ts` are acum un număr: **45% pe cele 20 de voicings de poartă, față de pragul de 90%**, iar tavanul oricărei reguli de prag e **72%** pe toate cele 93. Spec complet, cu metoda și cifrele, în [docs/spec-mic.md](spec-mic.md); codul în `mic-proto/`, folder izolat cu `package.json` propriu (a doua excepție de la „zero dependențe", aprobată de Edi). **Ce am schimbat față de designul propus, în bine**: corpusul nu e inventat de mine, sunt cele 93 de voicings pe care Edi le-a cântat pe Genos pe 19 septembrie, reconstruite din tape-ul din `harness/sessions/` cu timpii de atac și velocitățile reale (20–55) — deci se re-sintetizează gestul, nu un acord-bloc, iar referința vine din MIDI cu octava exactă, fără nimic tastat de mână; am simulat drumul acustic în software (reflexii de cameră, tăierea de bas a unui microfon de laptop, zgomot roz plus brum), ca să știm ce costă microfonul înainte ca Edi să înregistreze ceva; și am adăugat un **oracol** — nu un cititor, tavanul: există vreun prag care ar întoarce exact notele cântate? El e cel care arată că lipsa e în model, nu în regula de citire. Împărțirea 10 reglaj / 20 poartă s-a fixat în `corpus.json` înainte de orice măsurătoare, iar pragul (`flat 0.4`) s-a ales pe cele 10. **Ce s-a învățat, din profilurile de activare, nu din totaluri**: eșecul e „note lipsă", nu „note inventate" (precizie 96–99%); nu există prag fix bun, fiindcă ultima notă reală stă la 0,468 într-un acord și la 0,218 în altul, sub prima fantomă a unui al treilea (0,326); iar cazul care omoară ideea e **octava dublă** — într-un voicing cu două mâini (Eb3+Eb4, A3+A4), octavele superioare reale vin la 0,22–0,29, mai slabe decât fantomele de octavă din alte acorduri, deci dovada e identică și nicio tăiere armonică nu le deosebește (verificat pe cazuri concrete înainte de a renunța). Pe număr de note: 3–4 note 76%, 5–6 note 54%, 7+ note 23%. **Argumentul care a decis, mai tare decât procentul**: modul de eșec e exact cel mai prost pentru poziționarea din `PRODUCT.md` — aplicația n-ar spune „n-am auzit bine", ar spune „îți lipsește cvinta" unui pianist care a cântat-o, la jumătate din acorduri. **Decizie Edi**: scriem verdictul acum, fără cele 10 minute de Genos care ar fi confirmat pe audio real; limita e spusă explicit în spec (timbru sintetizat, drum acustic simulat), dar distanța de la 45% la 90%, cu tavan 72%, e prea mare ca s-o acopere timbrul. Modul microfon din P4 rămâne închis până se schimbă modelul, nu regula de citire; infrastructura rămâne în repo cu raportările, ca dovadă. **Găsit pe lângă**: poarta P0 cere 40 de adrese de email, iar nicăieri în `index.html`, `README.md` sau `src/` nu există un loc unde cineva să lase una — poarta nu se poate măsura; scris în `CLAUDE.md` ca decizie de scop deschisă, nu ca sarcină începută.
- **2026-10-05 (verificarea pe Genos: pornirea e bună, datele n-aveau ce verifica)** — Prima sesiune la clapă după redenumire. Pornirea MIDI e confirmată pe Genos: apare ca intrare, e ales singur ca ieșire (nu „Browser synth"), literele `A S D F…` tac cât e conectat. Punctul al patrulea — datele mutate de sub `voicing-lab.*` — **nu s-a putut verifica, fiindcă nu există ce verifica**: pe `localhost:3000` erau doar `sidekeys.settings` (314 caractere, adică implicitele plus un `outputId`) și `sidekeys.stats` (96 de caractere, adică o singură calitate de acord — cât a cântat Edi la verificările 1–3), iar `sidekeys.pieces` lipsea. Cu permisiunea lui Edi am căutat read-only în profilul Chrome și în Edge, strict după numele cheilor noastre, pe orice origine: **nicio cheie `voicing-lab.*`, nicăieri**. (O listare a tuturor originilor locale cu storage a fost respinsă de clasificatorul de permisiuni — corect, depășea ce ceruse Edi; nu era necesară, pattern-ul nu lega originea.) Fie mutarea a rulat deja în liniște cândva și a șters cheile vechi, fie n-au existat niciodată; ambele se termină la fel, nimic de pierdut, nimic în așteptare. **Consecință**: mutarea din `storage.js` e cod mort — numele vechi n-a ajuns niciodată într-un browser străin, fiindcă Pages a fost public sub el doar câteva ore pe 2026-09-20 și nu-l văzuse nimeni. Condiția pe care comentariul fișierului pune pentru propria ștergere e deci îndeplinită; n-am șters nimic, e decizia lui Edi și nu e urgentă. **Riscul principal din `CLAUDE.md` („Neverificat pe Genos") se închide.**
- **2026-10-05 (poarta P0, suspendată explicit)** — Poarta cere 40 de adrese de email în 4 săptămâni, dar o căutare în `index.html`, `README.md` și tot `src/` dă **zero** apariții pentru email, `mailto` sau formular: nu există nicăieri un loc unde cineva să lase o adresă, deci poarta nu se poate nici măsura, nici trece. Iar ceasul, pornit la publicare (2026-09-20), ar fi expirat pe 18 octombrie fără ca nimeni să fi avut vreodată unde să scrie. Trei variante pe masă (formular găzduit și legat; renegocierea metricii; suspendare explicită); **Edi a ales suspendarea**: ceasul nu curge, prioritatea e studiul, nu poarta. Repornește când există amândouă — clipul în README și un formular găzduit, legat din pagină și din README. Scris în `PRODUCT.md`, lângă poartă, cu motivul.
- **2026-10-05 (registrul aranjamentului: găsit pe Genos, reparat, DoD-ul Fazei 3b închis)** — Edi a rulat „plan & review" pe primul lui studiu propriu (16 măsuri, `| Dm7 | G7 | Cmaj7 | Cmaj7 |` × 4, melodie înregistrată pe Genos la 80 bpm) și verdictul lui a fost: „acordurile sunt prea jos mereu, sună muddy, în rest e ok". Diagnosticul a ieșit din exportul piesei lui, rulat prin `realize` în Node: melodia lui cântă **C3–G4**, iar stratul de acord trebuie să stea *sub* cea mai joasă notă a melodiei, deci în măsurile care ating C3 fereastra rămasă e E2–B2 — opt semitonuri deasupra basului, în care nu încape nimic legal. Rezultatul real, pe care Edi nu-l observase: **6 din 16 măsuri fără strat de acord** (1, 4, 5, 9, 11, 16), și toate cele 10 voicing-uri care au încăput sub C3, patru sub G2. Presupunerea nescrisă a aranjamentului („melodia lasă loc dedesubt") era greșită, nu melodia lui. Am măsurat trei variante pe piesa lui înainte să-l întreb ceva: subțierea singură (cosmetică — 9 din 10 voicing-uri rămân sub C3, cele 6 găuri rămân), acordul peste melodie (0 găuri, dar stratul sare o octavă și jumătate între măsuri: măs. 1 la F4 A4 C5 E5, măs. 2 la B2 E3 F3 A3), și ridicarea melodiei cu o octavă la redare (0 găuri, registru coerent). **Deciziile lui Edi**: ridicarea melodiei, și pragul de subțiere la C3. Implementate test-întâi în `realize.js` (`liftFor`, `pickingOrder` în locul lui `fullestFirst`; `MELODY_FLOOR` C4, `MELODY_CEILING` C6, `LH_FLOOR` C3), cu 3 teste noi. Premisa testului `buried` a fost reparată, nu slăbită: o melodie joasă se ridică acum, deci cazul „nimic nu încape" se forțează cu o melodie prea largă pentru plafon; afirmațiile au rămas. **Măsurat pe piesa lui, după: 0 măsuri mute din 16, 0 voicing-uri sub C3**, stratul de acord în C3–A4, melodia ridicată o octavă (C4–G5), 2,88 note pe voicing (de la 3,40 — mai subțire fiindcă subțiază în loc să îndese). Al doilea bug, separat și la fel de important pentru caracterul produsului: `realize` calcula motivul (`no voicing fits under the melody`) **și aplicația îl arunca** — la redare se afișa doar măsura și timpul. Acum scrie în pagină (`#arrangement-notes`) ce a ridicat și în ce măsuri n-a încăput nimic; verificat în browser pe ambele cazuri, cu zero erori în consolă. Edi a reascultat pe Genos: sună bine, basul e în regulă așa cum e, deci `bassRegister` rămâne `low` (E1–D#2) și întrebarea despre `middle` se închide. **Cu asta DoD-ul Fazei 3b e îndeplinit integral** — și merită notat că jumătatea „o auzi pe Genos ca aranjament complet, cu melodia deasupra" e exact cea care a prins defectul: melodia nu era deasupra, era în registrul acordurilor. 242 teste verzi, harness-ul reia cele trei sesiuni neschimbat, trei commit-uri împinse (`e69a8b1`, `74e21be`, `f135bd4`).
- **2026-10-05 (mutarea ștearsă)** — La cererea lui Edi, după constatarea de mai sus: `storage.js` rămâne un prefix și o funcție de o linie, iar argumentul `storage` dispare din cele 6 apeluri. Au căzut **7 teste**, nu 3 cum credeam: 4 în `storage.test.js` și câte unul în `drill.test.js`, `piece.test.js` și `stats.test.js`, care verificau *cablajul* („modulul cere cheia de la storage.js"), nu ajutorul. Testele au prins ștergerea pe jumătate: prima rulare a picat pe unul dintre ele. Gardianul de sesiune a cerut exact ce trebuia — „spune-i lui Edi și coboară pragul; nu o face singur" — deci pragul a trecut de la 242 la 237 **cu acordul lui, cerut explicit**, nu în trecere.
- **2026-10-05 (Stop nu oprea nimic: Chrome nu are `MIDIOutput.clear()`)** — Edi a apăsat Stop pe Genos și a raportat că aplicația se oprește, dar muzica merge înainte. Cauza nu era o notă agățată, era **piesa care continua**, și e o limită a platformei, nu o neatenție: Web MIDI poate *programa* un mesaj, dar nu-l poate *dezprograma*. `MIDIOutput.clear()` e în specificație și **nu e implementată în Chrome** — verificat în browser pe Chromium 152: `MIDIOutput.prototype` are doar `send` și `constructor`. Iar codul nostru o apela ca `port.clear?.()`, adică optional chaining care tace fix în cazul în care metoda lipsește; comentariul de atunci („where the port can") arată că bănuiam, dar n-am verificat. Aranjamentul era predat browserului integral, deci la Stop All Notes Off tăcea acordul din clipa aceea și restul piesei sosea mai departe. **Reparat prin predare în felii**, pe exact lookahead-ul metronomului (120 ms, trezire la 25 ms): momentul exact rămâne al browserului — virtutea deciziei vechi se păstrează — dar ce n-a plecat încă stă în JS, unde se poate arunca. La Stop, fiecare voce rămasă în sunet se eliberează **pe nume** (note-off pe canalul ei, deci nu depindem de felul în care Genos-ul tratează CC 123), plus All Notes Off acum și încă o dată după fereastră, pentru note-on-urile pe care browserul le ținea deja. **Măsurat în pagina reală**, cu portul care înregistrează fiecare byte, pe 8 măsuri la 120 bpm: 6 note-on-uri pe măsură, o măsură la 2 secunde, liniar (deci pacer-ul nu se opintește și nu se pierde nimic); la Stop numărul îngheață la 6 și e **6** și trei secunde mai târziu. Edi a reascultat pe Genos și a confirmat. Testul vechi din `output.test.js` afirma `cleared === 1`, adică exact comportamentul care nu există în Chrome — l-am înlocuit cu trei teste (predarea în felii, Stop-ul, și un port fără `clear()`), iar cel din `virtual.test.js` a fost rescris la aceeași intenție cu ceasul injectat. 237 teste verzi, harness-ul neschimbat.
- **2026-10-05 (Play → Stop → Play, cerut de Edi)** — Nu pot asculta Genos-ul, deci am verificat stratul de mesaje, care e cel ce poate regresa: pe portul care înregistrează fiecare byte, Play → Stop (la 62 ms) → Play → Stop dă **12 note-on, 12 note-off, 0 note fără eliberare**, iar numerele rămân neschimbate trei secunde după ultimul Stop. Îngrijorarea mea dinainte de verificare — că All Notes Off-ul programat la +150 ms după Stop ar putea cădea peste începutul redării noi — **nu se materializează, și nu din noroc**: redarea pornește după o măsură de numărătoare, adică 2.000 ms la 120 bpm (măsurat: prima notă nouă la +2.169 ms, mesajul la +88 ms), iar în cel mai rău caz pe care interfața îl permite, 300 bpm în 3/4, numărătoarea e tot 600 ms, de patru ori fereastra. **Verificarea a scos însă un defect cu un strat mai jos**: `sendScheduled` făcea `sounding.clear()`, adică uita vocile cărora nu le plecase încă note-off-ul. În aplicație nu se vede niciodată, fiindcă `playArrangement` cheamă `stopArrangement` înainte de orice — exact secvența care arăta ca riscul e cea care ascundea defectul — dar un port care are nevoie ca apelantul să oprească înainte ca el să poată elibera o notă e greșit în sine. Mulțimea se păstrează acum, cu un test care cade dacă cineva o golește iar. 238 teste.
- **2026-10-10 (aranjamentul iese din tab-ul Reharm)** — Edi a întrebat de ce mai există funcția reharm, dacă am renunțat la ea. Răspunsul scurt e că decizia din `PRODUCT.md` (2026-09-19) n-a fost „se șterge", ci „iese din produs, rămâne în repo ca dovadă a arhitecturii hibride, nu primește lucru nou" — deci existența ei e conformă. Dar întrebarea a scos două lucruri. **Întâi, o abatere a mea**: aceeași secțiune spune că `realize.js` rămâne *neatins*, iar pe 5 octombrie l-am modificat de două ori (registrul, apoi Stop-ul). În fond nu era lucru pe reharm — `realize.js` transformă orice piesă în bas + strat de acord + melodie, fără niciun apel AI — dar linia numea fișierul, și trebuia să semnalez contradicția înainte să scriu, nu după. **Al doilea, cauza structurală, mai gravă decât litera**: butoanele de redare stăteau în `#reharm-panel`, iar tab-ul ăla e ascuns pe site-ul publicat (fără `demo/reharm.json` și în afara `localhost`), deci unealta de comping — basul, stratul de acord și melodia lui, zero AI — era **invizibilă pentru orice vizitator**, deși o reparasem de două ori săptămâna trecută. Din patru variante (mutarea, doar rescrierea scopului, ștergerea reharm-ului cu tot cu dovada de portofoliu, sau nimic), **Edi a ales mutarea**. `Play arrangement`, `Play reharm`, `Stop playback`, bifele de voci și `#arrangement-notes` sunt acum în tab-ul Progression, sub grilă, melodie și Save/Load; în Reharm a rămas doar `Reharmonize` și răspunsul. Etichetele s-au schimbat pentru că panoul Progression avea deja un `Start`/`Stop` al sesiunii de exercițiu — două butoane „Stop" în același panou ar fi fost o capcană. `PRODUCT.md` spune acum care fișiere sunt ale produsului (`realize.js`, `player.js`) și care rămân dovada înghețată (`pipeline.js`, `candidates.js`, `analysis.js`, `scoring.js`). Verificat în browser: toate controalele în `progression-panel`, Reharm cu un singur buton, redare pornită cu click real, 6 note-on în prima măsură, Stop → 6 on / 6 off echilibrat, melodia pe 65 (F4) — F3-ul înregistrat, ridicat o octavă. 238 teste verzi, harness-ul neschimbat; nicio linie de JS atinsă, doar markup, CSS și documentație.
- **2026-10-11 (direcția nouă intră în repo; regula de anticipare, închisă)** — Două lucruri, amândouă venite din discuția lui Edi cu Claude în chat. **Întâi, direcția**: [docs/DIRECTION.md](DIRECTION.md) intră în repo ca al doilea fișier citit la începutul sesiunii, imediat după `PRODUCT.md`, și **câștigă la contradicție** până când Edi aprobă textul actualizat al celorlalte două. Ce schimbă, pe scurt: publicul se lărgește la „cântatul din acorduri" (clapiști de trupă, worship, acompaniament), de la triade până la jazz, cu un test de plasare de ~60 s pentru avansați; gamificarea devine nucleul, în ordinea obligatorie buclă → structură → meta-joc; shell nou cu Vite + TS + React sau Svelte, cu `theory/` importat neatins; livrare web → PWA → desktop → iPad; reharm-ul revine ca puzzle determinist, fără apel AI. Rămân neatinse `src/theory/**` pur și testat, culorile de teorie și regula accentului magenta, pragul de 100 ms și test-întâi pe analizor. **Al doilea, regula de anticipare** — singura întrebare rămasă deschisă din 19 septembrie, acum cu răspuns de pianist: Edi a **respins două** dintre generalizările mele (schimbările din mijlocul măsurii: un G7 pe timpul 3 se judecă de pe timpul 3, chiar dacă voicing-ul a început la „și"-ul lui 2; și anticiparea din măsura de numărătoare, pentru că înaintea primului acord nu există acord) și a **păstrat două** (fereastra e jumătate de timp *muzical*, deci urmează ultimul timp al măsurii și în 3/4 cade pe „și"-ul lui 3; iar ultimul acord al unei treceri fără loop își păstrează voicing-ul). `timedSlot` din `ui/session.js` e acum scris pe bara de măsură, nu pe „orice schimbare". **Garda de sesiune a prins exact ce trebuia**: după schimbare, `virtual-timed-anticipation.json` raporta un snapshot `changed` — Dm7-ul împins din numărătoare la 0:4,62, care acum nu răspunde la nimic. Diferența a fost citită și explicată înainte de orice atingere a referinței, iar `node harness/replay.js --update` a rulat **cu aprobarea explicită a lui Edi**, pe un singur rând (`target` și `verdict` → `null`); Cmaj7-ul peste bara 3 își păstrează verdictul, iar celelalte două sesiuni, inclusiv cea reală pe Genos (93 de snapshot-uri), se reiau neschimbate. Sesiunea rămâne gardian, doar că acum păzește și capătul invers al regulii. Paragraful din [docs/spec-capture.md](spec-capture.md) a fost rescris în același commit cu codul, cum cere convenția, iar decizia deschisă #6 din `DIRECTION.md` e închisă. **238 de teste verzi.** **Următorul pas**: primul pas din `DIRECTION.md` — propunerea (fără scris în repo) a textelor actualizate pentru `PRODUCT.md` și `CLAUDE.md`, un prototip vizual al celor patru ecrane (Azi, Drumul, Jocul, Rezultatul) și recomandarea React vs Svelte.
- **2026-10-11 (seara: direcția aprobată, Svelte, starea `missing`)** — Primul pas din `DIRECTION.md`, livrat întreg și aprobat de Edi pe loc. **(b) Prototipul celor patru ecrane** (Azi, Drumul, Jocul, Rezultatul) e desenat pe canvas, în afara repo-ului (https://claude.ai/artifact/LwezgTTnCurF57ZN1DecAY), legat ca prototip clicabil: Today și Path duc în Game, Game duce în Result. UI-ul e în engleză, cum cere `CLAUDE.md`, notițele de pe canvas în română. Trei lucruri le-am decis în desen și le-am scos la vedere, pentru că erau de fapt ale lui Edi: **stelele sunt albe** (magenta ar intra în verdict, iar ambra e `--avoid`, deci o stea ambră ar spune „notă de evitat"), **nu există previzualizarea acordului următor** (varianta estompată a fost respinsă pe 2026-09-19 pentru pâlpâire, n-am reintrodus-o pe furiș) și **Laboratorul rămâne un tab**, ca presupunere declarată. **(c) React vs Svelte**: am recomandat **Svelte 5 + Vite + TypeScript** și Edi a acceptat. Argumentele: ce se mișcă la 60 fps vine din afara framework-ului (MIDI, metronom, lookahead audio), iar reactivitatea compilată atinge doar nodul schimbat, fără VDOM; animațiile cerute de direcție sunt în limbaj (`transition:`, `animate:`, `svelte/motion`), în loc de încă o dependență; ~4 KB față de ~45 KB gzip contează pentru „primul acord în sub 30 de secunde" și pentru offline; și sunt mai puține concepte de explicat, ceea ce în proiectul ăsta e cost real. Contra, asumate: React e bifa din anunțuri (dar rolul țintă e AI/automation engineer, iar semnalul repo-ului e motorul, harness-ul și testele), iar Svelte 5 cu runes e mai nou în ce știu eu — se ține în frâu cu versiune fixată, runes only, zero librării de componente. **(a) Textele** au intrat în `PRODUCT.md` și `CLAUDE.md`: public larg (oricine cântă din acorduri), reharm determinist ca nivel de joc, P1 = prima livrare publică a jocului cu poarta celor 40 de adrese mutată acolo, fostul P1 (Supabase, 15 studii) coborât în P2, iar regula „niciun feature nou până la poarta P2" înlocuită cu „niciun feature care nu e pe lista fazei curente" plus ordinea obligatorie buclă → structură → meta-joc. Stack-ul e acum scris pe două straturi: `theory/` vanilla și fără dependențe, `app/` cu Vite + TS + Svelte 5, a treia excepție la „zero dependențe", cu regula `app/` importă din `src/`, niciodată invers. **`DIRECTION.md` nu mai câștigă la contradicție** — propunerea mea, acceptată: altfel rămâneau trei fișiere care se pot contrazice, exact mecanismul care a ținut unealta de comping într-un tab ascuns trei săptămâni. **Corectat în `PRODUCT.md` în aceeași trecere**: linia care îngheța `candidates.js`, `analysis.js` și `scoring.js` numea fișiere, nu comportamente — puzzle-ul de reharm se sprijină pe ele, deci înghețat rămâne doar `pipeline.js`, care e apelul AI. A doua oară când aceeași capcană iese la suprafață (prima a fost `realize.js`, pe 10 octombrie). **Cod**: o singură cerere a ieșit din prototip, **starea `missing` pe clapă**, scrisă test-first — `missingClasses` în `ui/render.js` desenează cu contur gri punctat notele pe care acordul le cerea și nu le-a primit, în registrul în care s-a cântat (instanța cea mai apropiată de mijlocul intervalului cântat, la egalitate cea de jos), niciodată umplere, ca să nu se confunde cu `held`, și fără token de culoare nou. Primul fișier de teste pentru `ui/render.js` (`test/render.test.js`, 4 teste), regula în [docs/spec-analyzer.md](spec-analyzer.md). Verificat în pagină pe portul local: D7 cântat D4 F#4 scrie „Missing C (b7)" și conturează C4 (60), nu C5 — adică exact regula de registru. **242 de teste verzi.** **Următorul pas**: specificația stelelor și a XP-ului, ca document, înainte de orice cod de joc.
- **2026-10-11 (noaptea: specificația stelelor, cu praguri măsurate)** — Edi a simplificat formula pe care i-o propusesem („mi se pare cam greu așa"): **o stea = un procent minim de corectitudine, 60%, numită Right**; **două stele = Clean**, curat cum discutasem; **trei stele = mod timed obligatoriu plus mișcare cât mai mică**, cu pragul „cât e tipic pentru fiecare progresie", și numele lăsat în seama mea. **Numele ales: Smooth** — nu din marketing, ci pentru că `compareVoicings` întoarce de la Faza 2 `rating: 'smooth'` exact la ≤ 1,5 semitonuri pe voce, deci a treia stea nu introduce un prag nou, îl numește pe cel care există. Scara iese Right → Clean → Smooth. **Întrebarea despre dublări s-a răspuns singură**: analizorul clasează `doubling`, `caution`, `rootless` și `type` ca `info`, iar `missing`, `wrong`, `avoid` și `muddy` ca `warning` — deci Clean = `messages.every(m => m.level !== 'warning')`, o linie care reutilizează o decizie veche în loc să inventeze a doua listă, și un bas dublat la octavă rămâne muzică normală. **Pragurile de mișcare, măsurate în loc de presupuse** (scripturi în scratchpad, metoda scrisă în spec ca să poată fi refăcută): generatorul de voicings înlănțuit pe fiecare progresie din bibliotecă, cu textura păstrată, costă **0,75–1,25 semitonuri pe voce**; mediana candidaților curați, adică „cânți curat dar nu te gândești la voice leading", costă **2,92–5,00**. Distanța e de **patru ori**, deci pragul nu e reglaj fin: orice valoare între 1,25 și 2 separă corect. Praguri: **1,50 implicit** (= `smooth` din motor, deci fără al doilea prag în cod), **1,25 pe ii–V–I major** (0,75 măsurat — la pragul comun ar fi fost steaua cea mai ieftină din joc, pe exercițiul cel mai repetat), **1,75 pe turnaround** (1,25 măsurat, cel mai scump din bibliotecă; la 1,50 steaua ar fi cerut mai bine decât cântă generatorul). Măsurat și drill-ul cu 12 acorduri în tonalități fără legătură, 40 de rulări: 0,80 condus față de 4,01 la întâmplare, deci „mișcă cât mai puțin" rămâne o cerință cu sens și acolo, la pragul implicit. Surpriză utilă: **Coltrane se leagă mai bine decât turnaround-ul** (0,83 față de 1,25) — terțele mari nu costă ca terțele mici, cel puțin cu forme rootless. Specificația, cu tabelul și metoda: [docs/spec-game.md](spec-game.md); decizia deschisă 3 din `DIRECTION.md` e închisă. Pragul de 80% pentru Clean a fost propunerea mea, aprobată. **XP-ul rămâne propunere** în același document, de aprobat separat. **Următorul pas**: P1, începând cu shell-ul `app/` (Vite + TS + Svelte 5) care importă `theory/` neatins.
- **2026-10-11 (noaptea, târziu: shell-ul)** — Primul punct din P1. Edi a aprobat și XP-ul din `spec-game.md`, apoi „hai să facem shell-ul". **Nu am livrat un schelet gol**: ordinea din `PRODUCT.md` cere bucla întâi, deci shell-ul vine cu o felie verticală care chiar judecă un acord. **Scris test-first înainte de orice TypeScript**: `src/theory/stars.js` cu `isRight` (nimic lipsă, nimic străin) și `isClean` (niciun avertisment), plus `test/stars.test.js`. Testul meu a căzut la prima rulare dintr-o presupunere greșită a mea, nu a codului: credeam că o fundamentală dublată la octavă e raportată ca dublare, dar analizorul **exceptează deja** basul când e fundamentala sau cvinta, deci nu raportează nimic. Am corectat exemplul (terța dublată, fără bas care s-o scuze) și am încuiat și excepția într-o aserțiune, fiindcă e o decizie bună care nu era scrisă nicăieri. **Shell-ul**: `app/` cu Vite 8.3.4, Svelte 5.57.2, TypeScript 6.0.3 și svelte-check 4.7.6, toate **fixate exact** (TS 7 e deja publicat, dar svelte-check cere ^5 || ^6 — al doilea motiv pentru versiuni fixate, pe lângă promisiunea de a nu amesteca dialectele Svelte). `svelte.config.js` pune `runes: true`, deci nu există stores și nici `$:` în repo. `theory/` și `ui/keyboard.js` se importă **neatinse** prin `src/bridge/theory.ts`, singura ușă, iar `vite.config.ts` deschide `fs.allow` pe rădăcina repo-ului ca Vite să le servească de deasupra rădăcinii lui. Claviatura nu e redesenată în Svelte: `Keyboard.svelte` învelește `createKeyboard`, deci matematica de desen rămâne într-un singur loc. **`npm run check` a prins trei erori de tip reale**, toate reparate la sursă și niciuna cu `any`: `createKeyboard` n-avea JSDoc pentru `onKey` (adăugat — JSDoc, zero schimbări de comportament), `held.map(midiToName)` îi dădea lui `midiToName` indexul pe post de opțiuni, iar configul avea nevoie de `@types/node`. Acum 0 erori pe 300 de fișiere, motorul inclus — adică TypeScript citește JSDoc-ul din `theory/` și verifică shell-ul pe baza lui, fără ca vreun fișier de teorie să devină TS. **Build: 52 KB, 20 KB gzip, cu tot cu motor** — argumentul de dimensiune din decizia pentru Svelte se confirmă. **Verificat în pagină** (pe 5173, cu `npm --prefix app run dev`): clic pe F3 A3 C4 E4 pe Dm7 → „Clean — rootless-A", F A C verzi, E albastru; Clear, apoi A3 C4 E4 → „Missing F (b3)" cu F4 conturat gri punctat, adică și starea `missing` trece prin shell, la octava corectă. Zero erori în consolă. Screenshot-urile au picat (panoul era în fundal), deci verificarea s-a făcut prin DOM, cu `pointerdown` trimis pe clapele reale — același ascultător pe care îl folosește mouse-ul; ce nu s-a exercitat e doar pointerul sistemului. **246 de teste verzi**, CI neatins: Node rulează același `theory/` ca înainte. **Următorul pas**: MIDI în shell, prin aceeași punte, ca bucla să fie cu clapa, nu cu mouse-ul.
- **2026-10-11 (noaptea, târziu: MIDI în shell)** — Al doilea pas din P1, și cu el bucla devine bucla adevărată: ții un acord, îl lași, iar după debounce-ul de 300 ms vine verdictul — nu mai e un clic care judecă. **Zero logică nouă de MIDI**: `midi/capture.js`, `midi/input.js`, `midi/virtual.js`, `ui/onscreen.js` și `audio/synth.js` intră neatinse prin `app/src/bridge/midi.ts`, a doua ușă de lângă `theory.ts`, iar `app/src/lib/instrument.svelte.ts` le ține în runes și expune doar ce au nevoie ecranele (ce e ținut, ce e armat, ce octavă, ce aparat, ce status). Clapa de ecran rămâne ce era: o **intrare MIDI virtuală** așezată lângă porturile reale prin `mergeAccess`, cu synth-ul ca ieșire — deci nici shell-ul nu are vreo ramură „dacă e demo", exact ca pagina veche. **`npm run check` a cerut din nou plata la sursă**: opt erori de tip, toate din același motiv — TypeScript deduce tipul callback-urilor din valorile implicite ale JS-ului (`onVoicing = () => {}` devine `() => void`), deci orice callback cu parametri „nu se potrivește". Reparat cu JSDoc pe granița motorului (`VoicingCapture`, `connectMidi`, `createVirtualMidi`, `mergeAccess`, `createOnScreen`), plus două typedef-uri în `input.js` pentru ce înseamnă un „port" când poate fi și al browserului și unul virtual. Doar comentarii: Node nu le citește, cele 246 de teste și harness-ul au rămas verzi, iar acum TypeScript verifică shell-ul pe baza lor — **0 erori pe 302 fișiere**. Al doilea rând de JSDoc adăugat din același motiv ca primul (`createKeyboard`, mai devreme azi), ceea ce începe să arate ca o regulă: când shell-ul consumă un modul din `src/`, modulul își primește semnătura scrisă. **Verificat în pagină** (5173, prin DOM, fiindcă screenshot-urile pică când fereastra e în fundal): 4 clicuri armează 4 clape și verdictul rămâne „—" (un clic doar armează, cum cere `spec-capture.md`); Enter trimite acordul pe portul virtual și întoarce „Clean — rootless-A" cu F A C verzi și E albastru; literele A D G cântă C4 E4 G4 ca pianul, se văd gri cât sunt apăsate, iar la ridicare dau „Missing F (b3)" pe Dm7 — adică drumul literelor, debounce-ul și starea `missing` merg toate prin shell; Space trece la G7 și curăță verdictul și clapele. Zero erori în consolă. **Ce nu pot verifica eu**: clapa reală — butonul „Connect a MIDI keyboard" cere permisiunea Chrome și un Genos. **Următorul pas**: Edi pornește shell-ul pe Genos și confirmă; apoi nivelele și stelele pe trecere.
- **2026-10-11 (regula de semnături)** — Edi a aprobat ridicarea observației la regulă, în `CLAUDE.md`: când shell-ul consumă un modul din `src/`, modulul își primește `@param`/`@returns` în JSDoc, în același commit. Motivul e mecanic — TypeScript deduce tipul unui callback din valoarea implicită, deci un `onVoicing = () => {}` nedocumentat lasă ca singură ieșire `any` în shell — și s-a cerut de două ori în aceeași zi, la `createKeyboard` și la toată granița MIDI. Unde un parametru e genuin polimorf (un port MIDI, care poate fi al browserului sau virtual) se scrie un `@typedef` cu forma comună, în loc de `any` împrăștiat prin cod.
- **2026-10-11 (nivelele și stelele pe trecere)** — Edi a confirmat bucla pe Genos („apare Genos și verdictul vine la timp"), deci am trecut la structură. **Test-first în motor**: `scoreRun`, `movementThreshold` și `xpFor` în `theory/stars.js`, direct din `spec-game.md`. Datele de test nu sunt inventate: voicing-urile vin din `suggestVoicings` înlănțuit, deci 0,25 și 1,25 semitonuri pe voce sunt cifrele motorului, nu ale mele. Trei decizii de implementare care meritau încuiate în teste: **o cerere fără răspuns rămâne la numitor** (un acord la care n-ai ajuns e un acord pe care nu l-ai cântat), **un acord repetat nu e o schimbare** și nu intră în media de mișcare (altfel statul pe loc ar arăta ca voice leading perfect), iar **fără nicio schimbare media e `null`** și steaua a treia n-are pe ce sta. **În shell**: `app/src/game/level.svelte.ts` ține lista de cereri și încercările, iar `Result.svelte` arată stelele, XP-ul și un singur lucru de reparat. Lucrul de reparat **nu e o regulă nouă**: trece prin `recordAttempt` + `weakSpots` din `ui/stats.js`, aceleași care dau punctele slabe din Laborator, deci nu există a doua definiție a „ce ai greșit". **Verificat în pagină pe tot nivelul** (12 cereri, ii–V–I în C, F, Bb, Eb): cântat cu voicing-urile generatorului → „Clean", 12/12 corecte și curate, 0,82 semitonuri pe voce, +10 XP, exact ce prezisese Node înainte de a deschide browserul (0,8181…); apoi „Once more" și aceeași poziție de Dm7 peste tot → „Not yet", 0 stele, 2/12, +0 XP, „On 7 chords — b7 missing, 3 times", cu mișcarea 0,00 — o ilustrare bună a faptului că mișcarea mică nu cumpără nimic singură. **Steaua a treia nu se poate câștiga încă**: cere timed, iar metronomul nu e în shell. Ecranul de rezultat o scrie pe față, în loc să lase impresia că e stricat ceva. **253 de teste verzi**, `svelte-check` 0 erori pe 304 fișiere. **De măsurat la pasul următor**: pragul de mișcare al unui nivel multi-tonalitate nu e cel al progresiei într-o singură tonalitate — saltul dintre tonalități costă. Prima rulare curată a dat 0,82 față de pragul de 1,25, deci pare să țină, dar se măsoară ca în spec înainte să conteze. **Următorul pas**: metronomul în shell.
- **2026-10-11 (metronomul în shell: steaua a treia se poate câștiga)** — `audio/metronome.js` și `ui/session.js` intră neatinse prin `app/src/bridge/time.ts`, a treia ușă de lângă `theory.ts` și `midi.ts`. Un nivel e acum o progresie cu **un acord pe măsură** (80 bpm, o măsură de numărătoare, fără loop), construită din aceleași cereri ca înainte, iar `createSession` îi dă sloturile. Decizia care contează: **ce acord răspunde un voicing nu o ia ecranul**, o ia `snapshotTarget` — aceeași funcție pe care o folosește reluarea din harness — deci jocul nou și harness-ul vechi nu pot ajunge să spună lucruri diferite despre același voicing. **Măsurătoarea promisită, făcută înainte de cod**: pragul unui nivel cu mai multe tonalități. Schimbarea de tonalitate costă ~1,00 semitonuri pe voce, dar pașii dinăuntrul lui ii–V–I sunt aproape gratis (0,25), deci media abia urcă — **0,82 pe patru tonalități, 0,86 pe douăsprezece, față de 0,75 într-una singură** — și nivelul **păstrează pragul de 1,25** al progresiei. Pe douăsprezece tonalități cel mai scump pas urcă la 2,50, dar media rămâne sub prag: un salt scump e iertat dacă restul e strâns, exact ce măsoară regula. Rândurile au intrat în tabelul din `spec-game.md`. **A treia rundă de JSDoc la sursă**, cerută de `npm run check` și acum de regula din `CLAUDE.md`: `createMetronome`, `snapshotTarget` și `isAnticipated`, plus două typedef-uri (`Session`, `Position`) — comentarii, zero comportament, 253 de teste neclintite, 0 erori pe 305 fișiere. **Verificat în pagină, cu ceasul pornit**: numărătoarea trece, acordurile se schimbă singure la fiecare măsură, iar un voicing început la „și"-ul lui 4 în măsura 10, cu **Fm7 pe ecran**, a fost judecat ca **„Bb7, anticipated"** — regula lui Edi din septembrie, de la cap la coadă, în shell. Apoi o trecere întreagă cântată în timp cu voicing-urile generatorului: **3 stele, „Smooth", +15 XP, 12/12 corecte și curate, 0,82 semitonuri pe voce** — adică scara Right → Clean → Smooth e completă și câștigabilă. **Două capcane de verificare, de ținut minte**: fără un clic **real** (prin `ref`, nu `dispatchEvent`) AudioContext-ul rămâne suspendat și metronomul nu pornește deloc; și între două apeluri de tool trece timp real în pagină, deci o trecere de 39 de secunde se joacă într-un singur apel sau nu se joacă. **Următorul pas**: Edi joacă o trecere pe Genos și spune dacă 80 bpm cu un acord pe măsură e tempoul potrivit; apoi drumul cu unitățile.
- **2026-10-11 (drumul cu unități)** — Ultima bucată de „structură". **Întâi am verificat ce poate nota motorul**, ca să nu umplu harta cu unități pe care nu le poate judeca, și am găsit trei limite reale: (1) **inversiunile nu se pot nota** — `C/E` se parsează și chordul poartă `bassPc: 4`, dar `analyzeVoicing` nu se uită niciodată la bas, deci un C în poziție fundamentală iese „right" și „clean" pe C/E; (2) **„cântă un shell / un rootless" nu se poate cere** — analizorul raportează `voicing.type`, dar nimic nu-l poate pretinde; (3) **nu există triadă micșorată sau mărită** în tabelul de calități, fiindcă `dim` și `°` se citesc ca dim7, deliberat, „ca în grile". Deci drumul are **trei unități** (Triade → Septacorduri → ii–V–I), nu nouă, iar harta scrie pe față de ce lipsesc celelalte. Conținutul e draftul meu; ordinea de predare rămâne decizia deschisă 2 a lui Edi. **Regulile, test-first, în motor**: `src/game/path.js` (unitățile ca date, `asksFor`, `thresholdFor`, `pathState`, `levelById`) și `src/game/progress.js` (stelele cele mai bune, XP-ul cumulat, câte treceri a plătit un nivel azi, cu `loadProgress` care pornește de la zero în loc să crape pe orice fișier stricat). Un test merge prin toate cererile de pe drum și verifică fiecare simbol cu `parseChord` — adică un nivel cu un acord pe care motorul nu-l înțelege nu poate ajunge în repo. Un nivel se deschide când cel dinaintea lui are o stea; o unitate, când cea dinainte și-a bătut boss-ul. **În shell**: `Path.svelte` (harta), `bridge/game.ts` (a patra ușă), iar `App.svelte` ține progresul și **prețuiește trecerea înainte s-o înregistreze** — XP-ul depinde de câte treceri a plătit nivelul azi, deci ordinea nu e cosmetică. **Verificat în pagină**: de la zero doar „Major triads" e deschis; o trecere curată în free play dă 2 stele și +2 XP, deschide „Minor triads", iar după reload harta arată la fel (2/12 stele, 2 XP); a doua trecere în aceeași zi plătește **+1 în loc de +2** și stelele rămân cele mai bune. Zero erori în consolă, `svelte-check` 0 pe 309 fișiere, **263 de teste verzi**. Un avertisment de la svelte-check merită notat: `createLevel(plan)` capturează valoarea inițială a propului, ceea ce **e** intenția, fiindcă `App.svelte` învelește ecranul în `{#key plan.id}` și îl remontează la schimbarea nivelului; am lăsat `svelte-ignore` cu motivul scris lângă. **Următorul pas**: două întrebări de teorie pentru Edi (ordinea unităților; și dacă merită regulile de bas cerut și textură cerută, care ar debloca Inversiuni, Shell și Rootless), apoi ecranul Azi.
- **2026-10-11 (basul cerut, textura cerută, drumul întreg)** — Edi a răspuns la cele trei întrebări: **tempo 120**, draftul de unități merge, și **da, merită** cele două reguli noi. **Regula 1, basul cerut** (`analyzer.js`, test-first): un simbol cu slash verifică clasa de înălțime a notei celei mai de jos și întoarce `slash: { wanted, played, ok }`, cu avertismentul `bass` („Bass should be E, not C") așezat după `missing` și înaintea lui `wrong`, fiindcă basul greșit e tot o problemă de identitate. Fără slash, `slash` e `null`: o inversiune pe care n-a cerut-o nimeni nu e o greșeală. Un test al meu a picat la prima rulare din numărătoare, nu din logică — `Cmaj7/E` fără terță *și* fără septimă dă două mesaje `missing` — și l-am rescris cu un exemplu care testează ordinea, nu numărul. **Regula 2, textura cerută** (`stars.js`, nu analizor): `isRight(analysis, { texture })`, fiindcă „cântă un shell" e cererea exercițiului, nu a acordului; acceptă și o listă, pentru că „forma A sau forma B" e un singur exercițiu. **`npm run check` a prins aici un bug adevărat**, nu o nepotrivire de tipuri: scrisesem comparația directă (`type !== texture`), deci un nivel cu listă n-ar fi putut fi niciodată corect, iar testul de jucabilitate nu l-ar fi prins, pentru că el întreabă generatorul, nu `isRight`. Reparat, cu testul care lipsea, plus decizia ca o listă goală să nu ceară nimic. **Drumul are acum opt unități**, în ordinea din `DIRECTION.md`: Triade → Inversiuni → Septacorduri → Shell → Rootless → Drop 2 → Quartal → ii–V–I; lipsește doar Comping, care cere Gig Mode. Tempo 120 peste tot, un acord pe măsură. **Test nou, care contează mai mult decât pare**: fiecare cerere a fiecărui nivel cu textură trece prin `suggestVoicings` și trebuie să aibă măcar un voicing curat de forma cerută — **un nivel trebuie să fie jucabil, nu doar parsabil**. Oracolul e conservator (generatorul, nu un om) și a tăiat trei lucruri, toate măsurate înainte de a scrie conținutul: **shell** nu există pe m7b5, dim7 sau m6; **quartal** nu există pe nicio dominantă, consecință a regulii strânse din 20 septembrie (cel mult o cvartă mărită); **rootless A** lipsește pe Abm7b5, o margine de registru. Fiecare dintre ele a schimbat conținutul unei unități. **Verificat în pagină**: lanțul de deblocare pe opt unități; C/E cântat în poziție fundamentală → „Bass should be E, not C"; F/A cântat A C F → „Clean"; Cmaj7 în poziție strânsă pe nivelul de shell → „Right notes, wrong shape — that is Close position"; F3 Ab4 Eb5 pe Fm7 → „Clean — shell". **274 de teste verzi**, `svelte-check` 0 pe 309 fișiere. De notat pentru data viitoare: un `preview_stop` lăsase un Vite orfan pe 5173 — oprirea omoară procesul npm, nu tot arborele; l-am închis cu `taskkill /T`. **Următorul pas**: Edi joacă drumul pe Genos și corectează conținutul (teoria e a lui), apoi ecranul Azi.
- **2026-10-11 (ecranul Azi)** — Al patrulea ecran din prototip, deci toate patru există acum în shell. Ordinea din `PRODUCT.md` e respectată: bucla și structura erau gata, Azi e primul lucru de meta-joc. **Regulile, test-first în motor** (`src/game/progress.js`): streak, minutele zilei, coada de recapitulare și `nextLevel`. Coada e ținută pe **calități de acord**, nu pe acorduri — un punct slab e „m7b5", nu „Abm7b5, atunci" — și respectă DoD-ul P1 literal: ce n-a ieșit curat revine **mâine** (nu azi: spațierea e tot rostul), iese după **trei răspunsuri curate la rând**, iar o ratare pune numărul la zero. O calitate ratată măcar o dată într-o trecere nu se consideră curată în trecerea aia, oricâte alte acorduri de felul ei au ieșit bine. Streak-ul nu se rupe într-o zi în care încă n-ai cântat, fiindcă ziua nu s-a terminat; minutele numără timpul cântat, cu ceasul pornit la primul răspuns. **Două greșeli ale mele, prinse de unelte, nu de mine**: un backslash dintr-un regex a fost mâncat la generarea fișierului prin heredoc, deci căutarea basului de slash ieșise cu regex gol — am scos regexul cu totul și am folosit `split('/')`, care era oricum mai limpede; și `streak` avea un ternar în care ambele ramuri dădeau același lucru. **Un defect de text găsit de flux, nu de un test**: după o trecere cu o ratare, ecranul scria „nimic de recapitulat" — fals, era în coadă, doar nescadent; acum spune câte revin mâine. **Verificat în pagină, tot lanțul**: de la zero, Azi arată „Triads — Major triads", streak 0, 0/15 minute; o trecere cu o triadă ratată → 2 stele, +2 XP, „major triad" în coadă pentru mâine; cu ceasul mutat cu mâna → „1 due · missed 1 time · 0 of 3 clean"; recapitularea generează 12 acorduri în toate tonalitățile, cântate curat dau 12/12 și +4 XP, iar coada urcă la „1 of 3" și revine mâine. **282 de teste verzi**, `svelte-check` 0 pe 310 fișiere, build 98 KB (36 KB gzip) cu motor și font. **De notat**: consola browserului a arătat erori HMR 500 din stările intermediare ale editării, iar lista a rămas identică și după reîncărcare și după un server nou — era bufferul tab-ului, nu erori vii; dovada curată a fost `npm run build`, care compilează tot. A doua oară când un `preview_stop` lasă un Vite orfan pe 5173: oprirea omoară procesul npm, nu arborele. **Nefăcut, deliberat**: challenge-ul zilei — e punct separat în P1, cere seed zilnic determinist și partajare, și n-am pus un buton fals în locul lui. **Următorul pas**: Edi joacă tot lanțul pe Genos și corectează conținutul; apoi challenge-ul zilei, PWA și formularul de email.
- **2026-10-11 (pianul din sample-uri; închiderea sesiunii)** — Ultimul lucru construit azi, și singurul care se oprește într-o decizie neluată. `src/audio/piano.js` întoarce **același fel de port MIDI** ca `audio/synth.js`, deci shell-ul trimite către o „voce" fără să știe care e: oscilatoarele răspund de la primul clic, iar pianul le ia locul în clipa în care și-a decodat înregistrările. O înregistrare la câteva semitonuri ajunge, restul se cântă mutând-o pe cea mai apropiată; la egalitate câștigă cea de jos, fiindcă mutarea în sus păstrează atacul limpede. Funcțiile pure (rata de redare, alegerea înregistrării, citirea manifestului, curba de velocitate) sunt scrise test-first, 5 teste; graficul audio se verifică în pagină, ca la synth. **Înregistrările nu sunt alese** — care pachet, sub ce licență, cât de mare, e decizia deschisă 4 a lui Edi — deci `app/public/piano/manifest.json` e publicat cu `"samples": null`, pagina îl citește o dată și rămâne pe synth. Fără 404: aceeași convenție ca `demo/manifest.json`. Fișierele stau sub `public/` al shell-ului fiindcă se cer la runtime, nu se importă, iar calea e relativă ca să supraviețuiască unui subpath pe Pages. **O greșeală de cale, prinsă în pagină**: pusesem manifestul în `assets/piano/` de la rădăcina repo-ului, dar rădăcina Vite e `app/`, deci fetch-ul primea index.html în loc de JSON — mutat în `app/public/piano/`. **Verificat în ambele stări**: cu manifestul publicat, `loadPiano` întoarce `null`, linia de stare scrie „browser synth" și toate cererile ies 200; cu un sample de probă generat în afara repo-ului (un sinus care se stinge), portul îl decodează, cântă C4 din el și G4 mutându-l. Proba a fost ștearsă imediat — o înregistrare care nu e pian n-are ce căuta în repo. **287 de teste verzi**, `svelte-check` 0 pe 311 fișiere. **Sesiunea se închide aici**: 22 de commit-uri, 238 → 287 de teste, raportul de predare în `docs/session-log/2026-10-11-1930.md`. **Următorul pas**: challenge-ul zilei.
- **2026-10-11 (challenge-ul zilei)** — Al patrulea punct din P1, și primul lucru din proiect gândit
  ca să **circule**, nu ca să măsoare. **Trei decizii ale lui Edi**, cerute înainte de orice cod,
  fiindcă sunt conținut, nu mecanică: **rampă de zece acorduri** care urcă în ordinea drumului,
  **fără ceas**, și **o trecere oficială pe zi**. Fiecare are un cost pe care l-am scris lângă ea în
  [spec-game.md](spec-game.md): rampa înseamnă că un începător câștigă primele pătrățele în loc de o
  grilă goală (alternativa, douăsprezece acorduri amestecate, i-ar fi dat 2 din 12); lipsa ceasului
  înseamnă că **steaua a treia nu se poate câștiga pe challenge**, iar ecranul o spune pe față în locul
  liniei despre trecerea în timp; trecerea oficială înseamnă că un replay se joacă liber dar plătește
  0 XP și nu are drept să atingă grila. **Seed-ul e data și numai data** (`xmur3` → `mulberry32`, scrise
  în fișier, nu instalate): aceeași zi dă aceleași zece acorduri în orice browser, fără server și fără
  cont, cu epoca 2026-10-11 = #1 și cu #1 pentru orice ceas dat înaintea ei.

  **O schimbare de model a fost necesară, nu opțională**: forma cerută călătorea cu *nivelul*, iar o
  rampă cere altă formă pe fiecare treaptă. Acum `asksFor` întoarce `{ symbol, texture }` și `scoreRun`
  citește textura cererii, căzând pe cea a trecerii doar când cererea n-are una — deci un nivel se
  comportă exact ca înainte. Consecința se vede și în verdictul live: ce s-a cerut e al treptei care a
  fost **răspunsă**, care în timed, la o anticipare, nu e treapta de pe ecran.

  **Oracolul de jucabilitate a trecut din prima, și asta m-a făcut suspicios** — pe bună dreptate:
  plimbarea pe 366 de zile trage la întâmplare, deci nu dovedea nimic despre bazine. Am adăugat testul
  care contează, pe **produsul cartezian întreg** al fiecărei trepte cu formă cerută (fiecare tonalitate
  contra fiecărei calități). Trece și el, fiindcă bazinele au fost alese din ce măsurase sesiunea de
  dimineață: shell nu există pe m7b5/dim7/m6, quartal pe nicio dominantă, rootless A lipsește pe Abm7b5.
  Un seed nu e conținut citit de cineva, deci eșantionul nu e o garanție.

  **Două defecte prinse de flux, nu de teste.** `recordRun` **enumera** câmpurile pe care le întorcea,
  deci primul nivel jucat după challenge i-ar fi șters grila; acum împrăștie ce a primit, ceea ce
  protejează și câmpul care se adaugă următorul. Și ecranul de rezultat scria numele de două ori —
  „Daily challenge · Daily challenge #1" — fiindcă challenge-ul și recapitularea poartă un „unit" de
  împrumut doar ca XP-ul să aibă o dificultate cu care să înmulțească; l-am lăsat fără nume. Defectul
  exista de când există recapitularea („Your training · Your training"), doar că nu se uitase nimeni.

  **Verificat în pagină, cu Node ca oracol dinainte** (disciplina sesiunilor trecute): am prezis o
  trecere cu 8 acorduri curate, unul greșit intenționat și unul sărit, apoi am jucat-o în pagină prin
  `pointerdown` sintetic pe clapele SVG. Pagina a dat **exact** cifrele lui Node: 2 stele „Clean", 8/10
  corecte și curate, 4,53 semitonuri pe voce, +8 XP, grila `🟩🟩🟩🟩⬛🟩🟩🟩🟩⬜`. Verdictele au urcat
  rampa cum trebuie (D → Ab → A/C# → Bmaj7 → Dm7b5 → Edim7 → Dm7 shell → F7 rootless-A → Fm7 drop-2 →
  Bm7 quartal), ratarea a intrat în antrenament ca `m7b5` scadentă mâine, iar cele 11 secunde de cântat
  au intrat în minutele zilei: challenge-ul numără ca orice trecere. După reload grila e în `localStorage`;
  a doua trecere, perfectă (10/10 verde), a plătit **+0 XP**, a scris „Practice run" și n-a atins grila.
  **Ce n-am putut proba, și o spun**: scrierea în clipboard e refuzată în panoul de browser
  (`NotAllowedError`), deci calea de succes n-a fost exercitată; calea de eșec — textul pe ecran,
  selectabil — a fost. Clicul real a picat o dată cu „pagina nu a desenat la timp", capcana deja notată.

  **305 teste verzi**, `svelte-check` 0 pe 313 fișiere, build 108 KB (39 KB gzip). **Rămâne de reparat la
  publicare**: `SHARE_URL` arată pagina publicată, care servește Laboratorul vechi, deci grila partajată
  trimite azi undeva unde challenge-ul nu există. **Următorul pas**: PWA instalabilă și formularul de
  email, ultimele două puncte din P1.
- **2026-10-12 (PWA: se instalează și merge fără rețea)** — Penultimul punct din P1. **Fără nicio
  dependență nouă**: `vite-plugin-pwa` ar fi fost a patra excepție la „zero dependențe", iar regula
  cere ca aia să se ceară explicit — un service worker de 70 de linii și un script de build nu
  merită o cerere. **Iconurile sunt generate din marcă, nu desenate din nou**: rasterizate în pagină
  din aceleași patru dreptunghiuri pe care le desenează `favicon.svg`, trecute pe disc printr-o punte
  localhost ca să nu car base64 prin context, și verificate ca PNG-uri adevărate la dimensiunile
  cerute. Maskable-ul e full-bleed cu marca la jumătate de pânză, ca să supraviețuiască oricărei
  măști; `apple-touch-icon` e pătrat și opac, fiindcă iOS rotunjește singur și face transparența
  neagră. Descrise în `assets/BRAND.md`, ca să nu rămână nedocumentate.

  **Lista de precache se generează, și de-aia are test.** Vite pune un hash în fiecare nume, deci o
  listă scrisă de mână ar fi greșită de la primul build; `app/scripts/build-sw.mjs` o scrie, iar
  numele cache-ului iese din aceeași listă (plus conținutul fișierelor pe care Vite *nu* le hashează,
  altfel o schimbare în manifest n-ar ajunge la nimeni). Cinci teste noi: lista completă, niciun
  loc gol rămas în worker, worker-ul nu se precachează pe sine, numele urmează build-ul, și un
  folder fără `index.html` e un build picat care o spune. Un eșec aici e tăcut — aplicația pur și
  simplu nu mai merge offline, și afli în tren.

  **Testul offline a găsit un bug adevărat, și unul pe care un test leneș l-ar fi ratat.** Prima
  oară am oprit serverul de tot (curl nu se mai putea conecta) și am reîncărcat: shell-ul a venit din
  cache, dar JS-ul și CSS-ul au picat cu `ERR_FAILED`. Cauza, măsurată, nu ghicită: răspunsurile
  statice vin cu **`Vary: Origin`**; worker-ul le precachează cu propriile cereri, care n-au antet
  `Origin`, iar pagina cere bundle-ul cu `crossorigin`, adică **cu** `Origin`. `Vary` le declară
  cereri diferite, cache-ul ratează, iar `fromCache` cade în rețeaua care nu există. Reparat cu
  `ignoreVary` la fiecare căutare, cu motivul scris în fișier. Un test care doar număra intrările
  din cache („12 fișiere, bifat") ar fi trecut senin.

  **A doua inconsecvență, tot a mea**: comentariul spunea că worker-ul nu se pune pe sine în cache,
  dar `fromCache` îl stoca la prima cerere din pagină. Acum cererea pentru propriul script nu mai e
  interceptată deloc.

  **Verificat după reparație, de la zero**: dezînregistrat worker-ul și șters cache-urile, instalare
  rece (12 fișiere, `sw.js` nu printre ele), apoi serverul oprit și pagina reîncărcată — „Today" se
  randează întreg, cu fontul Sora din cache, iar un Eb cântat pe clapa de ecran primește „Eb Clean —
  close" și trece la treapta următoare. Deci **merge** offline, nu doar se desenează. Cardul arăta
  challenge-ul **#2**, fiindcă se schimbase ziua: seed-ul își face treaba. **Ce n-am putut proba**:
  promptul de instalare al Chrome — `beforeinstallprompt` se declanșase înainte să-mi atașez
  ascultătorul. Am verificat în schimb criteriile pe rând: localhost, manifest valid cu `start_url`,
  `display: standalone`, iconuri de 192 și 512 care chiar se încarcă, worker activ care controlează
  pagina.

  **310 teste verzi**, `svelte-check` 0 pe 313 fișiere. Vite rescrie `/manifest.webmanifest` în
  `./manifest.webmanifest` la build, deci un deploy pe subpath (Pages) rămâne valid, la fel ca
  `start_url` și `scope` relative. **Următorul pas**: formularul de email, ultimul punct din P1.
- **2026-10-12 (ordine în documente)** — Fără cod nou: o trecere prin documente ca să nu mai mintă,
  cerută de Edi. **Redenumirea era deja completă**: în tot repo-ul, singurele „Voicing Lab" rămase
  sunt consemnări istorice care *trebuie* să rămână (de ce s-a redenumit, ce s-a verificat în
  `localStorage`, competitorul din `BRIEF.md`), plus câmpul `"app": "voicing-lab"` din cele trei
  sesiuni din `harness/sessions/` — înregistrări făcute înainte de redenumire, pe care nimic nu le
  citește și care nu se rescriu, fiindcă sunt dovezi, nu configurație. Ce chiar mai poartă numele
  vechi e **folderul de pe disc** și PDF-ul lui Edi, amândouă în afara repo-ului.

  **Două statusuri care mințeau.** P0 avea nebifat „Faza 4 integral", deși tot ce enumera era gata
  din 20 septembrie — în afară de „Worker publicat", care fusese **scos din scop** tot atunci. O fază
  a stat o lună nebifată pentru o linie care enumera și partea tăiată. Și, mai grav: **P1 se numește
  „prima livrare publică" și nicio linie din lista lui nu publica nimic.** Totul e construit — jocul,
  drumul, challenge-ul, PWA-ul — și nimic nu e livrat: Pages servește și azi `index.html`. Am adăugat
  punctul care lipsea, legat de decizia deschisă 5 (ce se întâmplă cu Laboratorul), care din
  „nedecisă" a devenit **blocantă**.

  **README-ul descria Laboratorul ca produs**, cu „239 tests", fără niciun cuvânt despre joc, drum,
  stele, challenge sau PWA — adică fără direcția de două zile. Rescris: produsul întâi (ce faci
  efectiv cu el), analizorul ca motor și bancul din care a crescut, reharm-ul și harness-ul ca dovezi
  tehnice. Spune pe față că pagina publicată e încă bancul, fiindcă a trimite un recrutor spre altceva
  decât descrie textul e mai rău decât a recunoaște că livrarea n-a avut loc.

  **„Starea curentă" din `CLAUDE.md`: 30 KB → 5 KB.** Devenise povestea proiectului, nu starea lui, și
  se citește la *fiecare* sesiune. Acum are cinci secțiuni scurte — ce există, ce nu există încă, ce e
  verificat pe Genos, ce decizii nu se schimbă, ce așteaptă pe Edi — plus cioburile de care te
  lovești dacă nu le știi. Nimic nu s-a pierdut: poveștile erau deja în jurnal, regulile în
  `docs/spec-*.md`. Tot acolo: o linie de structură care promitea un folder `app/src/sound/` ce n-a
  existat niciodată (pianul e `src/audio/piano.js`), `App.svelte` care lipsea din hartă, `PHASES.md`
  marcat ca istoric, `session-log/` adăugat în tabel.

  **Un număr scos, nu actualizat**: `PRODUCT.md` spunea „cele 242 de teste". Orice număr scris într-un
  document viu rămâne în urmă, deci acum trimite la badge. Cel din `DIRECTION.md` (238) rămâne: acolo
  e o consemnare datată, nu o afirmație la prezent.

  **Ordinea de lucru, scrisă ca lanț de blocaje, nu ca listă de dorințe**: (1) Edi joacă drumul pe
  Genos și corectează conținutul — întâi, fiindcă un produs vândut pe corectitudine nu se publică cu
  lecțiile necitite de muzician; (2) decizia 5, apoi shell-ul publicat — abia atunci DoD-ul P1 se
  poate măsura și `SHARE_URL` încetează să mintă; (3) sample-urile de pian, înaintea clipului; (4)
  formularul și clipul, care pornesc împreună ceasul porții. **310 teste verzi**, `svelte-check` 0 pe
  313 fișiere; nimic din cod nu s-a atins.
- **2026-10-12 (publicarea scrisă, pianul adevărat)** — Edi n-avea clapa la el, deci am luat tot ce nu
  cere Genos. **Decizia 5, luată**: shell-ul la rădăcină, Laboratorul la `/lab/`, ca dovada tehnică să
  rămână ceva ce un recrutor *deschide*, nu doar citește. Workflow-ul de publicare e scris
  (`.github/workflows/pages.yml`): build, apoi Laboratorul copiat **după** — ordinea contează, fiindcă
  `npm run build` se termină cu `build-sw.mjs`, care precachează tot ce găsește. Verificat local prin
  simularea aspectului: Laboratorul merge din subfolder **fără nicio linie schimbată**, fiindcă toate
  căile lui sunt relative. **Un bug prevenit, nu reparat**: `/lab/` cade în domeniul service
  worker-ului, deci offline ar fi primit shell-ul jocului la adresa Laboratorului; acum worker-ul stă
  deoparte, și am probat-o cu serverul oprit — rădăcina randează jocul din cache, `/lab/` primește
  pagina de eroare a browserului. Mai lipsește un clic al lui Edi: Settings → Pages → Source.

  **Decizia 4, închisă, și licența verificată — nu presupusă.** Salamander Grand Piano V3 (Yamaha C5,
  AKG C414). Căutarea a scos o contradicție: un blog spune „public domain din 4.3.2022", dar pagina
  lui „despre" dă 404, deci nu se poate stabili că e al autorului, iar itemul de pe Internet Archive și
  catalogul SFZ Instruments spun amândouă **CC BY 3.0**. Am ales varianta prudentă, care e corectă
  oricum: a credita ceva ce se dovedește domeniu public nu costă nimic, invers e încălcare. Deci
  creditul e **pe ecranul Azi**, nu doar într-un fișier — CC BY cere atribuire potrivită mediului.

  **Trei lucruri practice care au decis forma.** Nu există ffmpeg pe mașină, dar arhiva are o
  distribuție **Ogg Vorbis de 74 MB**, pe care Chrome o decodează nativ — deci zero conversie. Pachetul
  eșantionează la fiecare trei semitonuri, exact cum voiam, deci 17 note acoperă C2–C6 fără ca nimic să
  fie mutat cu mai mult de un ton: **3,05 MB**. Și sharp-urile au fost redenumite la intrare, fiindcă
  un `#` într-un nume de fișier începe fragmentul unui URL.

  **O capcană văzută înainte să muște**: worker-ul ar fi precachat cele 3 MB, iar pagina le cere
  *eager* la deschiderea unui nivel — deci la prima vizită s-ar fi descărcat de două ori. Acum
  înregistrările se cachează din mers; manifestul rămâne precachat, fiindcă fără el o pagină offline
  nici nu poate ști dacă există pian. Testul care păzește regula e scris.

  **Verificat în pagină**: 18 cereri, 3130 KB, linia de stare trece pe „piano samples", iar o triadă
  construiește **3 buffer sources și 0 oscilatoare** — adică sună din înregistrări, nu din synth.
  Pianul se încarcă la intrarea într-un nivel, nu pe ecranul Azi, deci DoD-ul de 30 de secunde rămâne
  neatins: synth-ul răspunde de la primul clic. **311 teste verzi**, `svelte-check` 0 pe 313 fișiere.
  **Următorul pas**: clicul din Settings → Pages, apoi conținutul drumului pe Genos.
- **2026-10-12 (clapele răspund)** — Ultimul punct din P1 care nu aștepta nici clapa, nici o decizie:
  „feedback animat pe clape". Trei gesturi, toate din CSS, toate peste clasele care existau deja —
  n-am inventat un al doilea sistem de stări. **Verdictul înflorește o dată** pe notele cântate
  (`brightness` plus o coborâre de o unitate, 260 ms) ca să se vadă *momentul* judecății, nu doar
  rezultatul. **Nota greșită primește gestul pe care nu trebuie să-l explici nimănui**: o împingere de
  un pixel, 200 ms — o corecție, nu o mustrare; regula din `DIRECTION.md` e că jazzmanul nu se simte
  tratat ca un copil. **Nota lipsă respiră** lent, 1,8 s, ca ochiul s-o găsească fără etichetă.

  **Capcana, și singura parte care n-a fost trivială**: o animație CSS nu repornește pentru o clasă pe
  care elementul o are deja, deci același acord cântat de două ori la rând s-ar fi animat o singură
  dată. Marcajul alternează acum între `strike-a` și `strike-b` la fiecare verdict. Verificat exact
  asta în pagină: aceeași triadă de două ori → `strike-b`, apoi `strike-a`, cu `key-strike` în stare
  `running` de fiecare dată.

  **Nicio culoare nouă** — regula din `assets/BRAND.md` ține: accentul magenta nu se apropie de o
  clapă. Totul e transform, opacitate și filtru, deci nimic nu atinge layout-ul. Și `prefers-reduced-
  motion` le oprește pe toate, fiindcă cine și-a cerut sistemului mai puțină mișcare merită culorile
  fără restul.

  **Verificat în pagină, pe toate cele cinci comportamente**: bloomul pe notele cântate, alternanța
  marcajului, tranziția de culoare care rulează în paralel, `key-wrong` pe nota greșită în locul
  bloomului, și `key-missing` cu `iterations=Infinity` pe nota pe care acordul o cerea și n-a primit.
  Regula de accesibilitate am citit-o din CSSOM, nu din fișier. **Bancul (`/lab/`) rămâne neatins** —
  animațiile sunt ale jocului; unealta de analiză rămâne sobră. **311 teste verzi**, `svelte-check` 0
  pe 313 fișiere. Cu asta, punctul „ecranul de joc" din P1 se bifează, iar din fază mai rămân
  publicarea (un clic), conținutul drumului (Genos) și formularul de email.
- **2026-10-12 (publicat)** — Edi a dat clicul din Settings → Pages → Source, am împins cele 13
  commit-uri, iar `pages` a trecut verde în **61 de secunde**. P1 are acum o livrare, nu doar cod.
  **Verificat pe site-ul viu, nu pe build-ul local**: jocul la rădăcină cu service worker activ pe
  subpath (`https://editnss.github.io/SideKeys/`), manifest valid, creditul pianului la locul lui;
  bancul la `/lab/` cu 38 de resurse și **zero cereri picate**, servit din subfolder fără nicio linie
  de cod schimbată. Am verificat și cele două reguli care contează pentru bani: pe banc, tab-ul
  Reharm și butonul „Ask Claude" sunt **ascunse** — prezente în DOM, dar `hidden` — deci site-ul
  public tot nu poate face niciun apel AI. Diferența dintre „există în DOM" și „se vede" era exact
  genul de lucru pe care o verificare leneșă l-ar fi raportat greșit.

  **Lanțul întreg, probat în producție**: challenge-ul zilei cere Eb, acordul cântat pe clapa de
  ecran primește „Eb Clean — close", clapa animează (`key-strike`), 17 sample-uri de pian se încarcă
  de pe site și se creează **3 buffer sources** — adică sună pianul adevărat, nu oscilatoarele.
  `SHARE_URL` a încetat să mintă de la sine: arată exact pagina unde challenge-ul chiar există.

  **Ce n-am putut măsura, și o spun ca atare**: o vizită cu adevărat rece. Am dezînregistrat
  worker-ul, am șters cache-urile și localStorage, dar browserul tot a servit din cache-ul HTTP — 0
  KB prin rețea, 187 ms până la interactiv. Cifra aia nu e a unui vizitator nou. Ce se știe sigur e
  că shell-ul are ~156 KB în 3 cereri și că pianul se încarcă abia la intrarea într-un nivel, deci
  nu stă pe drumul către primul acord; DoD-ul de 30 de secunde nu e în pericol, dar numărul lui cere
  un profil curat.

  **O greșeală a mea, prinsă înainte să conteze**: urmăritorul de deploy l-am pornit cu un SHA
  complet **inventat** pornind de la cel scurt, deci comparația n-ar fi prins niciodată și aș fi
  așteptat zece minute degeaba. L-am oprit și l-am repornit cu `git rev-parse HEAD`.

  **Din P1 mai rămâne un singur punct**: formularul de email. Restul sunt ale lui Edi și ale
  clapei — conținutul drumului pe Genos și clipul.
- **2026-10-12 (închiderea sesiunii)** — Trecere de review înainte de predare, care a scos un
  defect adevărat din ce scrisesem chiar în sesiunea asta: o trecere prin challenge se înregistra
  sub `challenge-<dată>`, deci fiecare zi jucată lăsa în `localStorage` două chei — `stars` și
  `plays` — **pe care nimic nu le citește**, fiindcă stelele challenge-ului vin din
  `progress.challenge`, iar plafonul de XP din `challengeResult`. Creșteau la nesfârșit. Acum se
  înregistrează sub o singură cheie, `challenge`; verificat în pagină sărind cele zece cereri, ceea
  ce a confirmat pe drum și starea `unplayed` pe toată grila. Tot la review: două numere de teste
  rămase la 310, în chiar sesiunea în care am scos numărul din `PRODUCT.md` ca să nu mai rămână în
  urmă — `README.md` era cel la care trimisesem.

  **Sesiunea, în cifre**: 287 → **311 teste** (+24), 16 commit-uri, `svelte-check` 0 pe 313 fișiere,
  arborele curat și împins. **Ce s-a livrat**: challenge-ul zilei, PWA instalabilă care merge fără
  rețea, o trecere prin documente ca să nu mai mintă, publicarea pe Pages (jocul la rădăcină, bancul
  la `/lab/`), pianul Salamander și animația clapelor. **Din P1 a mai rămas un singur punct**:
  formularul de email, blocat pe alegerea furnizorului.

  **Următorul pas**: măsurarea DoD-ului P1 pe site-ul publicat, dintr-un profil curat — singurul
  lucru din fază care nu așteaptă nici pe Edi, nici clapa. Raportul de predare:
  `docs/session-log/2026-10-12-0541.md`.
- **2026-10-12 (ziua)** — **Prima zi a shell-ului pe Genos, și cele opt lucruri pe care le-a găsit Edi.**
  Sesiunea a început cu iconița de pe desktop, care „nu mergea": nu era stricată, deschidea
  Laboratorul vechi (`start.cmd` pornea `npx serve` și proxy-ul AI pe care jocul nu-l apelează).
  Acum `start.cmd` deschide jocul publicat într-o fereastră Chrome proprie, fără niciun server, iar
  `dev.cmd` a preluat pornirea de dezvoltare. Edi a jucat apoi drumul pe Genos și a venit cu opt
  observații, luate pe rând, de la cea mai ușoară:

  1. **„Close position"** lângă o triadă cântată cum s-a cerut se citea ca o observație. E altă
     axă decât răsturnarea (cât de întinse sunt notele, nu care e jos). Etichetele generice nu mai
     apar lângă o stea; pe acordurile de trei sunete verdictul spune răsturnarea (`inversionOf`).
  2. **Fa bemol**: `Dbm/Fb`, `Gbm/Bbb`, `Abm/Cb`. Două reguli, ale lui Edi: un nume afișat nu e
     niciodată Cb, Fb, B#, E# sau cu dublu accident (`plainName`), iar un acord cu terță mică pe
     Db sau Gb se scrie din C# și F# (`chartSymbol`). **Decizii**: `C#m/E` și `F#m/A`; `Abm`
     rămâne `Abm/B`. Am extins regula la toată familia cu terță mică (m7, m7b5, dim7, m6).
  3. **În timed nu se putea cădea pe timpul 1**, fiindcă acordul apărea pe timpul 1. Acum acordul
     următor stă mereu lângă cel curent, iar numărătoarea nu mai acoperă primul acord. Răstoarnă
     în parte o variantă respinsă în `PRODUCT.md` (următorul acord numai în fereastra de
     anticipare, care pâlpâia). **Decizie**: și în free play, nu doar în timed.
  4. **Clapa se reconecta la fiecare nivel**: instrumentul era al ecranului de joc. E acum al
     aplicației, cu butonul în antet și reconectare fără dialog când permisiunea există deja.
  5. **„Next level"** pe ecranul de rezultat; „Back" se întoarce de unde ai intrat.
  6. **Training**: drill liber și progresii în buclă, în joc. **Decizii**: numele „Training", iar
     „Your training" devine „Review"; fără stele, dar minutele și punctele slabe contează; grila
     scrisă de mână, melodia și aranjamentul rămân în Laborator. Redeschide în parte decizia 5 din
     `DIRECTION.md`, luată în aceeași dimineață.
  7. **XP-ul și „boss"**. **Decizii**: XP scos de tot (era „propunere, nu decizie" în specificație
     și nu cumpăra nimic); rama de boss scoasă, nivelul păstrat; toate unitățile deschise până
     există testul de plasare. Consecință: „Continue the path" pornește de la ultimul nivel jucat.
  8. **Theory**: o pagină pe unitate, cu exemple notate de analizor. **Decizii**: forma (pagină pe
     unitate, exemple pe claviatura aplicației); draftul îl scrie Claude, Edi îl corectează.

  **Garda de teste a oprit sesiunea o dată**, corect: scoaterea XP-ului a șters patru teste (formula,
  adunarea, plafonul pe zi, prețul challenge-ului) și numărul a scăzut de la 319 la 317. Renumărând,
  am găsit o gaură adevărată — nimic nu verifica dacă ultimul nivel jucat supraviețuiește unui
  reload — și am închis-o (318), fără să umplu până la 319. **Pragul a fost coborât la 318 cu
  acordul lui Edi**, cerut cu `AskUserQuestion` după ce patru mesaje obișnuite n-au deblocat garda.

  **Defecte vechi găsite pe drum și reparate**: un `6/9` ratat intra în Review ca `6` (calitatea se
  tăia la primul `/`); un nivel părăsit în mijlocul unui timed run își lăsa metronomul bătând;
  „Back to the path" ducea de fapt pe Today.

  **Ce a scos la iveală scrisul paginilor de teorie și a rămas nerezolvat**, fiindcă e al lui Edi:
  o triadă trece cu terța singură (`required` e doar `3`); un dominant quartal (`F B E A` pe G7) e
  recunoscut de analizor și lipsește numai fiindcă generatorul suprapune doar cvarte perfecte —
  nu analizorul e limita, cum scrisesem dimineața; numele formelor A/B pe dominantă urmează motorul.

  **Sesiunea, în cifre**: 311 → **347 de teste** (+36), 13 commit-uri înaintea acestei intrări, 41 de fișiere (2970 adăugate,
  439 șterse), `svelte-check` 0 pe 318 fișiere, reluarea harness-ului neschimbată la fiecare pas
  (110 din 110). **Nimic nu e împins**: site-ul publicat e pe versiunea de dimineață.
  **Neverificat**: tot ce ține de ureche și de Genos — metronomul din Training, sunetul exemplelor,
  conexiunea care rămâne. Probat doar în browser, cu clapa de ecran.

  **Următorul pas**: Edi corectează draftul de teorie și confirmă reparațiile pe Genos; apoi push.
  Raportul de predare: `docs/session-log/2026-10-12-2313.md`.
- **2026-10-12 (seara)** — **Edi a citit, a hotărât și a cerut push.** A confirmat pe Genos
  reparațiile zilei („este totul în regulă") și a acceptat cele opt pagini de teorie fără
  corecturi. La cele trei întrebări scoase la iveală de scrisul lor: **o triadă cere toate trei
  notele** (`required` devine `1 3 5` pe majoră, `1 b3 5` pe minoră, `1 4 5` pe sus4; pe o triadă
  fără fundamentală nu se mai scrie și „Rootless voicing"); **dominantul quartal intră**
  (`quartalShapes` îl construiește de pe septimă — 7, 3, 13, 9 — numai pe dominantă; unitatea
  Quartal a primit nivelul „Dominants, twelve keys", iar ultimul ei nivel le amestecă pe toate
  trei); **numele formelor A/B rămân** cum le dă motorul. Ce am hotărât eu: nivelele unității
  Quartal urmează ordinea unității Shell, iar rampa challenge-ului a rămas la m7/maj7 pe treapta
  de sus, cum a aprobat-o Edi. Un singur test vechi afirma regula dinainte (triada cere doar terța)
  și afirmă acum regula nouă; reluarea harness-ului a rămas neschimbată, 110 din 110.
  **353 de teste.** **Împins și publicat**: 16 commit-uri la `138956b`, apoi acesta.
  **Următorul pas**: măsurarea DoD-ului P1 pe site-ul publicat, dintr-un profil curat.
- **2026-10-13** — **Pornirea la rece, măsurată; primul răspuns rămâne; cheile mai folosite.** Trei
  lucruri, toate hotărâte de Edi într-un rând. **(1) DoD-ul P1**, rămas de făcut din 2026-10-12:
  `tools/cold-start.mjs` pornește Chrome headless pe un profil nou la fiecare rulare și face ce face
  un vizitator nou — Play, apoi primul acord pe litere. Mediana a cinci rulări, de la deschiderea
  paginii: butonul Play la 278 ms, verdictul la 727 ms, pianul la 773 ms; pe 4G lent simulat, 832 /
  1 242 / 17 389 ms. Până la verdict trec 57–90 KB; cu pianul, 3 226 KB. **E podeaua mașinii** —
  partea omului nu s-a măsurat, și scrie asta lângă cifră. De știut: pe conexiune lentă primele ~17
  secunde se aud prin synth. Cifra de 187 ms din jurnalul vechi era dintr-un browser cu cache cald.
  **(2) Într-un timed, o măsură își păstrează primul răspuns** (`counts` în `stars.js`): câștiga
  ultima lovitură, deci un acord luat prea devreme ștergea răspunsul bun al măsurii curente.
  Voicing-ul necontat e totuși arătat, cu „Not counted" sub verdict. Consecință asumată: o
  corectură un timp mai târziu nu contează. Probat în browser pe un timed adevărat: Do pe 1, Fa
  prea devreme pe 3, Fa pe 1 al măsurii următoare — 2 din 6 corecte, unde înainte ar fi fost 1.
  La prima probă scriptul meu lovea înaintea clicului (ecranul se schimbă cu o clipă înaintea
  sunetului) și cădea în numărătoare; am corectat scriptul, nu regula. **(3) Cele șase tonalități**
  în care începe o unitate sunt acum `C F Bb Eb G D`, nu `C F G D A E`. Ce am hotărât eu: „Four
  more" de la ii–V–I a rămas `Ab Db G D` (următoarele patru după frecvență), iar ultimul nivel a
  rămas la 36 de acorduri, fiindcă rostul lui e să treacă prin toate cele 12. **356 de teste**,
  reluarea harness-ului neschimbată. **Următorul pas**: formularul de email, care așteaptă pe Edi.
- **2026-10-13 (predare)** — **Împins, publicat, predat.** Cele trei commit-uri ale zilei au
  plecat la cererea lui Edi; testele și publicarea au trecut pe GitHub (`9c001da`), deci site-ul
  are și primul răspuns care rămâne, și cheile noi. Trecerea de control dinaintea predării n-a
  găsit nimic de reparat, dar a găsit de spus: Training și Theory sunt funcții peste lista P1,
  intrate cu acordul scris al lui Edi; o expectație de test (`required` pe triade) s-a schimbat în
  același commit cu codul, fiindcă regula a schimbat-o el; testele de lecții n-au fost văzute
  roșii niciodată; iar extinderea `C#`/`F#` la toată familia minoră am făcut-o înainte să întreb.
  **Rămas deschis**: formularul de email și clipul (Edi); neconfirmat pe Genos tot ce a venit după
  seara de 12; Laboratorul scrie încă Cb/Fb pe etichetele clapelor; aranjamentul primește acum și
  dominantul quartal și nu l-a ascultat nimeni; niciun om cronometrat la prima vizită.
  **Sesiunea întreagă**: 311 → 356 de teste, 46 de fișiere. **Următorul pas**: furnizorul
  formularului de email. Raportul de predare: `docs/session-log/2026-10-13-1047.md`.
- **2026-10-27 (jocul în română)** — Lucru aprobat de Edi azi, în șapte etape, fiecare arătată și
  aprobată înainte de commit. **(1) Infrastructura**: `src/i18n/` (detectarea limbii doar după
  prima limbă a browserului, `translate` cu parametri și cădere pe engleză), comutatorul `EN | RO`
  în antet, alegerea în `sidekeys.locale`. **(2) Mesajele analizorului**: fiecare mesaj are
  `params` lângă `text`, iar propoziția se compune din chei; testul cere ca în engleză compunerea
  să dea literă cu literă `text`-ul, pe 22 de voicinguri care ating toate codurile și toate
  tipurile. Reluarea harness-ului a rămas 110 din 110 la fiecare etapă. **(3) Numele din motor**
  după id; motorul a primit câmpuri în plus (`id` pe grupele de calități, care nu aveau unul, cum
  presupunea planul; `number` pe challenge; `shape`/`progressionId`/`key` pe planul de Training).
  **(4) Ecranele**, cu plural românesc prin `Intl.PluralRules` și `kind`/`degree` pe `weakSpots`.
  O singură schimbare și în engleză: „Play it as drop-2" scria id-ul formei, acum scrie numele
  din verdict. **Decizii Edi**: nota falsă de sub Drum („inversions, shell and rootless units are
  missing on purpose", rămasă din 2026-10-11) **ștearsă**; creditul pianului **mutat** de pe Azi,
  jos pe lista din Teorie, mult mai mic — ștergerea de tot, cerută întâi, ar fi încălcat CC BY
  3.0, iar Edi a ales mutarea după ce i-am spus. **(5) Paginile de teorie** în `lessons.ro.js`,
  doar cuvintele, peste exemplele englezești; testul cere aceeași formă, iar pagina de răsturnări
  citează exact verdictul românesc. Textul l-a citit Edi înainte de commit. **(6) Glosarul**, textul
  lui Edi cuvânt cu cuvânt, cu o corectură aprobată: aprobat scria pragul Smooth „1,25" peste tot,
  motorul cere 1,25 doar pe ii–V–I și 1,5 în rest; acum le spune pe amândouă. Fiecare exemplu e
  trecut prin analizor, pragurile și limitele de registru sunt citite din motor. Pagina „Glosar"
  există doar în română; în joc, termenii sunt subliniați și se explică la clic, dar nu în
  interiorul butoanelor (nivelele de pe Drum, Training). **(7) Documentația**: `docs/spec-i18n.md`
  nou, regula „Limbă" din `CLAUDE.md` rescrisă. **356 → 408 teste.** **Rămas deschis**: zecimalele
  calculate ies cu punct în română; „Rootless" singur nu e legat de glosar; nimic din toate astea
  n-a fost văzut pe Genos. **Nimic împins sau publicat**, la cererea lui Edi. **Următorul pas**:
  Edi spune când se publică; formularul de email rămâne ultimul punct din P1.
- **2026-10-28 (corectură)** — Intrarea de mai sus greșește: româna **a fost** împinsă pe 27 la
  23:29, de Claude, la două minute după ultimul commit, iar push-ul n-a ajuns în jurnal (reflog-ul
  lui `origin/main` îl arată; Edi confirmă că nu l-a făcut el). Pages a publicat-o: pachetul de pe
  `editnss.github.io/SideKeys` conține textul românesc și glosarul.
  `CLAUDE.md` corectat. Lecția: starea „împins / nepublicat" se verifică cu `git status -sb`
  înainte de scris, nu se deduce din ce s-a cerut.
- **2026-10-28 (formularul de email)** — Edi a ales **Buttondown**, adresele stau la ei
  (newsletter `EdiTns`, double opt-in). Card nou pe Azi, în coloana laterală, sub Teorie: titlu,
  o linie, câmp de email și buton, în engleză și română (patru chei `today.news*`/`today.subscribe`
  în ambele dicționare). Formularul trimite direct la endpoint-ul de embed al Buttondown, într-un
  tab nou, ca jocul să rămână pe loc; câmpul e sigur fiindcă doar ecranul de joc ascultă literele
  ca pian. README: „Get notified →". Prima verificare a dat 404 pe `buttondown.com/EdiTns`
  (contul nu era încă activ); după ce Edi a confirmat numele, pagina s-a deschis. **Nicio adresă
  trimisă de probă**: ar fi ajuns la un serviciu extern. 408 teste, `svelte-check` curat. Punctul
  din P1 bifat; rămâne clipul, care pornește ceasul porții. **Împins și publicat** la cererea lui
  Edi (`4389314`); pachetul de pe Pages conține formularul, în ambele limbi.
- **2026-10-28 (reel-ul)** — Edi a cerut un clip pe care să-l genereze Claude, în stilul unui
  reel de referință trimis de el (61 s, explicativ, cu subtitrare pe cuvânt și autocolante).
  **Deciziile lui Edi**: fără prezentator (clapa e personajul), CTA „Comment PLAY”, engleză, voce
  AI bună (ElevenLabs, vocea Matt), apoi „mai animat” și muzică cu efecte sonore. **Cum e făcut**,
  totul în `Reels/` (ignorat de git): `capture.mjs` deschide jocul **publicat** în Chrome fără
  fereastră, la 1080×1920, cu o clapă MIDI simulată în locul lui `requestMIDIAccess`, iar notele
  le alege motorul (`suggestVoicings`, legate prin voice leading). Pe ii–V–I · Four flat keys a ieșit
  întâi o trecere liberă cu o greșeală intenționată (B pe C7: „Missing Bb (b7)”), care se oprește
  la 2 stele, cum spune jocul, apoi una pe tempo cu 3 stele, „Smooth”, 12/12, 0,82. `reel.html`
  desenează fiecare cadru dintr-un `t`; `render.mjs` îl randează la 30 fps și mixează vocea, muzica
  (coborâtă sub voce prin sidechain), cinci efecte pe 41 de momente, la −14 LUFS. Timpii frazelor
  vin din pauzele găsite de ffmpeg în voce: 26 de pauze pentru 26 de fraze. **Nivelurile s-au
  reglat din măsurători**, nu din ascultare: buzz-ul ieșea peste voce, whoosh-ul se repetă de 16
  ori. **Ce a mers prost**: o comandă a lui Claude a afișat cheia API ElevenLabs în conversație;
  `Reels/` a intrat în `.gitignore`, iar Edi trebuie s-o șteargă din cont. ElevenLabs refuză cu 429
  orice a doua generare simultană; efectul „thunk” e făcut local cu ffmpeg. **Cost**: ~1.950 de
  credite (~0,20 $). **În README** din aceeași zi (`6267056`, la cererea lui Edi, prin editorul web
  din Chrome-ul lui): video încărcat pe GitHub, în copia de 5 MB (originalul de 10,8 MB trecea de
  limita de 10 MB), cu linia „39 seconds, sound on”. **Rămas**: planul Starter înainte de postare
  (licența comercială), postarea însăși, spațiul lipsă din „Clean— Rootless A” în joc.
- **2026-10-28 (sidekeys.app)** — Edi n-a vrut numele lui în link și pe ecranul final al reel-ului;
  a cumpărat `sidekeys.app` la Cloudflare. Claude, cu acordul lui, în Chrome-ul lui: 10 înregistrări
  DNS importate dintr-un fișier de zonă (4 A și 4 AAAA spre GitHub Pages, `www` CNAME spre
  `editnss.github.io`, TXT de verificare), toate **DNS only**; domeniul verificat pe contul GitHub
  (ca nimeni să nu-l poată lega de alt repo), setat pe repo, Enforce HTTPS bifat. Certificatul a
  venit în câteva minute. Vechea adresă face 301 spre domeniu, inclusiv `/lab/`. Build-ul n-a cerut
  nimic (`base: './'`). În cod: `SHARE_URL`, README, `start.cmd`, `og:` ale Laboratorului (care
  arătau oricum spre o cale greșită), unealta de măsurat și originea permisă în Worker. **Ce se
  pierde**: progresul salvat în browser stă pe adresă, deci pe `sidekeys.app` se pornește de la zero.
- **2026-10-28 (ce se putea face fără Edi)** — Trei din lista „fără Edi”, fiecare cu testul întâi.
  **Laboratorul și numele simple**: singura etichetă cu nume de notă e `noteLabel` din
  `ui/render.js` (verdictul, sugestiile și cele ale modelului trec toate prin ea), acum cu
  `spellPlain`. Testul a prins și un al doilea defect: „Cb3” pe MIDI 59 numea o notă cu o octavă
  sub cea apăsată (octava vine din număr, iar Cb4 e B3). `ui/stats.js` ține trepte („b7”), nu
  nume, deci n-avea ce schimba. **`ai/explain.js` a rămas cum era**: ar schimba ce primește modelul,
  fără nicio evaluare care să arate efectul, pe un reharm înghețat; scris în cioburi. **Zecimalele
  în română**: `decimal` în `src/i18n/i18n.js` (testat), `sayDecimal` în shell, folosit în toate cele
  patru locuri cu `toFixed` și pentru pragul din Rezultat; regula e în `spec-i18n.md`. Verificat în
  browser: pagina ii–V–I spune „0,25 / 1,25 semitonuri pe voce”. **„Clean— Rootless A”**: Svelte
  taie spațiul de la începutul unui `{#if}`; scris ca `{' — '}`. README-ul spunea 356 de teste; sunt
  410. **Neîmpins**: aștept cuvântul lui Edi. **Rămas fără Edi**: doar omul cronometrat, care cere
  un om.
- **2026-10-28 (clapa de ecran se aude)** — Edi: fără clapă conectată, notele alese cu mouse-ul
  trebuie să se audă la click, nu doar la „Play armed”. Click-ul era tăcut prin decizie (sunetul
  sub mouse ar fi dat capturii câte un voicing de două note); acum sună 700 ms **numai prin ecou**,
  nu pe portul virtual, deci captura nu-l vede. `Play` și dezarmarea opresc întâi ecourile încă în
  viață, ca timer-ul lor să nu taie nota acordului. Testul vechi „arming is silent” cerea exact
  decizia schimbată: păstrează acum doar „nimic nu ajunge la aplicație” și „urechea și analizorul
  aud același acord”. „Play armed” suna deja în dezvoltare (trei note de pian, verdict „Clean”);
  dacă la Edi tace, cauza e alta și trebuie reprodusă la el. Verificat în browser: un click = o notă
  de pian, fără verdict; Play = acordul și „C Clean — root position”. 412 teste.
- **2026-10-28 (clapele se albesc)** — Edi: după un acord cântat, clapele rămâneau colorate și pe
  acordul următor. Acum se albesc la 1,5 s (întâi 2 s; Edi a cerut 1,5) după ce acordul cerut s-a schimbat (`Game.svelte`,
  `paintedSlot` + `FADE_MS`); verdictul scris rămâne. Ceasul merge doar cât clapele arată
  răspunsul altui acord decât cel cerut: un verdict pe acordul nou îl oprește, iar unul anticipat
  (în timed) se oprește singur când îi vine măsura. Notele ținute nu sunt șterse. Verificat în
  browser: colorate la 1,6 s, albe la 2,8 s, verdictul neatins.
- **2026-10-28 (turul ca utilizator nou)** — La cererea lui Edi, Claude a jucat site-ul publicat ca
  un vizitator nou (Azi, un nivel, Rezultatul, Drumul, Training, Teoria, provocarea; EN și RO;
  desktop și telefon) și a găsit 11 probleme. Edi a ales întâi cele patru mesaje greșite, rezolvate:
  (1) provocarea sărită în întregime spunea „every chord you played came back clean”; acum
  `scoreRun` întoarce și `played`, iar 0 cântate are mesajul lui. (2) Azi spunea „Not played yet”
  după o trecere cu 0 stele; `nextLevel` întoarce `played` (cheia există în `stars` chiar cu 0),
  iar Azi spune „Played, no stars yet”. (3) „5 missing, 1 time” se citea ca cinci note lipsă: acum
  „missing the 5” / „lipsește treapta 5”, la fel și în statisticile Laboratorului (un test le ține
  identice), iar triada majoră se spune în cuvinte, fără font de cod („On major triads — …”). (4)
  Verdictul repeta primul avertisment sub titlu; lista îl sare când e chiar titlul. Verificat în
  browser, în ambele limbi. **Rămase din tur**, în așteptare: clapa pe telefon (cea mai gravă,
  fiindcă reel-ul aduce oameni de pe telefon), greșeala care trece mai departe fără a doua
  încercare, cifra de mișcare pe trecerea liberă, butonul principal „Start the timed run”, „Three
  things” cu șase carduri, plus două întrebări de teorie pentru Edi (Si pe F într-un nivel de
  triade; 7#11 la „Altered dominants”).
- **2026-10-28 (după tur: 5, 6, 10)** — Deciziile lui Edi pe lista din tur. **(10) Triada e
  strictă**: „F A B pe F e greșită la un nivel de triade”; `analyzeVoicing` primește `strict`, iar
  `judgeAsk` din `stars.js` îl pornește pentru orice acord cerut cu trei chord tones (maj, m, sus4,
  și cu slash); Laboratorul și realizarea păstrează citirea jazz. Regula e în `spec-analyzer.md`.
  **(5) Greșeala te ține pe acord**, fără ceas, în nivel și în Training; clapele se albesc doar
  după un răspuns bun. Ca stelele să nu se câștige prin încercări, **primul răspuns rămâne și fără
  ceas** (`counts` → `!answered`; testul vechi spunea „fără ceas nu există al doilea răspuns”,
  adevărat doar sub regula veche). Decizia asta e a lui Claude, nu a lui Edi: de confirmat. **(6)**
  Cifra de mișcare apare doar după o trecere în timp. Verificat în browser: F A B rămâne pe F, cu B
  roșu și „Wrong note: B is not in F”, apoi F corect trece la Bb. 417 teste. **(11)** 7#11 rămâne
  la „Altered dominants”. **(7), (8)**: propuneri trimise lui Edi.
- **2026-10-28 (7 și 8 din tur)** — Acceptate de Edi cum le-a propus Claude. **(7)** „Start the
  timed run” nu mai e butonul principal pe un nivel: e secundar până când nivelul are două stele,
  adică exact când trecerea în timp e singurul drum spre a treia (`best` în `Game.svelte`, din
  `progress.stars`). **(8)** Azi spune, până la prima trecere jucată vreodată (`progress.days`
  gol), ce face aplicația și că merge fără clapă MIDI; după aceea, „Your practice for today, in
  one place.” în locul lui „Three things. Nothing else.” (pe ecran sunt șase carduri). Verificat în
  browser: textul de bun venit pe profil gol, celălalt după o trecere; butonul evidențiat pe un
  nivel cu două stele, simplu pe unul nejucat. **Următorul**: clapa pe telefon.
- **2026-10-28 (clapa pe telefon)** — Varianta A, aleasă de Edi: sub 640 px, două octave (C3–C5)
  în loc de patru, cu săgeți deasupra clapei (nu lângă: pe 375 px fiecare pixel de lățime e clapă)
  și marginile ecranului reduse la 16 px. Rezultat măsurat la 375×812: clapa de 343 px, albele de
  23 px (erau 11), înălțimea 96 px (era 45), fără derulare orizontală. Fereastra se mută singură
  când notele colorate cad în afara ei (`fitWindow`, testat), dar nu anulează o săgeată apăsată.
  Pe ecran tactil dispar scurtăturile și textul despre litere; în loc apare „Tap the keys to arm
  them, then Play armed…”. `Keyboard.svelte` își redesenează SVG-ul sub `{#key}` când se schimbă
  intervalul, ca handler-ul de atingere să nu se atașeze de două ori. Verificat în browser cu
  emulare de telefon (atingeri reale: C E G armate, „C Clean”; săgeți; un F jos mută fereastra pe
  C2–C4) și pe desktop (neschimbat). **Neverificat pe un telefon adevărat.** Edi a cerut tot pe
  2026-10-28 ca Claude să vorbească numai în română, inclusiv în rândurile scurte și rezumate.
- **2026-10-28 (clapa pe telefon, confirmată)** — Edi a deschis sidekeys.app pe telefonul lui după
  publicare: „E bine așa”. Din turul ca utilizator nou rămân închise toate punctele (1–8, 10, 11, iar
  9 e clapa pe telefon). Pe Genos nu s-a încercat nimic din ce s-a făcut azi.
- **2026-10-28 (al doilea tur)** — Claude a mai trecut o dată prin site ca utilizator nou
  (Training, teorie, glosar, rezultat, conectare) și a găsit 7 lucruri; Edi: „fă tot ce ai zis”.
  (1) Training spunea „Only your first answer counts for the stars”, deși n-are stele — greșeala
  lui Claude de azi. (2) „Connect a MIDI keyboard” nu spunea nimic în afara ecranului de joc;
  acum mesajul (nicio clapă, refuz, eroare) apare în antet, pe orice ecran, iar o permisiune dată
  fără nicio clapă spune „No MIDI keyboard found…”. (3) „Back” dintr-o lecție deschisă din listă
  duce la listă; deschisă din Drum sau din joc, duce acolo. (4) Pagina Triade spune acum că o notă
  în plus e greșită (rând nou, EN și RO, cu testul pe `judgeAsk`; testele lecțiilor judecă de
  acum ca jocul). (5) Glosarul: terța e avoid pe 7sus4, greșită pe un sus4 cerut ca triadă.
  (6) „smooth” în Training e ținut de pragul stelei (`rateStep`), cu „close” între prag și 1,5.
  (7) Forma se poate cere și pe progresii (`progressionShapes`). La verificare s-a mai găsit una:
  după o reîncercare, mișcarea se compara cu încercarea ratată pe același acord și nu apărea;
  acum se măsoară de la ultimul acord diferit. Testul vechi „a progression demands no shape” cerea
  decizia schimbată și a fost rescris. Verificat în browser; 424 de teste. **Neverificat**: cazul
  „permisiune dată, nicio clapă” (browserul de test refuză MIDI); trecerea în timp și Recapitularea.
- **2026-10-29 (închiderea sesiunii din 28)** — Al doilea tur e împins (`f028089`), la cuvântul lui
  Edi: testele și publicarea au trecut pe GitHub, iar pachetul servit de sidekeys.app conține „No
  MIDI keyboard found”. Toată sesiunea, de la `d5b54ce` la `f028089`: 15 commit-uri, **408 → 424
  de teste**, reluarea harness-ului neschimbată (110 din 110). **Decizii ale lui Edi**: clicul
  care sună, albirea la 1,5 s, greșeala care te ține pe acord, triada strictă, 7#11 rămâne la
  „Altered dominants”, varianta A pe telefon, „fă tot ce ai zis” pe al doilea tur, vorbitul numai
  în română. **Decizii ale lui Claude, acceptate de Edi**: cifra de mișcare doar după o trecere în
  timp, butonul de timed secundar până la două stele, textul de bun venit. **Decizie a lui Claude,
  neconfirmată explicit**: primul răspuns rămâne și fără ceas, ca stelele să nu se câștige prin
  încercări. **Rămas deschis**: nimic din 28 n-a fost încercat pe Genos; cazul „permisiune dată,
  nicio clapă”, trecerea în timp și Recapitularea nu sunt verificate. **Următorul pas**: Edi
  încearcă pe Genos lista din `docs/session-log/2026-10-29-1008.md` și postează reel-ul.
- **2026-10-29 (raportul celor două personaje, primul val)** — Edi a adus un raport scris de alt
  Claude, care a jucat sidekeys.app ca începător și ca jazzman, fără MIDI (21 de probleme). Claude
  l-a citit contra codului: Review „0 due” după o greșeală e regula din DoD (revine mâine), litera
  ținută ca pe pian e intenționată, „Rootless, A or B” exista deja, iar clapele mai late pe telefon
  contrazic încercarea lui Edi din 28. Primul val, aprobat de Edi („Da, primul val”): **BUG-02** —
  Play cu zero sau o notă spune de ce nu s-a întâmplat nimic (nota singură rămâne armată);
  **BEG-04** — după o notă lipsă sau greșită apare „Bb = Bb · D · F” (`chordToneNames`, testat);
  **BEG-02** — „How is it built?” lângă „Play it…”, spre pagina unității sau a felului de acord;
  **JAZZ-07** — scala mișcării sub cifră și media pe sesiune în rezumatul Training. Regulile, în
  `spec-game.md`. 424 → **426 de teste**, reluarea neschimbată (110 din 110), `npm run check`
  curat. Verificat în browser, în engleză și română. **Neschimbat intenționat**: „(1)” rămâne în
  „Missing Bb (1)”. **Observat, nereparat**: „Shell , cvinta în bas” are un spațiu înainte de
  virgulă în română. **Rămas deschis**: BUG-01 (un nivel abandonat nu salvează minutele și
  greșelile), JAZZ-02 (6/9 pe maj7, decizie de teorie a lui Edi), BUG-07 (propun să nu se facă).
- **2026-10-29 (două decizii din raport)** — Edi: un nivel abandonat nu se salvează (BUG-01
  închis, fără cod) și 6/9 nu e acceptat pe maj7 (JAZZ-02 închis, fără cod). Scrise în
  `spec-game.md`. Primul val e împins și publicat (`b1817ea`): testele și publicarea au trecut pe
  GitHub, iar pachetul de pe sidekeys.app conține textele noi.
- **2026-10-29 („ai cântat C6/9”)** — Edi a cerut ca o greșeală care e alt acord pe aceeași
  fundamentală să fie numită. `playedInstead` în `stars.js`, test întâi; regula, în
  `spec-game.md`. 426 → **428 de teste**, `npm run check` curat. Verificat în browser: Cmaj7 cu
  E G A D dă „You played C6/9 · Cmaj7 = C · E · G · B”.
- **2026-10-29 (confirmat pe clapă)** — Edi a încercat pe clapă tot ce a venit azi din raport,
  publicat în `9f64a07`: „am verificat eu acum pe clapa. este ok”.
- **2026-10-29 (nota lipsă și literele)** — Edi, după încercarea pe clapă: nota lipsă abia se vede
  pe claviatură. Acum e umplută cu un verde palid și respiră în culoare (`app/src/app.css`; doar
  jocul, Laboratorul rămâne cu conturul gri). BUG-03: textul de sub clapă spune că literele se țin
  împreună, cu exemplul A D G = C E G și Z/X. BUG-04 sub observație, BUG-06 și JAZZ-01 respinse.
  Verificat în browser prin stilul calculat (panoul rulează în fundal, deci tranziția conturului nu
  se termină acolo; fără tranziție iese verde). Teste neatinse: doar CSS și text.
- **2026-10-29 (sunetul unei clape în aplicație)** — Edi: un controller MIDI nu se aude în
  aplicație. Claude a propus un comutator în antet, nu un meniu, ținut minte pe clapă și pornit
  pentru o clapă nouă; Edi: „mergem cum ai zis tu”. `src/midi/through.js` (testat) și portul de
  origine în `connectMidi`; regulile, în `spec-capture.md`. 428 → **434 de teste**, `npm run
  check` curat. Verificat în browser cu un controller simulat („Arturia KeyStep”): pornit, nota
  pornește sunet; oprit, nu; alegerea rămâne salvată. **Neîncercat pe un controller adevărat**, nici
  pe Genos (unde trebuie oprit o dată). Neacoperite: pedala de sustain, sunetul înainte de primul
  clic la o reconectare automată.
- **2026-10-29 (înapoi la triada citită ca jazz)** — Edi: Gm7 pe Gm nu trebuie să fie greșit;
  notele în plus să apară ca extensii, iar dedesubt să scrie ce ai cântat. Decizia din 2026-10-28
  (triada strictă) e întoarsă: `judgeAsk` citește triadele după tabel, iar `playedInstead` numește
  și un răspuns corect cu ceva în plus („C Clean — root position / You played Cmaj7”, verificat în
  browser). Tabelul rămâne cum e: pe C majoră, Bb e tot notă greșită, iar F e notă de evitat.
  Pagina de triade spune noua regulă, în ambele limbi. 434 → **435 de teste**, reluarea
  neschimbată (110 din 110). Edi: Bb pe C (triadă majoră) **rămâne greșit**.
- **2026-10-29 (închiderea sesiunii)** — Toată sesiunea, de la `cee1bfb` la `85e49c6`: 9
  commit-uri, **424 → 435 de teste**, reluarea harness-ului neschimbată (110 din 110), totul împins
  și publicat, cu testele și publicarea trecute pe GitHub la fiecare push. **Decizii ale lui Edi**:
  primul val din raport, nivelul abandonat nu se salvează, 6/9 nu e maj7, „numește-l”, BUG-03 pe
  textul de ajutor, BUG-04 sub observație, BUG-06 și JAZZ-01 respinse, comutatorul de sunet pornit
  pentru o clapă nouă, triada citită iar ca jazz, Bb pe C major rămâne greșit. **Decizii ale lui
  Claude, acceptate**: un comutator în loc de meniu, ținut minte pe clapă după nume; numele unui
  acord încercat doar pe fundamentala cerută. **Rămas deschis**: Gm7 pe Gm și comutatorul de sunet
  pe Genos; valurile 3 și 4 din raport. **Următorul pas**: Edi încearcă pe Genos lista din
  `docs/session-log/2026-10-29-1207.md` și postează reel-ul.
- **2026-10-29 (P2, specificația raportului de comping)** — Edi a cerut trecerea în P2. Claude a
  semnalat că poarta P1 n-a pornit (reel-ul nepostat); Edi: postează reel-ul, iar între timp se scrie
  specificația, primul punct din P2, care e document, nu cod. Scrisă și **aprobată** în aceeași
  sesiune: `docs/spec-comping.md`. **Decizii ale lui Edi**: două mâini cu basul din aplicație, fără
  melodie; sus până la G5, jos limitele de interval, centrul F3–G4; varietatea pe patru axe (tipuri,
  densitate, linia de sus, ritm); fără anticipare în mijlocul măsurii; swing în triolet implicit,
  drept ca setare; raportul apare întâi în Laborator. **Decizii ale lui Claude, acceptate**: intrarea
  e banda sesiunii, nu captura de 300 ms (atacuri grupate la 50 ms); precizia bate acoperirea;
  calibrare pe 4 chorusuri bune plus unul prost intenționat. Pragurile marcate _propunere_ se mută
  după calibrare. Fără cod, testele neatinse (435). **Următorul pas**: `src/theory/comping.js` și
  segmentarea bandei, testul întâi.
- **2026-10-29 (P2, motorul raportului de comping)** — Testele întâi (`19b5afc`), apoi codul:
  `src/ui/attacks.js` taie banda în atacuri (note-on grupate la 50 ms, mișcarea de o notă peste un
  acord ținut, poziția din ceasul metronomului, ultima trecere în timp), iar `src/theory/comping.js`
  scrie raportul în ordinea din spec, cu pragurile într-un tabel de date (`COMPING_LIMITS`).
  **435 → 464 de teste**, reluarea harness-ului neschimbată (110 din 110). **Decizii ale lui
  Claude**, scrise în spec: „curat” e `isClean` din `stars.js`; un atac `stale-chord` nu se mai
  numără și ca notă lipsă; nota greșită se grupează după distanța de la fundamentală. **Găsit pe
  drum**: constatările de timp se măsoară față de click-ul programat, nu de cel auzit, deci
  latența audio le poate face false. Prima rulare, pe sesiunea Genos din 2026-09-19 (un drill),
  a spus „52 ms înainte, ±69 ms”, neconfirmat. Regula: nu se arată până nu se măsoară latența.
  **Următorul pas**: în Laborator, basul cântat singur, swing/drept pe bandă și panoul de raport.
- **2026-10-29 (P2, raportul de comping în Laborator)** — În tab-ul Progression, pe o trecere
  timed: „bass from the app” (numai basul aranjamentului, forma repetată cât pentru 20 de minute,
  oprit curat la Stop) și „Feel” (swing / straight, scris pe bandă în `start`). După Stop, raportul
  trecerii apare sub sumarul chorusului: cel mult trei probleme, punctele tari, restul strâns,
  constatările de timp ascunse. Testele întâi pentru `repeatEvents`, `loopTimes` și
  `presentReport`; **464 → 467 de teste**, reluarea neschimbată (110 din 110). Verificat în
  browser cu `?midi=virtual`: basul pe canalul 3, All Notes Off la Stop, raport corect pe ce s-a
  cântat, consola curată. **Neîncercat pe Genos.** **Următorul pas**: Edi înregistrează pe Genos
  4 chorusuri bune și unul prost intenționat, pe o progresie originală, cu „Save session”; din ele
  se calibrează pragurile.
- **2026-10-29 (publicare)** — Împins `6ef3de0..18df7c8` la cererea lui Edi; testele și publicarea
  trecute pe GitHub. Verificat pe site: `/lab/` servește „bass from the app”, panoul de raport și
  `src/theory/comping.js`.
- **2026-10-30 (confirmări de la Edi, de pe telefon)** — Edi confirmă regula lui Claude: și fără
  ceas, stelele le dă prima încercare (scris în `spec-game.md`). Pe Genos: Gm7 pe Gm iese Clean cu
  „You played Gm7”, iar C7 pe C iese greșit, deci triada citită ca jazz e văzută pe clapă. Cheia
  ElevenLabs e ștearsă din cont; fișierul `Reels/cheie api eleven labs.txt` e încă pe disc
  (ignorat de git). Rămân la Edi: animația, reel-ul, formularul, pianul, „Sound in the app” pe
  Genos și sesiunile de calibrare a raportului de comping.
- **2026-10-30** — La cererea lui Edi, Claude a șters `Reels/cheie api eleven labs.txt` de pe disc.
  Cheia era deja ștearsă din cont; fișierul nu fusese niciodată în repo (`Reels/` e ignorat).
- **2026-10-30 (interfața nouă: trei uși)** — Edi a spus că interfața e „prea basic” și greu de
  înțeles pentru cineva nou. Claude a trecut prin joc ca un vizitator nou pe telefon, a desenat
  propunerea pe claude.ai (9 ecrane de telefon, apoi 5 de desktop, la cererea lui Edi) și Edi a
  aprobat-o: „sunt de acord cu interfața, hai să o integrăm”. Regulile sunt în `docs/spec-ui.md`.
  În shell: navigare cu trei uși (Play / Practice / Learn), jos pe telefon, în stânga pe desktop;
  ecranul Play cu un singur pas evident, challenge-ul, Review-ul doar când are ceva și drumul
  dedesubt; Practice cu „Reia ultima” și trei feluri de exercițiu; Settings cu sunetul clapei,
  limba, Laboratorul și formularul; prima vizită în trei pași; nivelul fără navigare, cu
  „Arată notele” și fără Play/Clear cât e conectată o clapă; Rezultatul cu „Ce urmează”
  (exersează punctul slab, cum se construiește, a treia stea în timp). Stelele și regulile nu s-au
  schimbat. **Decizii ale lui Claude**, scrise în spec: „Arată notele” scrie notele, nu colorează
  clape; butonul de timed apare în nivel doar de la a doua stea. `tools/cold-start.mjs` urmează
  acum prima vizită nouă (356 ms până la primul buton, 826 ms până la verdict, local). 467 de
  teste, `npm run check` curat. Verificat în browser la 375 px și 1280 px, în engleză și română.
  **Neîncercat pe Genos**: mai ales dispariția butoanelor cu clapa conectată.
- **2026-10-30 (publicare)** — Împins `de51c00..0713104` la cererea lui Edi („Da, împinge”);
  testele și publicarea trecute pe GitHub. Verificat pe site: pachetul servit e cel construit
  local (`index-YyD3l25I.js`, cache `sidekeys-7adeaa427d80`) și conține prima vizită, Exersează
  și Setările, în engleză și română.
- **2026-10-30 (verdictul cu mișcare și sunet)** — Edi a cerut un verdict care să se simtă: o
  animație, un sunet și un cuvânt de laudă când acordul e corect, plus o animație și un sunet când
  e greșit. Claude a făcut o pagină cu trei variante pentru fiecare
  (`Claude outputs/verdict-fx/`, necommisă), cu clapa și pianul jocului, iar Edi a ales **R3
  (Sparks)** cu **W1 (Shake)**. Varianta corectă aduce scântei din clapele cântate, un cuvânt de
  laudă care nu se repetă la rând (`src/game/praise.js`, 8 cuvinte în EN și RO) și două bătăi
  de marimba pe fundamentala și cvinta acordului cerut, din octava 5 (`src/audio/verdict.js`,
  `chimeNotes` testat). Varianta greșită aduce un tremurat mai larg pe clapă și pe rândul
  verdictului, plus un „tuc” grav, fără înălțime. **Decizii ale lui Claude**: sunetele se opresc
  din Setări (pornite implicit), iar cuvintele românești sunt alese de Claude și încă necitite de
  Edi. 474 de teste, `npm run check` și build curate. Verificat în browser cu literele: C pe C dă
  12 scântei, „Minunat” și frecvențele Do5/Sol5; C–C#–G pe F dă tremuratul și 150 Hz. Cu sunetul
  oprit nu se aude nimic. Sunetul n-a fost ascultat de Claude, doar măsurat. **Neîncercat pe
  Genos.** Neîmpins.
- **2026-10-30 (verdictul, pe Genos)** — Edi l-a încercat pe clapă: „e bine”, dar pe metronom
  sunetul încurcă, atât la progresii, cât și la comping-ul cu bas. Acum, cât merge metronomul, nu
  se aude nimic; mișcarea și cuvântul rămân. Laboratorul n-avea sunetele astea, deci nu s-a
  schimbat nimic acolo; Gig Mode-ul care va veni merge pe metronom, deci regula îl acoperă.
  Verificat în browser: fără ceas se aude „tuc”-ul de 150 Hz; pe ceas, „Clean · Bravo” și
  tremuratul apar fără niciun sunet. Neîmpins.
- **2026-10-30 (publicare)** — Împins `cf98a7b..04cada7` la cererea lui Edi („Da, împinge”);
  testele și publicarea trecute pe GitHub. Verificat pe site: pachetul servit e cel construit
  local (`index-Bzm-cKFl.js`, cache `sidekeys-aadc32f86afb`) și conține sunetele verdictului,
  comutatorul din Setări și cuvintele de laudă, în engleză și română.
- **2026-10-30 (turul de utilizator și de developer)** — Edi a cerut ca Claude să joace aplicația
  ca un utilizator nou și ca un developer și să spună tot ce se poate îmbunătăți. Claude a jucat
  local, pe profil gol, la 1024 și 375 px, în EN și RO, cu clapa de ecran, literele și o clapă MIDI
  simulată, și a citit codul ecranelor: **37 de probleme**, fiecare cu locul din cod și rezolvarea
  propusă, în `docs/review-2026-10-30.md` (cerut de Edi ca fișier). Cele mai mari: nivelele
  „twelve keys” și Recapitularea nu ajung niciodată în partea cu diezi (#1), „Continuă” te ține pe
  un nivel până la a treia stea (#11), nivelele au mereu aceeași ordine (#12), claviatura sare 59 px
  pe telefon între verdicte (#3). **Valul 1, fără decizii** (Edi: „Da, începe”): după un clic pe un
  buton literele nu mai cântau și Space apăsa butonul (#2); „Once more” după timed rămâne pe ceas
  (#17); ziua se schimbă la miezul nopții într-o aplicație lăsată deschisă (#5); grila provocării
  pe un rând și ecranul Play pe o coloană sub 1100 px (#6, #34); numele clapei întreg în meniu (#7);
  textele care spuneau altceva decât se întâmpla (#8, #9, #35); verdictul ultimului acord stă o
  secundă înainte de Rezultat (#4); în Training un acord nu revine mai devreme de trei (#20, test
  întâi). Găsit pe drum și reparat: o notă singură rămânea gri pe clapă (#38). **Decizie a lui
  Claude**: #33 nu se face (ar bloca alegerea „întâi forma”). 474 → **475 de teste**,
  `npm run check` și build curate; fiecare reparație verificată în browser. **Neîmpins, neîncercat
  pe Genos.** **Rămân la Edi**: alegerea „Practice / Practise” (#8) și deciziile din valurile
  următoare, în ordinea din fișier (1, 11, 12, apoi designul).
- **2026-10-30 (#1: toate tonalitățile)** — Edi a ales rotirea („Da, rotirea (a)”). Un nivel tăiat
  de `count` ia acum o tură de tonalități, fiecare cu calitatea următoare, apoi încă una decalată
  (`across` în `path.js`); întreg, merge ca înainte, tonalitate cu tonalitate. Toate cele nouă
  nivele „twelve keys” tăiate și Recapitularea ajung în cele 12 tonalități, cu calitățile egal
  împărțite și fără aceeași fundamentală de două ori la rând. Test întâi; testul Recapitulării,
  care fixa vechea ordine (Cm7b5, C7, Fm7b5, F7), s-a rescris cu acordul lui Edi. Nivelele
  întregi (cele pe șase tonalități) și provocarea zilei nu s-au schimbat. 475 → **476 de teste**.
  Regula, în `spec-game.md`. Neîmpins.
- **2026-10-31 (#11: două stele ajung)** — Edi a ales (a), „Da, după două”. „Continue the path”
  caută acum primul nivel deschis cu mai puțin de două stele, de la ultimul jucat; abia când toate
  au două, pe primul fără a treia. Motivul: a treia cere o trecere în timp la 120 bpm, iar un
  începător primea la nesfârșit același nivel. Test întâi; testul vechi („two stars still has one
  to get”), care spunea exact opusul deciziei, s-a rescris cu acordul lui Edi. Textul „a treia
  stea e pe ceas” din Play apare în continuare, dar doar când tot drumul are două stele. Tot
  476 de teste. Regula, în `spec-game.md`. Neîmpins.
- **2026-10-31 (#12: altă ordine la fiecare trecere)** — Edi a ales (a), „Da, la fiecare”.
  `asksFor(level, { random })` trage ordinea din nou; jocul îi dă `Math.random` la intrarea în
  nivel, la „Once more” și la pornirea pe ceas (`level.svelte.ts` reface și sesiunea, ca măsurile
  să cadă pe noua ordine). Acordurile rămân aceleași; o progresie se mută întreagă, deci la ii–V–I
  se amestecă doar tonalitățile. Nicio fundamentală de două ori la rând, nici la granița dintre
  două progresii (Cmaj7 apoi Cm7). **Decizie a lui Claude**: generator în loc de `seed` (forma lui
  `drawDrill`), iar fără el ordinea rămâne cea scrisă, deci testele vechi n-au fost atinse.
  Provocarea zilei nu se amestecă. Test întâi; 476 → **477 de teste**, `npm run check` și build
  curate. Văzut în browser: trei treceri prin „Triade majore”, trei ordini, iar pe ceas acordul de
  pe ecran și cel următor urmează noua ordine. Neîmpins, neîncercat pe Genos.
- **2026-10-31 (reel-ul pe interfața nouă)** — Edi a cerut un clip nou, pentru că reel-ul din
  2026-10-28 arăta interfața veche. Claude a propus un text nou (cârlig „Bet you can't play this
  chord clean on the first try”, clapa de ecran, Practice / Learn, challenge-ul zilei); **Edi a
  ales să rămână vocea veche**, deci textul, timpii și sunetul sunt cei din 2026-10-28 și nu s-a
  generat nimic la ElevenLabs. S-au refăcut imaginile, toate de pe site-ul **publicat**: prima
  vizită (Welcome → „A MIDI keyboard” → „Where do you start?”), antetul cu clapa conectată, un
  montaj prin cele trei uși cu ușa activă încercuită, drumul până la ii–V–I, iar verdictul e
  acum **filmat**, nu fotografiat: scânteile și „Neat!” pe Dm7 și G7, tremuratul și tasta roșie pe
  C7. **Cum**: `capture.mjs` face două treceri în browsere noi; a doua filmează doar partea de sus
  a ecranului (acordul, verdictul, clapa), cu capturi una după alta (~12 pe secundă), fiecare cu
  ora ei, iar `reel.html` arată la fiecare moment ultimul cadru luat până atunci. Timpul virtual
  (30 fps exacte) s-a încercat și a picat: o captură se blochează cât timpul e oprit; screencast-ul
  dă doar cadre de 540 px. Un clinchet discret ține locul marimbei jocului pe cele două acorduri
  corecte. Versiunea veche stă în `Reels/old-2026-10-28/` (ignorat de git). **Observat în
  treacăt**: pe C7 cântat E-A-B-D, jocul scrie „You played C6/9”, deși B nu e în C6/9; se vede în
  reel la „The note you missed”.
- **2026-11-01 (#13: 80 pe clapa de ecran)** — Edi a ales (a), „Da, 80 pe ecran”. O trecere pe
  ceas merge la 80 când clapa de ecran e cântată cu degetul sau cu mouse-ul (`timedTempo` și
  `SCREEN_TEMPO` în `path.js`); literele și o clapă MIDI păstrează 120. Instrumentul ține minte cum
  au intrat ultimele note (`instrument.input`), iar jocul citește asta când pornește ceasul și
  scrie tempoul trecerii în antet. **Decizie a lui Claude**: până nu s-a cântat nimic, e clapa de
  ecran, deci 80; Training păstrează tempoul ales de jucător. Test întâi; 477 → **478 de teste**,
  `npm run check` curat. Văzut în browser: fără note 80, după litere 120, după un clic pe o clapă
  80. Neîmpins, neîncercat pe Genos.
- **2026-11-01 (#14: ce cere a treia stea)** — Edi a aprobat formularea („Da, așa”). Pe Play:
  „the third star: on the clock, each voice moving 1.25 semitones or less” / „a treia stea: pe
  ceas, cu fiecare voce mișcată cel mult 1,25 semitonuri”; în Rezultat, după tempo: „Each voice
  moves … semitones or less.” / „Fiecare voce se mișcă cel mult … semitonuri.” **Decizie a lui
  Claude**: cifra vine din pragul nivelului (`thresholdFor`), nu e scrisă de mână: 1,5 pe un drill,
  1,25 pe ii–V–I. Văzut în browser pe Play, în ambele limbi; cardul din Rezultat apare doar după o
  trecere liberă de exact două stele și nu l-am adus pe ecran. 478 de teste, `npm run check`
  curat. Neîmpins.
- **2026-11-01 (#15: treptele de jazz din provocare)** — Edi a ales (a). Pe ultimele patru trepte
  ale provocării (`JAZZ_FROM` = 6 în `challenge.js`, calculat din `RUNGS`), jocul scrie „The last
  four are jazz shapes: skip them if they are not yours yet.” / „Ultimele patru sunt forme de jazz:
  sari peste ele dacă nu sunt încă ale tale.” Pe ecran, un pătrățel sărit e gri (⬜ la opacitate
  0,35), pe Play și în Rezultat. **Decizie a lui Claude**: textul partajat păstrează ⬜, fiindcă nu
  există emoji pătrat gri; rândul stă pe toate cele patru trepte, nu doar pe prima. Test întâi;
  478 → **479 de teste**, `npm run check` curat. Văzut în browser: rândul apare de la treapta 7,
  grila are zece pătrățele gri. Neîmpins.
- **2026-11-01 (#16: timpul pe ecran și măsura fără răspuns)** — Edi a aprobat („Da, așa”). Pe ceas,
  sub acord stau punctele timpilor (timpul 1 mai mare, numărătoarea mai stinsă), iar o măsură
  trecută fără niciun voicing scrie „C — fără răspuns” / „C — no answer”, în gri, fără sunet.
  Totul în `Game.svelte`, peste `level.index` și `level.at`. **Găsit la probă**: sub mesaj rămâneau
  notele verdictului de dinainte (Eb = Eb · G · Bb); acum mesajul golește verdictul vechi. **Capcană
  evitată**: un voicing anticipat răspunde măsurii următoare înainte să înceapă, deci se uită măsura
  care s-a încheiat, nu cea care începe. Văzut în browser, la 80 și la 120. Tot 479 de teste (nicio
  logică nouă în `src/`), `npm run check` curat. Neîmpins.
- **2026-11-02 (#18, textul: recordul rămâne)** — Edi a spus „Da, ambele”. Când o trecere are mai
  puține stele decât recordul nivelului, Rezultatul scrie sub titlu „Your best stays ★★” /
  „Recordul tău rămâne ★★”. `Game.svelte` ține recordul de dinaintea trecerii (`before`), fiindcă
  `best` îl conține deja pe al ei după ce trecerea e salvată. Provocarea zilei nu-l arată: acolo
  contează prima trecere a zilei, cu regula ei. Văzut în browser (Triade majore, două stele, o
  trecere fără niciun acord: „Încă nu” și „Recordul tău rămâne ★★”, recordul salvat tot 2). Tot
  479 de teste, `npm run check` curat. Animația stelelor urmează, ca pagină cu variante. Neîmpins.
- **2026-11-02 (reel-ul: clinchetul ascuțit scos)** — Edi a spus întâi „E bun așa”, apoi a auzit
  un sunet „super ascuțit”, „deranjant pentru ureche”, la „It asks for a chord” și pe cele trei
  stele. **Cauza, măsurată**: `Reels/audio/chime.mp3` are aproape toată energia peste 8 kHz (un
  ping la 9,5 kHz), iar reel-ul îl mai și urca: pe Dm7 ajungea la 14 kHz, pe stele la 9,5–12 kHz.
  Clinchetul era și în reel-ul din 2026-10-28, pe stele. **Acum**: `render.mjs` construiește
  bătaia de marimba a jocului, la fel ca `src/audio/verdict.js` (fundamentala, al patrulea
  parțial, un clic de zgomot sub 3 kHz), ca WAV; pe Dm7 și G7 sună fundamentala și cvinta din
  octava 5, ca în joc, iar stelele urcă pe Bb – D – F/Bb, tonalitatea muzicii de dedesubt.
  Energia peste 8 kHz: 24% → 0,4% pe Dm7, 66% → 1% pe stele. Doar sunetul s-a remixat
  (`node Reels/render.mjs mux`), imaginile sunt aceleași; copia web e refăcută (6,0 MB).
  Neauzit de Claude: verificat numai prin spectru și loudness (−16,3 LUFS). **Edi, după ce l-a
  ascultat: „E bine acum”** — reel-ul nou e aprobat.
- **2026-11-02 (reel-ul nou în README)** — La cererea lui Edi, prin Chrome-ul lui (extensia a
  trebuit întâi conectată), clipul de 6 MB e încărcat în editorul web al README-ului și commis
  direct pe `main` din GitHub: `14526fc`, „docs: the README reel shows the new interface”, doar
  linia link-ului (`b52b84ad…` → `c3760400…`). **Capcană găsită**: o primă încărcare, lăsată
  nesalvată, dădea 404 unui vizitator nelogat; un clip devine public abia când editorul GitHub
  salvează textul care îl folosește. De aceea commit-ul s-a făcut din web, nu din local, cu
  acordul lui Edi. Verificat după: un vizitator nelogat primește `video/mp4` de 5.981.608 octeți.
  **Rămâne**: `main` local are 27 de commit-uri neîmpinse și îi lipsește `14526fc`, deci
  următorul push cere întâi `git pull --rebase` (fără conflicte: README-ul nu e atins local).
- **2026-11-02 (#18, animația stelelor)** — Edi a ales **S1 Sparks** dintre trei variante (pagina
  din `Claude outputs/stars-fx/`, în afara repo-ului). În Rezultat, stelele trecerii se umplu una
  câte una (prima la 250 ms, apoi la 300 ms una de alta), fiecare cu un „pop”, șase scântei albe și
  o bătaie de marimba urcând C5–E5–G5 (`starNote` în `src/audio/verdict.js`). La un record nou,
  după ultima stea apare „New best” / „Record nou”, cu un clopoțel C6 + G6 (`bestNotes`). Zero
  stele: nicio mișcare, niciun sunet. Provocarea zilei nu primește „Record nou”. Sunetele urmează
  comutatorul „Sunetele verdictului” din Setări; „reduce motion” oprește pop-ul și scânteile.
  **Decizie a lui Claude**: notele nu vin din acordul nivelului (Rezultatul n-are unul), ci din C
  major, în octava bătăii de la verdict. Test întâi: 479 → **481 de teste**, `npm run check`
  curat. Văzut în browser: două stele la circa 300 ms una de alta, „Record nou” după ele; o
  trecere egală cu recordul nu arată nimic în plus. **Neauzit**: sunetul e probat doar prin lipsa
  erorilor. Neîmpins.
- **2026-11-02 (#19: „Arată notele” ține tot nivelul)** — Edi a ales (a). Odată apăsat, „Show the
  notes” / „Arată notele” rămâne aprins până la sfârșitul nivelului, nu se mai stinge la fiecare
  acord; nivelul următor pornește iar cu notele ascunse (ecranul se remontează). **Decizie a lui
  Claude**: cât e aprins, butonul scrie „Hide the notes” / „Ascunde notele”, fiindcă acum e un
  comutator care ține. Văzut în browser: notele au urmat C, Bb, G, iar butonul le-a ascuns. Tot
  481 de teste (nicio logică nouă în `src/`), `npm run check` curat. Neîmpins.
- **2026-11-02 (#22: „Check” în loc de „Play”)** — Edi a ales „Check”. În engleză, butonul care
  trimite clapele armate scrie „Check [Enter]”, iar cele patru texte care îl numesc („then Play.”)
  și rândul de ajutor („Enter to check”) spun la fel. „Play” rămâne ușa, „Continue” și „Play it on
  the clock”. Româna rămâne „Cântă”: acolo nu se suprapunea cu nimic. Văzut în browser, în
  engleză. Tot 481 de teste. Neîmpins.
- **2026-11-02 (#25: clapa armată nu mai e albastră)** — Edi a ales (a). O clapă armată nu mai
  primește umplere: poartă un contur gros în interiorul ei și un punct, închise la culoare pe o
  clapă albă, albe pe una neagră (`--armed` e acum `#0a0b0c`). Umplerea rămâne doar a verdictului,
  deci albastrul înseamnă iar numai „tensiune”. **Decizie a lui Claude**: marcajul e desenat de
  `src/ui/keyboard.js` ca element separat, în interiorul clapei, fiindcă un contur gros pe clapa
  însăși ar fi fost acoperit pe jumătate de vecine; e comun jocului și Laboratorului (`styles.css`
  are aceleași reguli). Văzut în browser, în joc și în Laborator: marcajul apare la click, iar după
  verdict nu rămâne niciunul. Tot 481 de teste, `npm run check` curat. Neîmpins.
- **2026-11-02 (#26: × și ! pe clapă)** — Edi a ales „mereu”. O clapă judecată greșită poartă un
  ×, una de evitat un !, desenate de `src/ui/keyboard.js` în locul punctului clapei armate (alb pe
  roșu, închis pe chihlimbar), ca verdictul să se citească fără să deosebești roșul de verde.
  Celelalte roluri nu au semn; nota lipsă își păstrează umplerea care respiră. Și în Laborator.
  `keyGlyph` e testată în Node (două teste noi, 483). Văzut în browser: ! pe nota de evitat, apoi ×
  pe nota greșită la acordul următor, iar semnul vechi a dispărut. Neîmpins.
- **2026-11-02 (#27: acordul judecat deschide rândul verdictului)** — Edi a cerut întâi o
  comparație între (a) și (b) (pagina e în `Claude outputs/verdict-line/`, în afara repo-ului),
  apoi a ales (a). Rândul verdictului începe acum cu acordul judecat, la mărimea verdictului (24 px)
  și în albul textului, urmat de ✓ verde când e corect sau ✗ portocaliu când e greșit: „Eb ✓ Clean
  — root position”, sub G-ul cerut acum. Înainte era un „Eb” mic, gri, monospace, care se citea ca
  verdict pentru acordul de pe ecran. **Decizie a lui Claude**: ✗ la greșeală, pentru simetrie;
  „, anticipated” rămâne mic, lângă acord. Văzut în browser (corect și greșit). Tot 483 de teste,
  `npm run check` curat. Neîmpins.
- **2026-11-02 (#27, a doua oară: verdictul ca o carte)** — După commit-ul cu (a), Edi a ales
  totuși (b). Verdictul e acum o carte: marginea stângă în culoarea verdictului, acordul judecat
  mare (36 px) cu ✓ verde sau ✗ portocaliu, apoi textul. Acordul cântat zboară din litera mare în
  carte, iar la un acord corect cel nou intră din dreapta; cartea de dinainte iese spre stânga, iar
  restul cărții noi apare abia după aceea, ca textele să nu se suprapună. **Decizii ale lui Claude**:
  pe metronom și cu „reduce motion” cartea apare fără nicio mișcare (un acord care zboară la fiecare
  măsură ar trage ochiul de pe următorul); „, anticipated” trece în textul cărții. Văzut în browser
  doar ca stare finală (corect și greșit): panoul era ascuns, deci mișcarea n-a văzut-o nimeni.
  Tot 483 de teste, `npm run check` curat. Neîmpins.
- **2026-11-02 (#28: fără stare tehnică în nivel)** — Edi: „scoate-l”. Sub clapă nu mai apare
  „· piano samples” / „· browser synth”, nici „MIDI in: Digital Keyboard-1” (numele clapei e deja în
  antet și în Setări). Rândul rămâne doar pentru ce folosește jucătorului: cum se cântă pe clapa de
  ecran și avertismentele (nicio intrare MIDI, MIDI refuzat). Cheile `game.piano` și `game.synth`
  au ieșit din ambele dicționare. „Loading the piano…” din propunere nu există: synth-ul răspunde
  din primul click, iar pianul îl înlocuiește în tăcere când s-a încărcat, deci nu era nimic de
  arătat. Văzut în browser fără clapă; cu o clapă reală, neîncercat. Tot 483 de teste. Neîmpins.
- **2026-11-02 (#37: răsturnările în română)** — Edi a ales (a), cu numele lui: în română,
  „root position” e **stare directă**, iar 1st / 2nd / 3rd inversion sunt **răsturnarea 1 / 2 /
  3**. „Clean” rămâne nume de stea, iar lauda rămâne românească. Se schimbă peste tot unde le vede
  jucătorul: verdictul („C/E ✓ Clean — răsturnarea 1”), numele celor două nivele, pagina de teorie
  Răsturnări și glosarul (termenul se găsește acum după numele românești, iar explicația dă și
  numele englezești). Engleza rămâne neschimbată. **Test rescris, cu acordul lui Edi** (decizia lui
  e chiar schimbarea): în `messages.test.js`, „inversions keep their English names in both
  languages” a devenit „English names in English, Romanian names in Romanian”; în
  `glossary.test.js`, căutarea după „1st inversion” a devenit căutare după „răsturnarea 1” și
  „Stare directă”. Același număr de teste, 483. Văzut în browser. Neîmpins.
- **2026-11-02 (turul, împins și publicat)** — La cererea lui Edi („Da, împinge”). Push-ul a fost
  refuzat întâi: pe GitHub era `14526fc` (reel-ul nou în README, făcut de Edi din interfața web),
  pe care local nu-l aveam. L-am adus cu un merge (`bf0871b`), fără să rescriu cele 35 de commit-uri
  locale, apoi am împins. Testele și publicarea au trecut pe GitHub; pachetul servit
  (`index-DIXtds1B.js`, cache `sidekeys-798228e006c3`) e cel construit local și conține
  răsturnările în română, semnele de pe clape, marcajul clapei armate, cartea verdictului și
  „Check”. Nimic din tur n-a fost încercat pe Genos.
- **2026-11-03 (pluginul ECC, doar pe mașina lui Edi)** — Edi a cerut ECC („Everything Claude
  Code”, `affaan-m/ECC`, MIT, v2.2.3) pentru SideKeys. Claude a recomandat doar câteva piese,
  fără hooks, din cauza hook-urilor de pe fiecare apel de unealtă, a defectelor de pe Windows
  nativ și a contextului. **Edi a ales pluginul întreg.** L-am instalat cu CLI-ul inclus în
  aplicație, cu `plugin marketplace add affaan-m/ECC --scope local` și apoi
  `plugin install ecc@ecc --scope local`. Pluginul stă în `.claude/settings.local.json`, ignorat
  de git, deci nu ajunge în repo-ul public și nici în alte proiecte. Conține 412 skill-uri, 71 de
  agenți, hooks pe 8 evenimente și un server MCP (`chrome-devtools`). Hook-urile sunt pornite, pe
  profilul `standard`, adică valorile implicite. **Costul, după `claude plugin details`: ~33.800 de
  tokeni în plus la fiecare sesiune.** Pluginul intră în vigoare de la sesiunea următoare, iar
  nimic din ECC n-a rulat încă. Cum se opresc hook-urile stă în `CLAUDE.md`, la „Cioburi”.
- **2026-11-04 (analiza cu ECC)** — Edi a cerut „analizează sidekeys cu ECC” și a respins
  întrebarea cu meniu („CONTINU”). Au rulat `harness-audit` (22/39; scriptului din plugin îi lipsea
  `@iarna/toml`, instalat în scratchpad, pluginul neatins), AgentShield 1.6.0 (B, 75/100, numai pe
  configurația agentului) și trei agenți ECC care doar citesc: `security-reviewer`,
  `typescript-reviewer`, `silent-failure-hunter`. `npm run check` curat, 483 de teste verzi.
  **Confirmate în cod, de reparat**: (1) `openPage` din `app/sw.js` pune în cache orice răspuns,
  deci un 404 de la Pages (nu există `404.html`) ia locul jocului offline; (2) `skip()` din
  `level.svelte.ts` scrie peste o încercare greșită una goală, iar `outcomesFor` și `weakness` sar
  peste `analysis: null`, deci greșeala nu mai ajunge în Review; (3) `tools/quiet-report.mjs` nu
  citește codul de ieșire și nici `# fail`, spre deosebire de `guard.mjs`; (4) `loadSound` nu mai
  încearcă pianul după un eșec, iar `loadPiano` nu spune de ce a eșuat. **Plauzibile, de văzut pe
  Genos**: o clapă scoasă din priză rămâne „conectată” (`showDevices` nu se uită la `state`), iar
  notele ținute atunci rămân agățate, posibil BUG-04. **Doar dacă Worker-ul s-ar publica**:
  primește `system` de la apelant, deci e un proxy Opus general, iar `ALLOWED_ORIGINS` are
  `localhost:3000`. **Fals pozitive**: „Eval Coverage 0” și „Memory 0” (scriptul caută `evals/`,
  `tests/`, `.claude/memory.md`), AgentShield pe `git push --force` (e interdicția din
  `CLAUDE.md`) și cele 11 „prompt defenses” cerute lui `CLAUDE.md`. `npm audit`: nimic în
  producție; 4 high numai în `wrangler`, unealta de dev din `worker/`. Nimic reparat, nimic commis.
- **2026-11-04 (reparațiile din analiza ECC)** — Edi: „Da, în ordine”. Trei commit-uri, neîmpinse.
  `0a12eb7`: `openPage` păstrează drept joc doar pagina de la `./` sau `./index.html`, întreagă și
  neredirecționată. Pe drum s-a găsit și `/lab` fără bară, pe care Pages îl redirecționează spre
  banc, care ar fi intrat în cache tot drept joc. Testul rulează worker-ul construit în `node:vm`, cu
  `fetch` și cache false. `8d57afb`: `skip()` trece prin `counts`, deci o greșeală urmată de Skip
  rămâne. Văzut în browser: C-E-G pe G, apoi Space, iar Rezultatul spune „missing the 3, once”, cu
  triada majoră în Review pe 2026-11-05. Shell-ul n-are teste în Node; regula e cea testată din
  `stars.js`. `ea07220`: `loadPiano` scrie motivul în consolă, iar shell-ul reîncearcă pianul la
  ecranul următor, de cel mult trei ori. Văzut în browser: 17 înregistrări picate la primul nivel,
  17 sosite la al doilea. **`quiet-report.mjs` nu s-a schimbat**: o sondă cu patru rulări ciudate
  (fișier gol, ieșire 1 după un test verde, proces omorât, test agățat) a arătat că runner-ul scrie
  mereu un `not ok` pe care raportorul îl citește, iar agățarea o prinde timeout-ul. 483 → **487
  de teste**, `npm run check` curat. Precizarea despre Skip e în `spec-game.md`. **Decizia lui
  Claude, pe care Edi o poate răsturna**: trei încercări pentru pian. **Decizia lui Edi**: un acord
  sărit fără nicio încercare nu intră în Review („Nu, rămâne așa”), la fel ca în Training și ca o
  măsură necântată pe ceas; scrisă în `spec-game.md`. **Împins și publicat** la cererea lui Edi
  („Da, împinge”), `bd86883..f1e9fda`. Nu a fost nevoie de `git pull --rebase`: `14526fc` era deja
  în `main` prin merge-ul `bf0871b`, deci nota din `CLAUDE.md` era depășită (corectată). Pe
  GitHub, `tests` și `pages` au trecut; pachetul servit (`index-DdLdYzXb.js`, cache
  `sidekeys-180fa39b877e`) e cel construit local, cu `isShell` în `sw.js`. `gh` nu e instalat în
  sesiune; rulările s-au citit din API-ul public al GitHub-ului. Neîncercat pe Genos.
- **2026-12-07 (interfața nouă pe Genos)** — Claude i-a dat lui Edi o listă de opt verificări pe
  sidekeys.app: cele trei uși, nivelul fără Play și Clear cu clapa conectată, „Sound in the app” în
  Settings, cartea verdictului și zborul acordului, stelele care se umplu cu sunet, × și ! pe clape,
  răsturnările în română și rândul de sub clapă, plus clapa scoasă din priză în timpul unui nivel.
  Edi: „toate sunt bune”. Nicio problemă găsită, deci niciun test nou. Doar documentație:
  `CLAUDE.md` mută punctele din „Ce așteaptă pe Edi” la „Verificat pe hardware”. Rămâne de
  încercat doar un controller fără sunete; Edi: „merge, am testat în trecut”, deci punctul s-a închis.
- **2026-12-07 → 2026-12-18 (funcțiile de retenție)** — Edi a aprobat pe 2026-12-07 toate ideile de
  retenție, după un demo (regula lui: demo întâi, publicare după). Pe un branch, cu testele întâi:
  Chord Rush (`rush.js`), Ghicește (`ear.js`), Smooth Operator (`smooth.js`), rândul „Jocuri rapide”
  pe Play (Edi, 2026-12-08: pe Play, nu în Practice), combo vizual în nivele (stelele nu se
  schimbă), pagina Progres (`mastery.js`: tabla pe tonalitate și calitate, o înghețare a seriei la
  7 zile, cel mult două, export/import/reset), ghost-ul pe plăcuța lui Rush. Pe 2026-12-18 Edi a
  cerut integrarea în aplicație: s-a adăugat ce lipsea, **adresele ecranelor** (review #29,
  `route.js`, regulile în `spec-ui.md`), verificate în Chromium: Back dintr-un nivel la Play, al
  doilea Back iese din aplicație, link direct și refresh pe o lecție, link spre un nivel blocat
  duce la Play. `main` adus în branch (doar documentație). 532 → **539 de teste**, `npm run check`
  curat, build-ul trece. **Decizie a lui Claude, pe care Edi o poate răsturna**: un link spre un
  nivel încă blocat nu-l deschide. **Rămas deschis**: contorul de vizite (serviciul neales).
  Deschis ca PR, **nepublicat**: merge-ul pe `main` publică. Neîncercat pe Genos.
