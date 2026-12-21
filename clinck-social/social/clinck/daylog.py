"""Messaggio del giorno nel topic Sistema del gruppo Clinck (come il topic «System» di Five Stack): UN messaggio per giorno con tutte le notifiche, aggiornato a ogni evento.

Il messaggio del giorno è il report di analisi del mattino (file HTML) con le notifiche nella didascalia:

    📅 Venerdì 18/12
    📊 Analisi …
    ━━━━━━━━━━
    📸 Instagram
    18:00 · Pubblicato · Titolo [E05]
    ━━━━━━━━━━
    ▶️ YouTube …

Una sezione compare solo se quel giorno ha almeno una notifica. Se una notifica arriva prima del report, il messaggio
nasce come testo; quando arriva il report, il testo viene sostituito dal file con la stessa didascalia.
Telegram limita le didascalie a 1024 caratteri: oltre, le notifiche continuano in un messaggio di testo subito sotto.

I messaggi del topic più vecchi di `system_keep_days` giorni (default 7) vengono cancellati (`cleanup`): quelli del bot
sempre, quelli delle persone solo se il bot è admin con il permesso «Elimina messaggi».

Funziona sia col demone (Pyrogram) sia da riga di comando (`HttpAPI`, l'API HTTP dei bot), con lo stato in state.db.
"""
from __future__ import annotations

import html
import json
import threading
from datetime import date, datetime, timedelta
from pathlib import Path

from clinck.common import cfg, db, log, now

SECTIONS: list[tuple[str, str, str]] = [
    ("contenuti", "🎬", "Contenuti"),
    ("instagram", "📸", "Instagram"),
    ("youtube", "▶️", "YouTube"),
    ("tiktok", "🎵", "TikTok"),
    ("reddit", "👽", "Reddit"),
    ("sistema", "⚙️", "Sistema"),
]
GIORNI = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"]
LINE = "━━━━━━━━━━━━━━"
CAPTION_MAX = 1024
TEXT_MAX = 4096

_lock = threading.RLock()


def thread(name: str) -> int | None:
    """Id del topic (`system`, `social`) da config.json → tg_topics. None = gruppo senza topic."""
    v = (cfg().get("tg_topics") or {}).get(name)
    return int(v) if v else None


def esc(s: str) -> str:
    return html.escape(s or "", quote=False)


def label(ep: dict) -> str:
    """«Titolo [E05]» per le notifiche: niente link, solo il titolo con il codice alla fine."""
    import re

    t = re.sub(r"\s*\[R6[^\]]*\]", "", ep.get("title") or "").strip()
    pre = "Storia · " if ep.get("kind") == "story" else ""
    return f"{pre}{esc(t)} [{ep['id']}]"


# ---------------------------------------------------------------------- registro
def add(section: str, text: str, at: datetime | None = None) -> None:
    at = at or now()
    if section not in {s for s, _, _ in SECTIONS}:
        section = "sistema"
    with db() as con:
        con.execute("INSERT INTO daylog(day, ts, section, text) VALUES(?,?,?,?)",
                    (at.date().isoformat(), at.strftime("%H:%M"), section, text.strip()))


def track(message_id: int | None) -> None:
    """Segna un messaggio del topic System, da cancellare dopo `system_keep_days` giorni."""
    if message_id:
        with db() as con:
            con.execute("INSERT OR IGNORE INTO sysmsgs(message_id, sent_at) VALUES(?,?)", (int(message_id), now().timestamp()))


def _row(day: str) -> dict | None:
    with db() as con:
        r = con.execute("SELECT * FROM daymsg WHERE day=?", (day,)).fetchone()
    return dict(r) if r else None


def _save(day: str, **kw) -> None:
    with db() as con:
        con.execute("INSERT INTO daymsg(day) VALUES(?) ON CONFLICT(day) DO NOTHING", (day,))
        con.execute(f"UPDATE daymsg SET {', '.join(f'{k}=?' for k in kw)} WHERE day=?", (*kw.values(), day))


# ---------------------------------------------------------------------- testo del messaggio
def head(day: str) -> str:
    d = date.fromisoformat(day)
    return f"📅 <b>{GIORNI[d.weekday()]} {d:%d/%m}</b>"


