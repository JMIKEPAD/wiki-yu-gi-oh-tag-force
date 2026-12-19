# TAG FORCE GX Database (sito non ufficiale)

Sito statico in italiano e inglese sul remake Yu-Gi-Oh! TAG FORCE GX (uscita 16 febbraio 2027): quali carte ci sono e dove ottenerle (busta o duellante).
Questo file viene aggiornato a ogni modifica del codice: stato, decisioni e cronologia sono qui sotto.

## Stato delle fasi
| Fase | Stato |
|---|---|
| 1. Sito base (homepage, database carte griglia/lista, ricerca, filtri, scheda carta, IT/EN, segnaposto ban list e online) | Fatto. Provato in locale e online |
| 2. Dati dell'originale (carte e buste da Yugipedia) | Import eseguito. 179 nomi non risolti in `data/unresolved.txt`, da controllare |
| 2b. Drop dei duellanti | Messo da parte (non è detto che il gioco li preveda). Possibile fonte alternativa: "nel mazzo di…" da Yugipedia |
| 3. Segnalazioni senza account GitHub | Fatto. Modulo Tally pubblicato e collegato alle schede (da provare online) |
| 3b. Restyling grafico (stile Duel Academy) | Fatto. Home ed effetti approvati; scheda carta e sfondo rifatti nella v3, da provare |
| 3c. Collezione personale ("che ho / che mi mancano") | Fatto, da provare |
| 3d. Draft di carte (mazzo da copiare a mano nel gioco, con codice da condividere con gli amici) | Fatto, da provare |
| 3e. Draft partner e ricetta | Struttura pronta, mancano i dati reali (`data/recipes.json`) |
| 3f. Sfida: estrazione di coppie di duellanti | Struttura pronta, mancano i dati reali (`data/teams.json`) |
| 4. GitHub Actions per aggiornare i dati | Da fare, a fine progetto |
| 5. Ban list | Da fare, dopo l'uscita del gioco |
| 6. Collezione personale ("mi mancano") | Da fare |
| 7. Verifica dei dati sul remake, percentuali, mazzi online | Dopo il 16 febbraio 2027 |

## Decisioni prese
- Pubblicazione su GitHub Pages (gratuito, sito statico).
- Si parte dalle carte, buste e drop dell'originale (Tag Force 3) e si confronta con il remake dopo l'uscita.
- Ogni dato ha uno stato ("dall'originale, da verificare", "verificato nel remake") e le percentuali mostrano il numero di campioni.
- Struttura: homepage, database carte (griglia con ingrandimento al passaggio del mouse, lista ad accordion, ricerca e filtri), ban list, sezione online.
- Immagini delle carte ospitate in locale (piccole) e scaricate dallo script, non collegate direttamente.
- Le segnalazioni devono poterle fare tutti, quindi niente account GitHub: modulo esterno, risposte riviste a mano prima di entrare nei dati.
- Modulo scelto: Tally (Google Forms non era creabile da Claude). Link: https://tally.so/r/OQPYzk. Campi: carta (precompilata dal sito), tipo di fonte, nome busta o duellante, versione del gioco, percentuale o prove (facoltativo), anti-spam captcha.
- Sito bilingue italiano e inglese.
- Draft: si sceglie una carta alla volta tra pacchetti casuali (default 40 carte, 5 per scelta, max 3 copie, niente Extra Deck); la lista si copia e si ricrea a mano nel gioco. Con lo stesso codice (seed) gli amici ottengono gli stessi pacchetti. Possibile anche pescare solo da una busta.
- Partner e ricetta: si sceglie il partner tra 3 estratti e poi una delle sue ricette (mazzi del gioco). Sfida: estrazione casuale di una coppia di duellanti, con elenco di quelle già battute (salvato nel browser).
- Collezione: salvata nel browser (`localStorage`), nessun account.
- Stile grafico: Duel Academy (rosso Slifer, giallo Ra, blu Obelisk, atmosfera anime GX). Priorità: 1 homepage d'impatto, 2 effetti sulle carte, 3 scheda carta, 4 dettagli per tornare sul sito. Blu = buste, rosso = duellanti, giallo = segnalazioni.
- CSS e JavaScript in file separati (`css/style.css`, `js/i18n.js`, `js/app.js`). Niente SCSS per ora: da rivalutare quando passiamo alle GitHub Actions.
- Passaggio alle GitHub Actions solo a progetto finito.
- Fonte buste: Yugipedia (CC BY-SA), citata nel footer. Le pagine elencano carte e rarità, non le percentuali di drop.

