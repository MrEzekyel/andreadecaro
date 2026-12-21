"""Percorsi, configurazione, .env e stato SQLite del sistema social di Clinck (copia separata di quello di Five Stack).

Tutta la configurazione sta in social/config.json, prezzi compresi (`pricing`). I segreti stanno solo in social/.env.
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


def _merge(base: dict, over: dict) -> dict:
    for k, v in over.items():
        base[k] = _merge(base[k], v) if isinstance(v, dict) and isinstance(base.get(k), dict) else v
    return base


def cfg() -> dict:
    """config.json (nel repository, pubblico) + config.local.json (solo su questo PC, ignorato da git) sopra.
    Gli id di gruppo, topic, utenti e account vanno nel file locale."""
    c = json.loads((SOCIAL / "config.json").read_text(encoding="utf-8"))
    local = SOCIAL / "config.local.json"
    if local.exists():
        _merge(c, json.loads(local.read_text(encoding="utf-8")))
    return c


def offline() -> bool:
    """True in dry_run (o con CLINCK_OFFLINE=1): nessuna chiamata a Composio, Instagram, TikTok.
    Telegram ha un interruttore suo (`telegram_live`)."""
    return bool(cfg().get("dry_run", True)) or os.environ.get("CLINCK_OFFLINE") == "1"


def require_network(what: str) -> None:
    if offline():
        raise OfflineError(f"{what}: bloccato, il sistema è in dry_run (config.json) e non contatta servizi esterni")


def platforms() -> list[str]:
    """Piattaforme attive. YouTube e Reddit sono disattivati da configurazione (il codice resta)."""
    return [p for p in cfg().get("platforms", []) if p in ("instagram", "tiktok", "youtube", "reddit")]


def feature(name: str) -> bool:
    return bool((cfg().get("features") or {}).get(name, False))


def _tg() -> dict:
    return cfg().get("telegram") or {}


def group_chat_id() -> str | None:
    """Gruppo Clinck (con topic) dove arrivano schede, pacchetti e notifiche. None finché non è configurato."""
    v = str(_tg().get("group_chat_id") or "").strip()
    return v if v and v != "DA_CONFIGURARE" else None


def authorized_users() -> list[str]:
    """Utenti che possono premere i bottoni e scrivere modifiche. Vuoto = chiunque sia nel gruppo."""
    return [str(x) for x in _tg().get("authorized_user_ids", []) if str(x).strip()]


def telegram_live() -> bool:
    """Il bot si collega a Telegram solo con telegram.enabled = true (anche in dry_run: la pubblicazione resta simulata)."""
    return bool(_tg().get("enabled")) and os.environ.get("CLINCK_OFFLINE") != "1"


def require_telegram(what: str = "Telegram") -> None:
    if not telegram_live():
        raise OfflineError(f"{what}: bloccato, telegram.enabled è false in config.json")


def tiktok_manual() -> bool:
    """TikTok a mano (default): niente caricamento via API, video + caption in chat."""
    return cfg().get("tiktok_mode", "manual") != "draft"


def pricing() -> dict:
    """Prezzi da config.json → pricing. La landing è statica e li riporta a mano: vanno tenuti uguali."""
    return cfg()["pricing"]


def price_table() -> dict:
    """Gli unici prezzi citabili nei contenuti: pieni e le due offerte early bird (si sceglie una delle due)."""
    p = pricing()
    eb = p["early_bird"]
    return {"currency": p.get("currency", "EUR"),
            "full_monthly": p["full_monthly"], "full_yearly": p["full_yearly"],
            "early_monthly": eb["monthly"]["price"], "early_monthly_months": eb["monthly"]["months"],
            "early_yearly": eb["yearly"]["price"],
            "yearly_saving_pct": round((1 - p["full_yearly"] / (p["full_monthly"] * 12)) * 100),
            "seats": p.get("seats")}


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
