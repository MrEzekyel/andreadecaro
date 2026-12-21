"""Telegram via Pyrogram (MTProto) con una facciata SINCRONA per la logica del bot (come AutoClipper).

La logica (`Bot`) gira in thread di lavoro e chiama questi metodi bloccanti, che inoltrano le coroutine al loop del client.
Clinck: bot NUOVO (non quello di Five Stack) nel GRUPPO Clinck con topic (come Five Stack). In @BotFather la privacy
va disattivata (/setprivacy → Disable), altrimenti nel gruppo vede solo comandi e risposte ai suoi messaggi; nel gruppo
il bot va reso admin con «Elimina messaggi». Si collega solo con telegram.enabled = true in config.json.
Credenziali in social/.env: TELEGRAM_API_ID, TELEGRAM_API_HASH, TELEGRAM_BOT_TOKEN. Sessione in social/data/tg/.
"""
from __future__ import annotations

import asyncio
from pathlib import Path

from pyrogram import Client, filters
from pyrogram.enums import ParseMode
from pyrogram.handlers import CallbackQueryHandler, MessageHandler
from pyrogram.types import ForceReply, InlineKeyboardButton, InlineKeyboardMarkup

from pyrogram import utils as _pyro_utils

from clinck.common import DATA, env, log, require_telegram

# Pyrogram 2.0.106 rifiuta gli id dei gruppi nuovi (oltre 2^31): "Peer id invalid". Limiti aggiornati di Telegram.
_pyro_utils.MIN_CHAT_ID = -999999999999
_pyro_utils.MIN_CHANNEL_ID = -1007852516352

TIMEOUT = 600


class TelegramError(RuntimeError):
    pass


def credentials() -> tuple[int, str, str]:
    vals = {n: env(n) for n in ("TELEGRAM_API_ID", "TELEGRAM_API_HASH", "TELEGRAM_BOT_TOKEN")}
    missing = [n for n, v in vals.items() if not v]
    if missing:
        raise TelegramError(f"Mancano in social/.env: {', '.join(missing)}")
    return int(vals["TELEGRAM_API_ID"]), vals["TELEGRAM_API_HASH"], vals["TELEGRAM_BOT_TOKEN"]


def _chat(chat_id):
    s = str(chat_id)
    return int(s) if s.lstrip("-").isdigit() else s


def _markup(rm: dict | None):
    if not rm:
        return None
    if rm.get("force_reply"):
        return ForceReply(selective=False, placeholder=rm.get("placeholder"))
    # bottoni con link (url) o di azione (callback_data), come nella Bot API
    return InlineKeyboardMarkup([[InlineKeyboardButton(b["text"], url=b["url"]) if "url" in b
                                  else InlineKeyboardButton(b["text"], callback_data=b["callback_data"]) for b in row]
                                 for row in rm["inline_keyboard"]])


def message_to_dict(m) -> dict:
    d = {"chat": {"id": m.chat.id, "type": str(m.chat.type).split(".")[-1].lower()}, "message_id": m.id,
         "text": m.text or m.caption or "", "date": int(m.date.timestamp()) if m.date else None, "from": {"id": m.from_user.id if m.from_user else None,
                                                   "name": (m.from_user.first_name if m.from_user else "") or ""}}
    if m.reply_to_message_id:
        d["reply_to_message"] = {"message_id": m.reply_to_message_id}
    # topic: in un messaggio scritto nel topic reply_to è il topic stesso; in una risposta, il topic è reply_to_top
    d["thread"] = getattr(m, "reply_to_top_message_id", None) or m.reply_to_message_id
    if m.photo:
        d["media"] = {"kind": "photo", "name": f"photo_{m.id}.jpg"}
    elif m.document:
        d["media"] = {"kind": "document", "name": m.document.file_name or f"file_{m.id}", "mime": m.document.mime_type or ""}
    elif m.video:
        d["media"] = {"kind": "video", "name": m.video.file_name or f"video_{m.id}.mp4", "mime": m.video.mime_type or ""}
    return d


def callback_to_dict(q) -> dict:
    return {"id": q.id, "data": q.data, "from": {"id": q.from_user.id, "name": q.from_user.first_name or ""},
            "message": {"chat": {"id": q.message.chat.id}, "message_id": q.message.id,
                        "thread": getattr(q.message, "reply_to_top_message_id", None) or q.message.reply_to_message_id}}


