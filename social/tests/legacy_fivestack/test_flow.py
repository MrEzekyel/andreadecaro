"""Flusso completo del bot con un finto Telegram: collegamento, invio, approvazione, coda, modifiche, elementi, Reddit."""
from __future__ import annotations

import os
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path

import pytest

TMP = Path(tempfile.mkdtemp())
os.environ["FIVESTACK_DATA"] = str(TMP / "data")
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fivestack import bot as botmod, common, daylog, episodes, jobs, queue  # noqa: E402


class FakeAPI:
    def __init__(self):
        self.sent, self.answers, self.cleared, self.edits, self.deleted, self.media, self.n = [], [], [], [], [], [], 100

    def _msg(self, kind, chat, **kw):
        self.n += 1
        self.sent.append({"kind": kind, "chat": str(chat), "id": self.n, **kw})
        return {"message_id": self.n}

    def send_message(self, chat_id, text, reply_markup=None, reply_to=None, thread=None):
        return self._msg("text", chat_id, text=text, markup=reply_markup, thread=thread, reply_to=reply_to)

    def send_video(self, chat_id, path, caption, reply_markup=None, width=1080, height=1920, reply_to=None, thread=None):
        return self._msg("video", chat_id, path=str(path), text=caption, markup=reply_markup, w=width, thread=thread)

    def send_photo(self, chat_id, path, caption, reply_markup=None, reply_to=None, thread=None):
        return self._msg("photo", chat_id, path=str(path), text=caption, markup=reply_markup, thread=thread)

    def send_document(self, chat_id, path, caption="", reply_to=None, thread=None, reply_markup=None):
        return self._msg("doc", chat_id, path=str(path), text=caption, thread=thread)

    def download(self, chat_id, message_id, dest):
        from PIL import Image
        Image.new("RGB", (40, 30), "red").save(dest.with_suffix(".jpg"))
        return dest.with_suffix(".jpg")

    def answer_callback(self, cid, text="", alert=False):
        self.answers.append(text)

    def edit_caption(self, chat_id, message_id, caption, reply_markup=None):
        self.edits.append((message_id, caption, reply_markup))

    def edit_text(self, chat_id, message_id, text, reply_markup=None):
        self.edits.append((message_id, text, reply_markup))

    def edit_media(self, chat_id, message_id, path, caption, kind="video", reply_markup=None):
        self.media.append((message_id, str(path), caption))
        self.edits.append((message_id, caption, reply_markup))

    def delete(self, chat_id, ids):
        self.deleted += list(ids) if isinstance(ids, (list, tuple, set)) else [ids]

    def clear_buttons(self, chat_id, message_id):
        self.cleared.append(message_id)

    # aiuti per i test
    def day_text(self):
        """Ultima versione del messaggio del giorno nel topic System."""
        from fivestack import daylog
        r = daylog._row(daylog.now().date().isoformat()) or {}
        mid = r.get("message_id")
        texts = [m["text"] for m in self.sent if m["id"] == mid] + [e[1] for e in self.edits if e[0] == mid]
        return texts[-1] if texts else ""


SOCIAL, SYSTEM = 104, 121
CHAT = "-100123"


@pytest.fixture()
def b(monkeypatch):
    (TMP / "data" / "state.db").unlink(missing_ok=True)
    # Ora fissa prima di E01 e simulazione forzata: i test non dipendono dalla data né dal config reale.
    frozen = datetime(2026, 12, 9, 12, 0, tzinfo=common.TZ)
    for mod in (queue, episodes, botmod, daylog):
        monkeypatch.setattr(mod, "now", lambda: frozen)
    real_cfg = common.cfg
    fake_cfg = lambda: {**real_cfg(), "dry_run": True, "stories_autopublish": True, "story_times": {"A": "13:00", "B": "18:30"},
                        "tg_topics": {"social": SOCIAL, "system": SYSTEM}}
    for mod in (queue, episodes, botmod, daylog):
        monkeypatch.setattr(mod, "cfg", fake_cfg)
    stories = TMP / "stories"
    stories.mkdir(exist_ok=True)
    for f in stories.glob("*.json"):
        f.unlink()
    monkeypatch.setattr(episodes, "STORIES", stories)
    monkeypatch.setattr(common, "VIDEO", TMP / "video")
    monkeypatch.setattr(botmod, "VIDEO", TMP / "video")
    api = FakeAPI()
    bot = botmod.Bot(api)
    bot.handle_update({"message": {"chat": {"id": CHAT}, "message_id": 1, "text": f"/start {bot.pairing_code()}", "from": {"name": "Andrea"}}})
    vid = TMP / "E01.mp4"
    vid.write_bytes(b"x")
    episodes.set_state("E01", status="rendered", video=str(vid))
    return bot, api


