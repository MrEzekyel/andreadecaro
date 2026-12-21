"""Logica del bot di Clinck nel GRUPPO Clinck con topic, come Five Stack (bot nuovo, gruppo e state.db separati).
Nessuna chiamata a Claude qui: le modifiche libere e gli elementi caricati passano a `jobs` (Claude Code in locale).

Il gruppo è diviso in topic (id in config.json → tg_topics):
- **Contenuti** (`social`): una scheda per contenuto da approvare, con stato e bottoni; qui arrivano anche i pacchetti
  TikTok a mano (video + caption), che spariscono quando si preme «Pubblicato».
- **Sistema** (`system`): un messaggio per giorno con tutte le notifiche (vedi `daylog`); si cancella dopo 7 giorni.
Altri topic e General: ignorati.

Differenze da Five Stack:
- niente abbinamento con codice: il gruppo è quello in config.json → telegram.group_chat_id. Da altre chat il bot tace;
- `telegram.authorized_user_ids` (facoltativo) limita chi può premere i bottoni; vuoto = tutti i membri del gruppo;
- `/id` (o `/start`) scritto in un topic risponde con l'id del gruppo e del topic, da copiare in configurazione.
  Finché il gruppo non è configurato risponde in qualsiasi gruppo; dopo, solo nel gruppo Clinck;
- solo le piattaforme attive (config.json → platforms) compaiono nelle schede; il bottone 16:9 dipende da
  features.landscape (spento).
Per cancellare i messaggi delle persone (modifiche scritte, immagini mandate) il bot deve essere admin con «Elimina messaggi».

Bottoni della scheda: ✅ Approva · 🗑 Scarta · ✏️ Modifica · 📎 Elementi · 📝 Testi (storie: i primi tre).
Comandi: /stato, /prossime, /pausa, /riprendi, /help, /id (o /start).
Le storie NON escono da sole se nessuno decide (stories_autopublish = false).
"""
from __future__ import annotations

import html
import json
import random
import threading
from pathlib import Path

from clinck import daylog, episodes, jobs, queue
from clinck.common import VIDEO, authorized_users, cfg, db, feature, group_chat_id, kv_get, kv_set, log, now, platforms

DAYS = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"]
FUNNEL = {"tofu": "TOFU · Attirare", "mofu": "MOFU · Dimostrare", "bofu": "BOFU · Convertire"}
# Etichette dei modelli delle storie: provvisorie, si fissano in Fase 3 dopo l'approvazione dei temi.
TEMPLATE = {"problema": "Problema", "demo": "Demo dell'app", "waitlist": "Waiting list",
            "video": "Anteprima del Reel", "countdown": "Conto alla rovescia"}
HELP = ("<b>Come funziona</b>\n"
        "🎬 Una scheda per video o storia. Stato, ultima operazione e note restano scritti sotto.\n"
        "✅ Approva · 🗑 Scarta · ✏️ Modifica (premi e scrivi cosa cambiare, o rispondi alla scheda) · "
        "📎 Elementi (manda le immagini, poi ✅ Fatto) · 📝 Testi.\n"
        "TikTok: all'orario ti arrivano il video da salvare e la caption da copiare; lo pubblichi tu, "
        "premi «Pubblicato» e il messaggio sparisce.\n\n"
        "⚙️ Un messaggio al giorno con report e notifiche, cancellato dopo 7 giorni.\n\n"
        "<b>Comandi</b>: /stato · /prossime · /pausa · /riprendi · /id")
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".heic"}
STATE = {"planned": "⏳ In preparazione", "rendered": "🟡 In attesa di revisione", "pending": "🟡 In attesa di revisione",
         "editing": "✏️ In modifica", "approved": "✅ Approvato", "discarded": "🗑 Scartato", "published": "📤 Pubblicato"}
TEMP_KINDS = ("temp", "edit_prompt", "assets_prompt")
CLOSE = {"text": "✖️ Chiudi", "callback_data": "z:0"}


def when(ep: dict) -> str:
    d = episodes.publish_at(ep)
    return f"{DAYS[d.weekday()]} {d:%d/%m} alle {d:%H:%M}"


def esc(s: str) -> str:
    return html.escape(s or "", quote=False)


def plain(s: str) -> str:
    """Testo senza tag HTML (per le note che arrivano già formattate)."""
    import re

    return html.unescape(re.sub(r"<[^>]+>", "", s or ""))


