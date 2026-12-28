# Strade vere per Codice Rosso (gioco 6 del Derby)

Richiesta di Mat (20/12/2026): guidare in 3D sulle strade vere di San Marino "come su Google Maps",
con incroci e rotonde reali. La Centrale dà via + castello, si parte dall'Ospedale di Stato,
ogni scelta sbagliata a un incrocio costa secondi.

## Dati
1. `curl -s https://overpass-api.de/api/interpreter --data-urlencode data@tools/strade/query.overpassql > /tmp/sm.json`
   (serve l'ambiente cloud "Turni 118 (strade OSM)", che permette overpass-api.de)
2. `python3 tools/strade/build_strade.py /tmp/sm.json derby/strade-sm.json`

Formato di `strade-sm.json` (coordinate in decimetri, x est, y nord, origine o=[43.94,12.46]):
- `N` nodi del grafo [x0,y0,x1,y1,...] (solo incroci e fine strada; i nodi a 2 rami della stessa via sono fusi)
- `E` tratti [a, b, classe, flag, nome, [punti intermedi x,y,...]]
  classe 0 superstrada, 1 principale, 2 secondaria, 3 terziaria, 4 comunale, 5 vicolo;
  flag 1 senso unico a→b, 2 rotonda, 4 galleria, 8 ponte
- `names` nomi delle vie; `S` vie per le chiamate [nome, castello, località, [tratti]]
- `C` castelli [nome, x, y]; `H` ospedale [x,y]; `B` edifici [altezza dm (0 = ignota), x,y,...]
- Solo la componente fortemente connessa più grande: da ogni punto si arriva ovunque.
- Attribuzione obbligatoria nel gioco: "© OpenStreetMap contributors".

Provato solo su dati finti (overpass bloccato nel primo thread): da verificare sui dati veri
(tempo del passo di fusione, dimensione del file, nomi dei castelli nelle relazioni admin_level=8).

## Motore previsto (piano, non ancora scritto)
- Il mezzo segue il grafo: tratto, verso, distanza percorsa, scostamento laterale (corsia di destra).
  Curva liscia negli incroci (Bezier tra fine del tratto e inizio del successivo, raggio ~6 m).
- Scelta all'incrocio = "metti la freccia": ◀ ▶ (o ← →) spostano la scelta tra le uscite, chip
  toccabili con freccia + nome via; default la più dritta o la stessa via. Rotonde = anelli OSM:
  a ogni nodo dell'anello si sceglie "esci" o "continua".
- Giusto/sbagliato: Dijkstra al contrario dal tratto di arrivo; sbagliata se costo uscita >
  migliore + max(120 m, 8%) → −5 s, radio "Ricalcolo", poi chip INVERSIONE come nella v2.
- Cartelli blu agli incroci con strade di classe ≤3: per ogni uscita i castelli raggiunti più in
  fretta da lì (Dijkstra da ogni centro castello al caricamento).
- Mondo: nastri stradali uniti in una geometria (larghezza per classe, materiale con/ senza riga di
  mezzo), dischi d'asfalto negli incroci, isola verde nelle rotonde, edifici estrusi a blocchi
  (finestre accese di notte), nebbia ~250 m, Monte Titano come sfondo nella direzione vera.
- Traffico: ~14 auto sul grafo vicino al giocatore; davanti nella tua corsia ti rallentano; la
  SIRENA le fa accostare. Minimappa ruotata "testa in su" con le vie vere e il punto d'arrivo.
- Restano: gettone, saveGame(6), record b6, radio con le facce, turbo.

## 20/12: dati veri scaricati da Overture Maps (strada usata)
Dal cloud di Claude overpass-api.de chiudeva la connessione, quindi i dati arrivano da Overture Maps
(gli stessi dati OpenStreetMap, ridistribuiti in Parquet su Amazon S3, pubblici):
`python3 tools/strade/overture_to_osm.py /tmp/sm.json` scrive un JSON nel formato di Overpass,
poi `build_strade.py` come sopra. Overture non segna le rotonde e spesso perde il senso unico:
lo script le ricava dalle vie OSM chiuse ad anello, corte e tonde (senso antiorario).
Risultato (release 2026-12-16.0): 2350 incroci, 3012 tratti, 580 vie per le chiamate, 9 castelli, 8767 edifici.
Il motore è in `derby/codice.js` (v3).

## Togliere i grovigli (28/12)

Dopo `build_strade.py`: `python3 tools/strade/semplifica.py derby/strade-sm.json /tmp/s.json` e poi copiare il risultato
su `derby/strade-sm.json` (una volta sola: il file nel repo è già semplificato). Ponti e sottopassi li separa in altezza `codice.js` (DECK).
