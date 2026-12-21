# Temi del funnel e calendario: BOZZA da approvare

**Stato: in attesa di approvazione di Andrea.** Nessun episodio, storia, script o render è stato creato.
Quando approvi (anche in parte: «sì T1, T3, M2…», «togli B6»), parte la Fase 3.

Regole applicate a tutte le idee (`social/REGOLE_CONTENUTO.md`): solo dati demo, «tracciamento automatico delle spese» senza dire come,
nessun collegamento alle banche, nessun consiglio finanziario o risparmio promesso, prezzi solo da `python -X utf8 -m clinck prezzi`,
hook leggibile dal primo fotogramma, 15-30 s, italiano.

Le funzioni citate nei MOFU esistono nell'app (verificate nel codice di `apple-pay-tracker`, schermata indicata tra parentesi).

---

## TOFU · Attirare (il problema)

Obiettivo: chi guarda si riconosce. Clinck compare solo alla fine, 2 secondi, con «link in bio». Durata 15 s.

| # | Hook (primo fotogramma) | Scena | Durata |
|---|---|---|---|
| T1 | «Quanto hai speso questo mese? Senza guardare.» | Una persona prova a rispondere; tre stime diverse a schermo, poi «non lo sa nessuno». Chiude con il totale del mese nell'app (demo). | 15 s |
| T2 | «Conta i tuoi abbonamenti. Ora.» | Elenco che si allunga riga per riga (musica, video, cloud, palestra…), con la data del prossimo addebito. Domanda finale: «Ne avevi contati di meno?» | 15 s |
| T3 | «Il foglio Excel delle spese: giorno 1 vs giorno 12» | Split screen: giorno 1 righe ordinate, giorno 12 il foglio fermo. «Il problema non è la voglia, è scriverle.» | 15 s |
| T4 | «Il caffè non è il problema.» | Contatore di uscite piccole fuori casa durante una settimana (colazione, pranzo, aperitivo), in demo. «Sono le piccole che non ricordi.» Nessuna cifra di risparmio. | 15 s |
| T5 | «"Ti giro la mia parte dopo."» | Chat di gruppo dopo una cena: tre «dopo», nessun bonifico. «Quanto ti devono, adesso?» | 15 s |
| T6 | «L'addebito che non ti ricordavi.» | Notifica di un rinnovo annuale arrivata a sorpresa (marchio generico). «Lo sapevi che scadeva oggi?» | 15 s |
| T7 | «Fine mese. Dove sono finiti?» | Calendario che scorre veloce dal 1 al 30, il saldo demo che scende a gradini senza etichette. «Ogni spesa, al suo posto.» | 15 s |
| T8 | «Carta, contanti, carta dell'altra banca.» | Tre fonti diverse che non si parlano; nessuna dà il totale. «Ti serve una risposta sola.» | 15 s |
| T9 | «In vacanza hai speso in dollari. Quanto in euro?» | Scontrini in valuta estera, la conversione a mente che non torna. | 15 s |
| T10 | «Ho provato 4 app per le spese. Le ho mollate tutte.» | Voce in prima persona (Andrea, sviluppatore da solo): perché ha costruito Clinck. Volto o solo mani, a tua scelta. | 20 s |

## MOFU · Dimostrare (l'app in uso, dati demo)

Obiettivo: far vedere l'app vera. Registrazioni schermo dell'account demo, ricostruite dove serve in Remotion. Durata 20-30 s.

