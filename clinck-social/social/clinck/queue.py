"""Coda di pubblicazione: all'approvazione un post per piattaforma alla data/ora del piano; il demone pubblica quelli in scadenza.

Regole: si pubblica solo se l'episodio è ancora `approved` (una modifica dopo l'approvazione lo rimette in revisione e
sospende i post); `dry_run` in config.json simula; YouTube e Instagram automatici, Reddit = pacchetto nel gruppo da
pubblicare a mano (bottone "✅ Pubblicato su Reddit"); TikTok, con `tiktok_mode: "manual"` (Clinck), = video + caption
in chat da pubblicare a mano come Reddit, senza nessuna chiamata a TikTok; con `"draft"` = bozza nell'app + caption.
Bottone "✅ Pubblicato su TikTok". Errori temporanei: nuovo tentativo dopo `retry_min`.
"""
from __future__ import annotations

from datetime import datetime, timedelta
from pathlib import Path

from clinck import episodes
from clinck.common import cfg, db, kv_get, log, now, platforms, tiktok_manual


def schedule(ep: dict) -> list[str]:
    at = episodes.publish_at(ep)
    if at < now():
        at = now() + timedelta(minutes=2)
    if ep.get("kind") == "story":
        plats = ["instagram"] if "instagram" in platforms() else []
    else:
        plats = [p for p in platforms() if p != "reddit" or (ep["texts"].get("reddit") or {}).get("title")]
        if ep.get("platforms"):  # episodio limitato ad alcune piattaforme, es. ["tiktok"]
            plats = [p for p in plats if p in ep["platforms"]]
    with db() as con:
        for p in plats:
            con.execute("INSERT INTO posts(episode, platform, scheduled_at) VALUES(?,?,?) "
                        "ON CONFLICT(episode, platform) DO UPDATE SET scheduled_at=excluded.scheduled_at, "
                        "status=CASE WHEN posts.status IN ('published','manual_done') THEN posts.status ELSE 'scheduled' END, "
                        "attempts=0, error=NULL", (ep["id"], p, at.isoformat(timespec="seconds")))
    log.info("%s in coda per %s: %s", ep["id"], at.isoformat(timespec="minutes"), plats)
    names = {"youtube": "YouTube", "instagram": "Instagram (storia)" if ep.get("kind") == "story" else "Instagram",
             "reddit": "Reddit (a mano)",
             "tiktok": "TikTok (a mano: video e caption in chat)" if tiktok_manual() else "TikTok (bozza, la pubblichi tu)"}
    return [names[p] for p in plats]


def mark_manual_done(post_id: int, who: str) -> str:
    """Segna un pacchetto Reddit come pubblicato a mano; restituisce l'id dell'episodio (o del post quotidiano)."""
    with db() as con:
        con.execute("UPDATE posts SET status='manual_done', published_at=?, error=? WHERE id=?",
                    (now().isoformat(timespec="seconds"), f"pubblicato da {who}", post_id))
        r = con.execute("SELECT episode FROM posts WHERE id=?", (post_id,)).fetchone()
    return r["episode"] if r else "?"


def upcoming() -> str:
    with db() as con:
        rows = con.execute("SELECT episode, platform, scheduled_at, status FROM posts WHERE status IN ('scheduled','retry') "
                           "ORDER BY scheduled_at LIMIT 20").fetchall()
    if not rows:
        return "Nessuna pubblicazione in coda."
    return "<b>Prossime pubblicazioni</b>\n" + "\n".join(
        f"• {datetime.fromisoformat(r['scheduled_at']):%d/%m %H:%M} · {r['episode']} · {r['platform']}" for r in rows)


