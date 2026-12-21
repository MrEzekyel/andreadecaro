"""Demone locale Clinck (ClinckDaemon): ascolta il gruppo Clinck (topic Contenuti e Sistema), manda i contenuti da approvare e pubblica
agli orari del piano. Separato da Five Stack: altra porta di lucchetto, altro bot, altro state.db.

Nessuna chiamata a Claude qui (le modifiche libere passano a clinck.jobs → `claude -p`). Avvio dalla cartella social/:
  python -X utf8 -m clinck.daemon                   (resta acceso)
  python -X utf8 -m clinck.daemon --once            (un giro: invii + pubblicazioni in scadenza, poi esce)
  python -X utf8 -m clinck.daemon --dry-run --once  (prova a secco: nessuna connessione, i messaggi vanno nel log)
Con `telegram.enabled: false` il bot è finto (nessuna connessione). Con `telegram.enabled: true` e `dry_run: true` il bot
lavora davvero nel gruppo ma le pubblicazioni sono simulate e Composio resta bloccato.
"""
from __future__ import annotations

import argparse
import asyncio
import html
import logging
import logging.handlers
import socket
import sys
import time
from pathlib import Path

from clinck import daylog, episodes, queue, redditposts
from clinck.bot import Bot
from clinck.common import DATA, LOCK_PORT, cfg, feature, group_chat_id, kv_get, kv_set, log, telegram_live

PERIOD = 30


def setup_logging() -> None:
    (DATA / "logs").mkdir(parents=True, exist_ok=True)
    fmt = logging.Formatter("%(asctime)s %(levelname)s %(message)s")
    root = logging.getLogger()
    root.setLevel(logging.INFO)
    fh = logging.handlers.RotatingFileHandler(DATA / "logs" / "daemon.log", maxBytes=2_000_000, backupCount=3, encoding="utf-8")
    fh.setFormatter(fmt)
    root.addHandler(fh)
    if sys.stderr:
        sh = logging.StreamHandler()
        sh.setFormatter(fmt)
        root.addHandler(sh)


def reddit_pack(bot: Bot):
    """Pacchetto Reddit di un video, da pubblicare a mano dal telefono, in 2 messaggi:
    1) il video, con subreddit, istruzioni e il titolo in <code> (un tocco lo copia);
    2) il testo in <pre> (riquadro con "Copia"), markdown di Reddit, con il bottone "✅ Pubblicato su Reddit"."""
    def send(post_id: int, ep: dict, video: Path) -> None:
        t = episodes.text_for(ep, "reddit")
        sub = f"r/{t['subreddit']}" if t.get("subreddit") else "subreddit da scegliere (controlla le regole sull'autopromozione)"
        kb = {"inline_keyboard": [[{"text": "✅ Pubblicato su Reddit", "callback_data": f"r:{post_id}"}]]}
        cap = (f"👽 <b>Pacchetto Reddit · {ep['id']}</b> · {html.escape(sub)}, post con video\n"
               "Salva il video, copia titolo e testo (un tocco sui riquadri) e incollali su Reddit, in modalità Markdown se l'app la propone.\n\n"
               f"<b>Titolo</b>\n<code>{html.escape(t['title'])}</code>")
        body = redditposts.reddit_md((t["body"] or "").strip())
        keep = lambda m: bot._remember(m["message_id"], ep["id"], f"manual:{post_id}")  # spariscono con «Pubblicato»
        keep(bot.api.send_video(bot.chat_id, video, cap[:1024], reply_markup=None if body else kb, thread=bot.social))
        if body:
            parts = _chunks(html.escape(body), 3800)
            for i, part in enumerate(parts):
                head = "<b>Testo</b> · tocca il riquadro per copiare" if i == 0 else "<b>Testo (continua)</b>"
                keep(bot.api.send_message(bot.chat_id, f"{head}\n<pre>{part}</pre>", reply_markup=kb if i == len(parts) - 1 else None,
                                          thread=bot.social))
    return send


def tiktok_msg(bot: Bot):
    """Messaggio TikTok: la bozza è nella posta dell'app, la caption in <pre> (un tocco la copia), bottone di conferma."""
    def send(post_id: int, ep: dict, res: dict) -> None:
        cap = episodes.text_for(ep, "tiktok")["caption"]
        ready = res.get("status") == "SEND_TO_USER_INBOX"
        kb = {"inline_keyboard": [[{"text": "✅ Pubblicato su TikTok", "callback_data": f"k:{post_id}"}]]}
        text = (f"🎵 <b>TikTok · {ep['id']}</b> · bozza {'arrivata' if ready else 'in arrivo (qualche minuto)'}\n"
                "Apri l'app TikTok con l'account di Clinck → <b>Posta in arrivo</b> → notifiche di sistema: tocca l'avviso del video, "
                "incolla la caption e pubblica.\n\n"
                f"<b>Caption</b> · tocca il riquadro per copiare\n<pre>{html.escape(cap)}</pre>")
        m = bot.api.send_message(bot.chat_id, text, reply_markup=kb, thread=bot.social)
        bot._remember(m["message_id"], ep["id"], f"manual:{post_id}")
    return send


