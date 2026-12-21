# Regole di contenuto di Clinck (vincolanti)

Valgono per la routine, per le modifiche chieste in chat (`clinck/jobs.py`) e per chiunque scriva un episodio, una storia o una caption.
Se una richiesta le viola, non si esegue: si spiega in una riga cosa non va.

## Dati e schermate
- **Solo dati demo** nei video e nelle storie: mai transazioni, importi, nomi di esercenti o saldi veri di Andrea.
  I dati demo vengono dall'account demo dell'app o da schermate che Andrea fornisce già con dati finti.
- **Fedeltà all'app reale**: le schermate mostrate corrispondono a quelle dell'app Clinck (colori, layout, testi, icone).
  Niente funzioni che l'app non ha. Il riferimento è il codice in `andreadecaro/apple-pay-tracker` e le registrazioni fornite da Andrea.

## Cosa si può promettere
- Si dice **«tracciamento automatico delle spese»**, senza spiegare come funziona.
- **Non si promette il collegamento diretto alle banche** (dipende da un contratto che non c'è ancora). Non si parla nemmeno di
  Apple Pay o dei Comandi rapidi come meccanismo, finché Andrea non lo decide.
- **Niente consigli finanziari**, niente promesse di risparmio («risparmi X € al mese», «non sforerai più»). Si mostra cosa fa l'app.
- **Niente statistiche senza fonte.**
- **Prezzi, sconto e posti solo se veri**: si leggono con `python -X utf8 -m clinck prezzi` (file `landing/offerta.json`).
  Finché la durata dello sconto è `TBD` non si cita nessuna durata. Finché i posti sono `null` non si parla di posti limitati.
- La waiting list si chiama così: «lista d'attesa» o «waiting list». Non si dice «scarica l'app»: l'app non è ancora sull'App Store.

## Forma
- **Lingua: italiano**, tono diretto e onesto, nessun tono da fintech.
- **Hook dal primo fotogramma**: frase grande e leggibile entro 0,5 s, mai nero, mai logo o intro in apertura, comprensibile senza audio.
- **Durata 15-30 s** (il render rifiuta il resto).
- Zone sicure di Reels e TikTok: niente testo importante nei 220 px in alto, nei 420 px in basso e nei 140 px a destra.
- Link: nelle caption «link in bio»; nelle storie il richiamo è scritto nell'immagine (l'API non permette sticker con link).
