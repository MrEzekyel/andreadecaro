# Domande e risposte

Le prime 10 hanno avuto risposta da Andrea il 21/12/2026: sotto c'è la decisione e cosa ho cambiato.
Le ultime (11-13) sono nuove, nate dalle risposte: per ognuna c'è l'ipotesi prudente con cui vado avanti.

## Decise

1. **Prezzi.** Prezzo pieno **3,99 €/mese** oppure **35,99 €/anno** (4 × 12 − 25% − 0,01). Chi entra in lista d'attesa sceglie
   **una** offerta: **2 mesi a 1,99 €** (poi prezzo pieno) oppure **il primo anno a 23,99 €**.
   Fatto: `social/config.json` → `pricing`, landing, regole di contenuto, idee BOFU. Il form chiede quale offerta si preferisce (`offer`).
   Resta da allineare `apple-pay-tracker/CLAUDE.md`, che dice ancora «2 mesi gratis, poi 1,99 €/mese o 15 €/anno».

2. **Durata dello sconto.** Coperta dalla 1: il mensile vale 2 mesi, l'annuale il primo anno. `EARLY_BIRD_DURATION` non esiste più.

3. **Posti.** Illimitati (`pricing.seats: null`): non si parla mai di posti limitati.

4. **Come funziona l'automatico.** Oggi l'app legge i pagamenti con un account Enable Banking collegato. Diventerà multi-utente:
   ogni account si aggiorna da ogni 10 minuti (se il piano a pagamento di Enable Banking lo permette) a 4 volte al giorno in orari
   fissi, con la notifica «Nuovi pagamenti aggiunti, verificali».
   Nei contenuti resta «tracciamento automatico delle spese» senza promettere il collegamento alla banca (vedi la 11).

5. **Campo banca.** Facoltativo; si potranno collegare tutte le banche coperte da Enable Banking. Il menu della landing resta
   con le banche più diffuse più «Altra».

6. **Prezzi da file.** No: la pagina è statica. Tolto `landing/offerta.json`; prezzi scritti in `index.html`, endpoint in una costante
   dello script. Il sistema social li prende da `config.json` → `pricing`: se cambiano, vanno cambiati in tutti e due.

7. **Storie senza pubblicazione automatica.** Confermato (`stories_autopublish: false`).

8. **Git.** Il codice di Clinck sta su `MrEzekyel/andreadecaro`. ClinckSocial ora è la cartella `clinck-social/` di quel repository,
   con la sua storia, sul branch `claude/clinck-social` (creato dal branch dell'app `claude/apple-pay-payment-tracker-6o1dxc`).
   Attenzione: il repository è **pubblico**, quindi tutto quello che sta in `clinck-social/` è leggibile da chiunque.
   Per questo i loghi e le icone di Rainbow Six ereditati da Five Stack (`video/public/brand`, `ranks`, `bg-facility.webp`)
   non sono nel repository, nemmeno nella storia: restano solo in locale, ignorati da git.

9. **Livello dei video.** Spot pubblicitario televisivo, professionale, non semplice motion graphics. Andrea può mandare esempi.
   Conseguenza per la Fase 3: Remotion da solo non basta. Servono riprese vere o generate (persone, luoghi, iPhone in mano),
   voce, musica con licenza e un montaggio da spot; Remotion resta per le parti con l'interfaccia dell'app e i prezzi.
   Da decidere nella sessione dedicata ai temi, partendo dagli esempi.

10. **Pagamenti da verificare.** Verificato nel codice attuale (`origin/claude/apple-pay-payment-tracker-6o1dxc`, 21/12):
    - c'è il controllo di fine mese (`components/MonthCheck.tsx`): a mese chiuso chiede se il totale corrisponde all'estratto conto
      («Sì, corrisponde» / «Manca qualcosa»);
    - c'è la revisione dell'import dell'estratto conto (`screens/ImportReviewScreen.tsx`) con la sezione **«Da controllare»** in cima,
      poi le righe per esercente, poi **«Escluse»**;
    - **non** c'è ancora una lista di «nuovi pagamenti da verificare» né la notifica «Nuovi pagamenti aggiunti, verificali».
    Quindi i video possono mostrare solo il controllo di fine mese e la revisione dell'import. La notifica e la verifica dei nuovi
    pagamenti si mostrano solo quando esistono nell'app.

## Nuove

11. **Enable Banking non è nel codice su GitHub.** Sul branch dell'app non c'è nessuna integrazione Enable Banking: l'automatico
    passa ancora da Comandi rapidi e notifiche di Wallet (`supabase/functions/ingest-payment`), e `apple-pay-tracker/README.md`
    dice «Nessun collegamento bancario (Open Banking / PSD2)». Forse il lavoro è in locale o su un branch non pubblicato.
    *Ipotesi*: i contenuti non nominano né banche né Apple Pay, come prima. Quando la versione multi-utente esiste, si decide
    se dire «colleghi la tua banca».

12. **Annuale early bird: quanto esattamente?** Nelle richieste hai scritto «1,99 × 12» (= 23,88 €), nelle domande
    «2 × 12 − 0,02» (= 23,98 €), indicato come 23,99 €. *Ipotesi*: **23,99 €**, il valore finale che hai scritto.

13. **Dopo il primo anno scontato.** *Ipotesi*: l'annuale si rinnova a prezzo pieno (35,99 €). La landing dice «il primo anno a
    23,99 €» e «prezzo pieno 35,99 € all'anno», senza scrivere il rinnovo in modo esplicito. Da confermare prima di pubblicare.
