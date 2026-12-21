"""Clinck Social: gruppo con topic, utenti autorizzati, piattaforme disattivate, dry run senza rete, prezzi, TikTok a mano.

Nessun test contatta servizi esterni: Telegram è finto (FakeAPI) e in dry_run ogni chiamata di rete viene bloccata.
"""
from __future__ import annotations

import json
import os
import shutil
import sys
import tempfile
from datetime import datetime, timedelta
from pathlib import Path

import pytest

TMP = Path(tempfile.mkdtemp())
os.environ["CLINCK_DATA"] = str(TMP / "data")
HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE))

from clinck import bot as botmod, common, daylog, episodes, queue, redditposts  # noqa: E402

ANDREA = "111222333"
STRANGER = "999"
GROUP = "-1001234567890"
OTHER_GROUP = "-1009999999999"
SOCIAL_TOPIC, SYSTEM_TOPIC = 10, 20


class FakeAPI:
    def __init__(self):
        self.sent, self.answers, self.edits, self.deleted, self.n = [], [], [], [], 100

    def _msg(self, kind, chat, **kw):
        self.n += 1
        self.sent.append({"kind": kind, "chat": str(chat), "id": self.n, **kw})
        return {"message_id": self.n}

    def send_message(self, chat_id, text, reply_markup=None, reply_to=None, thread=None):
        return self._msg("text", chat_id, text=text, markup=reply_markup, thread=thread)

    def send_video(self, chat_id, path, caption, reply_markup=None, width=1080, height=1920, reply_to=None, thread=None):
        return self._msg("video", chat_id, text=caption, markup=reply_markup, thread=thread)

    def send_photo(self, chat_id, path, caption, reply_markup=None, reply_to=None, thread=None):
        return self._msg("photo", chat_id, text=caption, markup=reply_markup, thread=thread)

    def send_document(self, chat_id, path, caption="", reply_to=None, thread=None, reply_markup=None):
        return self._msg("doc", chat_id, text=caption, thread=thread)

    def answer_callback(self, cid, text="", alert=False):
        self.answers.append(text)

    def edit_caption(self, chat_id, message_id, caption, reply_markup=None):
        self.edits.append((message_id, caption, reply_markup))

    def edit_text(self, chat_id, message_id, text, reply_markup=None):
        self.edits.append((message_id, text, reply_markup))

    def edit_media(self, chat_id, message_id, path, caption, kind="video", reply_markup=None):
        self.edits.append((message_id, caption, reply_markup))

    def delete(self, chat_id, ids):
        self.deleted += list(ids) if isinstance(ids, (list, tuple, set)) else [ids]

    def clear_buttons(self, chat_id, message_id):
        pass


EPISODE = {
    "id": "E01", "date": "2027-01-12", "funnel": "tofu", "title": "Episodio di prova", "composition": "E01",
    "hook": "Dove sono finiti i tuoi soldi?",
    "texts": {"instagram": {"caption": "Caption Instagram di prova"}, "tiktok": {"caption": "Caption TikTok di prova"},
              "youtube": {"title": "non deve comparire", "description": "x"}},
}


def write_config(social: Path, **over) -> None:
    c = json.loads((HERE / "config.json").read_text(encoding="utf-8"))
    c["telegram"].update(enabled=False, group_chat_id=GROUP, authorized_user_ids=[ANDREA])  # i test non si collegano mai
    c["tg_topics"] = {"social": SOCIAL_TOPIC, "system": SYSTEM_TOPIC}
    c.update(over)
    (social / "config.json").write_text(json.dumps(c), encoding="utf-8")


@pytest.fixture()
def b(monkeypatch):
    social = TMP / "social"
    shutil.rmtree(social, ignore_errors=True)
    (social / "episodes").mkdir(parents=True)
    (social / "stories").mkdir(parents=True)
    write_config(social)
    (social / "episodes" / "E01.json").write_text(json.dumps(EPISODE), encoding="utf-8")
    monkeypatch.setattr(common, "SOCIAL", social)
    monkeypatch.setattr(episodes, "EPISODES", social / "episodes")
    monkeypatch.setattr(episodes, "STORIES", social / "stories")
    monkeypatch.delenv("CLINCK_OFFLINE", raising=False)
    (TMP / "data" / "state.db").unlink(missing_ok=True)
    frozen = datetime(2027, 1, 10, 12, 0, tzinfo=common.TZ)
    for mod in (queue, episodes, botmod, daylog):
        monkeypatch.setattr(mod, "now", lambda: frozen)
    api = FakeAPI()
    bot = botmod.Bot(api)
    vid = TMP / "E01.mp4"
    vid.write_bytes(b"x")
    episodes.set_state("E01", status="rendered", video=str(vid))
    return bot, api, social


