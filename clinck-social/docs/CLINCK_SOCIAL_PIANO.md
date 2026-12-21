# Clinck Social: piano (Fase 0)

Scritto il 21/12/2026 dopo aver letto in sola lettura la copia attiva di Fivestack
(`Desktop\Andrea De Caro\Progetti\Personale\FivestackVideos`: `social/`, `video/`, `AGENDA.md`, `ROUTINE.md`,
la routine pianificata `fivestack-video-giorno-dopo`) e l'app Clinck
(`Desktop\Andrea De Caro\Progetti\Personale\andreadecaro\apple-pay-tracker`).
Fivestack non è stato modificato. La copia vecchia in `.claude\projects\R6TeamBuilder` non è stata usata.

## Come è fatto Fivestack (in breve)

| Pezzo | File | Cosa fa |
|---|---|---|
| Configurazione | `social/config.json`, `social/.env` | piattaforme, orari, hashtag, account Composio, topic Telegram, comando `claude -p` |
| Stato | `social/fivestack/common.py` | percorsi, lettura `.env`, SQLite `data/state.db` (episodi, post, messaggi Telegram, registro del giorno) |
| Episodi e storie | `episodes.py`, `episodes/E*.json`, `stories/S*.json` | piano editoriale (un JSON per contenuto), testi per piattaforma, rotazione delle storie, crediti musicali NCS |
| Render | `render.py` | `npx remotion render/still` nella cartella `video/`, controllo durata 15-30 s |
| Bot | `bot.py`, `tg_api.py` | schede di approvazione (Approva / Scarta / Modifica / Elementi / 16:9 / Testi) in un gruppo con topic, abbinamento con `/start <codice>` |
| Demone | `daemon.py` | Pyrogram + giro ogni 30 s: invia i render, approva le storie scadute, pubblica i post in scadenza; lucchetto sulla porta 48775 |
| Coda | `queue.py` | un post per piattaforma all'approvazione, `dry_run`, tentativi, «missed» se il PC era spento |
| Pubblicazione | `publish.py`, `composio_mcp.py` | YouTube via API diretta; Instagram e TikTok (bozza) via Composio MCP senza Claude |
| Modifiche | `jobs.py` | la richiesta scritta in Telegram passa a `claude -p`, che modifica e rifà il render |
| Registro | `daylog.py`, `report.py` | un messaggio al giorno nel topic System con le notifiche e il report di analisi |
| Reddit | `redditposts.py` | post quotidiani da pubblicare a mano |
| Avvio | `install_daemon.ps1` | attività pianificata Windows `FiveStackDaemon` |
| Routine | `ROUTINE.md`, `~/.claude/scheduled-tasks/fivestack-video-giorno-dopo` | alle 10:00 Sonnet coordina, Opus fa i video, Sonnet scrive storie e post Reddit |
| Video | `video/` (Remotion 4, React 19) | composizioni per episodio, modello `Story` per le storie, identità R6 |

## Cosa si riusa tale e quale

- Ciclo di stato degli episodi e delle storie (`planned → rendered → pending → approved/discarded/published`) e lo schema SQLite.
- Coda di pubblicazione (`queue.py`): orari, tentativi, `grace_min`, sospensione se un contenuto torna in revisione.
- Adapter Instagram e TikTok (`publish.py`) e client Composio MCP (`composio_mcp.py`): cambiano solo gli ID degli account, che passano in configurazione.
- Render Remotion (`render.py`) con il controllo 15-30 s.
- Meccanica delle modifiche via `claude -p` (`jobs.py`), con prompt riscritti per Clinck.
- Registro del giorno (`daylog.py`) come messaggio unico giornaliero nel topic Sistema, come in Five Stack.
- Comandi `/stato`, `/prossime`, `/pausa`, `/riprendi`.

## Cosa va adattato

- **Telegram** (aggiornato il 21/12): bot nuovo nel gruppo Clinck con topic Contenuti e Sistema, come Five Stack.
  L'abbinamento con codice diventa `telegram.group_chat_id` in configurazione, più `authorized_user_ids` facoltativo;
  `/start` da una chat non autorizzata risponde col suo chat ID (serve ad Andrea per recuperarlo).
- **Nomi**: pacchetto `fivestack` → `clinck`, attività pianificata `FiveStackDaemon` → `ClinckDaemon`, porta del lucchetto
  48775 → 48791 (così i due demoni possono convivere), sessione Pyrogram `fivestack_bot` → `clinck_bot`,
  variabile `FIVESTACK_DATA` → `CLINCK_DATA`, nome del client MCP e dei file temporanei nella sandbox Composio.
- **Prompt di `jobs.py`**: regole di contenuto finanziarie, italiano, file di Clinck.
- **Rotazione delle storie e crediti musicali**: oggi nel codice (`STORY_ROTATION`, `MUSIC`), passano in configurazione.
- **Didascalie delle schede**: oggi mostrano sempre YouTube e Reddit; mostreranno solo le piattaforme attive.
- **Prezzi**: in `social/config.json` → `pricing`; la landing è statica e li riporta a mano (decisione del 21/12).
- **Storie in pubblicazione automatica**: in Fivestack `stories_autopublish` è attivo (se nessuno decide, esce). Per Clinck è spento:
  con contenuti finanziari nulla esce senza un sì esplicito.
