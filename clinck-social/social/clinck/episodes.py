"""Episodi del piano editoriale: un file JSON per episodio in social/episodes/ (testi e piano), stato in SQLite.

Campi del JSON: id, date (AAAA-MM-GG), time (HH:MM, facoltativo), funnel (tofu|mofu|bofu), title, composition (id Remotion),
music (nome della traccia), music_credit, assets_needed (lista di testi: cosa chiedere nel gruppo), texts:
  youtube: {title, description}, instagram: {caption}, reddit: {subreddit, title, body}
Stati in DB: planned → rendered → pending (inviato nel gruppo) → approved | discarded; editing mentre Claude applica una modifica.

Storie Instagram: un file per storia in social/stories/S<AAMMGG><A|B>.json (es. S261213A = 13/12/2026, slot A).
Campi: id, kind ("story"), date, time, slot (A|B), title (riassunto per il gruppo), episode (facoltativo: Reel collegato),
props (testi del modello Remotion «Story», vedi video/src/stories/Story.tsx). Stesso ciclo di stati degli episodi,
ma il render è un'immagine JPG e si pubblica solo su Instagram come storia.
"""
from __future__ import annotations

import json
from datetime import date, datetime
from pathlib import Path

from datetime import timedelta

from clinck.common import DATA, EPISODES, STORIES, TZ, cfg, db, now

# Crediti musicali: in config.json → music_credits ({"nome-traccia": "credito da mettere in didascalia"}).
# Quelli NCS di Five Stack non valgono per Clinck: la fonte musicale va scelta (vedi docs/RICHIESTE_AD_ANDREA.md).


def is_story(ep_id: str) -> bool:
    return ep_id.startswith("S")


def path_of(ep_id: str) -> Path:
    return (STORIES if is_story(ep_id) else EPISODES) / f"{ep_id}.json"


def load(ep_id: str) -> dict:
    return json.loads(path_of(ep_id).read_text(encoding="utf-8"))


def all_stories() -> list[dict]:
    if not STORIES.exists():
        return []
    return sorted((json.loads(p.read_text(encoding="utf-8")) for p in STORIES.glob("S*.json")), key=lambda e: (e["date"], e["time"], e["id"]))


def story_id(d: date, slot: str) -> str:
    return f"S{d:%y%m%d}{slot}"


def all_episodes() -> list[dict]:
    return sorted((json.loads(p.read_text(encoding="utf-8")) for p in EPISODES.glob("E*.json")), key=lambda e: (e["date"], e["id"]))


def publish_at(ep: dict) -> datetime:
    hh, mm = (ep.get("time") or cfg()["default_time"]).split(":")
    d = date.fromisoformat(ep["date"])
    return datetime(d.year, d.month, d.day, int(hh), int(mm), tzinfo=TZ)


def render_dir(ep_id: str) -> Path:
    d = DATA / "renders" / ep_id
    d.mkdir(parents=True, exist_ok=True)
    return d


def state(ep_id: str) -> dict:
    with db() as con:
        r = con.execute("SELECT * FROM episodes WHERE id=?", (ep_id,)).fetchone()
    return dict(r) if r else {"id": ep_id, "status": "planned"}


def set_state(ep_id: str, **kw) -> None:
    kw["updated"] = now().isoformat(timespec="seconds")
    with db() as con:
        con.execute("INSERT OR IGNORE INTO episodes(id) VALUES(?)", (ep_id,))
        con.execute(f"UPDATE episodes SET {', '.join(f'{k}=?' for k in kw)} WHERE id=?", (*kw.values(), ep_id))


def credit(ep: dict) -> str:
    return (cfg().get("music_credits") or {}).get(ep.get("music", ""), "")


def text_for(ep: dict, platform: str) -> dict:
    """Testi finali per piattaforma, con credito musicale e hashtag. Le storie non hanno didascalia."""
    if ep.get("kind") == "story":
        return {"caption": ""}
    t = ep["texts"]
    tags = " ".join(cfg()["hashtags"])
    c = credit(ep)
    if platform == "youtube":
        title = t["youtube"]["title"]
        title = title if "#shorts" in title.lower() else f"{title} #Shorts"
        desc = f"{t['youtube']['description']}\n\n{tags}\n\n{c}".strip()
        return {"title": title[:100], "description": desc[:4900], "tags": [h.lstrip("#") for h in cfg()["hashtags"]]}
    if platform == "instagram":
        return {"caption": f"{t['instagram']['caption']}\n\n{tags}\n\n{c}".strip()[:2150]}
    if platform == "tiktok":  # testo proprio se c'è, altrimenti quello di Instagram
        base = (t.get("tiktok") or {}).get("caption") or t["instagram"]["caption"]
        return {"caption": f"{base}\n\n{tags}\n\n{c}".strip()[:2200]}
    if platform == "reddit":
        r = t.get("reddit") or {}
        return {"subreddit": r.get("subreddit", ""), "title": r.get("title", ep["title"]), "body": r.get("body", "")}
    raise KeyError(platform)


def due_for_preparation(day: date | None = None) -> list[dict]:
    """Episodi da preparare: pubblicazione domani (o prima) e video non ancora approvato o in attesa."""
    day = day or now().date()
    out = []
    for ep in all_episodes():
        d = date.fromisoformat(ep["date"])
        st = state(ep["id"])["status"]
        if (d - day).days <= 1 and d >= day and st in ("planned",):
            out.append(ep)
    return out


# ---------------------------------------------------------------------- storie
def story_rotation() -> list[str]:
    """Modelli dello slot A, a rotazione (config.json → story_rotation)."""
    return cfg().get("story_rotation") or ["problema", "demo", "waitlist"]


def stories_due(day: date | None = None) -> list[dict]:
    """Storie da creare: gli slot di domani senza file e quelli di oggi ancora lontani almeno 2 ore.
    Per ogni slot propone il modello: A ruota fra i modelli di `story_rotation`; B fa da anteprima al Reel del giorno
    ("video"), annuncia quello del giorno dopo ("countdown") o, se non ce ne sono, prende il modello successivo della rotazione."""
    t = now()
    day = day or t.date()
    times = cfg().get("story_times", {"A": "13:00", "B": "18:30"})
    eps = {e["date"]: e for e in all_episodes()}
    rot = story_rotation()
    out = []
    for d in (day, day + timedelta(days=1)):
        for slot, hhmm in times.items():
            sid = story_id(d, slot)
            hh, mm = hhmm.split(":")
            at = datetime(d.year, d.month, d.day, int(hh), int(mm), tzinfo=TZ)
            if path_of(sid).exists() or at - t < timedelta(hours=2):
                continue
            k = d.toordinal()
            item = {"id": sid, "date": d.isoformat(), "time": hhmm, "slot": slot, "template": rot[k % len(rot)]}
            if slot != "A":
                today_ep, next_ep = eps.get(d.isoformat()), eps.get((d + timedelta(days=1)).isoformat())
                if today_ep:
                    item.update(template="video", episode=today_ep["id"], episode_title=today_ep["title"])
                elif next_ep:
                    item.update(template="countdown", episode=next_ep["id"], episode_title=next_ep["title"])
                else:
                    item["template"] = rot[(k + 1) % len(rot)]
            out.append(item)
    return out