def run_due(notify, reddit_pack, tiktok_msg=None, tiktok_pack=None) -> int:
    """Pubblica i post scaduti. `reddit_pack(post_id, ep, video)` manda il pacchetto Reddit nel gruppo;
    `tiktok_msg(post_id, ep, res)` il messaggio con la caption TikTok, dopo che la bozza è arrivata (modalità draft);
    `tiktok_pack(post_id, ep, video)` il pacchetto TikTok a mano, video + caption (modalità manual).
    Gli esiti del giro vanno nel messaggio del giorno (topic System), una riga per piattaforma: `notify` riceve una lista
    di (sezione, testo)."""
    from clinck.daylog import label
    from clinck.publish import ADAPTERS, NotConfigured

    if kv_get("paused"):
        return 0
    c, t = cfg(), now()
    with db() as con:
        rows = con.execute("SELECT * FROM posts WHERE status IN ('scheduled','retry') AND scheduled_at<=? ORDER BY scheduled_at",
                           (t.isoformat(timespec="seconds"),)).fetchall()
    done = 0
    out: list[tuple[str, str]] = []
    for r in rows:
        ep = episodes.load(r["episode"])
        st = episodes.state(r["episode"])
        # in revisione: aspetta la nuova approvazione. «published» va bene: è già uscito su un'altra piattaforma
        # e questa deve ancora ritentare (prima i nuovi tentativi di TikTok restavano fermi per sempre).
        if st["status"] not in ("approved", "published"):
            continue
        late = (t - datetime.fromisoformat(r["scheduled_at"])).total_seconds() / 60
        if late > c["grace_min"] and r["status"] == "scheduled":
            _set(r["id"], status="missed", error=f"in ritardo di {late:.0f} min (PC spento?)")
            out.append((r["platform"], f"⚠️ Saltata · {label(ep)} ({late:.0f} min di ritardo, PC spento?). /prossime e riapprovate se serve"))
            continue
        if r["platform"] not in platforms():  # piattaforma disattivata dopo la messa in coda: non si pubblica
            _set(r["id"], status="disabled", error="piattaforma disattivata in config.json")
            continue
        video = Path(st["video"])
        if r["platform"] == "reddit":
            reddit_pack(r["id"], ep, video)
            _set(r["id"], status="manual_sent")
            out.append(("reddit", f"📦 Pacchetto pronto in Social Content · {label(ep)}"))
            continue
        if r["platform"] == "tiktok" and tiktok_manual():  # nessuna API: video e caption in chat, pubblichi tu
            if not tiktok_pack:
                continue
            tiktok_pack(r["id"], ep, video)
            _set(r["id"], status="manual_sent")
            out.append(("tiktok", f"📦 Video e caption in chat, da pubblicare a mano · {label(ep)}"))
            continue
        if c["dry_run"] or r["platform"] not in c["live_platforms"]:
            _set(r["id"], status="dryrun", published_at=t.isoformat(timespec="seconds"))
            out.append((r["platform"], f"🧪 Simulazione · {label(ep)}"))
            continue
        try:
            res = ADAPTERS[r["platform"]]().publish(ep, video)
            if r["platform"] == "tiktok":  # bozza: la pubblicazione vera la fate voi dall'app
                _set(r["id"], status="manual_sent", external_id=res.get("external_id"), error=None)
                if tiktok_msg:
                    tiktok_msg(r["id"], ep, res)
                out.append(("tiktok", f"📥 Bozza nell'app, da pubblicare · {label(ep)}"))
                continue
            _set(r["id"], status="published", external_id=res.get("external_id"), url=res.get("url"),
                 published_at=now().isoformat(timespec="seconds"), error=None)
            out.append((r["platform"], f"📤 Pubblicato · {label(ep)}"))
            done += 1
        except NotConfigured as e:
            _set(r["id"], status="failed", error=str(e))
            out.append((r["platform"], f"⚠️ Non configurato · {label(ep)}: {str(e)[:150]}"))
        except Exception as e:  # noqa: BLE001 — errore temporaneo
            n = r["attempts"] + 1
            if n >= c["max_attempts"]:
                _set(r["id"], status="failed", attempts=n, error=str(e)[:500])
                out.append((r["platform"], f"❌ Fallito dopo {n} tentativi · {label(ep)}: {str(e)[:150]}"))
            else:
                retry = t + timedelta(minutes=c["retry_min"])
                _set(r["id"], status="retry", attempts=n, error=str(e)[:500], scheduled_at=retry.isoformat(timespec="seconds"))
                log.warning("%s/%s: tentativo %s fallito: %s", r["episode"], r["platform"], n, e)
    _mark_published()
    if out:
        notify(out)
    return done


def _set(post_id: int, **kw) -> None:
    with db() as con:
        con.execute(f"UPDATE posts SET {', '.join(f'{k}=?' for k in kw)} WHERE id=?", (*kw.values(), post_id))


def _mark_published() -> None:
    """Episodio `published` quando tutti i suoi post sono chiusi."""
    with db() as con:
        for r in con.execute("SELECT episode FROM posts GROUP BY episode HAVING SUM(status IN ('scheduled','retry','manual_sent'))=0 "
                             "AND SUM(status IN ('published','dryrun','manual_done'))>0").fetchall():
            if episodes.state(r["episode"])["status"] == "approved":
                episodes.set_state(r["episode"], status="published")
