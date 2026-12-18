# TAG FORCE GX Database (sito non ufficiale)

Sito statico in italiano e inglese sul remake Yu-Gi-Oh! TAG FORCE GX (uscita 16 febbraio 2027): quali carte ci sono e dove ottenerle (busta o duellante).
Questo file viene aggiornato a ogni modifica del codice: stato, decisioni e cronologia sono qui sotto.

## Stato delle fasi
| Fase | Stato |
|---|---|
| 1. Sito base (homepage, database carte griglia/lista, ricerca, filtri, scheda carta, IT/EN, segnaposto ban list e online) | Fatto. Provato in locale e online |
| 2. Dati dell'originale (carte e buste da Yugipedia) | In corso. Script `fetch_packs.py` scritto, da provare sul tuo computer |
| 2b. Drop dei duellanti | Da fare. Fonte non ancora trovata |
| 3. Segnalazioni senza account GitHub | Fatto. Modulo Tally pubblicato e collegato alle schede (da provare online) |
| 3b. Restyling grafico (stile Duel Academy) | Fatto. Home ed effetti approvati; scheda carta e sfondo rifatti nella v3, da provare |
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
- Stile grafico: Duel Academy (rosso Slifer, giallo Ra, blu Obelisk, atmosfera anime GX). Priorità: 1 homepage d'impatto, 2 effetti sulle carte, 3 scheda carta, 4 dettagli per tornare sul sito. Blu = buste, rosso = duellanti, giallo = segnalazioni.
- CSS e JavaScript in file separati (`css/style.css`, `js/i18n.js`, `js/app.js`). Niente SCSS per ora: da rivalutare quando passiamo alle GitHub Actions.
- Passaggio alle GitHub Actions solo a progetto finito.
- Fonte buste: Yugipedia (CC BY-SA), citata nel footer. Le pagine elencano carte e rarità, non le percentuali di drop.

## Struttura
- `index.html`: struttura della pagina.
- `css/style.css`: stile (colori, griglia, modo scuro).
- `js/i18n.js`: testi italiani e inglesi.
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
2. `python scripts/fetch_packs.py` (crea elenco carte e associazione carta-busta; i nomi non trovati vanno in `data/unresolved.txt`).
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