def cb(bot, code, chat=GROUP, ep="E01", msg=500, user=ANDREA):
    bot.handle_update({"callback_query": {"id": "c", "data": f"{code}:{ep}", "from": {"id": int(user), "name": "Andrea"},
                                          "message": {"chat": {"id": chat}, "message_id": msg}}})


def test_card_goes_to_group_content_topic_with_active_platforms_only(b):
    bot, api, _ = b
    assert bot.chat_id == GROUP
    assert bot.send_new_pending() == 1
    card = [m for m in api.sent if m["kind"] == "video"][-1]
    assert card["chat"] == GROUP and card["thread"] == SOCIAL_TOPIC
    assert "Instagram" in card["text"] and "TikTok" in card["text"]
    assert "YouTube" not in card["text"] and "Reddit" not in card["text"]
    buttons = [x["text"] for row in card["markup"]["inline_keyboard"] for x in row]
    assert buttons == ["✅ Approva", "🗑 Scarta", "✏️ Modifica", "📎 Elementi", "📝 Testi"]  # niente 16:9


def test_only_group_and_authorized_users_can_approve(b):
    bot, api, social = b
    bot.send_new_pending()
    cb(bot, "a", chat=OTHER_GROUP)
    assert api.answers[-1] == "Non autorizzato"
    cb(bot, "a", user=STRANGER)  # nel gruppo giusto ma non in authorized_user_ids
    assert api.answers[-1] == "Non autorizzato"
    assert episodes.state("E01")["status"] == "pending"
    cb(bot, "a")
    assert episodes.state("E01")["status"] == "approved"


def test_empty_user_list_means_any_group_member(b):
    bot, api, social = b
    write_config(social)
    c = json.loads((social / "config.json").read_text(encoding="utf-8"))
    c["telegram"]["authorized_user_ids"] = []
    (social / "config.json").write_text(json.dumps(c), encoding="utf-8")
    bot.send_new_pending()
    cb(bot, "a", user=STRANGER)
    assert episodes.state("E01")["status"] == "approved"


def test_notifications_go_to_system_topic(b):
    bot, api, _ = b
    bot.notify("prova di notifica")
    msg = api.sent[-1]
    assert msg["chat"] == GROUP and msg["thread"] == SYSTEM_TOPIC and "prova di notifica" in msg["text"]


def _id_cmd(bot, chat, thread, user=ANDREA, kind="supergroup"):
    bot.handle_update({"message": {"chat": {"id": chat, "type": kind}, "message_id": 3, "text": "/id@clinck_bot",
                                   "thread": thread, "from": {"id": int(user), "name": "X"}}})


def test_id_command_gives_group_and_topic(b):
    bot, api, social = b
    n = len(api.sent)
    _id_cmd(bot, OTHER_GROUP, 5)
    _id_cmd(bot, GROUP, 7, user=STRANGER)
    assert len(api.sent) == n  # gruppo configurato: altri gruppi e utenti non autorizzati non ricevono nulla
    _id_cmd(bot, GROUP, SOCIAL_TOPIC)
    assert GROUP in api.sent[-1]["text"] and "Contenuti" in api.sent[-1]["text"] and api.sent[-1]["thread"] == SOCIAL_TOPIC
    c = json.loads((social / "config.json").read_text(encoding="utf-8"))
    c["telegram"]["group_chat_id"] = "DA_CONFIGURARE"
    (social / "config.json").write_text(json.dumps(c), encoding="utf-8")
    _id_cmd(bot, OTHER_GROUP, 42, user=STRANGER)  # non ancora configurato: risponde, per poter copiare gli id
    assert OTHER_GROUP in api.sent[-1]["text"] and "<code>42</code>" in api.sent[-1]["text"]
    assert "group_chat_id" in api.sent[-1]["text"]


def test_approval_schedules_instagram_and_tiktok_only(b):
    bot, api, _ = b
    bot.send_new_pending()
    cb(bot, "a")
    with common.db() as con:
        plats = {r["platform"] for r in con.execute("SELECT platform FROM posts WHERE episode='E01'")}
    assert plats == {"instagram", "tiktok"}


