"""CLI per la routine e per le prove (dalla cartella social/):
  python -X utf8 -m clinck status              stato di episodi e coda (JSON)
  python -X utf8 -m clinck due                 episodi da preparare oggi (pubblicazione domani)
  python -X utf8 -m clinck render E01 [--composition Id-TOFU] [--landscape]
  python -X utf8 -m clinck stories-due         storie da creare (slot di domani, e di oggi se mancano 2+ ore), col modello proposto
  python -X utf8 -m clinck render S261213A      rende una storia (JPG) e la manda nel gruppo
  python -X utf8 -m clinck reddit-due          post Reddit quotidiani da scrivere, con l'argomento proposto
  python -X utf8 -m clinck prezzi              prezzi e offerte early bird da config.json → pricing (gli unici citabili)
  python -X utf8 -m clinck agenda [--day D]    cosa esce oggi (o il giorno D), a che ora e dove
  python -X utf8 -m clinck published DAL AL    cosa è uscito davvero nel periodo, con gli URL
  python -X utf8 -m clinck week [--day D]      lunedì e domenica della settimana precedente
  python -X utf8 -m clinck send-report F.html [--caption "..."]   manda un file nel topic System: il report
      giornaliero (…_clinck-giornaliero.html) diventa il messaggio del giorno, gli altri arrivano a parte
      (--giorno / --separato per forzare)
"""
from __future__ import annotations

import argparse
import json
import logging
import socket

from clinck import episodes
from clinck.common import LOCK_PORT, authorized_users, cfg, db, group_chat_id, kv_get, platforms, telegram_live


def daemon_running() -> bool:
    s = socket.socket()
    try:
        s.bind(("127.0.0.1", LOCK_PORT))
        return False
    except OSError:
        return True
    finally:
        s.close()


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status")
    sub.add_parser("due")
    sub.add_parser("stories-due")
    sub.add_parser("reddit-due")
    sub.add_parser("prezzi")
    r = sub.add_parser("render")
    r.add_argument("episode")
    r.add_argument("--composition")
    r.add_argument("--landscape", action="store_true")
    g = sub.add_parser("agenda")
    g.add_argument("--day")
    p = sub.add_parser("published")
    p.add_argument("start")
    p.add_argument("end")
    s = sub.add_parser("send-report")
    s.add_argument("file")
    s.add_argument("--caption", default="")
    s.add_argument("--giorno", action="store_true", help="forza: diventa il messaggio del giorno")
    s.add_argument("--separato", action="store_true", help="forza: messaggio a sé in System")
    w = sub.add_parser("week")
    w.add_argument("--day")
    a = ap.parse_args()
    if a.cmd in ("agenda", "published", "send-report", "week"):
        from clinck import report
        out = {"agenda": lambda: report.agenda(a.day), "published": lambda: report.published(a.start, a.end),
               "send-report": lambda: report.send_report(a.file, a.caption,
                                                                             True if a.giorno else False if a.separato else None), "week": lambda: report.week_bounds(a.day)}[a.cmd]()
        print(json.dumps(out, ensure_ascii=False, indent=1))
        return 0
    if a.cmd == "status":
        with db() as con:
            posts = [dict(x) for x in con.execute("SELECT episode, platform, scheduled_at, status, error FROM posts ORDER BY scheduled_at")]
        print(json.dumps({"demone_attivo": daemon_running(), "telegram_collegato": telegram_live(), "gruppo": group_chat_id(),
                          "topic": cfg().get("tg_topics"), "utenti_autorizzati": len(authorized_users()) or "tutti i membri del gruppo", "dry_run": cfg()["dry_run"], "piattaforme": platforms(),
                          "in_pausa": bool(kv_get("paused")),
                          "episodi": [{"id": e["id"], "data": e["date"], "funnel": e["funnel"], "titolo": e["title"],
                                       "stato": episodes.state(e["id"])["status"]} for e in episodes.all_episodes()],
                          "storie": [{"id": s["id"], "data": s["date"], "ora": s["time"], "modello": (s.get("props") or {}).get("template"),
                                      "titolo": s.get("title"), "stato": episodes.state(s["id"])["status"]} for s in episodes.all_stories()],
                          "post": posts}, ensure_ascii=False, indent=1))
    elif a.cmd == "prezzi":  # per la routine: gli unici prezzi citabili nei contenuti
        from clinck.common import price_table
        print(json.dumps(price_table(), ensure_ascii=False, indent=1))
    elif a.cmd == "due":
        print(json.dumps([e["id"] for e in episodes.due_for_preparation()]))
    elif a.cmd == "reddit-due":
        from clinck import redditposts
        print(json.dumps(redditposts.due(), ensure_ascii=False, indent=1))
    elif a.cmd == "stories-due":
        print(json.dumps(episodes.stories_due(), ensure_ascii=False, indent=1))
    elif a.cmd == "render":
        from clinck import render
        print(render.render(a.episode, landscape=a.landscape, composition=a.composition))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