def msg(bot, text, mid, thread=SOCIAL, who="Andrea", **kw):
    bot.handle_update({"message": {"chat": {"id": CHAT}, "message_id": mid, "text": text, "from": {"name": who}, "thread": thread, **kw}})


def cb(bot, code, ep="E01", msg=500, who="Leonardo"):
    bot.handle_update({"callback_query": {"id": "c", "data": f"{code}:{ep}", "from": {"name": who},
                                          "message": {"chat": {"id": CHAT}, "message_id": msg}}})


def test_pairing_and_review(b):
    bot, api = b
    assert bot.chat_id == CHAT
    assert bot.send_new_pending() == 1
    v = [m for m in api.sent if m["kind"] == "video"][-1]
    assert "E01" in v["text"] and "Buried in 3 seconds" in v["text"]
    assert [x["text"] for row in v["markup"]["inline_keyboard"] for x in row] == ["✅ Approva", "🗑 Scarta", "✏️ Modifica", "📎 Elementi", "🖥 16:9", "📝 Testi"]
    assert episodes.state("E01")["status"] == "pending"
    assert bot.send_new_pending() == 0  # non lo rimanda


def test_other_chat_ignored(b):
    bot, api = b
    n = len(api.sent)
    bot.handle_update({"message": {"chat": {"id": "999"}, "message_id": 2, "text": "/stato", "from": {"name": "X"}}})
    assert len(api.sent) == n


def test_approve_schedules_posts(b):
    bot, api = b
    bot.send_new_pending()
    card = [m for m in api.sent if m["kind"] == "video"][-1]
    assert card["thread"] == SOCIAL  # le schede vanno nel topic Social Content
    cb(bot, "a", msg=card["id"])
    assert episodes.state("E01")["status"] == "approved"
    with common.db() as con:
        plats = {r["platform"]: r["scheduled_at"] for r in con.execute("SELECT * FROM posts WHERE episode='E01'")}
    assert set(plats) == {"youtube", "instagram", "tiktok", "reddit"}
    assert plats["youtube"].startswith("2026-12-10T18:00")
    cap = [e for e in api.edits if e[0] == card["id"]][-1]
    assert "<b>✅ Approvato</b>" in cap[1] and "Approvato da Leonardo" in cap[1]  # scheda aggiornata, nessun messaggio nuovo
    assert "✅ Approva" not in str(cap[2])  # dopo l'approvazione il bottone sparisce
    day = [m for m in api.sent if m["thread"] == SYSTEM and "📅" in m["text"]]
    assert len(day) == 1 and "Contenuti" in api.day_text() and "Approvato" in api.day_text() and "[E01]" in api.day_text()
    cb(bot, "a", msg=card["id"])  # doppio tocco
    assert api.answers[-1].startswith("Già")


def test_run_due_dryrun_and_reddit(b, monkeypatch):
    bot, api = b
    bot.send_new_pending()
    cb(bot, "a")
    monkeypatch.setattr(queue, "now", lambda: episodes.publish_at(episodes.load("E01")) + timedelta(minutes=1))
    packs = []
    queue.run_due(bot.notify, lambda pid, ep, video: packs.append(pid))
    with common.db() as con:
        st = {r["platform"]: r["status"] for r in con.execute("SELECT * FROM posts")}
    assert st == {"youtube": "dryrun", "instagram": "dryrun", "tiktok": "dryrun", "reddit": "manual_sent"}
    bot.handle_update({"callback_query": {"id": "c", "data": f"r:{packs[0]}", "from": {"name": "Andrea"},
                                          "message": {"chat": {"id": CHAT}, "message_id": 9}}})
    queue.run_due(bot.notify, lambda *a: None)
    assert episodes.state("E01")["status"] == "published"