class Bot:
    def __init__(self, api):
        self.api = api
        self._busy = threading.Lock()  # una 16:9 alla volta

    # ------------------------------------------------------------------ gruppo e topic
    @property
    def chat_id(self) -> str | None:
        """Gruppo Clinck (config.json → telegram.group_chat_id)."""
        return group_chat_id()

    @property
    def social(self) -> int | None:
        return daylog.thread("social")

    @property
    def system(self) -> int | None:
        return daylog.thread("system")

    def pairing_code(self) -> str:
        code = kv_get("pair_code")
        if not code:
            code = f"{random.randint(0, 999999):06d}"
            kv_set("pair_code", code)
        return code

    def _authorized(self, chat_id, user_id=None) -> bool:
        """Solo il gruppo Clinck; se authorized_user_ids è compilato, solo quegli utenti."""
        if self.chat_id is None or str(chat_id) != self.chat_id:
            return False
        users = authorized_users()
        return not users or (user_id is not None and str(user_id) in users)

    def notify(self, text, section: str = "sistema") -> None:
        """Notifica nel messaggio del giorno (topic System). `text` può essere una lista di (sezione, testo)."""
        if not self.chat_id:
            return
        events = text if isinstance(text, list) else [(section, text)]
        for sec, t in events:
            if t:
                daylog.add(sec, t)
        daylog.sync(self.api, self.chat_id)

    def say(self, text: str, markup: dict | None = None, thread: int | None = None, reply_to: int | None = None) -> int:
        """Messaggio nel topic Social Content (o in `thread`)."""
        return self.api.send_message(self.chat_id, text, reply_markup=markup, reply_to=reply_to,
                                     thread=thread if thread is not None else self.social)["message_id"]

    def _remember(self, message_id: int, ep_id: str, kind: str) -> None:
        with db() as con:
            con.execute("INSERT OR REPLACE INTO tg_messages(chat_id, message_id, episode, kind) VALUES(?,?,?,?)",
                        (self.chat_id, message_id, ep_id, kind))

    def _lookup(self, message_id: int) -> tuple[str, str] | None:
        with db() as con:
            r = con.execute("SELECT episode, kind FROM tg_messages WHERE chat_id=? AND message_id=?", (self.chat_id, message_id)).fetchone()
        return (r["episode"], r["kind"]) if r else None

    def _messages(self, ep_id: str, kinds) -> list[int]:
        kinds = (kinds,) if isinstance(kinds, str) else tuple(kinds)
        with db() as con:
            return [r["message_id"] for r in con.execute(
                f"SELECT message_id FROM tg_messages WHERE chat_id=? AND episode=? AND kind IN ({','.join('?' * len(kinds))}) "
                "ORDER BY message_id", (self.chat_id, ep_id, *kinds))]

    def _forget(self, ids) -> None:
        with db() as con:
            con.executemany("DELETE FROM tg_messages WHERE chat_id=? AND message_id=?", [(self.chat_id, i) for i in ids])

    def temp(self, ep_id: str, text: str, markup: dict | None = None, kind: str = "temp") -> int:
        """Conferma temporanea in Social Content: sparisce quando l'operazione finisce (`clear_temps`)."""
        mid = self.say(text, markup)
        self._remember(mid, ep_id, kind)
        return mid

    def clear_temps(self, ep_id: str) -> None:
        ids = self._messages(ep_id, TEMP_KINDS)
        if ids:
            self.api.delete(self.chat_id, ids)
            self._forget(ids)

    def drop(self, *message_ids) -> None:
        """Cancella messaggi delle persone (richieste già prese in carico). Serve il permesso di admin."""
        ids = [i for i in message_ids if i]
        if ids:
            self.api.delete(self.chat_id, ids)

    # ------------------------------------------------------------------ scheda del contenuto
    def card_id(self, ep_id: str) -> int | None:
        ids = self._messages(ep_id, "review")
        return ids[-1] if ids else None

    def meta(self, ep_id: str) -> dict:
        try:
            return json.loads(kv_get(f"card:{ep_id}") or "{}")
        except ValueError:
            return {}

    def set_meta(self, ep_id: str, **kw) -> dict:
        m = {**self.meta(ep_id), **kw}
        m = {k: v for k, v in m.items() if v is not None}
        kv_set(f"card:{ep_id}", json.dumps(m, ensure_ascii=False))
        return m

    def caption(self, ep: dict) -> str:
        plats = [p for p in platforms() if not ep.get("platforms") or p in ep["platforms"]]
        lines = [f"🎬 <b>{ep['id']} · {FUNNEL.get(ep['funnel'], ep['funnel'])}</b>", f"🗓 Esce {when(ep)}",
                 f"<b>{esc(ep['title'])}</b>", ""]
        if "instagram" in plats:
            lines.append(f"📸 <b>Instagram</b>: {esc(episodes.text_for(ep, 'instagram')['caption'].splitlines()[0])}…")
        if "tiktok" in plats:
            lines.append(f"🎵 <b>TikTok</b>: {esc(episodes.text_for(ep, 'tiktok')['caption'].splitlines()[0])}…")
        if "youtube" in plats:
            lines.append(f"▶️ <b>YouTube</b>: {esc(episodes.text_for(ep, 'youtube')['title'])}")
        if "reddit" in plats:
            rd = episodes.text_for(ep, "reddit")
            if rd.get("title"):
                lines.append(f"👽 <b>Reddit</b>: {esc(rd['title'])}" + (f" (r/{esc(rd['subreddit'])})" if rd.get("subreddit") else ""))
        need = ep.get("assets_needed") or []
        if need:
            lines += ["", "📎 <b>Servono elementi</b>:"] + [f"• {esc(n)}" for n in need]
        return "\n".join(lines)

    def story_caption(self, st: dict) -> str:
        idx = {"A": "1", "B": "2"}.get(st.get("slot", ""), "?")
        tpl = (st.get("props") or {}).get("template", "")
        lines = [f"📱 <b>{st['id']} · Storia {idx} di 2</b> · {esc(TEMPLATE.get(tpl, tpl))}", f"🗓 Esce {when(st)}",
                 f"<b>{esc(st.get('title', ''))}</b>"]
        if st.get("episode"):
            lines.append(f"🎬 Collegata a {esc(st['episode'])}")
        return "\n".join(lines)

    def _waiting(self, ep_id: str) -> str | None:
        """'edit' o 'assets' se la scheda aspetta un testo o delle immagini."""
        if (kv_get("awaiting_edit") or "").partition("|")[0] == ep_id:
            return "edit"
        if kv_get("awaiting_assets") == ep_id:
            return "assets"
        return None

    def status_block(self, ep: dict, status: str | None = None) -> str:
        ep_id = ep["id"]
        status = status or episodes.state(ep_id)["status"]
        wait = self._waiting(ep_id)
        if wait == "edit":
            label = "✏️ <b>In modifica</b> · scrivete qui cosa cambiare"
        elif wait == "assets":
            label = "📎 <b>In attesa di allegati</b>"
        else:
            label = f"<b>{STATE.get(status, status)}</b>"
            if status == "approved":
                label += f" · esce {when(ep)}"
            elif status in ("pending", "rendered") and episodes.is_story(ep_id) and cfg().get("stories_autopublish"):
                label += "\n⏱ <i>Se nessuno decide, esce da sola all'orario.</i>"
        m = self.meta(ep_id)
        lines = [daylog.LINE, label]
        if m.get("op"):
            lines.append(f"🕓 {m['op']}")
        if m.get("note"):
            lines.append(f"📝 <i>{esc(m['note'])[:300]}</i>")
        return "\n".join(lines)

    def card_caption(self, ep: dict, status: str | None = None) -> str:
        base = (self.story_caption(ep) if episodes.is_story(ep["id"]) else self.caption(ep)).split("\n")
        block = self.status_block(ep, status)
        while base and len("\n".join(base)) + len(block) + 2 > 1024:  # didascalie: al massimo 1024 caratteri
            base.pop()
        return "\n".join(base).rstrip() + "\n\n" + block

    def keyboard(self, ep_id: str, status: str | None = None) -> dict | None:
        b = lambda text, code: {"text": text, "callback_data": f"{code}:{ep_id}"}
        wait = self._waiting(ep_id)
        if wait == "edit":
            return {"inline_keyboard": [[b("❌ Annulla", "c")]]}
        if wait == "assets":
            return {"inline_keyboard": [[b("✅ Fatto", "f"), b("❌ Annulla", "c")]]}
        status = status or episodes.state(ep_id)["status"]
        story = episodes.is_story(ep_id)
        extra = [b("🖥 16:9", "w"), b("📝 Testi", "t")] if feature("landscape") else [b("📝 Testi", "t")]
        if status in ("pending", "rendered"):
            if story:
                return {"inline_keyboard": [[b("✅ Approva", "a"), b("🗑 Scarta", "d")], [b("✏️ Modifica", "m")]]}
            return {"inline_keyboard": [[b("✅ Approva", "a"), b("🗑 Scarta", "d")],
                                        [b("✏️ Modifica", "m"), b("📎 Elementi", "x")], extra]}
        if status in ("approved", "discarded"):
            if story:
                return {"inline_keyboard": [[b("✏️ Modifica", "m")]]}
            return {"inline_keyboard": [[b("✏️ Modifica", "m"), b("📎 Elementi", "x")], extra]}
        if status == "published" and not story:
            return {"inline_keyboard": [extra]}
        return None  # in modifica: niente bottoni finché non torna il video

    def refresh(self, ep_id: str, op: str | None = None, note: str | None = None, keep_note: bool = False) -> None:
        """Aggiorna la scheda: stato, ultima operazione (con l'ora) e nota. Nessun messaggio nuovo."""
        if op is not None:
            self.set_meta(ep_id, op=f"{now():%H:%M} · {op}", note=note if note is not None or keep_note else "")
        mid = self.card_id(ep_id)
        if not mid:
            return
        try:
            ep = episodes.load(ep_id)
            self.api.edit_caption(self.chat_id, mid, self.card_caption(ep), reply_markup=self.keyboard(ep_id))
        except Exception as e:  # noqa: BLE001 — messaggio cancellato a mano: la scheda torna al prossimo invio
            log.info("scheda %s (%s) non aggiornata: %s", ep_id, mid, str(e)[:120])

    def mark(self, message_id: int, ep_id: str, line: str) -> None:
        """Compatibilità: aggiorna la scheda con `line` come ultima operazione."""
        self.refresh(ep_id, op=line)

    # ------------------------------------------------------------------ invio dei contenuti da approvare
    def send_review(self, ep_id: str) -> None:
        ep, st = episodes.load(ep_id), episodes.state(ep_id)
        media = Path(st["video"])
        kind = "photo" if episodes.is_story(ep_id) else "video"
        m = self.meta(ep_id)
        old = self.card_id(ep_id)
        if m.get("req"):  # nuova versione chiesta dal gruppo: la nota dice cosa è cambiato
            self.set_meta(ep_id, op=f"{now():%H:%M} · {m['req']} applicata", note=kv_get(f"note:{ep_id}") or "", req=None)
        elif old:
            self.set_meta(ep_id, op=f"{now():%H:%M} · Nuova versione del video" if kind == "video" else
                          f"{now():%H:%M} · Nuova versione della storia", note=kv_get(f"note:{ep_id}") or "")
        kv_set(f"note:{ep_id}", None)
        cap, kb = self.card_caption(ep, "pending"), None
        kb = self.keyboard(ep_id, "pending")
        mid = None
        if old:
            try:
                self.api.edit_media(self.chat_id, old, media, cap, kind=kind, reply_markup=kb)
                mid = old
            except Exception as e:  # noqa: BLE001 — se non si può sostituire, la vecchia scheda lascia il posto alla nuova
                log.info("video della scheda %s non sostituito (%s): ne mando una nuova", ep_id, str(e)[:120])
                self.api.delete(self.chat_id, old)
                self._forget([old])
        if mid is None:
            if kind == "photo":
                mid = self.api.send_photo(self.chat_id, media, cap, reply_markup=kb, thread=self.social)["message_id"]
            else:
                mid = self.api.send_video(self.chat_id, media, cap, reply_markup=kb, thread=self.social)["message_id"]
            self._remember(mid, ep_id, "review")
        episodes.set_state(ep_id, status="pending", sent_at=now().isoformat(timespec="seconds"))
        self.clear_temps(ep_id)
        log.info("%s in chat per l approvazione (scheda %s)", ep_id, mid)

    @staticmethod
    def _settled(ep_id: str) -> bool:
        """Il render è fermo da almeno `send_settle_s` secondi (default 180). Chi rifà il render più volte di fila per
        controllarlo (la routine del mattino) fa arrivare nel gruppo solo l'ultima versione, una volta."""
        mt = episodes.state(ep_id).get("video_mtime")
        return not mt or now().timestamp() - float(mt) >= cfg().get("send_settle_s", 180)

    def send_new_pending(self) -> int:
        """Manda (o aggiorna nella sua scheda) ogni contenuto appena renderizzato, anche dopo una modifica."""
        if not self.chat_id:
            return 0
        with db() as con:
            ids = [r["id"] for r in con.execute("SELECT id FROM episodes WHERE status='rendered' ORDER BY id")]
        ids = [i for i in ids if episodes.path_of(i).exists() and self._settled(i)]
        n = 0
        for ep_id in ids:
            try:
                self.send_review(ep_id)
                n += 1
            except Exception as e:  # noqa: BLE001 — un invio fallito non blocca gli altri
                log.warning("invio di %s fallito: %s", ep_id, e)
        return n

    # ------------------------------------------------------------------ update di Telegram
    def handle_update(self, u: dict) -> None:
        if "callback_query" in u:
            return self._callback(u["callback_query"])
        if "message" in u:
            return self._message(u["message"])

    def _callback(self, cb: dict) -> None:
        chat = cb["message"]["chat"]["id"]
        if not self._authorized(chat, cb.get("from", {}).get("id")):
            return self.api.answer_callback(cb["id"], "Non autorizzato")
        code, _, ep_id = cb["data"].partition(":")
        who = cb.get("from", {}).get("name") or "?"
        msg_id = cb["message"]["message_id"]
        if code == "z":  # ✖️ Chiudi: messaggi di servizio (testi completi, 16:9, /stato)
            self.api.answer_callback(cb["id"])
            self.api.delete(chat, msg_id)
            return self._forget([msg_id])
        if code in ("r", "k"):  # pubblicato a mano: il pacchetto sparisce da Social Content, la conferma va in System
            self.api.answer_callback(cb["id"], "Segnato come pubblicato ✅")
            what = queue.mark_manual_done(int(ep_id), who)
            with db() as con:
                ids = {r["message_id"] for r in con.execute("SELECT message_id FROM tg_messages WHERE chat_id=? AND kind=?",
                                                            (self.chat_id, f"manual:{ep_id}"))}
            ids = sorted(ids | {msg_id})
            self.api.delete(chat, ids)
            self._forget(ids)
            section = "reddit" if code == "r" else "tiktok"
            self.notify(f"✅ Pubblicato · {title_of(what)} · <i>{esc(who)}</i>", section)
            return
        try:
            ep = episodes.load(ep_id)
        except FileNotFoundError:
            return self.api.answer_callback(cb["id"], "Contenuto non trovato")
        st = episodes.state(ep_id)
        if code in ("a", "d") and st["status"] != "pending":
            return self.api.answer_callback(cb["id"], f"Già {STATE.get(st['status'], st['status']).split(' ', 1)[-1].lower()}")
        if code in ("m", "x", "a", "d") and st["status"] == "editing":
            return self.api.answer_callback(cb["id"], "C'è già una modifica in corso: aspettate il nuovo video")
        if code == "a":
            self.api.answer_callback(cb["id"], "✅ Approvato")
            episodes.set_state(ep_id, status="approved", decided_by=who, decided_at=now().isoformat(timespec="seconds"))
            platforms = queue.schedule(ep)
            self.refresh(ep_id, op=f"Approvato da {esc(who)} · su {', '.join(platforms)}")
            self.notify(f"✅ Approvato · {daylog.label(ep)} · <i>{esc(who)}</i>", "contenuti")
        elif code == "d":
            self.api.answer_callback(cb["id"], "🗑 Scartato")
            episodes.set_state(ep_id, status="discarded", decided_by=who, decided_at=now().isoformat(timespec="seconds"))
            self.refresh(ep_id, op=f"Scartato da {esc(who)} · per rifarlo premete ✏️ Modifica")
            self.notify(f"🗑 Scartato · {daylog.label(ep)} · <i>{esc(who)}</i>", "contenuti")
        elif code == "m":
            self.api.answer_callback(cb["id"], "✏️ Scrivete la modifica")
            self._stop_waiting()
            kv_set("awaiting_edit", f"{ep_id}|{now().timestamp():.0f}")
            what = "nella storia" if episodes.is_story(ep_id) else "nel video"
            self.temp(ep_id, f"✏️ <b>{ep_id}</b> · scrivete qui cosa cambiare {what}, in un solo messaggio.",
                      {"inline_keyboard": [[{"text": "❌ Annulla", "callback_data": f"c:{ep_id}"}]]}, kind="edit_prompt")
            self.refresh(ep_id)
        elif code == "x":
            self.api.answer_callback(cb["id"], "📎 Mandate le immagini")
            self._stop_waiting()
            kv_set("awaiting_assets", ep_id)
            kv_set("assets_since", now().isoformat(timespec="seconds"))
            kv_set("asset_note", None)
            kv_set("assets_got", None)
            need = ep.get("assets_needed") or []
            pid = self.temp(ep_id, self._assets_prompt(ep_id, need, []), self._assets_kb(ep_id), kind="assets_prompt")
            kv_set("assets_prompt", str(pid))
            self.refresh(ep_id)
        elif code == "f":
            self.api.answer_callback(cb["id"])
            if kv_get("awaiting_assets") == ep_id:
                kv_set("awaiting_assets", None)
                self._assets_done(ep_id, who)
        elif code == "c":
            self.api.answer_callback(cb["id"], "Annullato")
            if self._waiting(ep_id):
                self._stop_waiting()
                self.clear_temps(ep_id)
                self.refresh(ep_id, op=f"Annullato da {esc(who)}", keep_note=True)
        elif code == "w":
            if not feature("landscape"):
                return self.api.answer_callback(cb["id"], "16:9 disattivata")
            self.api.answer_callback(cb["id"], "🖥 Preparo la 16:9")
            ack = self.temp(ep_id, f"⏳ <b>{ep_id}</b> · preparo la versione 16:9: arriva qui fra 1-3 minuti…")
            threading.Thread(target=self._landscape, args=(ep_id, ack), daemon=True).start()
        elif code == "t":
            self.api.answer_callback(cb["id"])
            self.say(self.full_texts(ep), {"inline_keyboard": [[CLOSE]]}, reply_to=msg_id)

    def _stop_waiting(self) -> None:
        """Una sola attesa alla volta: chi preme ✏️ o 📎 su un'altra scheda chiude l'attesa precedente."""
        for key in ("awaiting_edit", "awaiting_assets"):
            v = kv_get(key)
            if v:
                prev = v.partition("|")[0]
                kv_set(key, None)
                self.clear_temps(prev)
                self.refresh(prev)

    def _assets_prompt(self, ep_id: str, need: list, got: list[str]) -> str:
        lines = [f"📎 <b>{ep_id}</b> · mandate qui le immagini (foto o file)" + (": " + "; ".join(esc(n) for n in need) if need else "")
                 + ". Se serve, scrivete nella didascalia dove usarle. Quando avete finito premete <b>✅ Fatto</b>."]
        if got:
            lines += ["", "<b>Ricevuti</b>"] + [f"• {g}" for g in got]
        return "\n".join(lines)

    @staticmethod
    def _assets_kb(ep_id: str) -> dict:
        return {"inline_keyboard": [[{"text": "✅ Fatto", "callback_data": f"f:{ep_id}"},
                                     {"text": "❌ Annulla", "callback_data": f"c:{ep_id}"}]]}

    def _landscape(self, ep_id: str, ack: int | None = None) -> None:
        from clinck import render  # import qui: render avvia node

        with self._busy:
            try:
                out = render.render(ep_id, landscape=True)
                self.api.send_video(self.chat_id, out, f"🖥 <b>{ep_id}</b> · versione 16:9 (non viene pubblicata).",
                                    width=1920, height=1080, reply_markup={"inline_keyboard": [[CLOSE]]},
                                    reply_to=self.card_id(ep_id), thread=self.social)
                self.refresh(ep_id, op="16:9 pronta, è qui sotto", keep_note=True)
            except Exception as e:  # noqa: BLE001
                log.exception("16:9 %s", ep_id)
                self.notify(f"⚠️ 16:9 di <b>{ep_id}</b> non riuscita: {esc(str(e))[:200]}", "contenuti")
            finally:
                if ack:
                    self.api.delete(self.chat_id, ack)
                    self._forget([ack])

    def full_texts(self, ep: dict) -> str:
        plats = [p for p in platforms() if not ep.get("platforms") or p in ep["platforms"]]
        out = [f"📝 <b>{ep['id']}: testi completi</b>"]
        if "instagram" in plats:
            out += ["", "📸 <b>Instagram</b>", esc(episodes.text_for(ep, "instagram")["caption"])]
        if "tiktok" in plats:
            out += ["", "🎵 <b>TikTok</b>", esc(episodes.text_for(ep, "tiktok")["caption"])]
        if "youtube" in plats:
            yt = episodes.text_for(ep, "youtube")
            out += ["", "▶️ <b>YouTube</b>", f"<b>{esc(yt['title'])}</b>", esc(yt["description"])]
        rd = episodes.text_for(ep, "reddit") if "reddit" in plats else {}
        if rd.get("title"):
            out += ["", "👽 <b>Reddit</b>" + (f" · r/{esc(rd['subreddit'])}" if rd.get("subreddit") else " · subreddit da scegliere"),
                    f"<b>{esc(rd['title'])}</b>", esc(rd["body"])]
        return "\n".join(out)[:4000]

    def _message(self, m: dict) -> None:
        chat = m["chat"]["id"]
        text = (m.get("text") or "").strip().replace("／", "/")
        who = m.get("from", {}).get("name") or "?"
        thread = m.get("thread")
        user = m.get("from", {}).get("id")
        if text.startswith("/"):
            cmd, _, arg = text[1:].partition(" ")
            cmd = cmd.split("@")[0].lower()
            if cmd in ("start", "id"):
                return self._pair(chat, thread, user, m.get("chat", {}).get("type"))
            if not self._authorized(chat, user):
                return
            return self._command(cmd, who, m.get("message_id"), thread)
        if not self._authorized(chat, user):
            return
        if self.system and thread == self.system:  # le persone che scrivono in System: cancellate con il resto dopo 7 giorni
            return daylog.track(m.get("message_id"))
        reply = m.get("reply_to_message", {}).get("message_id")
        hit = self._lookup(reply) if reply else None
        if self.social and thread != self.social and not hit:
            return  # General e altri topic: non sono per noi
        # elementi in arrivo
        awaiting = kv_get("awaiting_assets")
        if m.get("media") and awaiting:
            return self._save_asset(awaiting, m)
        if awaiting and text.lower() in ("fatto", "fine", "finito", "done"):
            kv_set("awaiting_assets", None)
            self.drop(m.get("message_id"))
            return self._assets_done(awaiting, who)
        # modifiche: dopo ✏️ Modifica il primo messaggio di testo (entro 30 minuti) è la modifica, anche senza rispondere
        pending = kv_get("awaiting_edit")
        if pending and text and not m.get("media"):
            ep_id, _, ts = pending.partition("|")
            kv_set("awaiting_edit", None)
            if hit and hit[0] != ep_id and hit[1] in ("edit_prompt", "review"):
                self.clear_temps(ep_id)
                self.refresh(ep_id)
                return self._edit(hit[0], text, who, m.get("message_id"))  # risposta esplicita a un'altra scheda: vale quella
            if now().timestamp() - float(ts or 0) <= 1800:
                if text.lower() in ("annulla", "niente", "stop"):
                    self.drop(m.get("message_id"))
                    self.clear_temps(ep_id)
                    return self.refresh(ep_id, op=f"Modifica annullata da {esc(who)}", keep_note=True)
                return self._edit(ep_id, text, who, m.get("message_id"))
            self.clear_temps(ep_id)
            self.refresh(ep_id)
        if hit and text:
            ep_id, kind = hit
            if kind in ("edit_prompt", "review"):
                return self._edit(ep_id, text, who, m.get("message_id"))
            if kind == "assets_prompt" and awaiting:
                kv_set("asset_note", ((kv_get("asset_note") or "") + f"\n{text}").strip())
                self.drop(m.get("message_id"))
                return

    def _pair(self, chat, thread=None, user=None, kind=None) -> None:
        """/id o /start: id del gruppo e del topic in cui è scritto, da copiare in config.json.
        Prima della configurazione risponde in qualsiasi gruppo; dopo, solo nel gruppo Clinck (e agli utenti autorizzati)."""
        configured = self.chat_id is not None
        if configured and not self._authorized(chat, user):
            return
        if not configured and kind == "private":
            return self.api.send_message(chat, "Aggiungimi al gruppo Clinck e scrivi /id dentro ogni topic.")
        topics = {v: k for k, v in (cfg().get("tg_topics") or {}).items() if v}
        where = {"social": "Contenuti", "system": "Sistema"}.get(topics.get(thread), None)
        lines = [f"Gruppo: <code>{esc(str(chat))}</code>",
                 f"Topic: <code>{thread}</code>" + (f" (già impostato come {where})" if where else "") if thread
                 else "Topic: nessuno (General). Scrivi /id dentro il topic che vuoi usare.",
                 f"Il tuo ID utente: <code>{esc(str(user))}</code> (per <code>telegram.authorized_user_ids</code>, facoltativo)"]
        if not configured:
            lines.append("Copia il gruppo in <code>telegram.group_chat_id</code> e il topic in <code>tg_topics.social</code> "
                         "(Contenuti) o <code>tg_topics.system</code> (Sistema) in <code>social/config.json</code>, poi riavvia il demone.")
        self.api.send_message(chat, "\n".join(lines), reply_markup={"inline_keyboard": [[CLOSE]]} if configured else None, thread=thread)

    def _command(self, cmd: str, who: str = "?", msg_id: int | None = None, thread: int | None = None) -> None:
        reply = lambda t: self.say(t, {"inline_keyboard": [[CLOSE]]}, thread=thread or self.system)
        self.drop(msg_id)
        if cmd in ("help", "aiuto"):
            return reply(HELP)
        if cmd == "stato":
            return reply(self.status())
        if cmd == "prossime":
            return reply(queue.upcoming())
        if cmd == "pausa":
            kv_set("paused", "1")
            return self.notify(f"⏸ Pubblicazioni in pausa · <i>{esc(who)}</i> (/riprendi per riattivarle)")
        if cmd == "riprendi":
            kv_set("paused", None)
            return self.notify(f"▶️ Pubblicazioni riattivate · <i>{esc(who)}</i>")
        reply("Comando sconosciuto. /help")

    def status(self) -> str:
        rows = []
        for ep in episodes.all_episodes():
            st = episodes.state(ep["id"])["status"]
            icon = {"planned": "⏳", "rendered": "🎬", "pending": "👀", "editing": "✏️", "approved": "✅", "discarded": "🗑",
                    "published": "📤"}.get(st, "•")
            rows.append(f"{icon} {ep['id']} · {when(ep)} · {esc(ep['title'])} ({st})")
        today = now().date().isoformat()
        stories = [s for s in episodes.all_stories() if s["date"] >= today][:8]
        if stories:
            rows += ["", "<b>Storie</b>"]
            for s in stories:
                st = episodes.state(s["id"])["status"]
                icon = {"planned": "⏳", "rendered": "🖼", "pending": "👀", "editing": "✏️", "approved": "✅", "discarded": "🗑",
                        "published": "📤"}.get(st, "•")
                rows.append(f"{icon} {s['id']} · {when(s)} · {esc(s.get('title', ''))} ({st})")
        paused = "⏸ in pausa" if kv_get("paused") else "▶️ attive"
        mode = "simulazione (dry_run)" if cfg()["dry_run"] else "reali"
        return f"<b>Stato</b> · pubblicazioni {paused}, {mode}\n\n" + "\n".join(rows)

    # ------------------------------------------------------------------ storie senza risposta
    def auto_approve_stories(self) -> int:
        """All'orario, le storie ancora in attesa vengono approvate dal bot (se `stories_autopublish`). Quelle rimaste
        senza risposta da più di `grace_min` (PC spento) vengono saltate: una storia di ieri non ha senso pubblicarla oggi."""
        c = cfg()
        if not c.get("stories_autopublish") or not self.chat_id:
            return 0
        t, n = now(), 0
        for s in episodes.all_stories():
            if episodes.state(s["id"])["status"] != "pending":
                continue
            late = (t - episodes.publish_at(s)).total_seconds() / 60
            if late < 0:
                continue
            if late > c["grace_min"]:
                episodes.set_state(s["id"], status="discarded", decided_by="bot (scaduta)", decided_at=t.isoformat(timespec="seconds"))
                self.refresh(s["id"], op=f"Saltata: nessuna risposta e orario passato da {late:.0f} min")
                self.notify(f"⚠️ Saltata (nessuna risposta) · {daylog.label(s)}", "instagram")
            else:
                episodes.set_state(s["id"], status="approved", decided_by="bot (nessuna risposta)", decided_at=t.isoformat(timespec="seconds"))
                queue.schedule(s)
                self.refresh(s["id"], op="Nessuna risposta: approvata in automatico, esce adesso")
                self.notify(f"⏱ Approvata in automatico · {daylog.label(s)}", "instagram")
                n += 1
            if not self.card_id(s["id"]):
                log.info("storia %s senza scheda", s["id"])
        return n

    # ------------------------------------------------------------------ modifiche ed elementi
    def _edit(self, ep_id: str, text: str, who: str, msg_id: int | None = None) -> None:
        st = episodes.state(ep_id)
        notes = ((st.get("edit_notes") or "") + f"\n[{now():%d/%m %H:%M} {who}] {text}").strip()
        episodes.set_state(ep_id, edit_notes=notes)
        self.drop(msg_id)
        self.clear_temps(ep_id)
        what = "la storia" if episodes.is_story(ep_id) else "il video"
        self.temp(ep_id, f"⏳ <b>{ep_id}</b> · modifica ricevuta, la sto applicando. Fra qualche minuto {what} nella scheda "
                         "si aggiorna e questo messaggio sparisce.")
        self.set_meta(ep_id, req=f"Modifica di {esc(who)}")
        jobs.start(ep_id, "edit", text, lambda msg, e=ep_id: self._job_failed(e, msg))
        self.refresh(ep_id, op=f"Modifica chiesta da {esc(who)}: «{esc(text[:90])}{'…' if len(text) > 90 else ''}»")

    def _job_failed(self, ep_id: str, msg: str) -> None:
        self.clear_temps(ep_id)
        self.set_meta(ep_id, req=None)
        self.refresh(ep_id, op="⚠️ Modifica non applicata", note=plain(msg)[:280])
        try:
            lab = daylog.label(episodes.load(ep_id))
        except Exception:  # noqa: BLE001
            lab = ep_id
        self.notify(f"⚠️ Modifica non applicata · {lab}", "contenuti")

    def _save_asset(self, ep_id: str, m: dict) -> None:
        raw_dir = VIDEO / "public" / "episodes" / ep_id / "raw"
        raw_dir.mkdir(parents=True, exist_ok=True)
        name = Path(m["media"]["name"]).name
        try:
            got = self.api.download(self.chat_id, m["message_id"], raw_dir / name)
        except Exception as e:  # noqa: BLE001
            return self._asset_line(ep_id, f"⚠️ {esc(name)}: non riesco a scaricarlo ({esc(str(e))[:100]})")
        png, note = to_png(got, VIDEO / "public" / "episodes" / ep_id)
        with db() as con:
            con.execute("INSERT OR REPLACE INTO assets(episode, file, original, added_at) VALUES(?,?,?,?)",
                        (ep_id, png.name if png else "", name, now().isoformat(timespec="seconds")))
        if m.get("text"):
            kv_set("asset_note", ((kv_get("asset_note") or "") + f"\n{png.name if png else name}: {m['text']}").strip())
        self.drop(m.get("message_id"))
        self._asset_line(ep_id, f"{esc(name)} → {esc(note)}")

    def _asset_line(self, ep_id: str, line: str) -> None:
        """La lista dei file ricevuti cresce dentro il messaggio di richiesta, senza messaggi nuovi."""
        got = json.loads(kv_get("assets_got") or "[]") + [line]
        kv_set("assets_got", json.dumps(got, ensure_ascii=False))
        pid = kv_get("assets_prompt")
        try:
            need = episodes.load(ep_id).get("assets_needed") or []
            if pid:
                self.api.edit_text(self.chat_id, int(pid), self._assets_prompt(ep_id, need, got), reply_markup=self._assets_kb(ep_id))
        except Exception as e:  # noqa: BLE001
            log.info("richiesta elementi non aggiornata: %s", str(e)[:100])

    def _assets_done(self, ep_id: str, who: str) -> None:
        since = kv_get("assets_since") or ""
        with db() as con:
            files = [r["file"] for r in con.execute("SELECT file FROM assets WHERE episode=? AND file<>'' AND added_at>=?",
                                                    (ep_id, since))]
        note = kv_get("asset_note") or ""
        for k in ("asset_note", "assets_got", "assets_prompt", "assets_since"):
            kv_set(k, None)
        self.clear_temps(ep_id)
        if not files:
            return self.refresh(ep_id, op="Nessuna immagine ricevuta", keep_note=True)
        self.temp(ep_id, f"⏳ <b>{ep_id}</b> · {len(files)} elementi ricevuti: li inserisco nel video. Fra qualche minuto la scheda "
                         "si aggiorna e questo messaggio sparisce.")
        self.set_meta(ep_id, req=f"Elementi di {esc(who)} ({len(files)})")
        jobs.start(ep_id, "assets", f"Elementi caricati da {who} in video/public/episodes/{ep_id}/: {', '.join(files)}.\n{note}",
                   lambda msg, e=ep_id: self._job_failed(e, msg))
        self.refresh(ep_id, op=f"{len(files)} elementi da {esc(who)}: li sto inserendo")


