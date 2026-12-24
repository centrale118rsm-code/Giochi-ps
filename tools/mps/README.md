# Figure e ambienti di Mortal PS

Immagini generate con Blender (modulo Python `bpy`), nessuna persona vera.

- `tex.py` crea le immagini degli schermi (mappa, telecamere, liste).
- `scenes.py NOME DANNO(0|1) CAMPIONI SCALA FILE.png` crea un ambiente 1728×720: garage, piazzale, centrale, amb, relax, magazzino. Con DANNO 1 esce la versione danneggiata. In gioco: `derby/mps/NOME.webp` e `NOME-rotto.webp`.
- `fig.py COLORE CARTELLA` crea i pezzi del corpo in divisa (arancio, blu, rosso); `pack.py CARTELLA` li mette in un solo foglio con i giunti. In gioco: `derby/mps/corpo-COLORE.webp` e `GEN_M` in `rissa.js`.

Caratteri: Barlow Condensed e VT323, licenza SIL Open Font License 1.1.