def test_edit_after_approval_holds_posts(b, monkeypatch):
    bot, api = b
    started = []
    monkeypatch.setattr(jobs, "start", lambda ep, kind, text, notify: started.append((ep, kind, text)))
    bot.send_new_pending()
    review = [m for m in api.sent if m["kind"] == "video"][-1]["id"]
    # risposta diretta alla scheda = modifica; il messaggio della persona viene tolto, resta una conferma temporanea
    msg(bot, "caption più corta", 3, reply_to_message={"message_id": review})
    assert started == [("E01", "edit", "caption più corta")]
    assert "caption più corta" in episodes.state("E01")["edit_notes"]
    assert 3 in api.deleted
    ack = api.sent[-1]
    assert "modifica ricevuta" in ack["text"] and ack["thread"] == SOCIAL
    # via bottone ✏️: richiesta temporanea con «Annulla», poi basta scrivere nel topic
    cb(bot, "m")
    prompt = api.sent[-1]
    assert "scrivete qui cosa cambiare" in prompt["text"] and prompt["markup"]["inline_keyboard"][0][0]["callback_data"] == "c:E01"
    assert "In modifica" in [e for e in api.edits if e[0] == review][-1][1]
    msg(bot, "togli la scena 3", 4, who="Leonardo")
    assert started[-1] == ("E01", "edit", "togli la scena 3")
    assert prompt["id"] in api.deleted and 4 in api.deleted
    # l'attesa vale per un solo messaggio
    msg(bot, "ok grazie", 5, who="Leonardo")
    assert len(started) == 2
    # «annulla» (scritto o col bottone) non avvia nessuna modifica
    cb(bot, "m")
    msg(bot, "annulla", 6)
    assert len(started) == 2 and "annullata" in [e for e in api.edits if e[0] == review][-1][1]
    cb(bot, "m")
    cb(bot, "c")
    assert len(started) == 2 and "Annullato" in [e for e in api.edits if e[0] == review][-1][1]


def test_post_held_while_not_approved(b, monkeypatch):
    bot, api = b
    bot.send_new_pending()
    cb(bot, "a")
    episodes.set_state("E01", status="editing")
    monkeypatch.setattr(queue, "now", lambda: episodes.publish_at(episodes.load("E01")) + timedelta(minutes=1))
    queue.run_due(bot.notify, lambda *a: None)
    with common.db() as con:
        assert {r["status"] for r in con.execute("SELECT status FROM posts")} == {"scheduled"}


def test_assets_converted_to_png(b, monkeypatch):
    bot, api = b
    started = []
    monkeypatch.setattr(jobs, "start", lambda ep, kind, text, notify: started.append((ep, kind, text)))
    bot.send_new_pending()
    review = [m for m in api.sent if m["kind"] == "video"][-1]["id"]
    cb(bot, "x")
    prompt = api.sent[-1]
    assert [x["text"] for x in prompt["markup"]["inline_keyboard"][0]] == ["✅ Fatto", "❌ Annulla"]
    assert "In attesa di allegati" in [e for e in api.edits if e[0] == review][-1][1]
    n = len(api.sent)
    msg(bot, "usala come sfondo", 7, media={"kind": "photo", "name": "photo_7.jpg"})
    png = TMP / "video" / "public" / "episodes" / "E01" / "photo_7.png"
    assert png.exists()
    assert len(api.sent) == n and 7 in api.deleted  # nessun messaggio nuovo: la lista cresce nella richiesta
    assert "convertito in PNG" in [e for e in api.edits if e[0] == prompt["id"]][-1][1]
    cb(bot, "f")
    assert started and started[-1][1] == "assets" and "photo_7.png" in started[-1][2] and "sfondo" in started[-1][2]
    assert prompt["id"] in api.deleted


