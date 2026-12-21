# Cosa serve da te (Andrea)

Aggiornato il 21/12/2026 dopo le tue risposte (fasi 0, 1, 2 e 4 fatte; la Fase 3 aspetta la sessione sui temi).
Il progetto ora sta nel repository `MrEzekyel/andreadecaro`, cartella `clinck-social/`, branch `claude/clinck-social`.
In ordine: prima le decisioni che bloccano, poi gli account, poi il resto. Ogni voce: **perché**, **dove**, **come capisci di aver finito**.
Nessun token o chiave va incollato in chat: vanno solo nel file `social\.env`.

## Decisioni (bloccano il lavoro successivo)

- [ ] **1. Approvare i temi del funnel, il calendario e lo stile dei video** · *in una sessione dedicata*
  - Perché: senza approvazione non parte la Fase 3 (routine, template, episodi).
  - Dove: `docs/FUNNEL_TEMI_BOZZA.md`. Nella sessione dedicata: le idee che tieni, orari, bio, hashtag, se compari tu (T10, B4).
    Porta **qualche esempio di spot** che ti piace (link o file): il livello richiesto è da pubblicità televisiva, e gli esempi
    decidono come si producono i video (riprese, voce, musica, strumenti di generazione).
  - Finito quando: mi hai scritto «temi approvati» con l'elenco e lo stile dei video è deciso.

- [x] **2. Prezzi** · *deciso il 21/12*: 3,99 €/mese o 35,99 €/anno; in lista d'attesa 2 mesi a 1,99 € oppure il primo anno a 23,99 €.
  - Resta solo da allineare `apple-pay-tracker/CLAUDE.md` (dice ancora 1,99 €/mese o 15 €/anno con 2 mesi gratis).
  - Controllo: `python -X utf8 -m clinck prezzi` da `social\`.

- [x] **3. Durata dello sconto** · *deciso*: 2 mesi per il mensile, il primo anno per l'annuale. Posti illimitati.

- [ ] **4. Tre domande nuove** (11-13 in `docs/DOMANDE.md`): dov'è il codice Enable Banking, 23,88 o 23,99 €, rinnovo dell'annuale.
  - Finito quando: ognuna ha una risposta (anche «va bene l'ipotesi»).

## Account e accessi

- [ ] **5. Telegram: bot nel gruppo Clinck con due topic** · *.env fatto*
  - Perché: come in Five Stack, le schede da approvare e i pacchetti TikTok arrivano nel topic **Contenuti**, le notifiche
    (un messaggio al giorno, cancellato dopo 7 giorni) nel topic **Sistema**.
  - Dove:
    1. **@BotFather** → `/setprivacy` → scegli il bot → **Disable** (altrimenti nel gruppo vede solo i comandi).
    2. Aggiungi il bot al gruppo Clinck e rendilo **amministratore** con il permesso **«Elimina messaggi»**
       (serve a togliere i messaggi temporanei e i pacchetti già pubblicati).
    3. Crea i topic **Contenuti** e **Sistema** (gli altri topic e General il bot li ignora).
    4. In `social\config.json`: `telegram.enabled: true` e `bot_username`. Lascia `dry_run: true`: il bot lavora davvero nel
       gruppo, ma niente viene pubblicato e Composio resta bloccato.
    5. Avvia il demone a mano da `social\`: `python -X utf8 -m clinck.daemon` (si ferma con Ctrl+C).
       Scrivi **/id** nel topic Contenuti e poi nel topic Sistema: il bot risponde con l'id del gruppo, del topic e il tuo ID utente.
    6. In `config.json`: `telegram.group_chat_id` = id del gruppo (inizia con `-100`), `tg_topics.social` = id di Contenuti,
       `tg_topics.system` = id di Sistema. Facoltativo: `telegram.authorized_user_ids` = `["IL_TUO_ID"]` se nel gruppo ci sono
       altre persone che non devono approvare (vuoto = può approvare chiunque sia nel gruppo). Riavvia il demone.
  - Finito quando: `python -X utf8 -m clinck status` mostra `telegram_collegato: true` e il gruppo, e /id in Contenuti risponde
    «già impostato come Contenuti».

- [ ] **6. Instagram: account Business o Creator collegato a Facebook** · *in corso*
  - Perché: l'API di pubblicazione funziona solo con account professionali collegati a una pagina Facebook.
  - Dove:
    1. App Instagram, profilo di Clinck → ☰ → **Impostazioni e privacy** → **Tipo di account e strumenti**: se c'è «Passa a un account professionale» non lo è ancora. Passa a **Creator** o **Business** (per Clinck: Business, categoria «App»).
    2. Crea una **pagina Facebook** di Clinck (anche vuota) e collegala: Instagram → **Centro gestione account** oppure Meta Business Suite → Impostazioni → Account Instagram.
    3. **Composio**: crea una **nuova** connessione Instagram con l'account di Clinck (non toccare quella di @r6_fivestack). Annota l'ID della connessione.
    4. In `social\config.json`: `instagram_account` = username senza @, `instagram_account_id` = ID della connessione.
  - Finito quando: nelle impostazioni Instagram c'è «Account professionale», e in Composio la connessione nuova risulta attiva sull'account di Clinck.

- [ ] **7. TikTok: account e connessione Composio di sola lettura**
  - Perché: TikTok lo pubblichi tu a mano (deciso il 21/12). All'orario il bot ti manda **il video da salvare e la caption da copiare**,
    con il bottone «✅ Pubblicato su TikTok», come i pacchetti Reddit di Five Stack. Il demone non chiama mai TikTok.
    La connessione serve solo a me per **leggere i dati dei video** (visualizzazioni, like, commenti, condivisioni, follower).
  - Dove:
    1. Crea l'account TikTok di Clinck. Valuta subito l'**account Business** (Impostazioni → Account → Passa a account business):
       serve per il link nel profilo, altrimenti il link arriva solo oltre una soglia di follower (verifica al momento, le regole cambiano).
    2. **Composio**, nello **stesso profilo** della chiave `COMPOSIO_API_KEY` di Clinck: nuova connessione **TikTok** con l'autenticazione
       predefinita di Composio, accedendo con l'account di Clinck. **Non serve** un'app su developers.tiktok.com né la Content Posting API.
       Strumenti che userò, tutti di sola lettura: `TIKTOK_LIST_VIDEOS`, `TIKTOK_QUERY_VIDEOS`, `TIKTOK_GET_USER_STATS`.
    3. In `social\config.json`: `tiktok_account` (username senza @) e `tiktok_account_id` (ID della connessione). Lascia `tiktok_mode: "manual"`.
  - Finito quando: la connessione Composio TikTok è attiva sull'account di Clinck. Nota: `TIKTOK_LIST_VIDEOS` vede solo i video **pubblici**.

## Landing e waiting list

- [ ] **8. Scegliere dove pubblicare la landing e puntare clinck.it**
  - Perché: la pagina è pronta in `landing/` ma non è online.
  - Dove: istruzioni passo passo in `landing/PUBBLICARE.md` (Cloudflare Pages consigliato, oppure Netlify).
  - Finito quando: `https://clinck.it` apre la pagina con il lucchetto e mostra i prezzi.