| # | Hook | Cosa si vede nell'app | Durata |
|---|---|---|---|
| M1 | «Una spesa in 3 secondi.» | Aggiungi spesa a mano: importo, categoria, fatto (`AddPaymentSheet`). Il totale del mese si aggiorna. | 20 s |
| M2 | «Paghi. La spesa compare da sola.» | Elenco spese che si aggiorna con una nuova voce già categorizzata. Solo il risultato, **nessuna spiegazione del meccanismo**. Da confermare: vedi domanda 4 in `DOMANDE.md`. | 20 s |
| M3 | «Cena da 80 € in quattro. Nel tuo mese ne contano 20.» | Divisione di una spesa (`SplitEditor`) e la schermata «Mi devono» con chi ti deve quanto (`OwedScreen`). | 25 s |
| M4 | «Il tuo mese torna con l'estratto conto?» | Il controllo di fine mese (`MonthCheck`): «A novembre risultano N spese per X €. Corrisponde all'estratto conto?» con «Sì, corrisponde» / «Manca qualcosa». La riga che spiega cosa l'automazione non vede va tagliata dall'inquadratura (spiega il meccanismo). | 20 s |
| M5 | «Quanto puoi ancora spendere questo mese?» | Il semicerchio della Home con «restano X €», la spesa media al giorno e la proiezione di fine mese (`SemiGauge`). | 20 s |
| M6 | «I prossimi addebiti, prima che arrivino.» | Sezione «Prossimi addebiti» con le rate e gli abbonamenti dei prossimi giorni (`RecurringScreen`, Home). | 20 s |
| M7 | «Questo mese contro i mesi scorsi.» | Barre dei mesi (`MonthBars`) e statistiche per categoria (`StatsScreen`). | 25 s |
| M8 | «Un limite per ogni categoria.» | Impostare un limite e vederlo nella Home (`LimitsScreen`). Nessuna promessa di «spendere meno». | 20 s |
| M9 | «Hai pagato in dollari? Clinck lo converte al cambio di quel giorno.» | Spesa in valuta estera con importo originale e convertito. | 20 s |
| M10 | «I tuoi dati restano tuoi.» | Blocco con Face ID ed esportazione dei dati in CSV (`ExportScreen`). | 20 s |

Escluso di proposito: il modulo investimenti (PAC, rendimenti). È gratis e funziona, ma mostrare rendimenti si avvicina al consiglio
finanziario. Se lo vuoi, si fa un episodio a parte con regole dedicate.

## BOFU · Convertire (waiting list con sconto early bird)

Obiettivo: iscrizione su `clinck.it`. Prezzi da `social/config.json` → `pricing` al momento del render. Durata 15-20 s.
Offerta early bird (decisa il 21/12): prezzo pieno 3,99 €/mese o 35,99 €/anno; chi è in lista sceglie **2 mesi a 1,99 €**
(poi 3,99 €) **oppure il primo anno a 23,99 €**. Posti illimitati: nessuna urgenza finta.

| # | Hook | Scena | Durata |
|---|---|---|---|
| B1 | «Clinck non è ancora sull'App Store. Puoi entrare prima.» | Tre schermate dell'app in sequenza, poi il form della waiting list. | 15 s |
| B2 | «3,99 € al mese. Per chi è in lista: 1,99 € i primi 2 mesi.» | Prezzo pieno barrato, prezzo early bird mensile. Numeri da config. | 15 s |
| B3 | «Un anno di Clinck a 23,99 €. Solo per la lista d'attesa.» | Annuale pieno 35,99 € barrato, 23,99 € il primo anno (circa 2 € al mese). | 15 s |
| B4 | «Perché una lista d'attesa?» | Andrea spiega in 15 s: app fatta da una persona, prima di pagare Apple vuole sapere se interessa. Onesto, niente urgenza finta. | 20 s |
| B5 | «Tre cose che Clinck fa. In 15 secondi.» | Riassunto veloce di M1, M3, M5, poi «lista d'attesa: link in bio». | 15 s |
| B6 | «Quanto costa, quando esce, cosa fa.» | FAQ lampo. Sul «quando esce»: «ti scriviamo noi», nessuna data inventata. | 20 s |
| B7 | Risposta a un commento vero («Ma è gratis?») | Formato risposta ai commenti di TikTok/IG, con il prezzo early bird. Si fa solo quando arriva un commento vero. | 15 s |
| B8 | «Scegli l'offerta oggi, paghi solo al lancio.» | Il form della landing con la scelta fra le due offerte. Chi si iscrive oggi non paga niente (vero finché non ci sono pagamenti). | 15 s |
| B9 | «L'app che uso tutti i giorni per le mie spese.» | Una giornata con Clinck in demo (mattina, pranzo, sera), chiusura sulla waiting list. | 20 s |

