"""Supporto all'analisi della routine (passo 0): agenda delle pubblicazioni e invio del report HTML nel gruppo.

- agenda(giorno): cosa esce quel giorno (episodi, storie, post Reddit) e su quali piattaforme, con lo stato.
- published(dal, al): cosa è uscito davvero nel periodo, con URL, per incrociare i dati dei social.
- send_report(file, didascalia): manda il file nel gruppo Telegram con l'API HTTP dei bot.
  Non usa la sessione Pyrogram del demone, quindi può girare mentre il demone è acceso.
"""
from __future__ import annotations

import json
from datetime import date, datetime, timedelta
from pathlib import Path

from clinck import episodes
from clinck.common import SOCIAL, TZ, authorized_chats, db, env, kv_get, require_network

REDDIT = SOCIAL / "reddit"


def _titles() -> dict[str, dict]:
    out: dict[str, dict] = {}
    for e in episodes.all_episodes():
        out[e["id"]] = {"tipo": "video", "titolo": e.get("title"), "funnel": e.get("funnel")}
    for s in episodes.all_stories():
        out[s["id"]] = {"tipo": "storia", "titolo": s.get("title"), "modello": (s.get("props") or {}).get("template")}
    if REDDIT.exists():
        for f in REDDIT.glob("*.json"):
            try:
                r = json.loads(f.read_text(encoding="utf-8"))
                out[r["id"]] = {"tipo": "reddit", "titolo": r.get("title")}
            except Exception:
                continue
    return out


def _day(d: str | None) -> date:
    return date.fromisoformat(d) if d else datetime.now(TZ).date()


def agenda(d: str | None = None) -> dict:
    day = _day(d)
    titles = _titles()
    with db() as con:
        rows = [dict(r) for r in con.execute(
            "SELECT episode, platform, scheduled_at, status, url FROM posts WHERE substr(scheduled_at,1,10)=? ORDER BY scheduled_at",
            (day.isoformat(),))]
    items: dict[tuple, dict] = {}
    for r in rows:
        key = (r["scheduled_at"][11:16], r["episode"])
        it = items.setdefault(key, {"ora": key[0], "id": r["episode"], **titles.get(r["episode"], {"tipo": "?"}),
                                    "stato_contenuto": episodes.state(r["episode"])["status"], "piattaforme": {}})
        it["piattaforme"][r["platform"]] = r["status"]
    return {"giorno": day.isoformat(), "uscite": [items[k] for k in sorted(items)]}


def published(start: str, end: str) -> list[dict]:
    """Uscite pubblicate fra start ed end compresi (date ISO, ora italiana)."""
    titles = _titles()
    with db() as con:
        rows = [dict(r) for r in con.execute(
            "SELECT episode, platform, scheduled_at, published_at, status, url FROM posts "
            "WHERE substr(coalesce(published_at, scheduled_at),1,10) BETWEEN ? AND ? "
            "AND status IN ('published','manual_done') ORDER BY coalesce(published_at, scheduled_at)", (start, end))]
    for r in rows:
        r.update(titles.get(r["episode"], {}))
    return rows


def send_report(path: Path, caption: str = "", daily: bool | None = None) -> dict:
    """Manda un file nel topic System. Il report giornaliero (`…_clinck-giornaliero.html`, o `daily=True`) diventa il
    messaggio del giorno (file + notifiche in didascalia); gli altri file (settimanale, piano ads…) arrivano a parte e non
    sostituiscono il report del mattino."""
    from clinck import daylog

    require_network("send-report")
    chats = authorized_chats()
    token, chat = env("TELEGRAM_BOT_TOKEN"), (chats[0] if chats else None)
    if not token or not chat:
        raise SystemExit("manca TELEGRAM_BOT_TOKEN in .env o telegram.authorized_chat_ids in config.json")
    path = Path(path)
    if not path.exists():
        raise SystemExit(f"file non trovato: {path}")
    try:
        api = daylog.HttpAPI(token)
        daily = daylog.is_daily_report(path) if daily is None else daily
        mid = daylog.attach_report(api, chat, path, caption) if daily else daylog.send_file(api, chat, path, caption)
    except Exception as e:  # noqa: BLE001
        raise SystemExit(f"invio fallito: {e}")
    return {"ok": True, "message_id": mid, "file": path.name, "messaggio_del_giorno": daily}


def week_bounds(d: str | None = None) -> dict:
    """Lunedì–domenica della settimana precedente a d (default oggi)."""
    day = _day(d)
    mon = day - timedelta(days=day.weekday() + 7)
    return {"dal": mon.isoformat(), "al": (mon + timedelta(days=6)).isoformat()}
