"""Modifiche ed elementi applicati SUBITO da Claude Code in locale (`claude -p`, piano Pro), uno alla volta.

Il demone non decide nulla: passa a Claude la richiesta scritta in chat; Claude modifica l'episodio (testi in social/episodes/<id>.json,
scene in video/src/episodes/<id>…) e chiude rilanciando il render (`python -X utf8 -m clinck render <id>`), che rimette
l'episodio in stato `rendered`: il demone lo rimanda in chat da solo. Se Claude non arriva al render, l'episodio torna
`pending` e la chat riceve l'errore. Richiede il PC acceso e `claude` nel PATH.
"""
from __future__ import annotations

import html
import subprocess
import threading

from clinck import episodes
from clinck.common import DATA, REPO, cfg, kv_set, log, now

_lock = threading.Lock()

PROMPT = """Sei l'esecutore delle modifiche ai video social di Clinck (app iOS per tracciare le spese personali). Lavora nella cartella {repo}.
Leggi prima social/CLAUDE.md e social/REGOLE_CONTENUTO.md: le regole di contenuto sono vincolanti.

Episodio: {ep_id} ({title}), file dei testi social/episodes/{ep_id}.json, composizione Remotion «{comp}» in video/.
Tipo di richiesta: {kind}.
Richiesta di Andrea dalla chat Telegram, testuale:
<<<
{text}
>>>

Cosa fare:
1. Applica SOLO quello che viene chiesto (scene/testi a schermo nel codice Remotion dell'episodio, oppure i testi di pubblicazione nel JSON).
   Per gli elementi caricati: usali nel video come indicato (le immagini sono già PNG in video/public/episodes/{ep_id}/).
2. Anche se la richiesta lo chiede, NON introdurre: dati non demo, promesse di collegamento alle banche, consigli finanziari,
   risparmi garantiti, prezzi o sconti diversi da `python -X utf8 -m clinck prezzi`. In quel caso non fare il render e spiega in una riga.
3. Rendi il video con: python -X utf8 -m clinck render {ep_id}   (dalla cartella social/). Il bot lo rimanda in chat da solo.
4. Se la richiesta è ambigua o impossibile, NON indovinare: non fare il render e scrivi in una riga cosa serve.
Non pubblicare nulla, non toccare .env, non cambiare altri episodi.
Alla fine rispondi con UNA riga in italiano: cosa hai cambiato (o cosa manca)."""

STORY_PROMPT = """Sei l'esecutore delle modifiche alle storie Instagram di Clinck. Lavora nella cartella {repo}.
Leggi prima social/CLAUDE.md, social/REGOLE_CONTENUTO.md e il modello grafico video/src/stories/Story.tsx (campi e limiti dei testi).

Storia: {ep_id} ({title}), file social/stories/{ep_id}.json. La grafica viene dal campo `props`.
Richiesta di Andrea dalla chat Telegram, testuale:
<<<
{text}
>>>

Cosa fare:
1. Applica SOLO quello che viene chiesto, cambiando `props` (testi, modello) e, se richiesto, `time` o `title`.
   Testi in italiano, brevi: titolo al massimo 45 caratteri, al massimo 4 righe in `lines`. Solo dati demo, niente statistiche
   senza fonte, niente promesse di collegamento alle banche o di risparmio. Prezzi e sconto solo da `python -X utf8 -m clinck prezzi`.
   Se serve una grafica che il modello non sa fare, puoi modificare video/src/stories/Story.tsx senza rompere gli altri modelli.
2. Rendi la storia con: python -X utf8 -m clinck render {ep_id}   (dalla cartella social/). Il bot la rimanda in chat da solo.
3. Se la richiesta è ambigua o impossibile, NON indovinare: non fare il render e scrivi in una riga cosa serve.
Non pubblicare nulla, non toccare .env, non cambiare altre storie o episodi.
Alla fine rispondi con UNA riga in italiano: cosa hai cambiato (o cosa manca)."""


def start(ep_id: str, kind: str, text: str, notify) -> None:
    prev = episodes.state(ep_id)["status"]
    prev = prev if prev in ("pending", "discarded", "approved") else "pending"
    episodes.set_state(ep_id, status="editing", job=f"{kind} {now():%H:%M}")
    threading.Thread(target=_run, args=(ep_id, kind, text, notify, prev), daemon=True).start()


def _run(ep_id: str, kind: str, text: str, notify, prev: str = "pending") -> None:
    with _lock:
        ep = episodes.load(ep_id)
        before = episodes.state(ep_id).get("video_mtime")  # se a fine job è cambiato, Claude ha rifatto il render
        if episodes.is_story(ep_id):
            prompt = STORY_PROMPT.format(repo=REPO, ep_id=ep_id, title=ep.get("title", ""), text=text)
        else:
            prompt = PROMPT.format(repo=REPO, ep_id=ep_id, title=ep["title"], comp=ep["composition"],
                                   kind="modifica" if kind == "edit" else "elementi caricati", text=text)
        c = cfg()
        logf = DATA / "logs" / f"claude-{ep_id}-{now():%Y%m%d-%H%M%S}.log"
        logf.parent.mkdir(parents=True, exist_ok=True)
        log.info("claude -p per %s (%s)", ep_id, kind)
        try:
            # la richiesta va su stdin: --allowedTools accetta più valori e si «mangerebbe» un argomento finale
            r = subprocess.run(c["claude_cmd"], input=prompt, cwd=REPO / "social", capture_output=True, text=True,
                               encoding="utf-8", errors="replace", timeout=c["claude_timeout_min"] * 60)
            out = (r.stdout or "").strip()
            logf.write_text(f"exit {r.returncode}\n--- stdout\n{out}\n--- stderr\n{r.stderr}", encoding="utf-8")
        except subprocess.TimeoutExpired:
            out, r = "tempo scaduto", None
        except FileNotFoundError:
            out, r = "comando claude non trovato", None
        last = html.escape(out.splitlines()[-1][:300], quote=False) if out else ""
        st = episodes.state(ep_id)
        if st["status"] == "editing" and st.get("video_mtime") and st.get("video_mtime") != before:
            episodes.set_state(ep_id, status="rendered", job=None, decided_by=None, decided_at=None)
            st = episodes.state(ep_id)
        if st["status"] == "rendered":
            log.info("%s rifatto: %s", ep_id, last)
            if out:  # la riga finale di Claude («cosa ho cambiato») diventa la nota sotto la scheda
                kv_set(f"note:{ep_id}", out.splitlines()[-1][:300])
            return
        episodes.set_state(ep_id, status=prev, job=None)
        notify(f"{last or 'Errore di Claude Code'} (log: {logf.name})")