def title_of(ep_id: str) -> str:
    """«Titolo [codice]» di un episodio, una storia o un post Reddit del giorno."""
    try:
        return daylog.label(episodes.load(ep_id))
    except Exception:  # noqa: BLE001
        pass
    from clinck import redditposts

    for p in redditposts._load_all():
        if p["id"] == ep_id:
            return f"Post del giorno · {esc(p.get('title', ''))} [{ep_id}]"
    return f"[{esc(ep_id)}]"


def to_png(src: Path, out_dir: Path) -> tuple[Path | None, str]:
    """Converte qualunque immagine in PNG (RGBA), lato lungo al massimo 2160 px. Non-immagini: lasciate in raw/."""
    from PIL import Image, ImageOps

    if src.suffix.lower() not in IMG_EXT and src.suffix:
        return None, "non è un'immagine: lo tengo da parte (raw/)"
    try:
        im = ImageOps.exif_transpose(Image.open(src))
    except Exception:  # noqa: BLE001
        return None, "non riesco ad aprirlo come immagine (raw/)"
    was = f"{im.format or src.suffix.upper().lstrip('.')} {im.width}×{im.height}"
    im = im.convert("RGBA")
    im.thumbnail((2160, 2160))
    out_dir.mkdir(parents=True, exist_ok=True)
    dest = out_dir / (src.stem.replace(" ", "_") + ".png")
    im.save(dest, "PNG")
    note = "già PNG" if src.suffix.lower() == ".png" else f"convertito in PNG ({was})"
    return dest, f"{note}, {im.width}×{im.height}: {dest.name}"
