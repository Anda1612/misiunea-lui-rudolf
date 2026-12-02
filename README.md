# Misiunea lui Rudolf – Salvează Crăciunul!

Joc educațional în limba română pentru copii de aproximativ 3 ani. O aventură de 5–7 minute, orientativ, în ritmul copilului: fără cronometru, fără penalizări și fără drag-and-drop.

## Deschidere

1. Păstrează toate fișierele și subfolderele împreună. Dacă ai descărcat o arhivă ZIP, extrage-o mai întâi.
2. Deschide `index.html` în browser, de exemplu prin dublu click.
3. Pornește volumul și apasă **butonul verde cu triunghi alb**. Prima apăsare activează vocea și efectele sonore. Mânuța animată arată unde se apasă.
4. Ascultă-l pe Rudolf. Atinge imaginile și **săgeata galbenă** pentru a continua. **Difuzorul mare** din stânga jos repetă instrucțiunea. Butoanele copilului sunt pictograme, fără text vizibil; numele lor rămân disponibile tehnologiilor de accesibilitate.

Nu trebuie instalat nimic. Nu sunt necesare Node.js, npm, un server sau o conexiune la internet pentru interfața și logica jocului. Pentru vocea automată, citește secțiunea Audio.

Pe laptop se folosește un singur click. Pe tabletă și tabla interactivă se folosește o singură atingere. Interfața se adaptează la orientarea ecranului; dacă este necesar, pagina poate fi derulată. Comorile rămân în bara de sus. Pentru o tablă conectată la laptop poți folosi modul ecran complet al browserului, de obicei cu **F11**.

## Ce cuprinde jocul

| Etapă | Activitatea copilului |
| --- | --- |
| Introducere | Rudolf prezintă povestea și cere ajutor. |
| Învățare | Descoperă bradul, globul, cadoul, apoi roșu, albastru, verde și galben. Poate atinge imaginea pentru repetare. |
| 1. Daruri de Crăciun | Găsește pe rând bradul, globul și cadoul dintre trei imagini. Primește globul roșu. |
| 2. Atelierul culorilor | Atinge opt jucării, în două grupe de câte patru. Jucăria cerută se deplasează automat pe raftul culorii sale. Primește globul albastru. |
| 3. Surprize în cadouri | Deschide trei cadouri și găsește ursulețul. Repetă cu alte cadouri și găsește trenulețul. Deschiderea unui cadou nu este o greșeală. Primește globul verde. |
| 4. Șiruri jucăușe | Privește întâi demonstrația animată și rostită. Apoi completează trei șiruri de tip A–B–A–B–?, cu două opțiuni. Primește globul galben. |
| 5. Satul cu steluțe | Aprinde cele trei căsuțe cu stele dintre cinci căsuțe. Primește steaua aurie. |
| Final | Sania pornește. Copilul primește medalia „Ajutorul lui Moș Crăciun”. |

Un răspuns corect are o **bifă verde mare**, un semnal melodic ascendent, o reacție veselă a lui Rudolf și o felicitare rostită. Prima alegere greșită are un **semn portocaliu distinct**, un sunet blând diferit și încurajarea „Mai încercăm!”. Copilul nu trebuie să citească și nu trebuie să distingă doar culorile pentru a observa diferența. Deschiderea unui cadou are un sunet separat: nu este marcată ca răspuns corect sau greșit.

La a doua alegere greșită, Rudolf repetă cerința și pulsează discret imaginea potrivită. La a treia și la următoarele, imaginea corectă primește o margine aurie și o mânuță. Numărul încercărilor se resetează după reușită. Nu se pierde nicio recompensă. Lângă Rudolf apare o imagine a obiectului sau culorii căutate.

La final apar medalia, trei stele și o animație de sărbătoare. După felicitare pornește **„Micul ajutor”**, o melodie instrumentală originală cu clopoței și acorduri calde, generată local. Rudolf dansează. Muzica nu este suprapusă peste instrucțiuni și nu se repetă continuu. Nu este o înregistrare cu voce cântată.