- [ ] **9. Endpoint della waiting list (lo prepari tu)**
  - Perché: il form oggi non invia nulla (segnaposto `WAITLIST_ENDPOINT_URL`).
  - Dove: tabella e funzione su Supabase con doppio opt-in, contratto in `landing/PUBBLICARE.md` → «Endpoint della waiting list». Ricorda CORS e `verify_jwt`. Poi l'URL va in `landing/index.html`, costante `WAITLIST_ENDPOINT_URL` nello script.
  - Finito quando: un'iscrizione di prova dalla pagina pubblicata mostra «Controlla la tua email», arriva l'email di conferma e la riga è nel database con `utm_*`, `episode` e `offer`.

- [ ] **10. Informativa privacy e testi legali**
  - Perché: è una bozza, con parti da completare (indirizzo, email di contatto, fornitore delle email, regione Supabase, età minima, tempi di conservazione).
  - Dove: `landing/privacy.html` (le parti evidenziate), da far rivedere a un professionista insieme alle condizioni dello sconto.
  - Finito quando: non ci sono più parti evidenziate e il professionista ha dato l'ok; il riquadro «Bozza non definitiva» è tolto.

## Materiale

- [ ] **11. Schermate e registrazioni dell'app con dati demo**
  - Perché: la landing ha 3 riquadri vuoti e i video MOFU devono essere fedeli all'app.
  - Dove: dall'account demo, su iPhone.
    - Landing: 3 schermate PNG in `landing/img/` con questi nomi: `schermata-1.png` (Home con il semicerchio «restano X €»), `schermata-2.png` (elenco spese), `schermata-3.png` («Mi devono» o una spesa divisa).
    - Video: una registrazione schermo per ogni MOFU approvato (M1-M10), 10-20 s ciascuna, senza notifiche personali in alto (modalità Full immersion).
    - Controlla che non compaiano dati veri: nomi, esercenti, importi, email.
  - Finito quando: i 3 file sono in `landing/img/` e le registrazioni in una cartella che mi indichi (es. `video/public/app/`).

- [ ] **12. Logo o icona di Clinck**
  - Perché: `apple-pay-tracker/assets/icon.png` è ancora l'icona predefinita di Expo (il triangolo blu su griglia). La landing per ora usa solo la scritta «Clinck.», i video ne avranno bisogno.
  - Dove: un SVG o PNG 1024×1024 del logo, se esiste; altrimenti dimmelo e in Fase 3 propongo un logotipo coerente con il design dell'app.
  - Finito quando: il file è nel progetto o hai deciso di usare solo la scritta.

- [ ] **13. Scegliere la musica** (da decidere insieme allo stile dei video, voce 1)
  - Perché: per Five Stack si usa NCS, che richiede il credito e non è pensata per un prodotto commerciale; con Clinck è più prudente una fonte con licenza chiara per uso commerciale. Le API non permettono di usare la musica di Instagram o TikTok.
  - Dove: scegli una fonte, ad esempio Pixabay Music (gratuita, uso commerciale; evitare le tracce con «Content ID registered») o un abbonamento come Epidemic Sound o Artlist (licenza chiara, a pagamento). Indica anche le regole: un brano per funnel o uno per video, genere, volume sotto la voce.
  - Finito quando: mi hai detto fonte e regole; le annoto in `config.json → music_credits` e in `video/public/music/SOURCES.md`.

## Solo quando tutto il resto è pronto (non ora)

- [ ] **14. Uscire dal dry run**
  - Perché: oggi il sistema non contatta nessun servizio. Va acceso solo dopo le voci 1, 5, 6, 7 e la Fase 3. I pacchetti TikTok a mano arrivano anche in dry run (nessuna API).
  - Dove: insieme, in una sessione: `npm install` in `video\`, `dry_run: false` in `social\config.json`, una prova col demone a mano, poi eventualmente `social\install_daemon.ps1` (crea l'attività `ClinckDaemon`, separata da `FiveStackDaemon`).
  - Finito quando: una scheda di prova arriva nella tua chat col bot e un post di prova esce su Instagram.