def test_texts_and_commands(b):
    bot, api = b
    cb(bot, "t")
    assert "testi completi" in api.sent[-1]["text"] and "NoCopyrightSounds" in api.sent[-1]["text"]
    assert api.sent[-1]["markup"]["inline_keyboard"][0][0]["callback_data"] == "z:0"  # ✖️ Chiudi
    cb(bot, "z", msg=api.sent[-1]["id"])
    assert api.sent[-1]["id"] in api.deleted
    for i, c in enumerate(("/stato", "/prossime", "/pausa", "/help")):
        msg(bot, c, 50 + i, thread=SYSTEM)
    from fivestack.common import kv_get
    assert kv_get("paused") == "1"
    assert "E07" in [m for m in api.sent if "<b>Stato</b>" in m["text"]][-1]["text"]
    assert "in pausa" in api.day_text() and 52 in api.deleted


def test_texts_for_platforms():
    ep = episodes.load("E01")
    yt = episodes.text_for(ep, "youtube")
    assert yt["title"].endswith("#Shorts") and len(yt["title"]) <= 100 and "ncs.io/gameover" in yt["description"]
    assert "#R6" in episodes.text_for(ep, "instagram")["caption"]


# ---------------------------------------------------------------------- storie
import json  # noqa: E402


def make_story(sid="S261210A", d="2026-12-10", time="13:00", slot="A", template="consiglio"):
    st = {"id": sid, "kind": "story", "date": d, "time": time, "slot": slot, "title": "Annuncio LFG: 4 cose",
          "props": {"template": template, "title": "Il tuo annuncio deve dire *4 cose*", "lines": ["a", "b"]}}
    (episodes.STORIES / f"{sid}.json").write_text(json.dumps(st), encoding="utf-8")
    img = TMP / f"{sid}.jpg"
    img.write_bytes(b"x")
    episodes.set_state(sid, status="rendered", video=str(img))
    return st


def test_story_sent_as_own_message(b):
    bot, api = b
    make_story("S261210A")
    make_story("S261210B", time="18:30", slot="B", template="countdown")
    bot.send_new_pending()
    photos = [m for m in api.sent if m["kind"] == "photo"]
    assert len(photos) == 2  # due messaggi separati, uno per storia
    assert "Storia 1 di 2" in photos[0]["text"] and "Storia 2 di 2" in photos[1]["text"]
    assert [x["text"] for row in photos[0]["markup"]["inline_keyboard"] for x in row] == ["✅ Approva", "🗑 Scarta", "✏️ Modifica"]
    assert photos[0]["markup"]["inline_keyboard"][0][0]["callback_data"] == "a:S261210A"
    assert episodes.state("S261210A")["status"] == "pending"


def test_story_approve_discard_independent(b):
    bot, api = b
    make_story("S261210A")
    make_story("S261210B", time="18:30", slot="B")
    bot.send_new_pending()
    cb(bot, "a", ep="S261210A")
    cb(bot, "d", ep="S261210B")
    assert episodes.state("S261210A")["status"] == "approved"
    assert episodes.state("S261210B")["status"] == "discarded"
    with common.db() as con:
        rows = {(r["episode"], r["platform"]): r["scheduled_at"] for r in con.execute("SELECT * FROM posts WHERE episode LIKE 'S%'")}
    assert rows == {("S261210A", "instagram"): "2026-12-10T13:00:00+01:00"}  # solo Instagram, solo la storia approvata


def test_story_edit_uses_story_prompt(b, monkeypatch):
    bot, api = b
    make_story("S261210A")
    bot.send_new_pending()
    started = []
    monkeypatch.setattr(jobs, "start", lambda ep, kind, text, notify: started.append((ep, kind, text)))
    photo = [m for m in api.sent if m["kind"] == "photo"][-1]["id"]
    msg(bot, "titolo più corto", 3, reply_to_message={"message_id": photo})
    assert started == [("S261210A", "edit", "titolo più corto")]
    assert "la storia nella scheda" in api.sent[-1]["text"]
    assert "social/stories/S261210A.json" in jobs.STORY_PROMPT.format(repo="R", ep_id="S261210A", title="t", text="x")


