# Cosa serve da te (Andrea)

Aggiornato alla fine del lavoro del 21/12/2026 (fasi 0, 1, 2 e 4 fatte; la Fase 3 aspetta la tua approvazione).
In ordine: prima le decisioni che bloccano, poi gli account, poi il resto. Ogni voce: **perché**, **dove**, **come capisci di aver finito**.
Nessun token o chiave va incollato in chat: vanno solo nel file `social\.env`.

## Decisioni (bloccano il lavoro successivo)

- [ ] **1. Approvare i temi del funnel e il calendario**
  - Perché: senza approvazione non parte la Fase 3 (routine, template Remotion, episodi).
  - Dove: `docs/FUNNEL_TEMI_BOZZA.md`. Rispondi in chat con le idee che tieni («sì T1, T3, M1, M3, B2…»), orari, bio, hashtag, se compari tu (T10, B4).
  - Finito quando: mi hai scritto «temi approvati» con l'elenco.

- [ ] **2. Confermare i prezzi**
  - Perché: `apple-pay-tracker/CLAUDE.md` dice 1,99 €/mese o 15 €/anno con 2 mesi gratis; questa campagna usa 4 €/mese e 48 €/anno. Una delle due va corretta.
  - Dove: `landing/offerta.json` (unico file dei prezzi) e, se cambia il modello, `apple-pay-tracker/CLAUDE.md`.
  - Finito quando: i due documenti dicono la stessa cosa. Prova: `python -X utf8 -m clinck prezzi` da `social\`.

- [ ] **3. Decidere la durata dello sconto early bird**
  - Perché: oggi `EARLY_BIRD_DURATION` è `TBD`, quindi la pagina e i video BOFU non possono dire per quanto vale lo sconto. Va deciso prima di pubblicare.
  - Dove: `landing/offerta.json` → `EARLY_BIRD_DURATION` (es. `"per i primi 12 mesi"`, `"per sempre, finché resti abbonato"`). Se vuoi posti limitati: `EARLY_BIRD_SEATS`.
  - Finito quando: la landing, aperta in locale, mostra la durata sotto i prezzi e nella FAQ.

- [ ] **4. Rispondere alle domande aperte**
  - Perché: ho preso l'ipotesi più prudente su ognuna, ma alcune cambiano i testi (Apple Pay, solo iPhone, banca obbligatoria o no).
  - Dove: `docs/DOMANDE.md`.
  - Finito quando: ogni domanda ha una risposta (anche «va bene l'ipotesi»).

## Account e accessi

- [ ] **5. Telegram: bot nuovo per Clinck**
  - Perché: le schede di approvazione arrivano lì. Non si riusa il bot di Five Stack.
  - Dove:
    1. Su Telegram apri **@BotFather** → `/newbot` → nome «Clinck Social», username a scelta che finisce in `bot`.
    2. Copia il token **direttamente** in `social\.env` alla riga `TELEGRAM_BOT_TOKEN=` (copia `social\.env.example` in `social\.env` se non c'è).
    3. `TELEGRAM_API_ID` e `TELEGRAM_API_HASH`: da **my.telegram.org** → API development tools. Puoi usare le stesse credenziali personali già usate per Five Stack (sono del tuo account Telegram, non del bot) oppure crearne di nuove.
    4. Il tuo chat ID: scrivi a **@userinfobot**, ti risponde con il tuo «Id». In una chat privata il chat ID è uguale al tuo ID.
       Mettilo in `social\config.json` → `"telegram": {"authorized_chat_ids": ["IL_TUO_ID"]}` e lo username del bot in `bot_username`.
    5. Apri la chat col nuovo bot e premi **Avvia** (un bot non può scriverti per primo).
  - Finito quando: `.env` ha i tre valori, `python -X utf8 -m clinck status` da `social\` mostra `"chat_autorizzate": 1`.

- [ ] **6. Instagram: account Business o Creator collegato a Facebook**
  - Perché: l'API di pubblicazione funziona solo con account professionali collegati a una pagina Facebook.
  - Dove:
    1. App Instagram, profilo di Clinck → ☰ → **Impostazioni e privacy** → **Tipo di account e strumenti**: se c'è «Passa a un account professionale» non lo è ancora. Passa a **Creator** o **Business** (per Clinck: Business, categoria «App»).
    2. Crea una **pagina Facebook** di Clinck (anche vuota) e collegala: Instagram → **Centro gestione account** oppure Meta Business Suite → Impostazioni → Account Instagram.
    3. **Composio**: crea una **nuova** connessione Instagram con l'account di Clinck (non toccare quella di @r6_fivestack). Annota l'ID della connessione.
    4. In `social\config.json`: `instagram_account` = username senza @, `instagram_account_id` = ID della connessione.
  - Finito quando: nelle impostazioni Instagram c'è «Account professionale», e in Composio la connessione nuova risulta attiva sull'account di Clinck.

- [ ] **7. TikTok: account, app sviluppatore in Sandbox, connessione Composio**
  - Perché: senza app revisionata TikTok accetta solo bozze nella posta dell'app (come per Five Stack): il bot ti manda la caption e pubblichi tu.
  - Dove:
    1. Crea l'account TikTok di Clinck. Valuta subito l'**account Business** (Impostazioni → Account → Passa a account business): serve per il link nel profilo, altrimenti il link arriva solo oltre una soglia di follower (verifica al momento, le regole cambiano).
    2. **developers.tiktok.com** → Manage apps → **Connect an app** → nome «Clinck Social». Aggiungi i prodotti **Login Kit** e **Content Posting API** (con «Upload» per le bozze).
    3. Nella scheda **Sandbox** crea un sandbox e aggiungi come **target user** l'account TikTok di Clinck.
    4. **Composio**: nuova connessione TikTok con l'app appena creata (credenziali dell'app nella configurazione di Composio, non in chat) e l'account di Clinck.
    5. In `social\config.json`: `tiktok_account` e `tiktok_account_id` (ID della connessione).
  - Finito quando: la connessione Composio TikTok nuova è attiva sull'account di Clinck. Il primo invio di prova lo facciamo insieme, quando decidi di uscire dal dry run.

## Landing e waiting list

- [ ] **8. Scegliere dove pubblicare la landing e puntare clinck.it**
  - Perché: la pagina è pronta in `landing/` ma non è online.
  - Dove: istruzioni passo passo in `landing/PUBBLICARE.md` (Cloudflare Pages consigliato, oppure Netlify).
  - Finito quando: `https://clinck.it` apre la pagina con il lucchetto e mostra i prezzi.

