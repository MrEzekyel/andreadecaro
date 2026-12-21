"""[DISATTIVATO in Clinck: features.reddit_daily_posts = false] Post Reddit quotidiani per il subreddit di Five Stack (SEO/AEO): uno al giorno, pubblicati A MANO dal telefono.

Un file per post in social/reddit/R<AAMMGG>.json, scritto dalla routine del mattino:
  id, kind ("reddit_post"), date, time, topic (chiave di TOPICS), query (la ricerca che vuole intercettare), title, body (markdown)
All'orario il demone manda nel gruppo UN messaggio con titolo e testo in riquadri copiabili e il bottone
"✅ Pubblicato su Reddit". Niente approvazione: pubblicarlo o no lo decidete voi quando lo ricevete.
Il post finisce nella tabella `posts` (platform "reddit", stato manual_sent → manual_done) come i pacchetti dei video.
"""
from __future__ import annotations

import html
import json
import re
from urllib.parse import quote, quote_plus
from datetime import date, datetime, timedelta
from pathlib import Path

from clinck.common import SOCIAL, TZ, cfg, db, log, now

DIR = SOCIAL / "reddit"

# Grassetto/corsivo seguito subito da punteggiatura («**ciao**:») su Reddit non viene riconosciuto e restano gli
# asterischi (segnalato da Andrea il 14/12). La punteggiatura va dentro: «**ciao:**».
_EMPH = re.compile(r"(?<![*\w])(\*\*|\*)(?=\S)([^*\n]+?)(?<=\S)\1([:;,.!?]+)")


def reddit_md(text: str) -> str:
    """Markdown pronto per Reddit: sposta la punteggiatura dentro grassetti e corsivi."""
    return _EMPH.sub(lambda m: f"{m[1]}{m[2]}{m[3]}{m[1]}", text or "")

# Ricerche da intercettare, in ordine: la routine prende la prima non ancora usata (campo `topic` dei file).
# Le idee bocciate da Andrea (squadre da 4, "solo queue contro squadra da 5", scadenza di 10 minuti) restano fuori.
TOPICS: dict[str, str] = {
    "trovare-quinto": "come trovare il quinto giocatore su Rainbow Six Siege",
    "dove-cercare-squadra": "dove cercare squadra per Rainbow Six Siege in Italia",
    "compagni-ranked": "come trovare compagni per le ranked di R6 Siege",
    "annuncio-lfg": "come scrivere un annuncio LFG per Rainbow Six Siege",
    "discord-telegram": "gruppi Telegram e server Discord per trovare squadra su R6: pro e contro",
    "ghost": "come evitare chi dice 'ci sono' e poi sparisce quando cerchi squadra",
    "controllare-grado": "come controllare il grado di un giocatore di Rainbow Six Siege prima di invitarlo",
    "lobby-invito": "lobby aperta o su invito: quale conviene per trovare squadra su R6",
    "crossplay": "come trovare squadra su R6 Siege con il crossplay tra console e PC",
    "microfono": "trovare squadra su Rainbow Six Siege con o senza microfono",
    "italiano": "come trovare giocatori italiani su Rainbow Six Siege",
    "ruoli": "i ruoli in una squadra di Rainbow Six Siege e come completarla",
    "orari": "come trovare squadra su R6 Siege la sera tardi o nel weekend",
    "nuovi-giocatori": "come trovare squadra su Rainbow Six Siege se sei un giocatore nuovo",
}


def _load_all() -> list[dict]:
    if not DIR.exists():
        return []
    return sorted((json.loads(p.read_text(encoding="utf-8")) for p in DIR.glob("R*.json")), key=lambda e: (e["date"], e["id"]))


def post_id(d: date) -> str:
    return f"R{d:%y%m%d}"


def publish_at(p: dict) -> datetime:
    hh, mm = (p.get("time") or cfg().get("reddit_post_time", "12:30")).split(":")
    d = date.fromisoformat(p["date"])
    return datetime(d.year, d.month, d.day, int(hh), int(mm), tzinfo=TZ)


def due(day: date | None = None) -> list[dict]:
    from clinck.common import feature
    if not feature("reddit_daily_posts"):
        return []
    """Post da scrivere: domani, e oggi se mancano almeno 2 ore. Propone l'argomento successivo non ancora usato."""
    t = now()
    day = day or t.date()
    hhmm = cfg().get("reddit_post_time", "12:30")
    used = {p.get("topic") for p in _load_all()}
    free = [k for k in TOPICS if k not in used] or list(TOPICS)  # finiti: si ricomincia, con un taglio diverso
    out = []
    for d in (day, day + timedelta(days=1)):
        pid = post_id(d)
        at = publish_at({"date": d.isoformat(), "time": hhmm})
        if (DIR / f"{pid}.json").exists() or at - t < timedelta(hours=2):
            continue
        topic = free[len(out) % len(free)]
        out.append({"id": pid, "date": d.isoformat(), "time": hhmm, "topic": topic, "query": TOPICS[topic],
                    "subreddit": cfg().get("reddit_subreddit") or ""})
    return out