class PyrogramAPI:
    """Metodi bloccanti usati da `Bot` (stessa interfaccia del finto Telegram nei test)."""

    def __init__(self, app: Client, loop: asyncio.AbstractEventLoop):
        self.app, self.loop = app, loop

    def _run(self, method: str, *args, timeout: int = 60, **kw):
        async def call():
            return await getattr(self.app, method)(*args, **kw)

        try:
            return asyncio.run_coroutine_threadsafe(call(), self.loop).result(timeout)
        except Exception as e:
            raise TelegramError(f"{type(e).__name__}: {e}") from None

    # `thread` = id del topic (gruppo con argomenti): Pyrogram 2.0.106 non ha message_thread_id, ma un messaggio che
    # risponde al messaggio di creazione del topic finisce dentro il topic (e Telegram non mostra la citazione).
    def send_message(self, chat_id, text: str, reply_markup: dict | None = None, reply_to: int | None = None,
                     thread: int | None = None) -> dict:
        m = self._run("send_message", _chat(chat_id), text, parse_mode=ParseMode.HTML, reply_markup=_markup(reply_markup),
                      reply_to_message_id=reply_to or thread, disable_web_page_preview=True)
        return {"message_id": m.id}

    def send_video(self, chat_id, path: Path, caption: str, reply_markup: dict | None = None,
                   width: int = 1080, height: int = 1920, reply_to: int | None = None, thread: int | None = None) -> dict:
        m = self._run("send_video", _chat(chat_id), str(path), caption=caption[:1024], parse_mode=ParseMode.HTML,
                      supports_streaming=True, width=width, height=height, reply_markup=_markup(reply_markup),
                      reply_to_message_id=reply_to or thread, timeout=TIMEOUT)
        return {"message_id": m.id}

    def send_photo(self, chat_id, path: Path, caption: str, reply_markup: dict | None = None, reply_to: int | None = None,
                   thread: int | None = None) -> dict:
        m = self._run("send_photo", _chat(chat_id), str(path), caption=caption[:1024], parse_mode=ParseMode.HTML,
                      reply_markup=_markup(reply_markup), reply_to_message_id=reply_to or thread, timeout=TIMEOUT)
        return {"message_id": m.id}

    def send_document(self, chat_id, path: Path, caption: str = "", reply_to: int | None = None, thread: int | None = None,
                      reply_markup: dict | None = None) -> dict:
        m = self._run("send_document", _chat(chat_id), str(path), caption=caption[:1024], parse_mode=ParseMode.HTML,
                      reply_markup=_markup(reply_markup), reply_to_message_id=reply_to or thread, timeout=TIMEOUT)
        return {"message_id": m.id}

    def download(self, chat_id, message_id: int, dest: Path) -> Path:
        async def call():
            msg = await self.app.get_messages(_chat(chat_id), message_id)
            return await self.app.download_media(msg, file_name=str(dest))

        try:
            got = asyncio.run_coroutine_threadsafe(call(), self.loop).result(TIMEOUT)
        except Exception as e:
            raise TelegramError(f"{type(e).__name__}: {e}") from None
        return Path(got)

    def answer_callback(self, callback_id: str, text: str = "", alert: bool = False) -> None:
        try:
            self._run("answer_callback_query", callback_id, text=text or None, show_alert=alert)
        except TelegramError as e:
            log.info("answer_callback ignorato: %s", str(e)[:80])

    @staticmethod
    def _unchanged(e: Exception) -> bool:
        return "MESSAGE_NOT_MODIFIED" in str(e)

    def edit_caption(self, chat_id, message_id: int, caption: str, reply_markup: dict | None = None) -> None:
        """Riscrive la didascalia di una foto, un video o un file; i bottoni diventano `reply_markup` (None = nessuno)."""
        try:
            self._run("edit_message_caption", _chat(chat_id), message_id, caption[:1024], parse_mode=ParseMode.HTML,
                      reply_markup=_markup(reply_markup))
        except TelegramError as e:
            if not self._unchanged(e):
                raise

    def edit_text(self, chat_id, message_id: int, text: str, reply_markup: dict | None = None) -> None:
        """Riscrive un messaggio di testo; i bottoni diventano `reply_markup` (None = nessuno)."""
        try:
            self._run("edit_message_text", _chat(chat_id), message_id, text[:4096], parse_mode=ParseMode.HTML,
                      reply_markup=_markup(reply_markup), disable_web_page_preview=True)
        except TelegramError as e:
            if not self._unchanged(e):
                raise

    def edit_media(self, chat_id, message_id: int, path: Path, caption: str, kind: str = "video",
                   reply_markup: dict | None = None) -> None:
        """Sostituisce il video (o la foto) di un messaggio, che resta allo stesso posto nella chat."""
        from pyrogram.types import InputMediaPhoto, InputMediaVideo

        media = (InputMediaPhoto(str(path), caption=caption[:1024], parse_mode=ParseMode.HTML) if kind == "photo" else
                 InputMediaVideo(str(path), caption=caption[:1024], parse_mode=ParseMode.HTML, width=1080, height=1920,
                                 supports_streaming=True))
        self._run("edit_message_media", _chat(chat_id), message_id, media, reply_markup=_markup(reply_markup), timeout=TIMEOUT)

    def delete(self, chat_id, message_ids) -> None:
        """Cancella dei messaggi. Senza il permesso di admin «Elimina messaggi» cancella solo i propri: gli errori si ignorano."""
        ids = [int(i) for i in (message_ids if isinstance(message_ids, (list, tuple, set)) else [message_ids]) if i]
        if not ids:
            return
        try:
            self._run("delete_messages", _chat(chat_id), ids)
        except TelegramError as e:
            log.info("cancellazione di %s non riuscita: %s", ids, str(e)[:120])

    def clear_buttons(self, chat_id, message_id: int) -> None:
        try:
            self._run("edit_message_reply_markup", _chat(chat_id), message_id)
        except TelegramError as e:
            log.debug("clear_buttons: %s", e)


def make_client() -> Client:
    """Va creato DENTRO il loop asyncio in esecuzione."""
    require_telegram("Telegram")
    api_id, api_hash, token = credentials()
    workdir = DATA / "tg"
    workdir.mkdir(parents=True, exist_ok=True)
    return Client("clinck_bot", api_id=api_id, api_hash=api_hash, bot_token=token, workdir=str(workdir))


def register_handlers(app: Client, on_update) -> None:
    """`on_update(dict)` è sincrona (eseguita in un thread) e passa l'update al Bot."""

    async def on_message(_, m):
        log.info("messaggio ricevuto (chat %s): %s", m.chat.id, (m.text or m.caption or "")[:30].replace("\n", " "))
        await asyncio.to_thread(on_update, {"message": message_to_dict(m)})

    async def on_callback(_, q):
        log.info("bottone premuto: %s", q.data)
        await asyncio.to_thread(on_update, {"callback_query": callback_to_dict(q)})

    app.add_handler(MessageHandler(on_message, (filters.private | filters.group) & (filters.text | filters.photo | filters.document
                                                                                      | filters.video)))
    app.add_handler(CallbackQueryHandler(on_callback))