def test_story_autopublish_and_skip(b, monkeypatch):
    bot, api = b
    make_story("S261210A")                                   # 13:00
    make_story("S261209B", d="2026-12-09", time="08:00", slot="B")  # già scaduta da ore
    bot.send_new_pending()
    at = datetime(2026, 12, 10, 13, 1, tzinfo=common.TZ)
    monkeypatch.setattr(botmod, "now", lambda: at)
    monkeypatch.setattr(queue, "now", lambda: at)
    monkeypatch.setattr(episodes, "now", lambda: at)
    assert bot.auto_approve_stories() == 1
    assert episodes.state("S261210A")["status"] == "approved"
    assert episodes.state("S261209B")["status"] == "discarded"
    monkeypatch.setattr(queue, "now", lambda: at + timedelta(minutes=3))  # in coda 2 minuti dopo l'approvazione automatica
    queue.run_due(bot.notify, lambda *a: None)
    with common.db() as con:
        assert con.execute("SELECT status FROM posts WHERE episode='S261210A'").fetchone()["status"] == "dryrun"
    assert episodes.state("S261210A")["status"] == "published"


def test_story_not_autoapproved_before_time(b):
    bot, api = b
    make_story("S261210A")
    bot.send_new_pending()
    assert bot.auto_approve_stories() == 0  # ora finta: 9/12 12:00
    assert episodes.state("S261210A")["status"] == "pending"


def test_stories_due_rotation(b):
    due = episodes.stories_due()
    ids = [d["id"] for d in due]
    assert ids == ["S261209B", "S261210A", "S261210B"]  # oggi 12:00: la A delle 13:00 è troppo vicina
    b10 = next(d for d in due if d["id"] == "S261210B")
    assert b10["template"] == "video" and b10["episode"] == "E01"  # E01 esce il 10/12
    b09 = next(d for d in due if d["id"] == "S261209B")
    assert b09["template"] == "countdown" and b09["episode"] == "E01"
    make_story("S261210A")
    assert "S261210A" not in [d["id"] for d in episodes.stories_due()]


def test_reddit_pack_copyable(b):
    from fivestack import daemon
    bot, api = b
    n = len(api.sent)
    daemon.reddit_pack(bot)(42, episodes.load("E05"), TMP / "E01.mp4")
    video, body = api.sent[n:]  # 2 messaggi: video con titolo copiabile, poi testo copiabile
    assert video["kind"] == "video" and "Pacchetto Reddit · E05" in video["text"]
    assert video["text"].count("<code>") == 1 and "Annuncio LFG su Rainbow Six Siege" in video["text"] and video["markup"] is None
    assert "<pre>" in body["text"] and "**In breve:**" in body["text"] and "Trasparenza" in body["text"]
    assert body["markup"]["inline_keyboard"][0][0]["callback_data"] == "r:42"


def test_reddit_daily_post_one_message(b, monkeypatch):
    import json as _json
    from fivestack import redditposts
    bot, api = b
    d = TMP / "reddit"; d.mkdir(exist_ok=True)
    for f in d.glob("*.json"):
        f.unlink()
    monkeypatch.setattr(redditposts, "DIR", d)
    monkeypatch.setattr(redditposts, "now", botmod.now)
    monkeypatch.setattr(redditposts, "cfg", botmod.cfg)
    (d / "R261209.json").write_text(_json.dumps({"id": "R261209", "kind": "reddit_post", "date": "2026-12-09", "time": "11:50",
        "topic": "trovare-quinto", "query": "q", "title": "Come trovare il quinto", "body": "**In breve:** si fa così."}), encoding="utf-8")
    n = len(api.sent)
    keep = lambda mid, pid: bot._remember(mid, "reddit", f"manual:{pid}")
    assert redditposts.send_due(api, CHAT, thread=SOCIAL, remember=keep) == 1
    assert redditposts.send_due(api, CHAT, thread=SOCIAL, remember=keep) == 0  # una volta sola
    (m,) = api.sent[n:]
    assert m["thread"] == SOCIAL
    assert "<code>Come trovare il quinto</code>" in m["text"] and "<pre>" in m["text"]
    assert m["markup"]["inline_keyboard"][0][0]["url"].startswith("https://old.reddit.com/r/")
    pid = int(m["markup"]["inline_keyboard"][-1][0]["callback_data"].split(":")[1])
    bot._callback({"id": "x", "data": f"r:{pid}", "from": {"name": "Andrea"}, "message": {"chat": {"id": CHAT}, "message_id": m["id"]}})
    assert m["id"] in api.deleted  # sparisce da Social Content
    assert "Reddit" in api.day_text() and "Come trovare il quinto [R261209]" in api.day_text()  # conferma in System
    assert [t["topic"] for t in redditposts.due()][:1] != ["trovare-quinto"]