def test_dry_run_simulates_and_never_calls_adapters(b, monkeypatch):
    bot, api, _ = b
    from clinck import publish

    class Boom:
        def publish(self, *a, **k):
            raise AssertionError("in dry_run nessun adapter deve partire")

    monkeypatch.setattr(publish, "ADAPTERS", {p: Boom for p in ("instagram", "tiktok", "youtube")})
    bot.send_new_pending()
    cb(bot, "a")
    monkeypatch.setattr(queue, "now", lambda: episodes.publish_at(episodes.load("E01")) + timedelta(minutes=1))
    from clinck.daemon import tiktok_pack
    queue.run_due(bot.notify, lambda *a: None, None, tiktok_pack(bot))
    with common.db() as con:
        st = {r["platform"]: r["status"] for r in con.execute("SELECT * FROM posts")}
    assert st == {"instagram": "dryrun", "tiktok": "manual_sent"}  # TikTok a mano: esce anche in dry run, nessuna API
    assert episodes.state("E01")["status"] == "approved"  # chiuso solo quando Andrea preme «Pubblicato su TikTok»


def test_tiktok_manual_pack_video_caption_and_done_button(b, monkeypatch):
    bot, api, _ = b
    from clinck import publish
    from clinck.daemon import tiktok_pack

    class Boom:
        def publish(self, *a, **k):
            raise AssertionError("TikTok a mano: nessuna chiamata a TikTok")

    monkeypatch.setattr(publish, "ADAPTERS", {"tiktok": Boom, "instagram": Boom})
    bot.send_new_pending()
    cb(bot, "a")
    monkeypatch.setattr(queue, "now", lambda: episodes.publish_at(episodes.load("E01")) + timedelta(minutes=1))
    queue.run_due(bot.notify, lambda *a: None, None, tiktok_pack(bot))
    pack = [m for m in api.sent if m["kind"] == "video" and "TikTok · E01" in (m["text"] or "")]
    assert len(pack) == 1 and pack[0]["chat"] == GROUP and pack[0]["thread"] == SOCIAL_TOPIC
    assert "<pre>Caption TikTok di prova</pre>" in pack[0]["text"]
    button = pack[0]["markup"]["inline_keyboard"][0][0]
    assert button["text"] == "✅ Pubblicato su TikTok"
    with common.db() as con:
        pid = con.execute("SELECT id FROM posts WHERE platform='tiktok'").fetchone()["id"]
    assert button["callback_data"] == f"k:{pid}"
    cb(bot, "k", ep=str(pid), msg=pack[0]["id"])
    assert pack[0]["id"] in api.deleted
    with common.db() as con:
        assert con.execute("SELECT status FROM posts WHERE id=?", (pid,)).fetchone()["status"] == "manual_done"


def test_tiktok_long_caption_goes_in_second_message(b, monkeypatch):
    bot, api, social = b
    from clinck.daemon import tiktok_pack
    ep = dict(EPISODE, texts=dict(EPISODE["texts"], tiktok={"caption": "parola " * 200}))
    tiktok_pack(bot)(7, ep, TMP / "E01.mp4")
    video, text = api.sent[-2], api.sent[-1]
    assert video["kind"] == "video" and video["markup"] is None
    assert text["kind"] == "text" and text["text"].count("parola") == 200
    assert text["markup"]["inline_keyboard"][0][0]["callback_data"] == "k:7"


def test_network_blocked_in_dry_run(b):
    from clinck.composio_mcp import ComposioMCP
    from clinck.daylog import HttpAPI

    with pytest.raises(common.OfflineError):
        ComposioMCP()
    with pytest.raises(common.OfflineError):  # telegram.enabled false (default)
        HttpAPI("token-finto").send_message("1", "x")
    with pytest.raises(common.OfflineError):
        from clinck import tg_api
        tg_api.make_client()


def test_reddit_and_youtube_disabled(b):
    assert redditposts.due() == []
    assert "youtube" not in common.platforms() and "reddit" not in common.platforms()


def test_stories_never_autopublish(b):
    bot, api, social = b
    st = {"id": "S270110A", "kind": "story", "date": "2027-01-10", "time": "11:00", "slot": "A", "title": "Storia",
          "props": {"template": "problema"}}
    (social / "stories" / "S270110A.json").write_text(json.dumps(st), encoding="utf-8")
    episodes.set_state("S270110A", status="pending")
    assert bot.auto_approve_stories() == 0
    assert episodes.state("S270110A")["status"] == "pending"


def test_story_rotation_from_config(b):
    rot = {s["template"] for s in episodes.stories_due() if s["slot"] == "A"}
    assert rot <= {"problema", "demo", "waitlist"}


def test_prices_from_config(b):
    p = common.price_table()
    assert (p["full_monthly"], p["full_yearly"], p["early_monthly"], p["early_yearly"]) == (3.99, 35.99, 1.99, 23.99)
    assert p["early_monthly_months"] == 2 and p["seats"] is None
    assert p["yearly_saving_pct"] == 25
