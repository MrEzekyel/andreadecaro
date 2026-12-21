"""Adapter di pubblicazione (nessuna chiamata a Claude). Interfaccia: `publish(ep, video) -> {"external_id", "url"?}`.
`NotConfigured` = errore definitivo (credenziali mancanti), altre eccezioni = temporanee (si riprova).

- YouTube Shorts: API diretta (YOUTUBE_CLIENT_ID/SECRET in social/.env + token di `python yt_auth.py`).
Clinck: attivi solo Instagram e TikTok (config.json → platforms). YouTube e Reddit restano qui ma sono disattivati.
In dry_run nessun adapter parte: `queue` simula e `require_network` blocca comunque ogni chiamata.

- Instagram Reels (account in config.json → instagram_account): via Composio Connect (server MCP, chiave consumer `ck_` in COMPOSIO_API_KEY), senza Claude.
  Il file va nella sandbox Composio e su S3 (`upload_file`), poi container REELS con `video_file.s3key` e pubblicazione.
  L'URL S3 fa redirect e Instagram lo rifiuterebbe: per questo si usa la s3key. Prima pubblicazione reale da verificare
  (hashtag nella caption: la doc del tool parla di %23, qui si passa '#' così com'è).
  Storie (id S…): stessa strada con l'immagine JPG e `media_type: STORIES`, senza didascalia. L'API non permette sticker
  (link, sondaggi, menzioni), quindi il richiamo al sito è scritto nell'immagine.
- TikTok: in Clinck `tiktok_mode: "manual"`, nessun adapter: video + caption in chat (daemon.tiktok_pack) e pubblica Andrea.
  La connessione Composio TikTok serve solo a leggere i dati dei video. `TikTokDraftAdapter` resta per `"draft"`.
- Reddit: niente API, pacchetto manuale nel gruppo (vedi bot/daemon).
"""
from __future__ import annotations

import json
from pathlib import Path

import requests

from clinck import episodes
from clinck.common import DATA, cfg, env, log, require_network

TIMEOUT = 60


class NotConfigured(RuntimeError):
    pass


def _need(*names: str) -> list[str]:
    vals = [env(n) for n in names]
    missing = [n for n, v in zip(names, vals) if not v]
    if missing:
        raise NotConfigured(f"Mancano in social/.env: {', '.join(missing)}")
    return vals  # type: ignore[return-value]


def _check(r: requests.Response, what: str) -> dict:
    if not r.ok:
        raise RuntimeError(f"{what}: HTTP {r.status_code} {r.text[:200]}")
    return r.json() if r.content else {}


class YouTubeAdapter:
    platform = "youtube"

    def _access_token(self) -> str:
        require_network("YouTube")
        cid, secret = _need("YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET")
        f = DATA / "auth" / "youtube.json"
        if not f.exists():
            raise NotConfigured("Manca il token YouTube: esegui `python yt_auth.py` in social/")
        tok = json.loads(f.read_text(encoding="utf-8"))
        r = requests.post("https://oauth2.googleapis.com/token", timeout=TIMEOUT, data={
            "client_id": cid, "client_secret": secret, "refresh_token": tok["refresh_token"], "grant_type": "refresh_token"})
        return _check(r, "YouTube token")["access_token"]

    def publish(self, ep: dict, video: Path) -> dict:
        c, t = cfg(), episodes.text_for(ep, "youtube")
        body = {"snippet": {"title": t["title"], "description": t["description"], "categoryId": str(c["youtube_category"]), "tags": t["tags"][:15]},
                "status": {"privacyStatus": c["youtube_privacy"], "selfDeclaredMadeForKids": False}}
        h = {"Authorization": f"Bearer {self._access_token()}", "X-Upload-Content-Type": "video/mp4",
             "X-Upload-Content-Length": str(video.stat().st_size)}
        r = requests.post("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
                          headers=h, json=body, timeout=TIMEOUT)
        if not r.ok:
            raise RuntimeError(f"YouTube init: HTTP {r.status_code} {r.text[:200]}")
        with video.open("rb") as f:
            up = requests.put(r.headers["Location"], data=f, headers={"Content-Type": "video/mp4"}, timeout=900)
        vid = _check(up, "YouTube upload")["id"]
        log.info("YouTube: caricato %s", vid)
        return {"external_id": vid, "url": f"https://youtube.com/shorts/{vid}"}