def test_reddit_daily_post_long_link_falls_back_to_title(b, monkeypatch):
    import json as _json
    from fivestack import redditposts
    bot, api = b
    d = TMP / "reddit"; d.mkdir(exist_ok=True)
    for f in d.glob("*.json"):
        f.unlink()
    monkeypatch.setattr(redditposts, "DIR", d)
    monkeypatch.setattr(redditposts, "now", botmod.now)
    monkeypatch.setattr(redditposts, "cfg", botmod.cfg)
    (d / "R261209.json").write_text(_json.dumps({"id": "R261209", "kind": "reddit_post", "date": "2026-12-09", "time": "11:50",
        "topic": "trovare-quinto", "query": "q", "title": "Come trovare il quinto", "body": "parola " * 400}), encoding="utf-8")
    real = api.send_message

    def picky(chat_id, text, reply_markup=None, reply_to=None, thread=None):  # come Telegram: niente link lunghi nei bottoni
        for row in (reply_markup or {}).get("inline_keyboard", []):
            if any(len(btn.get("url", "")) > 1000 for btn in row):
                raise RuntimeError("BUTTON_URL_INVALID")
        return real(chat_id, text, reply_markup=reply_markup, reply_to=reply_to, thread=thread)

    monkeypatch.setattr(api, "send_message", picky)
    n = len(api.sent)
    assert redditposts.send_due(api, CHAT) == 1
    (msg,) = api.sent[n:]
    url = msg["markup"]["inline_keyboard"][0][0]["url"]
    assert url.startswith("https://old.reddit.com/r/") and "title=Come+trovare+il+quinto" in url and "&text=" not in url
    assert msg["markup"]["inline_keyboard"][-1][0]["callback_data"].startswith("r:")


def test_fresh_render_waits_before_sending(b):
    bot, api = b
    t = botmod.now().timestamp()
    episodes.set_state("E01", video_mtime=t - 30)  # render di 30 s fa: chi l'ha fatto potrebbe rifarlo
    assert bot.send_new_pending() == 0
    episodes.set_state("E01", video_mtime=t - 200)  # fermo da più di 3 minuti: parte, una volta sola
    assert bot.send_new_pending() == 1
    assert bot.send_new_pending() == 0


def test_rerenders_during_edit_send_once(b, monkeypatch):
    from fivestack import jobs, render
    bot, api = b
    episodes.set_state("E01", status="pending", video_mtime=1.0)
    monkeypatch.setattr(jobs.threading, "Thread", lambda target, args, daemon: type("T", (), {"start": lambda s: target(*args)})())
    vid = TMP / "E01.mp4"

    def fake_claude(*a, **kw):  # Claude rifà il render due volte per controllarlo
        for _ in range(2):
            render._done("E01", vid)
            assert episodes.state("E01")["status"] == "editing"  # nel frattempo non si manda niente
            assert bot.send_new_pending() == 0
        episodes.set_state("E01", video_mtime=12345.0)
        return type("R", (), {"stdout": "fatto", "stderr": "", "returncode": 0})()

    monkeypatch.setattr(jobs.subprocess, "run", fake_claude)
    jobs.start("E01", "edit", "più grande", bot.notify)
    assert episodes.state("E01")["status"] == "rendered"
    n = len(api.sent)
    assert bot.send_new_pending() == 1 and len(api.sent) == n + 1