def tiktok_pack(bot: Bot):
    """Pacchetto TikTok a mano (tiktok_mode "manual"), come quello di Reddit: il video da salvare e la caption in <pre>
    (un tocco la copia), con il bottone "✅ Pubblicato su TikTok". Un solo messaggio se la caption entra nella
    didascalia del video (1024 caratteri), altrimenti video + messaggio con la caption."""
    def send(post_id: int, ep: dict, video: Path) -> None:
        cap = episodes.text_for(ep, "tiktok")["caption"].strip()
        kb = {"inline_keyboard": [[{"text": "✅ Pubblicato su TikTok", "callback_data": f"k:{post_id}"}]]}
        head = (f"🎵 <b>TikTok · {ep['id']}</b> · da pubblicare a mano\n"
                "Tieni premuto il video → <b>Salva nella galleria</b>, poi in TikTok (account di Clinck) <b>+</b> → Carica, "
                "incolla la caption e pubblica. Poi premi il bottone qui sotto.\n\n")
        box = f"<b>Caption</b> · tocca il riquadro per copiare\n<pre>{html.escape(cap)}</pre>"
        keep = lambda m: bot._remember(m["message_id"], ep["id"], f"manual:{post_id}")  # spariscono con «Pubblicato»
        if len(head) + len(box) <= 1024:
            keep(bot.api.send_video(bot.chat_id, video, head + box, reply_markup=kb, thread=bot.social))
            return
        keep(bot.api.send_video(bot.chat_id, video, head.strip(), thread=bot.social))
        keep(bot.api.send_message(bot.chat_id, box, reply_markup=kb, thread=bot.social))
    return send


def _chunks(text: str, n: int) -> list[str]:
    """Spezza un testo lungo in pezzi da n caratteri (Telegram accetta 4096 caratteri per messaggio)."""
    return [text[i:i + n] for i in range(0, len(text), n)] or [""]


def cleanup(bot: Bot) -> None:
    """Una volta all'ora: cancella i messaggi del topic System più vecchi di 7 giorni."""
    last = float(kv_get("last_cleanup") or 0)
    if time.time() - last < 3600:
        return
    kv_set("last_cleanup", f"{time.time():.0f}")
    daylog.cleanup(bot.api, bot.chat_id)


def work(bot: Bot) -> None:
    try:
        bot.send_new_pending()
        bot.auto_approve_stories()
        if feature("reddit_daily_posts"):  # disattivato in Clinck
            redditposts.send_due(bot.api, bot.chat_id, thread=bot.social,
                                 remember=lambda mid, pid: bot._remember(mid, "reddit", f"manual:{pid}"))
        if bot.chat_id:
            queue.run_due(bot.notify, reddit_pack(bot), tiktok_msg(bot), tiktok_pack(bot))
            cleanup(bot)
    except Exception:
        log.exception("errore nel giro di lavoro")


def dry_main(once: bool) -> int:
    """Prova a secco: nessuna connessione. Il bot scrive su ConsoleAPI (log + data/dryrun_outbox.jsonl)."""
    from clinck.console_api import ConsoleAPI

    bot = Bot(ConsoleAPI())
    c = cfg()
    log.info("Clinck in prova a secco (dry_run=%s, telegram.enabled=%s): Telegram finto, nessuna connessione",
             c.get("dry_run"), (c.get("telegram") or {}).get("enabled"))
    log.info("piattaforme attive: %s · gruppo: %s · topic: %s · reddit: %s · 16:9: %s", c.get("platforms"), group_chat_id(),
             c.get("tg_topics"), feature("reddit_daily_posts"), feature("landscape"))
    if not bot.chat_id:
        log.warning("Gruppo non configurato (config.json → telegram.group_chat_id): niente schede finché non lo aggiungi")
    while True:
        work(bot)
        if once:
            return 0
        time.sleep(PERIOD)


async def amain(once: bool) -> int:
    from pyrogram import idle

    from clinck import tg_api as tgapi

    app = tgapi.make_client()
    api = tgapi.PyrogramAPI(app, asyncio.get_running_loop())
    bot = Bot(api)

    def on_update(u: dict) -> None:
        try:
            bot.handle_update(u)
        except Exception:
            log.exception("errore nella gestione dell'update")

    tgapi.register_handlers(app, on_update)
    await app.start()
    try:
        me = await app.get_me()
        log.info("Bot @%s avviato (dry_run=%s)", me.username, cfg()["dry_run"])
        if not bot.chat_id:
            log.warning("Gruppo non configurato: scrivi /id in ogni topic del gruppo Clinck e copia gli id in config.json (telegram.group_chat_id, tg_topics)")
        if once:
            await asyncio.to_thread(work, bot)
            await asyncio.sleep(3)
            return 0

        async def periodic():
            while True:
                await asyncio.to_thread(work, bot)
                await asyncio.sleep(PERIOD)

        task = asyncio.create_task(periodic())
        await idle()
        task.cancel()
    finally:
        await app.stop()
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--once", action="store_true")
    ap.add_argument("--dry-run", action="store_true", help="nessuna connessione, anche se config.json ha dry_run false")
    args = ap.parse_args()
    setup_logging()
    lock = socket.socket()
    try:
        lock.bind(("127.0.0.1", LOCK_PORT))
    except OSError:
        log.error("Il demone Clinck è già in esecuzione.")
        return 1
    if args.dry_run or not telegram_live():  # Telegram spento: bot finto. La pubblicazione segue dry_run a parte.
        return dry_main(args.once)
    from clinck import tg_api as tgapi

    try:
        return asyncio.run(amain(args.once))
    except tgapi.TelegramError as e:
        log.error("%s", e)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
