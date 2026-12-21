"""Percorsi, configurazione, .env e stato SQLite del sistema social di Clinck (copia separata di quello di Five Stack).

Tutta la configurazione sta in social/config.json; i prezzi in un file a parte (`pricing_file`, di default
landing/offerta.json) perché li legge anche la landing pubblica. I segreti stanno solo in social/.env.
"""
from __future__ import annotations

import json
import logging
import os
import sqlite3
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

SOCIAL = Path(__file__).resolve().parent.parent          # ClinckSocial/social
REPO = SOCIAL.parent                                       # ClinckSocial
VIDEO = REPO / "video"                                     # progetto Remotion
EPISODES = SOCIAL / "episodes"
STORIES = SOCIAL / "stories"                               # storie Instagram (S<AAMMGG><A|B>.json)
DATA = Path(os.environ["CLINCK_DATA"]) if os.environ.get("CLINCK_DATA") else SOCIAL / "data"
TZ = ZoneInfo("Europe/Rome")

log = logging.getLogger("clinck")

LOCK_PORT = 48791          # diverso da Five Stack (48775): i due demoni possono girare sullo stesso PC
DAEMON_TASK = "ClinckDaemon"


class OfflineError(RuntimeError):
    """Chiamata di rete bloccata: in dry_run il sistema non contatta servizi esterni."""


def now() -> datetime:
    return datetime.now(TZ)


def cfg() -> dict:
    return json.loads((SOCIAL / "config.json").read_text(encoding="utf-8"))


def offline() -> bool:
    """True in dry_run (o con CLINCK_OFFLINE=1): nessuna chiamata a Telegram, Composio, Instagram, TikTok."""
    return bool(cfg().get("dry_run", True)) or os.environ.get("CLINCK_OFFLINE") == "1"


def require_network(what: str) -> None:
    if offline():
        raise OfflineError(f"{what}: bloccato, il sistema è in dry_run (config.json) e non contatta servizi esterni")


def platforms() -> list[str]:
    """Piattaforme attive. YouTube e Reddit sono disattivati da configurazione (il codice resta)."""
    return [p for p in cfg().get("platforms", []) if p in ("instagram", "tiktok", "youtube", "reddit")]


def feature(name: str) -> bool:
    return bool((cfg().get("features") or {}).get(name, False))


def authorized_chats() -> list[str]:
    """Chat ID (privati) autorizzati ad approvare. Il primo riceve schede e notifiche."""
    return [str(x) for x in (cfg().get("telegram") or {}).get("authorized_chat_ids", []) if str(x).strip()]


def pricing() -> dict:
    """Prezzi dal file unico condiviso con la landing (config.json → pricing_file)."""
    f = REPO / cfg().get("pricing_file", "landing/offerta.json")
    return json.loads(f.read_text(encoding="utf-8"))


def price_table() -> dict:
    """Prezzi calcolati da pricing(): stessi conti della landing (index.html → computePrices).
    Mensile early bird = pieno × (1 − sconto mensile); annuale early bird = pieno mensile × 12 × (1 − sconto annuale)."""
    p = pricing()
    m = float(p["FULL_PRICE_MONTHLY"])
    months = int(p.get("FULL_PRICE_YEARLY_MONTHS", 12))
    yearly = m * months
    return {"currency": p.get("CURRENCY", "EUR"),
            "full_monthly": round(m, 2), "full_yearly": round(yearly, 2),
            "early_monthly": round(m * (1 - p["EARLY_BIRD_MONTHLY_DISCOUNT_PCT"] / 100), 2),
            "early_yearly": round(yearly * (1 - p["EARLY_BIRD_YEARLY_DISCOUNT_PCT"] / 100), 2),
            "monthly_discount_pct": p["EARLY_BIRD_MONTHLY_DISCOUNT_PCT"], "yearly_discount_pct": p["EARLY_BIRD_YEARLY_DISCOUNT_PCT"],
            "duration": p.get("EARLY_BIRD_DURATION"), "seats": p.get("EARLY_BIRD_SEATS")}


def env(name: str) -> str | None:
    """Legge una variabile da social/.env (o dall'ambiente). Mai stampare il valore."""
    if os.environ.get(name):
        return os.environ[name]
    f = SOCIAL / ".env"
    if f.exists():
        for line in f.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith(f"{name}="):
                return line.split("=", 1)[1].strip().strip('"').strip("'") or None
    return None


class _Conn(sqlite3.Connection):
    """`with db() as con:` fa commit (o rollback) E chiude la connessione (sqlite3 da solo non la chiude)."""

    def __exit__(self, *exc):
        try:
            return super().__exit__(*exc)
        finally:
            self.close()


def db() -> sqlite3.Connection:
    DATA.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DATA / "state.db", timeout=30, factory=_Conn)
    con.row_factory = sqlite3.Row
    con.executescript("""
    CREATE TABLE IF NOT EXISTS episodes (
      id TEXT PRIMARY KEY, status TEXT DEFAULT 'planned', video TEXT, video_mtime REAL, landscape TEXT,
      sent_at TEXT, decided_by TEXT, decided_at TEXT, edit_notes TEXT, job TEXT, updated TEXT);
    CREATE TABLE IF NOT EXISTS tg_messages (
      chat_id TEXT, message_id INTEGER, episode TEXT, kind TEXT, PRIMARY KEY (chat_id, message_id));
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, episode TEXT, platform TEXT, scheduled_at TEXT, status TEXT DEFAULT 'scheduled',
      attempts INTEGER DEFAULT 0, external_id TEXT, url TEXT, error TEXT, published_at TEXT, UNIQUE (episode, platform));
    CREATE TABLE IF NOT EXISTS assets (
      episode TEXT, file TEXT, original TEXT, added_at TEXT, PRIMARY KEY (episode, file));
    CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT);
    CREATE TABLE IF NOT EXISTS daylog (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT, ts TEXT, section TEXT, text TEXT);
    CREATE TABLE IF NOT EXISTS daymsg (day TEXT PRIMARY KEY, message_id INTEGER, kind TEXT, extra_id INTEGER, report TEXT);
    CREATE TABLE IF NOT EXISTS sysmsgs (message_id INTEGER PRIMARY KEY, sent_at REAL);
    """)
    return con


def kv_get(k: str) -> str | None:
    with db() as con:
        r = con.execute("SELECT v FROM kv WHERE k=?", (k,)).fetchone()
    return r["v"] if r else None


def kv_set(k: str, v: str | None) -> None:
    with db() as con:
        if v is None:
            con.execute("DELETE FROM kv WHERE k=?", (k,))
        else:
            con.execute("INSERT INTO kv(k, v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", (k, v))
