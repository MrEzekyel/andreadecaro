"""Render Remotion di un episodio (9:16, e 16:9 su richiesta). Nessuna chiamata a Claude.

Composizioni in video/src/Root.tsx: `<composition>` (1080x1920) e `<composition>-16x9` (1920x1080).
Output in social/data/renders/<id>/<id>.mp4 e <id>-16x9.mp4.
Storie (id S…): composizione «Story» resa come immagine con `remotion still` → social/data/renders/<id>/<id>.jpg.
"""
from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

from clinck import episodes
from clinck.common import VIDEO, log, now


class RenderError(RuntimeError):
    pass


def _npx() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def duration(path: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        raise RenderError(f"ffprobe non legge {path.name}: {r.stderr[:200]}") from None


def _done(ep_id: str, out: Path) -> None:
    """Segna il render come pronto da mandare nel gruppo. Se è in corso una modifica (status `editing`), Claude può
    rifare il render più volte per controllarlo: si aggiorna solo il file e lo stato «rendered» lo mette il job alla
    fine, così nel gruppo arriva un messaggio solo."""
    if episodes.state(ep_id)["status"] == "editing":
        episodes.set_state(ep_id, video=str(out), video_mtime=out.stat().st_mtime)
        return
    episodes.set_state(ep_id, status="rendered", video=str(out), video_mtime=out.stat().st_mtime,
                       job=None, decided_by=None, decided_at=None)


def render_story(sid: str) -> Path:
    """Storia → JPG 1080×1920. Per il modello "video" estrae prima un fotogramma del Reel collegato (alla copertina)."""
    st = episodes.load(sid)
    props = dict(st.get("props") or {})
    if props.get("template") == "video" and st.get("episode") and not props.get("frame"):
        ep_state = episodes.state(st["episode"])
        src = Path(ep_state["video"]) if ep_state.get("video") else None
        if src and src.exists():
            rel = f"stories/{sid}/frame.jpg"
            dest = VIDEO / "public" / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            ms = int(episodes.load(st["episode"]).get("cover_ms", 1500))
            r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{ms / 1000:.2f}", "-i", str(src), "-frames:v", "1", "-q:v", "3", str(dest)],
                               capture_output=True, text=True)
            if r.returncode == 0 and dest.exists():
                props["frame"] = rel
            else:
                log.warning("fotogramma di %s non estratto: %s", st["episode"], r.stderr[:200])
        else:
            log.warning("%s: il Reel %s non è ancora renderizzato, la storia esce senza fotogramma", sid, st["episode"])
    d = episodes.render_dir(sid)
    out, tmp, pf = d / f"{sid}.jpg", d / f"{sid}.tmp.jpg", d / "props.json"
    pf.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    cmd = [_npx(), "remotion", "still", "src/index.ts", "Story", str(tmp), f"--props={pf}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"]
    log.info("render storia %s (%s)", sid, props.get("template"))
    r = subprocess.run(cmd, cwd=VIDEO, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
    if r.returncode != 0 or not tmp.exists():
        raise RenderError(f"render della storia {sid} fallito: {(r.stderr or r.stdout)[-600:]}")
    tmp.replace(out)
    _done(sid, out)
    log.info("storia %s pronta: %s", sid, out.name)
    return out


def render(ep_id: str, landscape: bool = False, composition: str | None = None, check_duration: bool = True) -> Path:
    if episodes.is_story(ep_id):
        return render_story(ep_id)
    ep = episodes.load(ep_id)
    comp = composition or ep["composition"]
    if landscape:
        comp += "-16x9"
    out = episodes.render_dir(ep_id) / (f"{ep_id}-16x9.mp4" if landscape else f"{ep_id}.mp4")
    tmp = out.with_suffix(".tmp.mp4")
    cmd = [_npx(), "remotion", "render", "src/index.ts", comp, str(tmp), "--log=error"]
    log.info("render %s (%s)", ep_id, comp)
    r = subprocess.run(cmd, cwd=VIDEO, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=1800)
    if r.returncode != 0 or not tmp.exists():
        raise RenderError(f"render {comp} fallito: {(r.stderr or r.stdout)[-600:]}")
    if not landscape and check_duration:
        dur = duration(tmp)
        if not 15.0 <= dur <= 30.05:
            tmp.unlink(missing_ok=True)
            raise RenderError(f"durata {dur:.1f} s fuori dall'intervallo 15-30 s: correggi durationInFrames della composizione {comp}")
    tmp.replace(out)
    if landscape:
        episodes.set_state(ep_id, landscape=str(out))
    else:
        _done(ep_id, out)
    log.info("render %s pronto: %s (%s)", ep_id, out.name, now().strftime("%H:%M"))
    return out
