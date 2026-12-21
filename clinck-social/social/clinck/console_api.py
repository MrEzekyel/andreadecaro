"""Finto Telegram per la prova a secco (`python -X utf8 -m clinck.daemon --dry-run --once`).

Stessi metodi di `tg_api.PyrogramAPI`, ma non apre connessioni: ogni messaggio finisce nel log e in
data/dryrun_outbox.jsonl, così si vede cosa il bot avrebbe mandato in chat. Usato in automatico quando
config.json ha `dry_run: true`.
"""
from __future__ import annotations

import json
import shutil
from pathlib import Path

from clinck.common import DATA, log, now


class ConsoleAPI:
    def __init__(self):
        self.n = 0
        self.out = DATA / "dryrun_outbox.jsonl"
        self.out.parent.mkdir(parents=True, exist_ok=True)

    def _w(self, kind: str, chat_id, **kw) -> dict:
        self.n += 1
        rec = {"at": now().isoformat(timespec="seconds"), "kind": kind, "chat": str(chat_id), "message_id": self.n, **kw}
        with self.out.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False, default=str) + "\n")
        log.info("[dry-run telegram] %s → chat %s: %s", kind, chat_id, str(kw.get("text") or kw.get("caption") or "")[:120].replace("\n", " "))
        return {"message_id": self.n}

    def send_message(self, chat_id, text, reply_markup=None, reply_to=None, thread=None):
        return self._w("text", chat_id, text=text, markup=reply_markup)

    def send_video(self, chat_id, path, caption, reply_markup=None, width=1080, height=1920, reply_to=None, thread=None):
        return self._w("video", chat_id, path=str(path), caption=caption, markup=reply_markup)

    def send_photo(self, chat_id, path, caption, reply_markup=None, reply_to=None, thread=None):
        return self._w("photo", chat_id, path=str(path), caption=caption, markup=reply_markup)

    def send_document(self, chat_id, path, caption="", reply_to=None, thread=None, reply_markup=None):
        return self._w("document", chat_id, path=str(path), caption=caption)

    def download(self, chat_id, message_id, dest: Path) -> Path:
        raise RuntimeError("dry-run: nessun file da scaricare")

    def answer_callback(self, callback_id, text="", alert=False):
        self._w("answer_callback", "-", text=text)

    def edit_caption(self, chat_id, message_id, caption, reply_markup=None):
        self._w("edit_caption", chat_id, target=message_id, caption=caption, markup=reply_markup)

    def edit_text(self, chat_id, message_id, text, reply_markup=None):
        self._w("edit_text", chat_id, target=message_id, text=text, markup=reply_markup)

    def edit_media(self, chat_id, message_id, path, caption, kind="video", reply_markup=None):
        self._w("edit_media", chat_id, target=message_id, path=str(path), caption=caption)

    def delete(self, chat_id, message_ids):
        self._w("delete", chat_id, ids=message_ids)

    def clear_buttons(self, chat_id, message_id):
        self._w("clear_buttons", chat_id, target=message_id)