- **`dry_run`**: in Fivestack è `false` (pubblica davvero). In Clinck parte `true` e in più blocca ogni chiamata di rete.

## Cosa si disattiva (con un flag, senza cancellare)

- **YouTube**: fuori da `platforms` e `live_platforms`; l'adapter resta nel codice.
- **Reddit**: fuori da `platforms`; `features.reddit_daily_posts = false` ferma i post quotidiani (`reddit-due` restituisce una lista vuota).
- **Topic del gruppo** (`tg_topics`): `social` (Contenuti) e `system` (Sistema), id letti con `/id`.
- **Versione 16:9 per lo sponsor YouTube**: `features.landscape = false`, il bottone sparisce.

## Dove Fivestack è cablato nel codice (da separare)

| Cosa | Dove | Soluzione |
|---|---|---|
| Nome del pacchetto e del demone | `fivestack/*`, `install_daemon.ps1` (`FiveStackDaemon`) | `clinck`, `ClinckDaemon` |
| Porta del lucchetto 48775 | `daemon.py`, `__main__.py` | 48791, letta da un'unica costante |
| Chat ID del gruppo | stato `kv.chat_id` dopo `/start <codice>` | `telegram.group_chat_id` in configurazione |
| Topic 104/121/102 | `config.json → tg_topics` | vuoto |
| Account Instagram `r6_fivestack`, ID Composio `instagram_inport-arango`, `tiktok_orc-unwill` | `config.json` | segnaposto `DA_CONFIGURARE` |
| Hashtag R6 | `config.json` | vuoto finché i temi non sono approvati |
| Crediti NCS | `episodes.py → MUSIC` | `config.json → music_credits` |
| Rotazione storie (consiglio/situazione/bacheca) ed etichette R6 | `episodes.py`, `bot.py` | `config.json → story_rotation`, etichette in Fase 3 |
| Testi del bot (Andrea e Leonardo, «sponsor», «fivestack.eu» nel messaggio TikTok) | `bot.py`, `daemon.py` | riscritti |
| Percorsi della routine | `ROUTINE.md`, attività `fivestack-video-giorno-dopo` | nuova bozza, nessuna attività creata |
| Identità visiva R6 (Barlow Condensed, barre gialle, logo R6, gradi) | `video/src/*` | resta come riferimento tecnico; l'identità Clinck si fa in Fase 3 |
| Musica NCS in `video/public/music` | `video/public` | non copiata (licenza da decidere per Clinck) |

## Rischi

1. **Telegram nel gruppo**: il bot deve avere la privacy disattivata in @BotFather e il permesso di admin «Elimina messaggi».
2. **TikTok in Sandbox**: un'app non revisionata pubblica solo su account privati o come bozza nella posta dell'app.
   Deciso il 21/12: TikTok si pubblica a mano (video + caption in chat, `tiktok_mode: "manual"`); Composio TikTok solo in lettura.
3. **Instagram**: l'API di pubblicazione funziona solo con account Business o Creator collegati a una pagina Facebook. Le storie via API
   non hanno sticker con link: il richiamo alla waiting list va scritto nell'immagine, o la storia va fatta a mano.
4. **Contenuto finanziario**: un'affermazione sbagliata (collegamento alla banca, risparmio garantito) è più grave che in Fivestack.
   Per questo: niente pubblicazione automatica delle storie, regole di contenuto nella routine e nei prompt delle modifiche.
5. **Prezzi incoerenti con i documenti dell'app**: risolto il 21/12 (3,99 €/mese o 35,99 €/anno; early bird 2 mesi a 1,99 € o il
   primo anno a 23,99 €). Resta da aggiornare `apple-pay-tracker/CLAUDE.md`.
6. **Automazione dichiarata nell'app**: oggi funziona con Apple Pay e i Comandi rapidi di iOS, e `MARKETING.md` dell'app usa
   «niente collegamento bancario» come messaggio. La campagna dice solo «tracciamento automatico delle spese», senza spiegare come.
7. **Due demoni sullo stesso PC**: risolto con porta, nome dell'attività e cartella dati diversi.
8. **`claude -p` nelle modifiche**: costa uso del piano e richiede il PC acceso, come in Fivestack.
9. **Livello dei video**: Andrea vuole spot da pubblicità televisiva. Remotion copre interfaccia e prezzi, non le riprese: la
   produzione va decisa nella sessione sui temi (vedi `DOMANDE.md`, punto 9).

## Ordine di lavoro

0. Questo piano (fatto).
1. Copia in `ClinckSocial`, separazione, configurazione unica, prova offline (Telegram poi portato nel gruppo con topic).
2. `docs/FUNNEL_TEMI_BOZZA.md` da approvare. **Stop**: la Fase 3 parte solo dopo l'approvazione.
4. `landing/` con `index.html`, `privacy.html`, istruzioni di pubblicazione. Non pubblicata.
5. `docs/RICHIESTE_AD_ANDREA.md`, aggiornato a ogni fase.