## Struttura
- `index.html`: struttura della pagina.
- `css/style.css`: stile (colori, griglia, modo scuro).
- `js/i18n.js`: testi italiani e inglesi.
- `js/features.js`: collezione, draft, partner e ricetta, sfida.
- `data/recipes.json`: ricette dei partner `[{partner, name, cards:[{name, qty}]}]` (oggi solo esempi dimostrativi).
- `data/teams.json`: coppie di duellanti `[{a, b}]` (oggi solo esempi dimostrativi).
- `js/app.js`: logica del sito. In cima c'è `FORM`, il link al modulo Tally per le segnalazioni.
- `data/cards.json`: carte (oggi 4 di esempio).
- `data/card_ids.txt`, `data/sources_packs.json`, `data/sources.json`, `data/packs.json`, `data/unresolved.txt`: dati di partenza, fonti e scarti.
- `scripts/fetch_packs.py`: importa le buste dell'originale da Yugipedia.
- `scripts/fetch_data.py`: crea `cards.json` (EN + IT) e scarica le immagini in `img/`.

## Pubblicare
1. Carica tutti i file su un repository GitHub pubblico.
2. Settings → Pages → "Deploy from a branch", branch `main`, cartella `/ (root)`.
3. In locale serve un server (`python -m http.server`), perché aprire `index.html` con doppio clic non carica i dati.

## Aggiornare i dati
1. `pip install requests beautifulsoup4`
2. `python scripts/fetch_packs.py` (crea elenco carte e associazione carta-busta; i nomi non trovati vanno in `data/unresolved.txt`; correzioni a mano in `data/aliases.json`, formato `{"Nome su Yugipedia": "ID carta"}`). La prima volta scarica l'elenco completo delle carte e lo salva in `scripts/.cache/`.
3. `python scripts/fetch_data.py` (crea `data/cards.json` e scarica le immagini).
4. Fonti manuali, per esempio i duellanti, in `data/sources.json` (formato nel commento di `scripts/fetch_data.py`).
5. Carica le modifiche su GitHub.