def test_tiktok_draft_message_and_done(b, monkeypatch):
    from fivestack import daemon, publish
    bot, api = b
    bot.send_new_pending()
    cb(bot, "a")
    live = lambda: {**common.cfg(), "dry_run": False, "live_platforms": ["tiktok"]}
    monkeypatch.setattr(queue, "cfg", live)
    monkeypatch.setattr(queue, "now", lambda: episodes.publish_at(episodes.load("E01")) + timedelta(minutes=1))
    class FakeTT:
        def publish(self, ep, video):
            return {"external_id": "v_inbox_file~1", "status": "SEND_TO_USER_INBOX"}
    monkeypatch.setitem(publish.ADAPTERS, "tiktok", FakeTT)
    n = len(api.sent)
    queue.run_due(bot.notify, lambda *a: None, daemon.tiktok_msg(bot))
    with common.db() as con:
        row = con.execute("SELECT * FROM posts WHERE episode='E01' AND platform='tiktok'").fetchone()
    assert row["status"] == "manual_sent" and row["external_id"] == "v_inbox_file~1"
    msg = [m for m in api.sent[n:] if "TikTok · E01" in m["text"]][0]
    assert msg["thread"] == SOCIAL
    assert "bozza arrivata" in msg["text"] and "<pre>" in msg["text"] and "#FiveStack" in msg["text"]
    assert msg["markup"]["inline_keyboard"][0][0]["callback_data"] == f"k:{row['id']}"
    bot.handle_update({"callback_query": {"id": "c", "data": f"k:{row['id']}", "from": {"name": "Andrea"},
                                          "message": {"chat": {"id": CHAT}, "message_id": 9}}})
    assert 9 in api.deleted and msg["id"] in api.deleted  # il messaggio TikTok sparisce da Social Content
    assert "TikTok" in api.day_text() and "Pubblicato" in api.day_text() and "[E01]" in api.day_text()
    with common.db() as con:
        assert con.execute("SELECT status FROM posts WHERE id=?", (row["id"],)).fetchone()["status"] == "manual_done"


# ---------------------------------------------------------------------- topic: scheda unica e messaggio del giorno
def test_edit_replaces_video_in_same_card(b, monkeypatch):
    from fivestack import render
    bot, api = b
    bot.send_new_pending()
    card = [m for m in api.sent if m["kind"] == "video"][-1]["id"]
    monkeypatch.setattr(jobs.threading, "Thread", lambda target, args, daemon: type("T", (), {"start": lambda s: target(*args)})())
    vid = TMP / "E01.mp4"

    def fake_claude(*a, **kw):
        render._done("E01", vid)
        episodes.set_state("E01", video_mtime=1.0)
        return type("R", (), {"stdout": "Ho ingrandito il titolo della scena 2.", "stderr": "", "returncode": 0})()

    monkeypatch.setattr(jobs.subprocess, "run", fake_claude)
    msg(bot, "titolo più grande", 30, reply_to_message={"message_id": card})
    ack = [m for m in api.sent if "modifica ricevuta" in m["text"]][-1]["id"]
    n = len(api.sent)
    assert bot.send_new_pending() == 1
    assert len([m for m in api.sent[n:] if m["thread"] == SOCIAL]) == 0  # nessun messaggio nuovo in Social Content
    mid, _, cap = api.media[-1]
    assert mid == card and "Modifica di Andrea applicata" in cap and "Ho ingrandito il titolo" in cap
    assert "In attesa di revisione" in cap and ack in api.deleted
    assert episodes.state("E01")["status"] == "pending"


def test_failed_edit_updates_card(b, monkeypatch):
    bot, api = b
    bot.send_new_pending()
    card = [m for m in api.sent if m["kind"] == "video"][-1]["id"]
    calls = []
    monkeypatch.setattr(jobs, "start", lambda ep, kind, text, notify: calls.append(notify))
    msg(bot, "rifai tutto", 31, reply_to_message={"message_id": card})
    calls[0]("Serve sapere quale scena (log: x.log)")
    cap = [e for e in api.edits if e[0] == card][-1][1]
    assert "Modifica non applicata" in cap and "quale scena" in cap
    assert "Modifica non applicata" in api.day_text()


def test_other_topics_ignored(b, monkeypatch):
    bot, api = b
    started = []
    monkeypatch.setattr(jobs, "start", lambda ep, kind, text, notify: started.append(text))
    bot.send_new_pending()
    cb(bot, "m")
    msg(bot, "lobby aperta, chi entra?", 40, thread=102)   # Lobbies (bot di Leonardo)
    msg(bot, "ciao", 41, thread=None)                       # General
    msg(bot, "nota per oggi", 42, thread=SYSTEM)            # System: solo segnato per la pulizia
    assert started == []
    msg(bot, "scena 2 più lenta", 43)
    assert started == ["scena 2 più lenta"]
    with common.db() as con:
        assert con.execute("SELECT 1 FROM sysmsgs WHERE message_id=42").fetchone()