class InstagramAdapter:
    platform = "instagram"

    def publish(self, ep: dict, video: Path) -> dict:
        from clinck.composio_mcp import ComposioMCP

        require_network("Instagram")
        _need("COMPOSIO_API_KEY")
        c = cfg()
        acc = c["instagram_account_id"]
        if not acc or acc == "DA_CONFIGURARE" or c.get("instagram_account") in (None, "", "DA_CONFIGURARE"):
            raise NotConfigured("Instagram: instagram_account e instagram_account_id da configurare in config.json")
        m = ComposioMCP()
        me = m.execute("INSTAGRAM_GET_USER_INFO", {"ig_user_id": "me", "fields": "id,username"}, account=acc)
        if me.get("username") != c["instagram_account"]:
            raise NotConfigured(f"Composio è collegato a @{me.get('username')}, non a @{c['instagram_account']}")
        up = m.upload_file(video)
        if ep.get("kind") == "story":
            cont = m.execute("INSTAGRAM_POST_IG_USER_MEDIA", {
                "ig_user_id": me["id"], "media_type": "STORIES",
                "image_file": {"name": video.name, "mimetype": "image/jpeg", "s3key": up["s3key"]}}, account=acc)
            return self._publish(m, me["id"], cont, acc, permalink=False)
        caption = episodes.text_for(ep, "instagram")["caption"]
        cont = m.execute("INSTAGRAM_POST_IG_USER_MEDIA", {
            "ig_user_id": me["id"], "media_type": "REELS", "caption": caption, "share_to_feed": True,
            # Copertina: senza questo Instagram usa il fotogramma 0, che nei nostri video è nero (dissolvenza).
            "thumb_offset": int(ep.get("cover_ms", c.get("cover_ms", 1500))),
            "video_file": {"name": video.name, "mimetype": "video/mp4", "s3key": up["s3key"]}}, account=acc)
        return self._publish(m, me["id"], cont, acc)

    @staticmethod
    def _publish(m, ig_id: str, cont: dict, acc: str, permalink: bool = True) -> dict:
        creation_id = cont.get("id") or (cont.get("data") or {}).get("id")
        if not creation_id:
            raise RuntimeError(f"Instagram: container senza id: {str(cont)[:300]}")
        pub = m.execute("INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH", {"ig_user_id": ig_id, "creation_id": str(creation_id),
                                                                 "max_wait_seconds": 300}, account=acc)
        media_id = pub.get("id") or (pub.get("data") or {}).get("id")
        url = None
        if permalink:  # le storie non hanno un link pubblico stabile
            try:
                info = m.execute("INSTAGRAM_GET_IG_MEDIA", {"ig_media_id": str(media_id), "fields": "id,permalink"}, account=acc)
                url = info.get("permalink")
            except Exception:  # noqa: BLE001 — il post c'è già, il link è facoltativo
                pass
        log.info("Instagram: pubblicato %s", media_id)
        return {"external_id": str(media_id), "url": url}


class TikTokDraftAdapter:
    """TikTok (account di Clinck) via Composio. L'app TikTok non è revisionata: la pubblicazione diretta è vietata
    (unaudited_client_can_only_post_to_private_accounts), quindi il video va come BOZZA nella posta dell'app TikTok
    (`publish: False`) e lo pubblicate voi dal telefono. Il demone manda nel gruppo la caption da copiare."""
    platform = "tiktok"

    def publish(self, ep: dict, video: Path, wait_s: int = 180) -> dict:
        import time

        from clinck.composio_mcp import ComposioMCP

        require_network("TikTok")
        _need("COMPOSIO_API_KEY")
        acc = cfg().get("tiktok_account_id")
        if not acc or acc == "DA_CONFIGURARE":
            raise NotConfigured("TikTok: tiktok_account_id da configurare in config.json")
        m = ComposioMCP()
        up = m.upload_file(video)
        res = m.execute("TIKTOK_UPLOAD_VIDEO", {
            "file_to_upload": {"name": video.name, "mimetype": "video/mp4", "s3key": up["s3key"]},
            "caption": episodes.text_for(ep, "tiktok")["caption"], "publish": False}, account=acc)
        pid = res.get("publish_id") or (res.get("data") or {}).get("publish_id")
        if not pid:
            raise RuntimeError(f"TikTok: risposta senza publish_id: {str(res)[:300]}")
        status, t0 = "PROCESSING_UPLOAD", time.monotonic()
        while time.monotonic() - t0 < wait_s:  # di solito arriva nella posta in 1-2 minuti
            time.sleep(15)
            st = m.execute("TIKTOK_FETCH_PUBLISH_STATUS", {"publish_id": pid}, account=acc)
            d = st.get("data") or st
            status = d.get("status") or status
            if status == "FAILED":
                raise RuntimeError(f"TikTok: caricamento fallito: {d.get('fail_reason') or st}")
            if status != "PROCESSING_UPLOAD":
                break
        log.info("TikTok: bozza %s, stato %s", pid, status)
        return {"external_id": pid, "status": status}


ADAPTERS = {"youtube": YouTubeAdapter, "instagram": InstagramAdapter, "tiktok": TikTokDraftAdapter}  # youtube: disattivato da config
