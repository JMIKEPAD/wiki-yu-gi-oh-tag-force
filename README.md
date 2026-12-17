# TAG FORCE GX Database (sito non ufficiale)

Sito statico in italiano e inglese sul remake Yu-Gi-Oh! TAG FORCE GX (uscita 16 febbraio 2027): quali carte ci sono e dove ottenerle (busta o duellante).
Questo file viene aggiornato a ogni modifica del codice: stato, decisioni e cronologia sono qui sotto.

## Stato delle fasi
| Fase | Stato |
|---|---|
| 1. Sito base (homepage, database carte griglia/lista, ricerca, filtri, scheda carta, IT/EN, segnaposto ban list e online) | Fatto. Provato in locale e online |
| 2. Dati dell'originale (carte e buste da Yugipedia) | In corso. Script `fetch_packs.py` scritto, da provare sul tuo computer |
| 2b. Drop dei duellanti | Da fare. Fonte non ancora trovata |
| 3. Segnalazioni senza account GitHub | In corso. Serve un modulo esterno, da creare e collegare |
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
- Sito bilingue italiano e inglese.
- Passaggio alle GitHub Actions solo a progetto finito.
- Fonte buste: Yugipedia (CC BY-SA), citata nel footer. Le pagine elencano carte e rarità, non le percentuali di drop.

## Struttura
- `index.html`: tutto il sito (HTML, CSS e JS). In cima allo script ci sono `REPO` (usato oggi per le segnalazioni via GitHub) e i testi IT/EN.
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