---

## Calendario settimanale proposto

Ritmo sostenibile per una persona sola, più leggero di Five Stack (4 video): **3 video a settimana**, gli stessi su Instagram e TikTok,
più 1-2 storie Instagram al giorno. Orari da rivedere dopo 2 settimane con i dati.

| Giorno | Instagram | TikTok | Funnel |
|---|---|---|---|
| Lunedì | Storia 13:00 | — | storia «problema» |
| Martedì | Reel 18:30 · storia 13:00 · storia 19:00 (anteprima del Reel) | stesso video, bozza alle 18:30, pubblichi tu entro le 21:00 | TOFU |
| Mercoledì | Storia 13:00 | — | storia «demo» |
| Giovedì | Reel 18:30 · storie 13:00 e 19:00 | stesso video 18:30-21:00 | MOFU |
| Venerdì | Storia 13:00 | — | storia «waitlist» |
| Sabato | Storia 13:00 | eventuale extra solo TikTok (riuso di un TOFU che ha funzionato) | — |
| Domenica | Reel 18:30 · storie 13:00 e 19:00 | stesso video 18:30-21:00 | BOFU (a settimane alterne MOFU finché la durata dello sconto non è decisa) |

- **Storie**: rotazione dello slot delle 13:00 fra `problema` (domanda o sondaggio scritto), `demo` (una schermata con una frase) e
  `waitlist` (richiamo alla lista d'attesa). Lo slot delle 19:00 c'è solo nei giorni dei video: anteprima del Reel o conto alla rovescia.
- **Approvazione**: niente esce senza il tuo ✅ (le storie non si pubblicano da sole, a differenza di Five Stack).
- **TikTok**: a mano. All'orario il bot ti manda il video da salvare e la caption da copiare; pubblichi tu e premi «Pubblicato».

## Link alla waiting list

- **Bio Instagram**: `https://clinck.it/?utm_source=instagram&utm_medium=bio&utm_campaign=waitlist`.
  Testo bio proposto: «Le tue spese, tutte in un posto. App iOS in arrivo · lista d'attesa con sconto ↓».
- **Bio TikTok**: `https://clinck.it/?utm_source=tiktok&utm_medium=bio&utm_campaign=waitlist`. Il link in bio su TikTok può richiedere
  un account Business o una soglia di follower: da verificare quando crei l'account (vedi richieste). Finché non c'è, «link sul profilo Instagram».
- **Storie**: l'API non permette lo sticker con link. Proposta: le storie automatiche scrivono «link in bio» nell'immagine; 1-2 volte
  a settimana fai tu a mano una storia con lo sticker link verso `https://clinck.it/?utm_source=instagram&utm_medium=story&utm_campaign=waitlist&ep=<ID>`.
- **Parametro `ep`**: identifica l'episodio. Va nei link che puoi personalizzare (sticker delle storie, risposte ai commenti, messaggi
  privati). Il link in bio è uno solo e non lo porta.
- **Caption**: chiudono con «Lista d'attesa con sconto: link in bio».

## Hashtag proposti (da approvare)

`#spese #gestionesoldi #budget #finanzapersonale #appiphone #ios #indiedev #madeinitaly`, al massimo 5 per post, a rotazione.
Esclusi quelli che promettono risultati (#risparmiare, #risparmio).

## Cosa decidi tu

1. Quali idee tenere per funnel (ne servono circa 4 TOFU, 4 MOFU, 3 BOFU per il primo mese).
2. Il calendario (3 video a settimana, orari 18:30).
3. Se compari tu in voce o in video (T10, B4).
4. Bio e hashtag.