Cele trei butoane de la final sunt: **săgeata circulară verde** pentru un joc nou, **notele muzicale** pentru redarea/oprirea melodiei și **difuzorul** pentru repetarea felicitării. Reluarea resetează toate misiunile, indiciile, rafturile, luminile și comorile și afișează din nou ecranul de start. Muzica se oprește complet la reluare, oprirea sunetului sau ascunderea paginii. Progresul nu este salvat după închiderea paginii.

## De ce este interfața mai simplă

Modificările sunt alegeri de design informate de sursele de mai jos, nu o validare prin testare cu copii:

- [Google — Designing engaging apps](https://developers.google.com/building-for-kids/designing-engaging-apps): recomandă pictograme pentru cei care nu citesc, ținte mari pentru atingere, reacții audio și vizuale după acțiune, indicii pentru greșeli și evitarea distragerilor inutile. În joc: pictograme consecvente, bifă/reîncercare distincte, ajutor treptat și muzică doar la final.
- [EDC — Integrating Technology into Early Learning, pagina 5](https://www.edc.org/sites/default/files/uploads/Integrating-Technology-Checklist_English.pdf): recomandă materiale care nu cer citire, cu imagini clare, instrucțiuni audio lente și clare, design simplu și posibilitatea de a încerca din nou. În joc: câte o cerință scurtă, puține alegeri, demonstrație și nicio penalizare.
- [NAEYC — Principles of Child Development and Learning](https://www.naeyc.org/resources/position-statements/dap/principles/): susține utilizarea activă a tehnologiei, controlul copilului și sprijinul adaptat. În joc: copilul alege când continuă, iar indiciile cresc după nevoie. Adultul poate juca alături de copil și poate observa dacă acesta înțelege gesturile și semnalele.

Înainte de folosirea cu un grup, observă un copil jucând: înțelege triunghiul de start, săgeata și difuzorul? Recunoaște când a reușit? Poate încerca din nou fără explicații suplimentare? Aceste observații pe dispozitivul real sunt importante pentru adaptarea la copiii respectivi.

## Audio

Jocul include **72 de replici MP3 în română**, generate în prealabil cu vocea **Microsoft `ro-RO-EmilNeural`**, la ritmul `-8%` și fără modificarea înălțimii. Sunt acoperite introducerea, învățarea, cele cinci misiuni, toate indiciile accesibile, felicitările, demonstrația și proba de voce. Vocea este sintetică neurală, nu o înregistrare a unui actor. Microsoft listează vocea în [catalogul vocilor române](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=text-to-speech).

Replicile se redau **integral din folderul local `audio/voice-ro/`**. Nu sunt fragmentate în propoziții și nu li se schimbă artificial intonația în browser. Același element audio este reutilizat pentru redare, inclusiv pe tabletă. Săgeata galbenă așteaptă terminarea replicii; o scurtă pauză de siguranță protejează finalul ultimului cuvânt înainte de schimbarea ecranului.

În secțiunea **„Vocea lui Rudolf · pentru adult”**, sub joc, poți asculta o probă a vocii incluse. O probă separată este și în `audio/rudolf-proba.mp3`. Jocul nu cere internet, un cont sau un serviciu vocal online pentru redarea acestor fișiere. Păstrează **întregul folder audio** când muți sau publici jocul.

Web Speech API rămâne doar o rezervă dacă un fișier lipsește ori nu poate fi redat. Rezerva acceptă doar o voce declarată română și rostește replica întreagă la înălțimea implicită. Dacă nici o voce română nu există, nu selectează o voce străină: afișează un mesaj pentru adult și jocul continuă. Timbrul și pronunția rezervei depind de vocile browserului, conform [documentației Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices).

- Apasă **butonul verde** sau **Ascultă o probă** înainte de a verifica vocea. Browserul poate condiționa sunetul de interacțiunea inițială.
- Butonul cu difuzor din partea dreaptă sus oprește sau pornește atât vocea, cât și efectele sonore.
- O cerere explicită de repetare oprește redarea precedentă și reia întreaga replică. Replicile și muzica finală nu se suprapun. Când pagina este ascunsă, sunetul se oprește; la întoarcere poți apăsa **difuzorul mare**.
- Fișierele incluse funcționează offline. Doar vocea de rezervă a browserului poate depinde de servicii online.
- Dacă nu auzi vocea, verifică volumul, difuzorul și sunetul filei; apasă **difuzorul mare**. Verifică și existența fișierelor din `audio/voice-ro/`. După o actualizare a jocului, reîncarcă pagina cu **Ctrl+F5**.
- Dacă motorul de voce lipsește ori eșuează, jocul continuă, iar instrucțiunile sunt afișate în bula lui Rudolf. În acest caz, un adult le poate citi copilului.

### Înlocuirea vocii cu propriile înregistrări

MP3-urile sunt deja incluse și mapate în `audio/manifest.js`. Redarea nu folosește `fetch`, deci funcționează și când deschizi direct `index.html`. Pentru a înlocui anumite replici cu o voce înregistrată de tine:

1. Adaugă înregistrările în folderul `audio/`.
2. Adaugă la sfârșitul `audio/manifest.js` suprascrierile dorite. Nu șterge mapările existente. Folosește replica **exactă** din `audio/narration.json` (inclusiv diacritice și punctuație) și calea fișierului, relativă la `index.html`:

```js
Object.assign(window.RUDOLF_AUDIO, {
  "Bravo! Ai găsit bradul!": "audio/bravo-brad.mp3",
  "Da! Pe raftul roșu!": "audio/raft-rosu.mp3",
  "Nu acesta. Mai încercăm! Eu te ajut.": "audio/mai-incearca.mp3"
});
```

3. Redeschide jocul și testează fiecare înregistrare. Vocea locală are prioritate pentru replica respectivă. Dacă fișierul lipsește sau nu poate fi redat, jocul revine la vocea automată.
4. Celelalte replici continuă să folosească MP3-urile incluse. Efectele de reușită și melodia de final sunt generate local prin Web Audio API.

Poți înregistra o voce caldă, cu pauze, în ritmul natural al copilului. Jocul așteaptă terminarea felicitării înainte de următoarea cerință, fără să impună un timp de răspuns copilului.

### Regenerarea vocii (numai pentru dezvoltare)

`tools/build-voice-catalog.cjs` extrage replicile prin parcurgerea logicii reale a jocului, inclusiv variantele de ajutor. `tools/generate_voice.py` pregătește MP3-urile cu [edge-tts](https://github.com/rany2/edge-tts), apoi rescrie manifestul numai după generarea tuturor fișierelor. Instrumentul vocal și dependențele lui au fost folosite temporar la pregătire; nu sunt încărcate de `index.html` și nu sunt necesare copiilor sau educatorului.

Pentru regenerare este necesar internet și pachetul de dezvoltare `edge-tts` disponibil într-un folder de instrumente:

```sh
node tools/build-voice-catalog.cjs
python tools/generate_voice.py --tools-dir CALE_CATRE_INSTRUMENTE
node tests/run-tests.cjs
```

Dacă modifici un text rostit în `game.js`, regenerează catalogul și înregistrarea sa. Clipurile existente sunt reutilizate după numele derivat din text. Pentru o voce sau un ritm nou, folosește un folder nou pentru clipuri sau înlocuiește explicit înregistrările; simpla schimbare a metadatelor nu modifică sunetul fișierelor existente.

## Verificare înainte de utilizare

Parcurge o dată jocul pe dispozitivul pe care îl va folosi copilul:

1. **Start și învățare:** apasă triunghiul verde, ascultă introducerea, testează difuzorul mare. Verifică pronunția celor patru culori și proba de voce din secțiunea pentru adult.
2. **Misiunea 1:** răspunde greșit de trei ori la aceeași cerință. Verifică încurajarea, indiciul pulsatoriu și marginea aurie. Apoi găsește bradul, globul și cadoul. Verifică globul roșu din bara de sus.
3. **Misiunea 2:** atinge culoarea cerută. Verifică deplasarea pe raft, apariția celei de-a doua grupe de jucării și globul albastru la final.
4. **Misiunea 3:** deschide toate cele trei cadouri înainte să alegi jucăria cerută. Verifică ambele runde și globul verde.
5. **Misiunea 4:** ascultă demonstrația. Apasă difuzorul mare pentru a o relua. Completează apoi cele trei șiruri și verifică globul galben.
6. **Misiunea 5:** atinge o casă fără stea pentru a verifica încurajarea, apoi cele trei case cu stele. Fiecare trebuie să rămână luminată. Verifică steaua aurie.
7. **Final și resetare:** verifică sania, felicitarea și medalia. Muzica trebuie să pornească după voce. Testează notele muzicale, difuzorul și oprirea sunetului. Apasă săgeata circulară verde, apoi triunghiul de start. Muzica trebuie să se oprească și toate activitățile să pornească de la început.
8. **Ecran:** testează o fereastră lată de laptop, tableta în ambele orientări și atingerea pe tablă. Butoanele trebuie să poată fi apăsate fără tragere. Bara cu recompense trebuie să rămână sus când derulezi.

Animațiile respectă preferința de sistem „reducerea mișcării”. Nu există lumini intermitente rapide sau sonerii stridente pentru greșeli; reîncercarea are doar două note discrete.

### Teste automate pentru dezvoltare (opțional)

Dacă Node.js este deja disponibil:

```sh
node tests/run-tests.cjs
```

Nu instala nimic pentru a juca. Testele folosesc doar bibliotecile standard Node.js și un DOM minimal propriu. Verifică existența și integritatea cadrelor MP3, maparea tuturor replicilor, un parcurs complet fără apelarea vocii browserului, toate nivelurile de ajutor, butoanele fără text vizibil, semnalele distincte, mutarea jucăriilor, recompensele și repornirea. Verifică și protejarea ultimului cuvânt înainte de schimbarea ecranului, redarea integrală, fallback exclusiv român, mute și oprirea muzicii.

Aceste teste au trecut. Randarea vizuală și pronunția nu sunt simulate fidel de acest test. Instrumentul de browser din mediul de implementare a refuzat navigarea la `file://`; verificarea vizuală și ascultarea efectivă trebuie făcute în browserul dispozitivului final, folosind lista de mai sus.

## Publicare prin GitHub Pages

1. Creează un repository GitHub (public, dacă folosești GitHub Free).
2. Încarcă fișierele și folderele proiectului **în rădăcina repository-ului**, astfel încât `index.html` să fie direct vizibil în lista principală. Păstrează folderele `assets/` și `audio/`.
3. Deschide **Settings → Pages**.
4. La **Build and deployment → Source**, alege **Deploy from a branch**.
5. Selectează ramura care conține fișierele (de obicei **main**) și folderul **/(root)**, apoi **Save**.
6. Așteaptă publicarea. În aceeași pagină apare linkul jocului, de obicei `https://UTILIZATOR.github.io/NUME-REPOSITORY/`.
7. Deschide linkul pe tabletă sau tabla interactivă și apasă triunghiul verde. Testează vocea pe fiecare dispozitiv.

Fișierul `.nojekyll` inclus permite publicarea ca site static. Nu este necesar un proces de build. Vezi și [ghidul oficial GitHub Pages](https://docs.github.com/en/pages/quickstart).

Publicarea este opțională; varianta locală cu `index.html` funcționează independent de GitHub Pages.

## Fișiere

```text
index.html           Pagina de pornire și structura aplicației
styles.css           Aspect, variante responsive și animații
game.js              Poveste, învățare, misiuni, ajutor și recompense
audio.js             Voce, redare MP3 locală și efecte sonore
assets/art.js        Ilustrații SVG originale pentru decor și personaje
assets/favicon.svg   Pictograma jocului
audio/manifest.js    Maparea tuturor replicilor la fișiere MP3 locale
audio/narration.json Catalogul textelor rostite
audio/voice-ro/      Cele 72 de înregistrări MP3 cu voce română neurală
audio/rudolf-proba.mp3 Probă cu noua voce
tests/run-tests.cjs  Verificări funcționale fără pachete externe
tests/mp3-info.cjs   Verificarea integrității fișierelor MP3
tools/              Instrumente opționale de pregătire a înregistrărilor
.nojekyll            Configurație statică pentru GitHub Pages
README.md            Instrucțiunile de față
```

HTML, CSS și JavaScript vanilla. Fără framework-uri, fonturi online, biblioteci externe, conturi, reclame, analiză de trafic, baze de date sau salvarea datelor copilului.