def test_day_message_sections_and_report(b, tmp_path):
    bot, api = b
    bot.notify([("youtube", "📤 Pubblicato · Buried in 3 seconds [E01]"), ("instagram", "📤 Pubblicato · Buried in 3 seconds [E01]")])
    bot.notify("⏸ Pubblicazioni in pausa")
    day = [m for m in api.sent if "📅" in m["text"]]
    assert len(day) == 1 and day[0]["thread"] == SYSTEM  # un solo messaggio per giorno, aggiornato
    t = api.day_text()
    assert "<b>Mercoledì 09/12</b>" in t and "YouTube" in t and "Instagram" in t and "Sistema" in t
    assert "TikTok" not in t and "Reddit" not in t  # una sezione compare solo se ha notifiche
    assert "http" not in t
    # arriva il report: il testo viene sostituito dal file, con le notifiche in didascalia
    rep = tmp_path / "r.html"; rep.write_text("<html></html>")
    mid = daylog.attach_report(api, CHAT, rep, "<b>Five Stack · analisi del 09/12</b>\\nIeri bene\\nObiettivo ✓")
    doc = [m for m in api.sent if m["kind"] == "doc"][-1]
    assert doc["id"] == mid and doc["thread"] == SYSTEM and day[0]["id"] in api.deleted
    t = api.day_text()
    assert "Analisi" in t and "Ieri bene" in t and "analisi del 09/12" not in t and "YouTube" in t
    # nuove notifiche: si aggiorna la didascalia del file
    bot.notify("📤 Pubblicato · E02 [E02]", "tiktok")
    assert "TikTok" in api.day_text() and [m for m in api.sent if "📅" in m["text"] and m["kind"] == "text"] == [day[0]]


def test_day_message_overflow(b, tmp_path):
    bot, api = b
    rep = tmp_path / "r.html"; rep.write_text("<html></html>")
    daylog.attach_report(api, CHAT, rep, "Five Stack\nTesi")
    for i in range(25):
        bot.notify(f"📤 Pubblicato · Un titolo abbastanza lungo per riempire la didascalia {i} [E0{i % 9}]", "youtube")
    row = daylog._row(daylog.now().date().isoformat())
    assert row["extra_id"]  # oltre 1024 caratteri le notifiche continuano nel messaggio sotto
    cap = [e for e in api.edits if e[0] == row["message_id"]][-1][1]
    assert len(cap) <= 1024 and "qui sotto" in cap


def test_system_cleanup(b, monkeypatch):
    bot, api = b
    bot.notify("prima riga")
    old = daylog._row(daylog.now().date().isoformat())["message_id"]
    later = daylog.now() + timedelta(days=8)
    monkeypatch.setattr(daylog, "now", lambda: later)
    assert daylog.cleanup(api, CHAT) >= 1 and old in api.deleted


def test_other_files_do_not_replace_daily_report(b, tmp_path):
    bot, api = b
    rep = tmp_path / "2026-12-09_1005_fivestack-giornaliero.html"; rep.write_text("<html></html>")
    ads = tmp_path / "2026-12-09_1043_piano-ads-fivestack.html"; ads.write_text("<html></html>")
    assert daylog.is_daily_report(rep) and not daylog.is_daily_report(ads)
    mid = daylog.attach_report(api, CHAT, rep, "Five Stack\nTesi del giorno")
    other = daylog.send_file(api, CHAT, ads, "Piano ads aggiornato\nGoogle in pausa")
    assert daylog._row(daylog.now().date().isoformat())["message_id"] == mid  # il report del mattino resta
    assert other != mid and mid not in api.deleted
    assert [m for m in api.sent if m["id"] == other][0]["thread"] == SYSTEM
    t = api.day_text()
    assert "Tesi del giorno" in t and "File in System · Piano ads aggiornato" in t
