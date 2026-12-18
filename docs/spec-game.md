# SideKeys — spec-game.md

Stelele: ce înseamnă un rezultat bun la un exercițiu, cu praguri măsurate, nu presupuse.
Scris și aprobat pe 2026-10-11 (decizia deschisă 3 din [DIRECTION.md](DIRECTION.md), acum
închisă). Pragurile de mai jos sunt măsurate; metoda e în secțiunea de praguri, ca să poată fi
refăcută când se adaugă o progresie.

Regula de scop: aici nu intră nimic despre cum arată ecranul. Formula stă în `theory/` sau
alături, ca să ruleze la fel în browser, în teste și (când va exista clasament) pe server.

## Cele trei stele

Fiecare stea adaugă **o singură idee**, iar fiecare se calculează din ce întoarce deja
`analyzeVoicing`. Un exercițiu („un nivel") e o trecere cu N acorduri cerute; stelele se dau pe
trecere, nu pe acord.

| Stea | Nume (UI) | Ce cere | Din ce se calculează |
|---|---|---|---|
| ★ | **Right** | ≥ **60%** dintre acorduri sunt *corecte* | `missing` și `wrong` goale |
| ★★ | **Clean** | ≥ **80%** dintre acorduri sunt *curate* | niciun mesaj `level: 'warning'` |
| ★★★ | **Smooth** | mod **timed** obligatoriu, plus mișcare medie pe voce sub pragul progresiei | `compareVoicings().averageMove` |

Sub 60% corecte: nicio stea, nivelul nu e trecut.

### ★ Right — „ai cântat acordul cerut"

Un acord e **corect** când are toate notele pe care acordul le cere și n-are nicio notă din
afara lui:

```js
const right = analysis.missing.length === 0 && analysis.wrong.length === 0;
```

Notele de evitat, registrul mâlos și dublările **nu** strică steaua asta — ele sunt ce adaugă
steaua a doua. Pragul de 60% e decizia lui Edi (2026-10-11): o primă stea trebuie să fie
accesibilă unui începător care încă greșește o treime din acorduri, altfel nimeni nu trece de
primul nivel.

### ★★ Clean — „fără nimic de reproșat"

```js
const clean = analysis.messages.every(m => m.level !== 'warning');
```

Analizorul a decis deja ce e reproș și ce e observație, iar steaua se sprijină pe asta fără să
inventeze o a doua listă: **avertismente** sunt `missing`, `wrong`, `avoid` și `muddy`;
**informative** sunt `rootless`, `caution`, `doubling` și `type`. Deci **o dublare nu strică
Clean** — nici nu trebuia, un bas dublat la octavă e muzică normală cu două mâini. `caution`
(o tensiune permisă dar sensibilă pe acordul ăla) la fel: rămâne observație.

Clean ⊂ Right: dacă n-ai avertismente, n-ai nici note lipsă, nici note greșite. Deci a doua stea
o implică pe prima, și nu trebuie verificate amândouă.

**Pragul de 80%** a fost propunerea mea, aprobată de Edi pe 2026-10-11: 100% curat pe 12 acorduri
e aspru pentru un nivel de mijloc — o singură notă de evitat ar șterge steaua — iar 80% lasă două
scăpări din zece.

### Ce mai poate cere un nivel

Pe lângă acord, un nivel poate cere **o textură**: `texture: 'shell'`, `'rootless-A'`, `'drop-2'`,
`'quartal'` — sau o listă, când „forma A sau forma B" e același exercițiu. Verificarea nu e un
verdict separat, e **parte din Right**: notele corecte în forma greșită nu trec nivelul, iar
ecranul o spune cu propriile cuvinte („Right notes, wrong shape — that is Close position"),
pentru că e singurul eșec fără avertisment în spatele lui — analizorul a fost întrebat despre
acord, nu despre exercițiu. O listă goală nu cere nimic, ca un nivel cu date incomplete să fie
lax, nu imposibil.

Textura nu intră în analizor, fiindcă nu e o proprietate a acordului: `analyzeVoicing` raportează
`voicing.type`, iar `isRight(analysis, { texture })` din `stars.js` compară. Basul de slash e
invers — **acolo** e o proprietate a acordului, deci stă în analizor
([spec-analyzer.md](spec-analyzer.md), punctul 1b).

**Forma cerută călătorește cu cererea, nu cu nivelul** (2026-10-11, cerut de challenge-ul zilei).
`asksFor(level)` întoarce `{ symbol, texture }` pentru fiecare acord, iar `scoreRun` citește
textura cererii și cade pe cea a trecerii doar când cererea nu are una. Un nivel cere o formă
de la cap la coadă, deci pentru el nu se schimbă nimic; challenge-ul e o **rampă**, unde forma
cerută diferă de la o treaptă la alta, și fără asta nu se putea exprima. Consecința se vede și
în verdictul de pe ecran: ce s-a cerut e al treptei care a fost **răspunsă**, care în timed, la
o anticipare, nu e treapta de pe ecran.

**Un nivel trebuie să fie jucabil, nu doar parsabil.** Un test merge prin fiecare cerere a
fiecărui nivel cu textură și verifică, prin `suggestVoicings`, că există măcar un voicing fără
avertismente de forma cerută. Oracolul e conservator: o textură pe care un om ar putea-o cânta
dar generatorul n-o construiește ține nivelul afară din drum. Mai bine așa decât un nivel pe care
nimeni nu-l poate trece. Ce taie oracolul, re-măsurat pe 2026-10-12: **shell** nu există pe
m7b5 și dim7; **quartal** nu există pe m7b5, dim7, m6 și mMaj7 (pe dominantă există din
2026-10-12, vezi `spec-analyzer.md`); **rootless A** lipsește pe Abm7b5, o margine de registru.
Nicio formă nu există pe triadele majore și minore, care își cer toate trei notele.

**Tempoul**: 120 bpm, un acord pe măsură — două secunde ca să-l auzi, să-l găsești și să-l cânți
(decizie Edi, 2026-10-11). **Pe clapa de ecran cântată cu degetul sau cu mouse-ul, ceasul merge
la 80** (`SCREEN_TEMPO`, `timedTempo` în `path.js`; Edi, 2026-11-01, review #13): trei-patru
atingeri plus „Play” nu încap în două secunde, deci la 120 a treia stea era doar pentru MIDI.
Literele sunt un pian și păstrează 120, ca o clapă MIDI. Ce decide e felul în care au intrat
ultimele note (`instrument.input`), citit când pornește ceasul; până nu s-a cântat nimic, e
clapa de ecran, deci 80. Un nivel mai lent de atât își păstrează tempoul, iar Training
păstrează tempoul ales de jucător. Steaua câștigată la 80 e aceeași stea.

### ★★★ Smooth — „legat, la tempo"

Trei condiții, toate obligatorii:

1. **Modul timed.** Fără metronom nu se dă a treia stea, oricât de curat ai cânta. (Decizie Edi,
   2026-10-11.)
2. **Clean la același prag** ca steaua a doua.
3. **Mișcarea medie pe voce** peste toată trecerea, sub pragul progresiei din tabelul de mai jos.

```js
// media lui averageMove pe schimbările de acord, nu pe acorduri:
// un acord repetat (| Cmaj7 | % |) nu e o schimbare și nu intră în medie.
const smooth = timed && cleanRatio >= CLEAN && meanAverageMove <= threshold(progression);
```

Numele vine din motor, nu din marketing: `compareVoicings` întoarce deja
`rating: 'smooth' | 'ok' | 'jumpy'`, cu `smooth` la **≤ 1,5 semitonuri pe voce**. A treia stea e
chiar pragul pe care codul îl numește așa de la Faza 2.

## Pragurile de mișcare, măsurate

Metoda, reproductibilă: pentru fiecare progresie din `PROGRESSIONS` (în C), se înlănțuie
`suggestVoicings` — la fiecare acord se ia cel mai bun candidat față de voicing-ul anterior, cu
textura păstrată — și se măsoară `averageMove` pe fiecare schimbare. Acordurile repetate nu intră.
Coloana „ales la întâmplare" e mediana aceluiași set de candidați fără avertismente, adică ce
obții dacă joci curat dar nu te gândești deloc la voice leading.

| Progresie | bine condus (semitonuri/voce) | ales la întâmplare | **prag ★★★** |
|---|---|---|---|
| ii–V–I major | 0,75 | 4,00 | **1,25** |
| ii–V–i minor | 1,00 | 5,00 | **1,50** |
| Blues (basic) | 1,00 | 4,13 | **1,50** |
| Jazz blues | 0,90 | 3,65 | **1,50** |
| Rhythm changes (A) | 0,92 | 4,12 | **1,50** |
| Turnaround I–VI–ii–V | 1,25 | 2,92 | **1,75** |
| Coltrane changes | 0,83 | 3,08 | **1,50** |
| Drill (12 acorduri la întâmplare, 40 de rulări) | 0,80 | 4,01 | **1,50** |
| Nivel: ii–V–I în C, F, Bb, Eb (12 cereri) | 0,82 | 4,14 | **1,25** |
| Nivel: ii–V–I în toate cele 12 tonalități | 0,86 | 4,55 | **1,25** |

**Un nivel cu mai multe tonalități păstrează pragul progresiei** (măsurat 2026-10-11, întrebarea
rămasă de la nivele): schimbarea de tonalitate costă ~1,00 semitonuri pe voce, dar pașii dinăuntrul
lui ii–V–I sunt aproape gratis (0,25), deci media abia urcă — 0,82 pe patru tonalități și 0,86 pe
douăsprezece, față de 0,75 într-una singură. Pe douăsprezece tonalități cel mai scump pas urcă la
2,50, dar media rămâne sub prag, ceea ce e exact ce măsoară regula: un salt scump e iertat dacă
restul e strâns.

Ce spun cifrele: **distanța dintre „condus" și „la întâmplare" e de patru ori**, deci pragul nu e
o chestiune de reglaj fin — orice valoare între 1,25 și 2 separă corect. De aceea regula e simplă
și are doar două excepții, amândouă măsurate:

- **1,50 implicit** — exact `smooth` din `voiceLeading.js`, deci nu apare un al doilea prag în cod.
- **1,25 pe ii–V–I major**, fiindcă se leagă aproape gratis (0,75 măsurat): la pragul comun ar fi
  fost steaua cea mai ușoară din joc, pe exercițiul care se repetă cel mai des.
- **1,75 pe turnaround**, fiindcă mișcarea de bas pe terțe costă mai mult (1,25 măsurat, cel mai
  scump din bibliotecă). La 1,50 ar fi fost singura progresie unde steaua cere mai bine decât
  cântă generatorul.

Tabelul e măsurat înainte ca generatorul să construiască dominantul quartal (2026-10-12) și nu a
fost refăcut: un candidat în plus poate doar să micșoreze cifra „bine condus" sau s-o lase cum e,
deci pragurile rămân de partea sigură.

Când se adaugă o progresie nouă în bibliotecă, i se măsoară pragul în același fel și intră în
tabel, ca la tabelul de calități al analizorului.

## Acordul următor, pe ecran (2026-10-12)

Ecranul de joc arată două acorduri: cel cerut, mare, și **cel de după el**, mai mic și estompat,
în dreapta („then F"). E acolo tot timpul — în free play, în timed și în măsura de numărătoare —
și lipsește doar la ultimul acord. Cerut de Edi după prima trecere pe Genos: în timed acordul
apărea pe timpul 1 al măsurii lui, deci nu putea fi cântat pe timpul 1, adică exact ce cere o
trecere în timp. Măsura de numărătoare era și mai rea: cifrele stăteau **în locul** primului
acord, care se vedea abia când trebuia deja cântat. Acum numărătoarea e o cifră mică în rândul
de sub acord, iar primul acord se vede de la primul clic.

- `level.next` (`app/src/game/level.svelte.ts`) e cererea de după cea curentă, sau `null`.
- Forma cerută de acordul următor se scrie lângă el **numai când diferă** de a celui curent: un
  nivel cere o singură formă de la cap la coadă, deci repetată sub fiecare acord ar fi zgomot;
  challenge-ul zilei e o rampă, unde fiecare treaptă poate cere alta.
- Previzualizarea face fereastra de anticipare folosibilă, nu o schimbă: un voicing început în
  ultima jumătate de timp a măsurii e judecat tot pe acordul următor (`docs/spec-capture.md`).
  Unul început **mai devreme** de atât e judecat tot pe acordul curent, dar din 2026-10-13 nu-i
  mai înlocuiește răspunsul (vezi „Primul răspuns rămâne").

## XP — scos (2026-10-12)

A existat o zi, ca propunere a mea care n-a fost niciodată aprobată separat: `stele × dificultatea
unității`, cu plafon pe repetițiile din aceeași zi. Edi l-a scos după ce a jucat drumul pe Genos:
era un număr în antet care nu cumpăra nimic. Tot ce ar fi putut măsura măsoară deja mai bine
**stelele** (calitatea unei treceri) și **streak-ul cu minutele** (obiceiul), iar numărul care ar
conta cu adevărat pentru un avansat e tabla de măiestrie din `DIRECTION.md` — pricepere, nu volum
— care nu e construită.

Au plecat odată cu el `xpFor`, numărătoarea de treceri pe zi (`plays`, `playsToday`), prețul
challenge-ului și câmpul `difficulty` al unităților; poziția unei unități pe drum e acum
`number`, calculat de `pathState`. Un fișier de progres salvat înainte poartă încă `xp` și
`plays`: `loadProgress` nu le mai citește, dar **nu aruncă fișierul** pentru ele — stelele din el
au fost câștigate.

## Primul răspuns rămâne (2026-10-13)

**Într-o trecere în timp, o măsură își păstrează primul răspuns.** Fără ceas un acord are un singur
răspuns prin construcție — răspunsul trece la acordul următor. Cu ceas o măsură poate fi lovită de
mai multe ori, iar până acum câștiga **ultima** lovitură. De când acordul următor se vede pe ecran
(2026-10-12) asta a devenit o capcană: cine îl ia cu mai mult de o jumătate de timp înainte e
judecat, corect, pe măsura în care se află — și își ștergea răspunsul bun dat pe timpul 1.

- Regula e `counts({ timed, answered })` din `theory/stars.js`, testată; nivelul și Training o
  întreabă înainte să înregistreze un voicing.
- Voicing-ul necontat **e totuși judecat și arătat** — e ce s-a cântat — cu rândul „Not counted —
  this bar already had its answer, and the first one stands." sub verdict.
- **Consecință asumată**: o corectură făcută un timp mai târziu, în aceeași măsură, nu contează.

**Fără ceas, o greșeală te ține pe acord (Edi, 2026-10-28).** Un acord care nu e Right nu mai
trece la următorul: rămâi pe el până îl cânți bine, sau apeși Skip. Ca să nu devină stelele un
premiu pentru încăpățânare, **și fără ceas rămâne primul răspuns**: `counts` întoarce acum
`!answered` în ambele moduri, iar încercările de după sunt exercițiu. Partea cu primul răspuns a
fost decizia lui Claude; **Edi a confirmat-o pe 2026-10-30**. Sub verdict apare
„Play it again to move on, or skip it. Only your first answer counts for the stars.” Training
face la fel cu trecerea mai departe, dar acolo fiecare încercare se numără (nu are stele). Clapele
colorate se albesc numai după un răspuns bun, fiindcă doar atunci se schimbă acordul cerut.
**Skip trece și el prin `counts`** (2026-11-04, din analiza ECC): un acord deja încercat își
păstrează încercarea, deci o greșeală urmată de Skip ajunge în Review și în „un singur lucru de
reparat”. Până atunci, Skip scria peste ea un răspuns gol, iar `outcomesFor` și `weakness` sar
peste un răspuns fără analiză. Un acord sărit fără nicio încercare rămâne un răspuns gol: e ratat
la stele și nu intră în Review, ca în Training, unde „nothing is held against the one passed over”,
și ca o măsură necântată pe ceas. **Edi a confirmat pe 2026-11-04** („Nu, rămâne așa”): Review se
face din ce ai cântat greșit, iar un acord sărit nu spune ce lipsește.
Pe ecranul de rezultat, cifra de mișcare apare numai după o trecere în timp: a treia stea se
câștigă acolo, iar o trecere liberă cu acorduri sărite măsoară cel mult doi vecini.
  Asta înseamnă „în timp". O corectură în interiorul celor 300 ms ai capturii e același voicing.
- Acordul luat prea devreme **nu e creditat nici măsurii următoare**: acolo trebuie cântat din nou,
  în fereastra de anticipare sau după bara de măsură. Regula de anticipare e neschimbată.
- În Training, „aceeași măsură" e un acord **și** un tur al buclei, nu doar un acord: la a doua
  trecere prin progresie, măsura primește din nou un răspuns. Un voicing necontat nu intră nici în
  numărătoare, nici în ce se trimite spre Review.

## Drumul: ce e deschis (2026-10-12)

- **Toate unitățile sunt deschise de la început.** Se deschideau în lanț, iar fără test de
  plasare asta trimitea prin triade pe cineva venit pentru rootless. Decizie Edi, valabilă până
  există testul de plasare (`DIRECTION.md`, decizia deschisă 2), care va hotărî atunci ce
  încuie.
- **Înăuntrul unei unități ordinea rămâne**: un nivel se deschide când cel dinaintea lui are o
  stea.
- **Nu mai există „boss".** Ultimul nivel al unei unități rămâne — la Triade, Inversiuni și
  Drop 2 e singurul în toate cele 12 tonalități — dar se numește după ce cere („With sus4,
  twelve keys") și nu mai păzește nimic. Id-urile se termină încă în `-boss`: sunt cheile sub
  care se salvează stelele, iar redenumirea lor ar orfaniza stele deja câștigate, pentru un
  cuvânt pe care jucătorul nu-l vede.
- **Un nivel tăiat de `count` rotește calitățile peste tonalități** (`across` în `path.js`, Edi,
  2026-10-30, review #1). Întreg, un nivel merge tonalitate cu tonalitate (toate calitățile pe C,
  apoi pe F). Când `count` e mai mic decât tonalități × calități, ia o tură de tonalități, fiecare
  cu calitatea următoare, apoi încă o tură decalată cu una: „All four, twelve keys” e Cmaj7, Fm7,
  Bb7, Ebm7b5, Abmaj7… Așa tăietura ajunge în toate tonalitățile, fiecare calitate apare cam la
  fel de des și nicio fundamentală nu vine de două ori la rând. Tonalitate cu tonalitate, tăietura
  cădea înainte de diezi: „All four, twelve keys” cerea doar C, F, Bb și Eb, iar Recapitularea,
  doar șase tonalități. Se aplică și inversiunilor (formele țin locul calităților) și
  Recapitulării.
- **Ordinea se trage din nou la fiecare trecere** (Edi, 2026-10-31, review #12): la intrarea în
  nivel, la „Once more” și la pornirea pe ceas (`asksFor(level, { random })`, chemat din
  `level.svelte.ts`). Acordurile rămân aceleași, doar ordinea se schimbă; o progresie se mută
  întreagă, deci la ii–V–I se amestecă doar tonalitățile. Regula: niciun acord nu începe pe
  fundamentala pe care s-a terminat cel dinainte (C apoi Cm e o notă mutată, nu un acord citit),
  nici la granița dintre două progresii (Cmaj7 apoi Cm7). O tragere care se blochează se reia; un
  nivel care nu se poate ordona așa își păstrează ordinea scrisă. Fără `random`, ordinea e cea
  scrisă: testele și ecranele care numără acordurile o folosesc pe aceea. Provocarea zilei
  (`fixed`) nu se amestecă: e aceeași pentru toți.
- **„Continue the path" pornește de la nivelul jucat ultima dată** (`progress.last`, ținut numai
  pentru nivelele de pe drum): primul nivel deschis cu mai puțin de **două** stele, căutat de
  acolo înainte și, la capăt, de la început; abia când toate nivelele deschise au două, primul cu
  mai puțin de trei, căutat la fel. Cu toate unitățile deschise, căutarea de sus l-ar fi întors
  la triade pe cine a început de la Rootless. Două stele ajung (Edi, 2026-10-31, review #11):
  a treia cere o trecere în timp, iar până atunci un începător primea la nesfârșit același nivel.
  A treia stea rămâne pe drum (★★☆) și în Rezultat („Try it”).
- **„Next level"** pe ecranul de rezultat apare când trecerea are măcar o stea și duce la
  nivelul următor, inclusiv peste granița dintre unități (`levelAfter`).
- **Cele șase tonalități în care începe o unitate sunt `C F Bb Eb G D`** (Edi, 2026-10-13): cele
  în care sunt scrise cele mai multe piese, cu bemolii întâi. Până atunci erau `C F G D A E`,
  partea cu diezi, prietenoasă cu chitara, care ținea Si bemol și Mi bemol în afara fiecărei
  unități până la ultimul ei nivel. La ii–V–I, „Four more" a rămas `Ab Db G D`: sunt următoarele
  patru după frecvență, iar `Ab Db` continuă cercul de cvarte din `C F Bb Eb`. Ultimul nivel a
  rămas la 36 de acorduri, fiindcă e singurul al cărui rost e să treacă prin toate cele 12.

## Training — exercițiu liber, în afara drumului (2026-10-12)

Cerut de Edi după prima zi pe Genos: drill-ul și progresiile în buclă din pagina veche, în joc,
pentru cine vrea pur și simplu să exerseze. Se cheamă **Training**; recapitularea punctelor slabe,
care purta numele „Your training", a devenit **Review**.

**Ce contează dintr-o sesiune** (decizia lui Edi): fără stele și fără efect pe drum, dar e cântat —
deci **minutele intră în obiectivul zilnic și în streak**, iar acordurile ratate **intră în Review**
ca de oriunde. `recordPractice` face exact atât; `progress.last` nu se mișcă, deci „Continue the
path" rămâne unde era.

**Ce se poate alege** (`src/game/training.js`):

- **Drill**: calitățile (triade, septacorduri, dominante alterate — cele din drum plus cele din
  drill-ul vechi), tonalitățile și, opțional, **forma** (shell, rootless A, rootless B, rootless A
  sau B, drop 2, quartal). Acordurile se trag la întâmplare, iar un acord nu revine mai devreme de trei acorduri după el (cât permite mulțimea: trei acorduri se țin la două, două alternează). Până pe 2026-10-30 se evita doar acordul dinainte, iar Ab, B, Ab din douăsprezece se citea ca o repetare (review #20).
- **Progression**: o progresie din bibliotecă, într-o tonalitate, în buclă, **cu măsurile ei cum
  sunt scrise** — două acorduri pe măsură unde le are, și o măsură repetată rămâne o măsură. (Pe
  drum, `asksFor` le aplatizează la un acord pe măsură și sare repetările; acolo e un exercițiu,
  aici e forma.) Forma cerută e doar a drill-ului: un blues are dominante, iar un blues quartal nu
  există în motor.
- **Tempoul**, 40–240. Metronomul se pornește de pe ecranul de joc și se oprește fără să încheie
  sesiunea: fără el, se continuă de la acordul la care a rămas.

**Ce nu se poate cânta nu se cere.** Același oracol care ține un nivel imposibil în afara drumului
— `suggestVoicings`, care oferă numai voicing-uri fără avertismente — scoate din drill acordurile
fără voicing în forma cerută, iar ecranul le arată stinse, nu ascunse, ca să se vadă că un
dominant quartal n-a fost uitat: nu există. Măsurat pe 2026-10-12, pe 12 tonalități:

| Formă | Lipsește pe |
|---|---|
| shell | triade, m7b5, dim7, 6/9, 7b9, 7#11, 7alt |
| rootless A / B | triade, 7#11 (și câte o tonalitate pe m7b5, dim7, 7b9 — margine de registru) |
| drop 2 | triade, 6/9, 7b9, 7#11, 7alt |
| quartal | triadele majore și minore, m7b5, dim7, m6, mMaj7 și dominantele alterate |

**Un drill are 512 măsuri** (`DRILL_BARS`) și apoi o ia de la capăt. Trebuie să se termine undeva,
fiindcă ceasul răspunde la „al cui e acordul din măsura asta" dintr-o listă — aceeași
`snapshotTarget` ca pe drum și în harness, deci regula de anticipare e una singură. La un acord pe
măsură sunt 17 minute la 120, iar ultimul acord tras îl evită pe primul, ca bucla să nu repete.

**Db și Gb devin C# și F# când ortografia cu bemoli ar scrie Dbm sau Gbm** (`progressionFor`).
Un ii–V–I major în Gb e `Abm7 Db7 Gbmaj7` și rămâne așa. Cel minor s-ar termina pe `Gbm6`, iar
jazz blues-ul în Gb trece prin `Dbm7` — acorduri pe care nu le scrie nimeni (regula lui Edi din
`spec-analyzer.md`), deci se scriu din F#: `G#ø7 C#7alt F#m6`. Ecranul de alegere arată grila
înainte de start, ca tonalitatea aleasă să poată fi citită. Un test trece prin fiecare progresie
în fiecare tonalitate și pică la primul acord pe care o grilă nu l-ar scrie.

**Mișcarea vocilor, după fiecare schimbare** (numai la Progression): sub verdict scrie cât s-au
mișcat vocile față de acordul dinainte — „From Dm7: 1.25 semitones a voice — smooth" — cu
`compareVoicings`, adică numărul pe care se câștigă a treia stea, spus la fiecare pas în loc de o
dată la final. Un acord lovit de două ori nu e o schimbare și nu se măsoară.

**Sesiunea se încheie când pleci**, pe orice ușă: „Done", „Back" sau logo-ul. Se înregistrează o
singură dată, iar secundele se numără de la primul răspuns la ultimul, nu cât a stat ecranul
deschis. Ecranul de joc e același ca al unui nivel: `createPractice` are forma unui nivel
(`Run`, în `level.svelte.ts`), deci verdictul, clapa și acordul următor nu au a doua
implementare.

**Două reparații găsite pe drum:** `outcomesFor` tăia calitatea la primul `/`, deci un `6/9` ratat
se trecea în Review ca `6` — acum taie basul găsit de parser. Și un nivel părăsit în mijlocul
unei treceri în timp își lăsa metronomul bătând, fără nimic pe ecran care să-l oprească:
ecranul îl oprește acum la plecare (`dispose`).


**Schimbări din 2026-10-28** (al doilea tur ca utilizator nou, aprobate de Edi):

- **Forma se cere și pe progresii**, nu doar în drill: `progressionShapes(id, key)` din
  `game/training.js` oferă numai formele pentru care motorul are un voicing pe *fiecare* acord
  al progresiei, în tonalitatea aleasă (pe ii–V–i, cu m7b5, nu există shell, drop 2 sau quartal);
  celelalte apar cu gri. O formă salvată care nu se potrivește progresiei e lăsată deoparte, nu
  refuzată. Numele sesiunii o spune: „ii–V–I (major) in C · Rootless A”.
- **„smooth” înseamnă ce înseamnă steaua**: `rateStep` din `theory/stars.js` ține eticheta
  fiecărei schimbări de pragul Smooth al progresiei (`movementThreshold`). Sub prag, „smooth”;
  peste prag, dar sub 1,5 (pragul generic al lui `compareVoicings`), „close” / „aproape”; restul
  rămâne „ok” sau „jumpy”.
- **Mișcarea se măsoară de la ultimul acord diferit**, nu de la ultima încercare: de când o
  greșeală te ține pe acord, încercarea dinaintea unui răspuns bun e adesea același acord ratat.
- După o greșeală, Training spune doar „Play it again to move on, or skip it.”, fără partea despre
  stele, pe care Training nu le are.

## Teoria — o pagină pe unitate (2026-10-12)

Cerută de Edi după prima zi pe Genos: jocul cerea „drop 2" și „quartal" cu un singur rând de
explicație. Sunt opt pagini, una pe fiecare unitate a drumului, în `src/game/lessons.js`.

**Textul l-a scris Claude pe 2026-10-12, iar Edi l-a citit și l-a acceptat în aceeași zi.** Teoria
din el rămâne a lui de schimbat, direct în `lessons.js`.

**Ce nu e chestiune de părere e verificat** (`test/lessons.test.js`), ca o pagină să nu poată
spune un lucru cât timp verdictul spune altul:

- **Fiecare exemplu e notat de analizorul care notează jucătorul**: fără niciun avertisment, de
  tipul pe care pagina îl declară (`shell`, `rootless-A`, `drop-2`, `quartal`, răsturnarea), în
  registrul claviaturii desenate (C2–C6).
- **Fiecare rând de sub „What the game listens for" are testul lui**, care pică în ziua în care
  motorul nu se mai poartă așa: basul de slash în orice octavă, `m7b5` cere cvinta micșorată,
  o fundamentală sub un rootless A nu-l strică, cvarte fără terță și septimă sunt quartal și
  răspuns greșit.
- **Lanțul ii–V–I de pe ultima pagină** e rootless A–B–A, se mișcă 0,25 și 1,25 semitonuri pe
  voce (media 0,75, cifra din tabelul de praguri de mai sus) și trece pragul de 1,25.

**Pe ecran nimic nu e scris de mână în afară de text.** Clapele unui exemplu sunt colorate de
analiza lui (`roleClasses`), numele de sub ele e cel pe care l-ar da un verdict, iar treptele
sunt ortografiate din acord cu `spellPlain` și scrise „F (b3)", ca în verdicte — alăturate fără
paranteze, F și b3 se citeau „Fa bemol". Un clic pe exemplu îl cântă prin vocea paginii
(`instrument.audition`), fără să treacă prin captură, deci se aude și nu se notează.

**De unde se ajunge la o pagină**: ușa „Learn" din navigare (lista, din 2026-10-30; înainte,
cardul „Theory" de pe Today), „What is it?" de pe fiecare unitate a drumului, „How is it built?"
din Rezultat, „What is that?" lângă forma cerută de un nivel și „What was asked for?"
în verdictul „Right notes, wrong shape". Din interiorul unui nivel, legătura **părăsește
nivelul**: întrebarea „ce e un drop 2?" valorează mai mult decât trecerea pe care o întrerupe.
„Play it" de pe pagină pornește primul nivel al unității, care e mereu deschis.

**Exemplele sunt în Do** (și în tonalitățile unui ii–V–I în Do), ca paginile să se poată compara
între ele. Transpunerea lor în alte tonalități nu e făcută: limitele de registru grav ar strica
unele exemple, deci ar trebui verificate una câte una.

**Trei lucruri pe care scrisul paginilor le-a scos la iveală, și ce a hotărât Edi (2026-10-12):**

1. **O triadă trecea cu o singură notă.** Analizorul cerea doar terța, fiindcă regula fusese
   scrisă pentru voicing-uri de jazz; un Mi singur ieșea „Clean" pentru Do major. **Hotărât: o
   triadă cere toate trei notele** (`spec-analyzer.md`, punctul 1). Pagina de triade o spune
   acum pe față.
2. **Dominantul quartal exista și era recunoscut**, dar nu era cerut nicăieri, fiindcă generatorul
   suprapunea numai cvarte perfecte. **Hotărât: intră.** Generatorul îl construiește (7, 3, 13,
   9), unitatea Quartal are un nivel „Dominants, twelve keys" și ultimul ei nivel le amestecă pe
   toate trei, în ordinea unității Shell; în Training, „7" nu mai e stins la Quartal. Rampa
   challenge-ului a rămas cum a aprobat-o Edi (m7 sau maj7 pe treapta de sus).
3. **Numele formelor A și B pe dominantă** urmează motorul: A are terța jos (3–13–7–9), B are
   septima jos (7–9–3–13), pe orice acord. **Hotărât: rămâne așa.**

## Antrenamentul zilnic (2026-10-11)

*(Pe ecran se cheamă **Review** de pe 2026-10-12.)*

Coada de recapitulare e ținută pe **calități de acord**, nu pe acorduri: un punct slab e „m7b5",
nu „Abm7b5, atunci". Regula, exact cum o cere DoD-ul P1:

- un acord care n-a ieșit curat pune calitatea lui în coadă, **scadentă mâine** — nu azi, fiindcă
  spațierea e tot rostul;
- un răspuns curat la o calitate din coadă urcă numărul de reușite; **la trei, iese**;
- **o ratare pune numărul înapoi la zero**, deci cele trei trebuie să fie consecutive;
- o calitate ratată măcar o dată într-o trecere **nu** se consideră curată în trecerea aia,
  oricâte alte acorduri de felul ei au ieșit bine.

Streak-ul numără zilele consecutive în care s-a cântat ceva, iar o zi în care încă nu s-a cântat
**nu** îl rupe — ziua nu s-a terminat. Obiectivul zilnic e în minute (15 implicit) și numără
**timpul cântat**: ceasul pornește la primul răspuns dintr-o trecere, nu când se deschide ecranul.

## Challenge-ul zilei (2026-10-11)

Același exercițiu pentru toți, în fiecare zi, fără cont și fără server. E singurul mecanism de
creștere organică din P1 (`DIRECTION.md`), deci forma lui e aleasă ca să **circule**, nu ca să
măsoare cât mai exact. Cele trei decizii de mai jos sunt ale lui Edi, iar fiecare costă ceva.

### Rampa de zece acorduri

Zece trepte, în ordinea în care drumul le predă, fiecare un bazin din care ziua trage un acord:

| # | Cere | Formă cerută |
|---|---|---|
| 1 | triadă majoră sau minoră | — |
| 2 | triadă majoră, minoră sau sus4 | — |
| 3 | inversiune (slash), majoră sau minoră | — |
| 4 | maj7 sau m7 | — |
| 5 | 7 sau m7b5 | — |
| 6 | dim7 sau m6 | — |
| 7 | maj7, m7 sau 7 | **shell** |
| 8 | m7, 7 sau maj7 | **rootless A sau B** |
| 9 | maj7, m7 sau 7 | **drop 2** |
| 10 | m7 sau maj7 | **quartal** |

Toate în douăsprezece tonalități. **De ce urcă**: un începător care a ajuns la unitatea doi
câștigă primele pătrățele în loc să primească o grilă goală, iar un avansat le câștigă pe toate —
adică și un rezultat parțial rămâne ceva ce are rost să fie arătat. Alternativa (douăsprezece
acorduri amestecate din tot drumul) a fost respinsă exact aici: un începător ar fi luat 2 din 12.

Quartal e treapta de sus și **nu ia nicio dominantă**. Motivul de la început — generatorul nu
construia niciun voicing quartal pe o dominantă — a căzut pe 2026-10-12, când a învățat să-l
construiască. Bazinul a rămas totuși cum l-a aprobat Edi: lărgit, ar retrage treapta de sus a
fiecărei zile, inclusiv a celei de azi. **Jucabilitatea se verifică pe produsul cartezian întreg** — fiecare tonalitate contra
fiecărei calități din bazin — nu pe un eșantion de zile: un seed nu e conținut citit de cineva.
Plimbarea pe un an de zile verifică altceva (determinismul și regula de nerepetare).

### Seed-ul

Data (`YYYY-MM-DD`, ziua locală a jucătorului) e singura intrare: hash `xmur3` → generator
`mulberry32`, amândouă scrise în fișier, nu instalate. Aceeași zi dă aceleași zece acorduri în
orice browser, fără nimic la mijloc. Numerotarea pleacă de la **2026-10-11 = #1**; un ceas dat
înapoi înaintea epocii primește #1, nu #0. O treaptă retrage dacă ar repeta acordul de sub ea.

### Fără ceas

Challenge-ul e **free play**, iar `plan.free` e absența ceasului scrisă explicit: ecranul de joc
ascunde butonul de timed. Motivul e că grila compară o singură variabilă, acuratețea — cu metronom,
două secunde pe acord ar decide rezultatul unui începător înaintea muzicii. Consecința asumată:
**steaua a treia nu se poate câștiga pe challenge**, iar ecranul de rezultat o spune în locul
liniei despre trecerea în timp („No clock on the challenge, on purpose").

### Grila și textul partajat

Patru stări, una pe acord:

| Stare | Pătrățel | Ce înseamnă |
|---|---|---|
| `clean` | 🟩 | niciun avertisment, în forma cerută |
| `right` | 🟨 | acordul cerut, dar cu ceva de reproșat |
| `missed` | ⬛ | cântat și greșit |
| `unplayed` | ⬜ | niciodată ajuns (sărit, sau rămas la final) |

`missed` și `unplayed` se deosebesc fiindcă într-o grilă citită de altcineva diferența dintre
„am greșit" și „n-am ajuns" e informație. Niciun pătrățel nu e o culoare de teorie, deci grila nu
se dă drept verdictul de pe claviatură. Scorul din text numără **doar** pătrățelele verzi, fiindcă
curat e ce măsoară aplicația.

**Treptele de jazz se pot sări, și jocul o spune** (Edi, 2026-11-01, review #15, varianta a).
Ultimele patru trepte (`JAZZ_FROM` = 6 în `challenge.js`: Shell, Rootless, Drop 2, Quartal) cer
forme pe care un începător nu le are încă. Pe fiecare dintre ele jocul scrie „The last four are
jazz shapes: skip them if they are not yours yet.” Rampa rămâne aceeași pentru toți, deci grilele
se compară în continuare. Pe ecran (Play și Rezultat), un pătrățel `unplayed` e **gri**
(⬜ la opacitate 0,35), nu alb: un rând alb arăta ca o pagină lăsată goală. Textul partajat
păstrează ⬜, pentru că nu există emoji pătrat gri.

```
SideKeys #1 · 8/10 clean
🟩🟩🟩🟩⬛🟩🟩🟩🟩⬜
https://sidekeys.app/
```

Link-ul e constanta `SHARE_URL` și arată jocul publicat. Din 2026-10-28 e `https://sidekeys.app/`;
grilele partajate înainte poartă `editnss.github.io/SideKeys/`, care redirecționează aici, deci nu
se strică.

### O trecere oficială pe zi

Prima trecere a zilei e cea care contează: ea intră în `progress.challenge` și ea e textul pe care
butonul copiază, oricâte treceri urmează. Un replay **se poate juca oricând** — e unealtă de studiu,
nu concurs — dar nu schimbă grila; ecranul o spune pe față („Practice run"), iar butonul devine
„Copy first result". O a doua trecere socotită ar fi retușarea unui rezultat public.

Se păstrează **numai ziua curentă**. Un istoric de grile n-a cerut nimic, iar când va cere, locul
lui e într-un cont, nu în browserul ăsta.

Challenge-ul **numără ca orice trecere** în restul: minutele zilei, streak-ul și punctele slabe pe
care le-a scos (o calitate ratată pe challenge revine mâine în antrenament, ca de oriunde).

## Ce spune ecranul de joc pe lângă stea (2026-10-29)

Din raportul celor două personaje (începător și jazzman), primul val, aprobat de Edi:

- **Play fără acord**: cu nicio notă armată (și niciun acord cântat înainte) sau cu **una
  singură**, `onscreen.play()` nu cântă nimic și întoarce `false`; ecranul spune de ce, în locul
  verdictului. Nota singură rămâne armată pentru celelalte. Motivul: captura nu raportează o notă
  singură (`capture.js`, regula ≥ 2 note, neschimbată — pe Genos o notă singură e de obicei o
  corectură), deci un Play cu o notă dispărea fără răspuns. Două note se cântă și primesc verdictul
  analizorului.
- **Răspunsul, după o greșeală**: când verdictul are o notă lipsă sau greșită, sub el apare
  acordul scris: „Bb = Bb · D · F” (`chordToneNames`, în `chords.js`, cu ortografia verdictului).
  „(1)” din „Missing Bb (1)” **nu** s-a schimbat în „(root)”: textul englezesc trebuie să fie
  cuvânt cu cuvânt al analizorului, iar schimbarea lui ar atinge referința harness-ului.
- **„How is it built?”** lângă „Play it. Any voicing that works counts.”: pagina de teorie a
  unității; în Training, challenge și Review, pagina felului de acord de pe ecran (slash →
  Inversions, trei note → Triads, altfel Sevenths). Ca „What is that?”, deschiderea ei părăsește
  nivelul.
- **Scala mișcării**, sub „From Dm7: 1.60 semitones a voice”: „smooth ≤ 1.25 · close ≤ 1.50 · ok ≤
  3 · jumpy > 3”, din pragul progresiei și din `compareVoicings`; „close” apare doar unde pragul
  e sub 1,5. Rezumatul sesiunii de pe Training adaugă media mișcării pe toată sesiunea.

Două propuneri din același raport, **respinse de Edi** pe 2026-10-29:

- **Un nivel abandonat nu se salvează** (BUG-01): nici minutele, nici greșelile. Un nivel intră în
  progres doar terminat (`recordRun`). Training-ul rămâne cum era: se salvează la ieșire, oricum.
- **6/9 nu e un răspuns pentru maj7** (JAZZ-02), nici ca „echivalent de funcție” pe tonică, nici
  sub un comutator: se cere septima mare.

**Ce ai cântat în loc** (cerut de Edi tot pe 2026-10-29, după decizia de mai sus): un voicing
ratat care e altă calitate **pe aceeași fundamentală** e numit, tot ca greșeală: „You played C6/9
· Cmaj7 = C · E · G · B”. `playedInstead` (`stars.js`) încearcă fiecare calitate din tabel pe
fundamentala cerută și o păstrează doar dacă voicing-ul e Right pentru ea; dintre cele care se
potrivesc, câștigă cea care acoperă cele mai multe note ale acordului (C E G A e C6, nu C cu un
A). Nu se încearcă alte fundamentale (C6 e și Am7/C): jucătorul ținea spre fundamentala asta.
Nimic pe un acord slash, unde basul e exercițiul. Calitățile din afara tabelului (7b9, 7alt) nu
sunt încercate.

**Nota lipsă pe claviatură** (Edi, pe clapă, 2026-10-29: „nu se vede aproape deloc”): era doar un
contur gri punctat, care respira până la 30%. Acum e umplută cu verdele notei de acord, amestecat
cu culoarea clapei (45% pe albă, 55% pe neagră), cu contur verde punctat, și respiră în umplere,
nu în contur. Rămâne mai palidă decât o notă cântată, deci nu se confundă cu una apăsată.
**Doar în joc**: Laboratorul (`styles.css`) păstrează conturul gri, cu regula lui scrisă acolo.

**Semnele pe clapă** (review 2026-10-30, #26, Edi: „mereu”): nota greșită poartă un ×,
cea de evitat un !, în locul unde clapa armată are punctul; alb pe roșu, închis pe
chihlimbar. Verdictul de pe clapă se citește așa și fără să deosebești roșul de verde.
Celelalte roluri nu au semn. Le alege `keyGlyph` din `ui/keyboard.js`, deci apar și în
Laborator.

**Literele**: rămân ținute împreună, ca pe pian (BUG-03, Edi a mers pe recomandare). Textul de sub
clapă o spune acum: „hold letters down together, like a chord: A D G is C E G. Z and X move the
letters an octave.”

**Restul raportului, decis de Edi pe 2026-10-29**: BUG-04 (o clapă rămasă „held”) **sub
observație**, se repară dacă se mai vede; BUG-06 (contrastul clapelor armate) **respins**;
JAZZ-01 (rootless voice-led) **respins**, „Rootless, A or B” rămâne cum e, fără schimbare de
preset.

## Verdictul, cu mișcare și sunet (2026-10-30)

Cerut de Edi pe 2026-10-29: un verdict care să se simtă. Claude a făcut o pagină cu trei variante
pentru „corect” și trei pentru „greșit” (în afara repo-ului, `Claude outputs/verdict-fx/`), iar
Edi a ales pe 2026-10-30 **R3 (Sparks)** cu **W1 (Shake)**.

- **Corect** (`isRight`, deci și Clean): fiecare clapă cântată aruncă patru scântei în sus, în
  culoarea ei de teorie (`Keyboard.svelte`, prop-ul `burst`). Lângă stea apare un cuvânt de
  laudă, cu un mic „pop”. Sunetul e format din două bătăi de marimba: **fundamentala acordului
  cerut, apoi cvinta ei, din octava 5** (`chimeNotes`, în `src/audio/verdict.js`). Sunetul e făcut
  din acord, nu peste el, și stă deasupra registrului în care cântă mâinile.
- **Greșit** (orice verdict fără stea, inclusiv forma greșită): clapa greșită tremură două
  oscilații de 2 px în 280 ms (înainte, 1 px în 200 ms), iar rândul verdictului tremură odată cu
  ea. Sunetul e un „tuc” grav, fără înălțime (o sinusoidă care cade de la 150 la 55 Hz, plus un
  zgomot filtrat), ca să n-aibă cu ce să se certe.
- **Cuvântul de laudă** (`src/game/praise.js`): opt id-uri, cu textul în `praise.<id>`, în ambele
  dicționare. **Niciodată de două ori la rând.** Niciunul nu e numele unei stele, pentru că
  „Clean” și „Smooth” au deja un înțeles pe ecran. Cuvintele românești le-a ales Claude; Edi încă
  nu le-a citit.
- **Nimic nu întârzie verdictul**: culorile se pun întâi, iar sunetul și scânteile doar pornesc
  (scânteile, în cadrul următor). Sunetele merg pe singurul `AudioContext` al paginii, lângă pian.
- **Sunetele se pot opri** din Setări („Sunetele verdictului”). Alegerea se ține minte sub
  `sidekeys.verdictSound` și e pornită implicit. Animațiile rămân. Cu „reduce motion”, nici
  scânteile, nici tremuratul nu apar; culorile rămân.
- **Pe ceas, fără sunet** (Edi, pe Genos, 2026-10-30: „când cântăm progresii pe metronom,
  acolo încurcă”): cât timp merge metronomul (`level.timed`, adică un nivel jucat în timp sau
  Training cu metronomul pornit), nu se aude nici bătaia, nici „tuc”-ul. Scânteile, cuvântul și
  tremuratul rămân. Oprit metronomul în Training, sunetul revine. Laboratorul n-a avut niciodată
  sunetele astea, deci comping-ul cu bas de acolo nu se schimbă. Comping-ul care va veni în joc
  (Gig Mode) merge tot pe metronom, deci regula îl acoperă de la sine.
- **Verdictul e o carte** (review 2026-10-30, #27, Edi a ales (b) pe 2026-11-02): marginea
  stângă în culoarea verdictului, acordul judecat mare, cu ✓ verde sau ✗ portocaliu, apoi
  textul. Acordul cerut s-a mutat deja pe următorul când apare verdictul, deci fără nume mare
  rândul se citea ca verdict pentru acordul nou. Acordul cântat zboară din litera mare în
  carte (380 ms); la un acord corect, cel nou intră din dreapta; cartea de dinainte iese spre
  stânga (200 ms), iar restul cărții noi apare după ea. **Pe metronom și cu „reduce motion”,
  fără mișcare**: cartea doar apare.
- **Încercat de Edi pe Genos** pe 2026-10-30: „e bine”, cu excepția de mai sus.
- **Finalul nivelului** (review 2026-10-30, #18; Edi a ales pe 2026-11-02 **S1 Sparks** dintre
  trei variante, pagina din `Claude outputs/stars-fx/`): în Rezultat, stelele trecerii se umplu
  una câte una, prima la 250 ms, apoi la 300 ms una de alta. Fiecare face un „pop”, aruncă
  șase scântei albe și sună cu aceeași bătaie de marimba, pe **C5, E5, G5** (`starNote`).
  Rezultatul n-are un acord din care să fie făcut sunetul, deci ia triada cea mai simplă, în
  octava bătăii. Când trecerea întrece recordul nivelului, după ultima stea apare „New best” /
  „Record nou”, cu un clopoțel **C6 + G6** (`bestNotes`). Cu zero stele nu se mișcă și nu se
  aude nimic. Provocarea zilei nu primește „Record nou”: acolo contează prima trecere a zilei.
  Sunetele ascultă de același comutator din Setări; „reduce motion” oprește pop-ul și
  scânteile, stelele apar tot pe rând.

## Chord Rush (2026-12-07, în Play din 2026-12-08)

Cerut de Edi pe 2026-12-07, după demo-ul jucabil (https://claude.ai/artifact/Rt18pgZnrrDMVq3agJoRCz).
Stă în rândul **Jocuri rapide** din Play (Edi, 2026-12-08; până atunci era un card în Exersează): fără stele, dar minutele și
punctele slabe se înregistrează ca la Training. Regulile sunt în `src/game/rush.js`, testate în
`test/rush.test.js`.

- **60 de secunde.** Același acord nu vine de două ori la rând. Trei grupuri: Triade (major,
  minor), Septacorduri (maj7, m7, 7, m7b5) și Tot (cele opt calități ale tablei), în 12
  tonalități, scrise cu `chartSymbol`.
- **Prețul unui răspuns.** Curat: combo +1 și 100 × multiplicatorul atins. Corect, dar nu curat:
  combo-ul rămâne și primește 50 × multiplicatorul. Greșit: 0, combo-ul revine la zero, iar
  acordul rămâne pe ecran. Sari peste: combo zero, acordul trece și nu intră în punctele slabe.
- **Multiplicatorul**: ×2 la 3 curate la rând, ×3 la 6, ×4 de la 10. Propuse de Claude, de
  calibrat după ce joacă Edi.
- **Ghost-ul** e cea mai bună rundă a grupului, ținută în browser (`sidekeys.rush`) ca o linie
  de [secunde, scor]. În rundă, un semn pe ceas arată unde era Ghost-ul la secunda asta, iar o
  depășire după primele 3 secunde se anunță o dată. Un record e un scor peste Ghost; prima
  rundă cu puncte e și ea record.
- **Sunetul**: bătaia de marimba pe fundamentala acordului și „tuc”-ul, ca în nivele, plus un
  tic în ultimele 5 secunde. Toate ascultă de comutatorul din Setări.

## Ghicește (2026-12-07, în Play din 2026-12-08)

Antrenament de ureche: aplicația cântă, jucătorul numește. Merge fără clapă, deci și pe telefon.
Regulile stau în `src/game/ear.js`, verificate de `test/ear.test.js` contra analizorului.

- **Trei moduri**, fiecare cu nivelele lui: Acordul (Triade: major, minor, sus4; Septacorduri:
  maj7, m7, 7, ø7, °7; Extensii: maj7, m7, 6, 9, 13, 7♯11, maj7♯11, cerute de Edi), Voicing-ul
  (3 forme: close, drop 2, shell; 4 forme: plus rootless A), Progresia (Pop și Jazz, câte patru
  acorduri, basul pe fundamentală, mâna dreaptă cu cea mai mică mișcare).
- **Răspunsul la voicing e ce citește analizorul** în notele cântate, nu forma cerută
  generatorului: dacă cele două ar diferi, ecranul ar contrazice motorul.
- Motorul nu are triade mărite sau micșorate (`dim` e dim7), de aceea triadele sunt major, minor, sus4.
- Progresiile se cer doar în tonalitățile care se scriu simplu (C, F, Bb, Eb, G, D, A).
- După răspuns: acordul scris, notele cu octava, clapa colorată pe rol. Seria „la rând” și
  recordul se țin în `sidekeys.ear`. Secundele contează pentru minutele zilei, fără stele.
- **Unde stă** (Edi, 2026-12-08, pe card): în rândul „Jocuri rapide” din Play, lângă Chord Rush,
  nu în Exersează.

## Smooth Operator (2026-12-08, în Play)

O progresie cântată o dată, orice voicing; scorul e suma semitonurilor parcurse de voci de la un
acord la altul (`compareVoicings`, aceeași măsură ca a treia stea). Mai puțin e mai bine; primul
acord e gratis. Regulile stau în `src/game/smooth.js`, testate în `test/smooth.test.js`.

- **Trei runde**: ii–V–I în C, Bb, Ab (coboară pe tonuri); turnaround-ul în F de două ori, cu
  Fmaj7 la final; ii–V–i minor în D și C. Acordurile vin din biblioteca de progresii, fiecare o
  dată unde grila îl repetă.
- **Stelele** vin din media pe voce față de pragul celei de-a treia stele pentru progresia
  respectivă (`movementThreshold`): trei la prag sau sub, două până la 1,6 × prag, altfel una.
  Pentru minor nu există prag măsurat, deci se folosește cel implicit.
- Un acord greșit nu avansează și nu adaugă semitonuri: se cântă din nou. „Anulează” scoate
  ultimul acord și pasul lui.
- **Recordul e totalul cel mai mic** pe rundă (`sidekeys.smooth`). Vocile se desenează pe
  măsură ce cânți: verde pentru o notă ținută, alb pentru un pas mic, portocaliu peste 2 semitonuri.
- Minutele și punctele slabe se înregistrează ca la Chord Rush.

## Progres (2026-12-08)

Pagina se deschide din seria de zile (chip-ul de sus pe telefon, rândul din coloana stângă pe
desktop) și din Setări. Regulile stau în `src/game/mastery.js`, testate în `test/mastery.test.js`.

- **Zile de pauză** (streak freeze): la fiecare a șaptea zi la rând se câștigă una, cel mult două
  în rezervă; o zi ratată folosește una și seria rămâne. Se calculează doar din `days`, fără stare
  nouă, iar seria afișată peste tot în aplicație e cea cu zilele de pauză (`keptStreak`). Azi nu
  e niciodată ratat: ziua nu s-a terminat.
- **Douăsprezece tonalități**: fiecare acord judecat (nivel, provocare, Training, Rush, Smooth) se
  numără în `progress.mastery` sub `tonalitate|calitate`, cu C# și Db în aceeași coloană. Niveluri:
  necântat, încercat, pe jumătate curat (≥ 4 încercări, ≥ 50%), stăpânit (≥ 5, ≥ 80% curate).
- **Datele tale** (#36 din tur): exportul salvează toate cheile `sidekeys.*` într-un JSON; importul
  le înlocuiește (nu amestecă) și refuză orice fișier care nu e o copie SideKeys; resetul șterge
  tot în afară de limbă și de „welcomed”, după a doua apăsare (fără dialog de browser).

## Combo în nivele (2026-12-08)

Acordurile curate la rând se numără și în nivele: de la 3 apare „Combo N” lângă cuvântul de laudă,
aprins de la 6; o greșeală după un combo de cel puțin 3 spune „combo de N pierdut”. Un acord doar
Right ține combo-ul. **Nu schimbă stelele**, care rămân Right · Clean · Smooth.

## Ce nu intră aici

- Clasamentul challenge-ului zilei — singura excepție admisă la „fără clasamente" (`DIRECTION.md`),
  dar cere server și verificare anti-trișat, deci nu e în P1.
- Formula completă de repetiție spațiată (SM-2 peste `weakSpots`) — ce există acum e regula
  simplă de mai sus, cerută de DoD; SM-2 rămâne pentru P2.
- Conținutul testului de plasare — teoria e a lui Edi, decizia deschisă 2.
- Cum arată stelele pe ecran: în prototip sunt albe, tocmai ca să nu intre o culoare de teorie
  într-un verdict (vezi `assets/BRAND.md`).
