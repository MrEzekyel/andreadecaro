# Clinck Social: contesto per Claude

Sistema che prepara, fa approvare e pubblica i contenuti social di **Clinck** (app iOS per tracciare le spese personali, non ancora pubblica)
su **Instagram** (Reel e storie) e **TikTok** (bozza nell'app). Obiettivo: raccogliere iscritti alla waiting list su `clinck.it`.

È una **copia separata** del sistema di Five Stack (`..\..\FivestackVideos\social`), che non va mai toccato: altro bot Telegram,
altro `state.db`, altra attività pianificata (`ClinckDaemon`), altra porta di lucchetto (48791), altre connessioni Composio.

## Stato
- **Fase 1 fatta**: copia separata, configurazione unica, dry run senza rete. Telegram: gruppo Clinck con topic (deciso il 21/12).
- **Fase 2**: temi del funnel in bozza (`../docs/FUNNEL_TEMI_BOZZA.md`), **in attesa di approvazione di Andrea**.
- **Fase 3 non iniziata**: niente episodi, storie, script o identità visiva finché Andrea non approva i temi.
- `dry_run: true` in `config.json`: nessuna chiamata a Telegram, Composio, Instagram, TikTok. Non metterlo a `false` senza Andrea.

## Pezzi
- `config.json`: configurazione unica (piattaforme, flag, chat autorizzate, account, orari). Contiene anche i prezzi (`pricing`); la landing è statica e li riporta a mano.
- `REGOLE_CONTENUTO.md`: regole vincolanti per ogni contenuto (dati demo, niente banche, niente consigli finanziari, prezzi veri).
- `clinck/` (Python, da `social/` con `python -X utf8 -m clinck …`): `status`, `due`, `stories-due`, `render <id>`, `prezzi`.
  - `daemon.py`: bot nel gruppo + coda. Con `telegram.enabled: false` gira con un finto Telegram (`console_api.py`) e scrive in `data/dryrun_outbox.jsonl`.
  - `bot.py`: schede Approva / Scarta / Modifica / Elementi / Testi. Risponde solo nel gruppo `telegram.group_chat_id`; topic in `tg_topics` (`social` = Contenuti, `system` = Sistema); `telegram.authorized_user_ids` facoltativo. `/id` dà gli id di gruppo, topic e utente.
  - `jobs.py`: modifiche chieste in chat applicate con `claude -p`.
  - YouTube, Reddit e 16:9 sono **disattivati da configurazione**; il codice resta.
- `episodes/`, `stories/`: vuote fino alla Fase 3. Stesso formato di Five Stack (vedi `clinck/episodes.py`).
- `../video/`: progetto Remotion copiato da Five Stack come base tecnica; l'identità è ancora quella di R6 e va rifatta in Fase 3.
- `tests/test_clinck.py`: 10 test, nessuna rete. `tests/legacy_fivestack/` sono i test di Five Stack, esclusi.

## Regole di lavoro
- Non pubblicare, non avviare il demone reale, non creare attività pianificate.
- Non toccare `.env`, non stampare chiavi o token, non chiederli in chat.
- Non cancellare codice: si disattiva con un flag.

## TikTok (deciso il 21/12/2026)
- `config.json` → `tiktok_mode: "manual"`: all'orario `daemon.tiktok_pack` manda in chat il video e la caption in `<pre>` con il bottone
  «✅ Pubblicato su TikTok» (callback `k:<post_id>` → `manual_done`). Nessuna chiamata a TikTok, nemmeno fuori dal dry run.
- La connessione Composio TikTok (`tiktok_account_id`) è **solo per leggere** i dati: `TIKTOK_LIST_VIDEOS` (solo video pubblici,
  20 per pagina, cursore), `TIKTOK_QUERY_VIDEOS`, `TIKTOK_GET_USER_STATS`. Mai `TIKTOK_UPLOAD_VIDEO` o altri strumenti di scrittura.
- Per legare un video TikTok a un episodio non c'è un ID (pubblica Andrea): si incrociano data (`report.published`) e caption.