def analysis(day: str) -> str:
    """Didascalia del report senza la prima riga (il titolo «Clinck · analisi del …», già nel nome del giorno)."""
    rep = (_row(day) or {}).get("report") or ""
    lines = [x for x in rep.splitlines() if x.strip()][1:] if "\n" in rep else ([rep] if rep else [])
    return ("📊 <b>Analisi</b>\n" + "\n".join(lines)) if lines else ""


def sections(day: str) -> str:
    with db() as con:
        rows = con.execute("SELECT ts, section, text FROM daylog WHERE day=? ORDER BY ts, id", (day,)).fetchall()
    out = []
    for key, icon, name in SECTIONS:
        items = [r for r in rows if r["section"] == key]
        if items:
            out.append(f"{LINE}\n{icon} <b>{name}</b>\n" + "\n".join(f"<code>{r['ts']}</code> · {r['text']}" for r in items))
    return "\n".join(out)


def render(day: str) -> tuple[str, str]:
    """(testo per la didascalia o il messaggio, notifiche da sole). Nessuna notifica: una riga che lo dice."""
    top = "\n".join(x for x in (head(day), analysis(day)) if x)
    body = sections(day) or f"{LINE}\n<i>Nessuna notifica per ora.</i>"
    return f"{top}\n{body}", body


# ---------------------------------------------------------------------- sincronizzazione con Telegram
def sync(api, chat, day: str | None = None) -> None:
    """Crea o aggiorna il messaggio del giorno. Gli errori non bloccano chi notifica."""
    if not chat:
        return
    day = day or now().date().isoformat()
    with _lock:
        try:
            _sync(api, chat, day)
        except Exception as e:  # noqa: BLE001
            log.warning("messaggio del giorno %s non aggiornato: %s", day, str(e)[:200])


def _sync(api, chat, day: str) -> None:
    row = _row(day)
    full, body = render(day)
    thr = thread("system")
    if not row or not row.get("message_id"):
        m = api.send_message(chat, full[:TEXT_MAX], thread=thr)
        track(m["message_id"])
        _save(day, message_id=m["message_id"], kind="text", extra_id=None)
        return
    mid = row["message_id"]
    if row["kind"] == "text":
        try:
            api.edit_text(chat, mid, full[:TEXT_MAX])
        except Exception as e:  # noqa: BLE001 — cancellato a mano: se ne crea uno nuovo
            log.info("messaggio del giorno %s non modificabile (%s): lo ricreo", mid, str(e)[:80])
            _save(day, message_id=None)
            _sync(api, chat, day)
        return
    # file del report: notifiche in didascalia; se non ci stanno, continuano nel messaggio sotto
    if len(full) <= CAPTION_MAX:
        api.edit_caption(chat, mid, full)
        if row.get("extra_id"):
            api.delete(chat, row["extra_id"])
            _save(day, extra_id=None)
        return
    top = "\n".join(x for x in (head(day), analysis(day)) if x)
    cap = top[:CAPTION_MAX - 60] + "\n\n⬇️ <i>Le notifiche del giorno sono qui sotto.</i>"
    api.edit_caption(chat, mid, cap)
    extra = f"{head(day)} · notifiche\n{body}"[:TEXT_MAX]
    if row.get("extra_id"):
        try:
            api.edit_text(chat, row["extra_id"], extra)
            return
        except Exception:  # noqa: BLE001
            pass
    m = api.send_message(chat, extra, thread=thr)
    track(m["message_id"])
    _save(day, extra_id=m["message_id"])


def attach_report(api, chat, path: Path, caption: str = "", day: str | None = None) -> int:
    """Il report del mattino diventa il messaggio del giorno: il file con le notifiche in didascalia."""
    day = day or now().date().isoformat()
    with _lock:
        old = _row(day) or {}
        _save(day, report=(caption or "").replace("\\n", "\n"))  # «\n» scritto a mano nella riga di comando
        full, _ = render(day)
        m = api.send_document(chat, Path(path), caption=full[:CAPTION_MAX], thread=thread("system"))
        track(m["message_id"])
        api.delete(chat, [i for i in (old.get("message_id"), old.get("extra_id")) if i])
        _save(day, message_id=m["message_id"], kind="doc", extra_id=None)
        _sync(api, chat, day)  # didascalia troppo lunga: sposta le notifiche nel messaggio sotto
        return m["message_id"]