## Cronologia
- 2026-12-17: prima versione del sito (fase 1), provata in locale e online.
- 2026-12-17: aggiunti `fetch_packs.py` (buste da Yugipedia), merge delle fonti in `fetch_data.py`, rarità nelle fonti e citazione di Yugipedia nel footer.
- 2026-12-17: README con stato delle fasi e decisioni. Prossimo passo: collegare un modulo di segnalazione senza account GitHub al posto del link alle Issue.
- 2026-12-17: creato e pubblicato il modulo Tally; il link "Segnala una fonte" nella scheda carta ora apre il modulo con il nome della carta già compilato. Rimossa la costante `REPO` da `index.html`. Prossimo passo: provare il modulo online, poi dati dei duellanti e GitHub Actions.
- 2026-12-17: corretto l'errore di codifica su Windows (`UnicodeEncodeError` cp1252): gli script ora leggono e scrivono i file sempre in UTF-8.
- 2026-12-17: separati CSS e JavaScript da `index.html` in `css/style.css`, `js/i18n.js` e `js/app.js`. Link con parametro di versione (`?v=1`) da aumentare a ogni modifica per evitare la cache del browser.
- 2026-12-18: restyling grafico. Homepage con hero e carte animate, contatori, tre riquadri (buste, duellanti, segnalazioni) e carta del giorno. Carte che si inclinano e brillano al passaggio del mouse, animazione d'ingresso, scheda carta con alone colorato per fonte. Versione dei file portata a `?v=2`.
- 2026-12-18: scheda carta rifatta (tipo, ATK/DEF, effetto in riquadro, fonti con barra della percentuale, carte con la stessa fonte) con pulsanti al posto dei link "torna alle carte" e "segnala". Sfondo con aloni colorati che si muovono lentamente (si disattivano con il movimento ridotto). Versione dei file `?v=3`.
- 2026-12-18: sfondo più visibile (aloni più marcati, ciclo di 22 secondi, spostamento più ampio). Scheda carta con bordo sfumato rosso-giallo-blu e alone a tre colori al posto del solo blu. Versione dei file `?v=4`.
- 2026-12-18: corretto un errore della v3: la barra della percentuale usava la classe `bar`, la stessa della barra dei filtri, che per questo risultava nascosta. Ora la barra della percentuale si chiama `rbar`. Versione dei file `?v=5`.
- 2026-12-18: sfondo ridisegnato: tre aloni più piccoli e definiti (erano troppo grandi e sfumati, e il movimento non si notava) con traiettoria più ampia. Rimosse le definizioni duplicate. Versione dei file `?v=6`.
- 2026-12-18: sfondo reso statico (niente animazione, che stancava). Tre aloni più grandi ancorati agli angoli (blu in alto a sinistra, rosso in basso a destra, giallo in alto a destra), centro neutro per non disturbare la lettura, texture a righe diagonali molto leggera come nella home e versione più intensa per il tema scuro. Gli aloni non escono più dallo schermo. Versione dei file `?v=7`.
- 2026-12-18: sfondo: aggiunto il quarto angolo (giallo in basso a sinistra, prima vuoto) e reso più presente il giallo, che essendo un colore chiaro appariva più debole di rosso e blu. Ora: blu in alto a sinistra, giallo in alto a destra e in basso a sinistra, rosso in basso a destra. Versione dei file `?v=8`.
- 2026-12-19: import delle buste eseguito sul computer dell'utente (179 nomi non risolti). Aggiunta la paginazione dell'elenco carte (60 per pagina in griglia, 30 in lista) per evitare gli scatti con migliaia di carte; la pagina si azzera quando cambiano ricerca, filtri o vista. Versione dei file `?v=9`.
- 2026-12-19: riconoscimento dei nomi più robusto in `fetch_packs.py`: scarica una sola volta tutte le carte e le confronta ignorando accenti, trattini, cancelletti e punteggiatura (risolve casi come "Jinzo 7" = "Jinzo #7", "Ally of Justice - Catastor", "Cú Chulainn"), poi prova il passcode da Yugipedia. Aggiunti `data/aliases.json` opzionale e `.gitignore`. Dopo la prima esecuzione i nomi non risolti erano 179, da rieseguire per vedere il nuovo risultato.
- 2026-12-19: `fetch_packs.py` ora gestisce le risposte vuote o limitate di Yugipedia: controlla la risposta, riprova con pause crescenti (rispetta `Retry-After`), salva ogni risposta in `scripts/.cache/wiki/` così un nuovo lancio riparte da dove si era fermato, e a fine corsa elenca le pagine non scaricate.
- 2026-12-19: dopo il secondo import restavano 54 nomi non trovati: sono in gran parte carte che esistono solo nell'anime o nei videogiochi. `fetch_packs.py` ora crea per ognuna una carta extra (`data/extra_cards.json`, id `tf3-<numero interno>`) con tipo, ATK/DEF e testo presi dalla pagina "(Tag Force 3)" di Yugipedia, e ne conserva le buste. Senza immagine mostrano il dorso di una carta. La scheda carta indica la fonte dei dati. `unresolved.txt` ora elenca solo i nomi senza pagina su Yugipedia. Versione dei file `?v=10`.
- 2026-12-19: dopo l'import delle carte extra (52 create) restavano 2 nomi senza dati. "Saurobeast Brachion" è il nome usato dal gioco per "Sauropod Brachion": aggiunto l'alias in `data/aliases.json` (ora gli alias possono contenere anche il nome corretto, non solo l'ID). Per "Crystal Counter" il controllo del passcode e la pagina "(Tag Force 3)" provano anche il titolo "(card)". I testi delle carte extra non hanno più spazi prima della punteggiatura né l'asterisco finale.
- 2026-12-19: aggiunte le nuove funzioni (`js/features.js`): collezione personale (pulsante nella scheda carta, spunta sulle carte, filtro "che ho / che mi mancano"), pagina Draft con draft di carte e draft partner + ricetta, pagina Sfida con l'estrazione di coppie. Menu con due voci in più. Ricette e coppie usano file dati con esempi dimostrativi da sostituire. Corretta una gara di caricamento: il sito ora parte a pagina caricata (`load`). Provato con un browser simulato: filtri, collezione, draft completo da 40 carte (max 3 copie, annulla, stesso codice = stessi pacchetti), ricette, sfida. Versione dei file `?v=11`.