- [ ] **9. Endpoint della waiting list (lo prepari tu)**
  - Perché: il form oggi non invia nulla (segnaposto `WAITLIST_ENDPOINT_URL`).
  - Dove: tabella e funzione su Supabase con doppio opt-in, contratto in `landing/PUBBLICARE.md` → «Endpoint della waiting list». Ricorda CORS e `verify_jwt`. Poi l'URL va in `landing/offerta.json` → `WAITLIST_ENDPOINT_URL`.
  - Finito quando: un'iscrizione di prova dalla pagina pubblicata mostra «Controlla la tua email», arriva l'email di conferma e la riga è nel database con `utm_*`, `episode` e `intent`.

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

- [ ] **13. Scegliere la musica**
  - Perché: per Five Stack si usa NCS, che richiede il credito e non è pensata per un prodotto commerciale; con Clinck è più prudente una fonte con licenza chiara per uso commerciale. Le API non permettono di usare la musica di Instagram o TikTok.
  - Dove: scegli una fonte, ad esempio Pixabay Music (gratuita, uso commerciale; evitare le tracce con «Content ID registered») o un abbonamento come Epidemic Sound o Artlist (licenza chiara, a pagamento). Indica anche le regole: un brano per funnel o uno per video, genere, volume sotto la voce.
  - Finito quando: mi hai detto fonte e regole; le annoto in `config.json → music_credits` e in `video/public/music/SOURCES.md`.

## Solo quando tutto il resto è pronto (non ora)

- [ ] **14. Uscire dal dry run**
  - Perché: oggi il sistema non contatta nessun servizio. Va acceso solo dopo le voci 1, 5, 6, 7 e la Fase 3.
  - Dove: insieme, in una sessione: `npm install` in `video\`, `dry_run: false` in `social\config.json`, una prova col demone a mano, poi eventualmente `social\install_daemon.ps1` (crea l'attività `ClinckDaemon`, separata da `FiveStackDaemon`).
  - Finito quando: una scheda di prova arriva nella tua chat col bot e un post di prova esce su Instagram.