def is_daily_report(path: Path) -> bool:
    """Solo il report giornaliero della routine (`…_clinck-giornaliero.html`) diventa il messaggio del giorno."""
    return Path(path).name.endswith("_clinck-giornaliero.html")


def send_file(api, chat, path: Path, caption: str = "") -> int:
    """Altri file (report settimanale, piano ads…): messaggio a sé nel topic System, più una riga nel messaggio del giorno."""
    caption = (caption or "").replace("\\n", "\n")
    with _lock:
        m = api.send_document(chat, Path(path), caption=caption[:CAPTION_MAX], thread=thread("system"))
        track(m["message_id"])
        title = next((x for x in caption.splitlines() if x.strip()), "") or Path(path).name
        add("sistema", f"📎 File in System · {title[:120]}")
        _sync(api, chat, now().date().isoformat())
        return m["message_id"]


def cleanup(api, chat) -> int:
    """Cancella i messaggi del topic System più vecchi di `system_keep_days` giorni."""
    keep = cfg().get("system_keep_days", 7)
    limit = (now() - timedelta(days=keep)).timestamp()
    with db() as con:
        ids = [r["message_id"] for r in con.execute("SELECT message_id FROM sysmsgs WHERE sent_at<?", (limit,))]
    for i in range(0, len(ids), 100):
        api.delete(chat, ids[i:i + 100])
    with db() as con:
        con.execute("DELETE FROM sysmsgs WHERE sent_at<?", (limit,))
        con.execute("DELETE FROM daylog WHERE day<?", ((now() - timedelta(days=60)).date().isoformat(),))
    if ids:
        log.info("System: cancellati %d messaggi più vecchi di %d giorni", len(ids), keep)
    return len(ids)


# ---------------------------------------------------------------------- API HTTP (fuori dal demone)
class HttpAPI:
    """Gli stessi metodi di PyrogramAPI usati qui, con l'API HTTP dei bot: per `send-report` mentre il demone è acceso."""

    def __init__(self, token: str):
        self.base = f"https://api.telegram.org/bot{token}/"

    def _call(self, method: str, files=None, **data):
        import requests

        from clinck.common import require_telegram
        require_telegram("Telegram")

        data = {k: (json.dumps(v) if isinstance(v, (dict, list)) else v) for k, v in data.items() if v is not None}
        r = requests.post(self.base + method, data=data, files=files, timeout=120).json()
        if not r.get("ok"):
            if "not modified" in (r.get("description") or ""):
                return {}
            raise RuntimeError(f"{method}: {r.get('description')}")
        return r["result"]

    def send_message(self, chat_id, text, reply_markup=None, reply_to=None, thread=None):
        r = self._call("sendMessage", chat_id=chat_id, text=text, parse_mode="HTML", reply_markup=reply_markup,
                       message_thread_id=thread, reply_to_message_id=reply_to, disable_web_page_preview=True)
        return {"message_id": r["message_id"]}

    def send_document(self, chat_id, path, caption="", reply_to=None, thread=None, reply_markup=None):
        with Path(path).open("rb") as fh:
            r = self._call("sendDocument", files={"document": (Path(path).name, fh, "text/html")}, chat_id=chat_id,
                           caption=caption[:CAPTION_MAX], parse_mode="HTML", message_thread_id=thread, reply_markup=reply_markup)
        return {"message_id": r["message_id"]}

    def edit_text(self, chat_id, message_id, text, reply_markup=None):
        self._call("editMessageText", chat_id=chat_id, message_id=message_id, text=text, parse_mode="HTML",
                   reply_markup=reply_markup, disable_web_page_preview=True)

    def edit_caption(self, chat_id, message_id, caption, reply_markup=None):
        self._call("editMessageCaption", chat_id=chat_id, message_id=message_id, caption=caption[:CAPTION_MAX],
                   parse_mode="HTML", reply_markup=reply_markup)

    def delete(self, chat_id, message_ids):
        ids = [int(i) for i in (message_ids if isinstance(message_ids, (list, tuple, set)) else [message_ids]) if i]
        if ids:
            try:
                self._call("deleteMessages", chat_id=chat_id, message_ids=ids)
            except Exception as e:  # noqa: BLE001
                log.info("cancellazione di %s non riuscita: %s", ids, str(e)[:120])