def message(p: dict) -> list[str]:
    """Testo del messaggio Telegram (1 messaggio; 2 solo se il corpo supera il limite di Telegram)."""
    sub = cfg().get("reddit_subreddit")
    where = f"r/{sub}" if sub else "il vostro subreddit (da impostare in config.json, campo reddit_subreddit)"
    head = (f"📝 <b>Post Reddit del giorno · {p['id']}</b>\nDove: <b>{html.escape(where)}</b>, post di testo\n"
            "Più veloce: tocca <b>📝 Apri su old.reddit</b> qui sotto. Se il testo non è già dentro, copia il riquadro e incollalo lì: "
            "old.reddit usa il markdown, quindi esce formattato. Dall'app di Reddit invece escono gli asterischi.\n\n"
            f"<b>Titolo</b> · tocca per copiare\n<code>{html.escape(p['title'])}</code>\n\n<b>Testo</b> · tocca il riquadro per copiare\n")
    body = html.escape(reddit_md(p["body"].strip()))
    if len(head) + len(body) + 20 <= 4000:
        return [f"{head}<pre>{body}</pre>"]
    return [head + f"<pre>{body[:3500]}</pre>", f"<b>Testo (continua)</b>\n<pre>{body[3500:]}</pre>"]


SAFE = "*#-:/,.()'!?"  # lasciati in chiaro: il link resta più corto (Telegram rifiuta i bottoni con link troppo lunghi)


def submit_url(p: dict, with_text: bool = True) -> str | None:
    """Link alla pagina "nuovo post" di old.reddit già compilata con titolo (e testo, se `with_text`). L'editor di
    old.reddit usa solo il markdown, quindi grassetti, titoli ed elenchi escono formattati (l'app di Reddit invece
    incolla il testo così com'è). Serve aver fatto l'accesso a Reddit nel browser del telefono."""
    sub = cfg().get("reddit_subreddit")
    if not sub:
        return None
    url = f"https://old.reddit.com/r/{quote(sub)}/submit?selftext=true&title={quote_plus(p['title'], safe=SAFE)}"
    return url + f"&text={quote_plus(reddit_md(p['body'].strip()), safe=SAFE)}" if with_text else url


def send_due(api, chat_id, thread: int | None = None, remember=None) -> int:
    from clinck.common import feature
    if not feature("reddit_daily_posts"):
        return 0
    """Manda nel gruppo (topic `thread`) i post la cui ora è arrivata (al massimo con `grace_min` di ritardo). Uno per file,
    una volta sola. `remember(message_id, post_id)` registra i messaggi, che spariscono con «✅ Pubblicato su Reddit»."""
    if not chat_id:
        return 0
    t, grace, n = now(), cfg()["grace_min"], 0
    with db() as con:
        sent = {r["episode"] for r in con.execute("SELECT episode FROM posts WHERE episode LIKE 'R%'")}
    for p in _load_all():
        if p["id"] in sent:
            continue
        late = (t - publish_at(p)).total_seconds() / 60
        if late < 0:
            continue
        with db() as con:
            cur = con.execute("INSERT INTO posts(episode, platform, scheduled_at, status) VALUES(?,?,?,?)",
                              (p["id"], "reddit", publish_at(p).isoformat(timespec="seconds"), "missed" if late > grace else "manual_sent"))
            pid = cur.lastrowid
        if late > grace:
            log.info("post Reddit %s saltato: in ritardo di %.0f min", p["id"], late)
            continue
        parts = message(p)
        done = [{"text": "✅ Pubblicato su Reddit", "callback_data": f"r:{pid}"}]
        # Bottoni in ordine di preferenza: link con titolo e testo, poi solo titolo (il testo si incolla dal
        # riquadro), poi nessun link. Telegram rifiuta i link troppo lunghi e il limite non è documentato.
        urls = [(u, label) for u, label in ((submit_url(p), "📝 Apri su old.reddit, già compilato"),
                                            (submit_url(p, with_text=False), "📝 Apri su old.reddit (titolo pronto)")) if u]
        boards = [{"inline_keyboard": [[{"text": label, "url": u}], done]} for u, label in urls] + [{"inline_keyboard": [done]}]
        try:
            for i, text in enumerate(parts):
                if i < len(parts) - 1:
                    m = api.send_message(chat_id, text, thread=thread)
                    if remember:
                        remember(m["message_id"], pid)
                    continue
                for j, kb in enumerate(boards):
                    try:
                        m = api.send_message(chat_id, text, reply_markup=kb, thread=thread)
                        if remember:
                            remember(m["message_id"], pid)
                        break
                    except Exception as e:  # noqa: BLE001 — si prova il bottone successivo
                        if j == len(boards) - 1:
                            raise
                        log.info("bottone %r rifiutato (link di %d caratteri): %s", urls[j][1], len(urls[j][0]), e)
        except Exception:
            with db() as con:  # invio fallito: si riprova al giro dopo
                con.execute("DELETE FROM posts WHERE id=?", (pid,))
            raise
        log.info("post Reddit %s inviato nel gruppo", p["id"])
        n += 1
    return n
