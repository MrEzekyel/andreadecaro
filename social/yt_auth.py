"""Autorizzazione YouTube per Clinck (YouTube è DISATTIVATO da config.json: non serve) (una volta sola): `python yt_auth.py` dalla cartella social/.

Apre il browser: accedi con l'account del canale di Clinck e concedi solo il permesso di caricare video.
Il refresh token viene salvato in social/data/auth/youtube.json (fuori da git). Servono YOUTUBE_CLIENT_ID e
YOUTUBE_CLIENT_SECRET in social/.env (client OAuth di tipo "App desktop"). Stesso flusso di AutoClipper.
"""
from __future__ import annotations

import json
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCOPE = "https://www.googleapis.com/auth/youtube.upload"
PORT = 48767  # diversa da AutoClipper (48766)


def env() -> dict[str, str]:
    out = {}
    for line in (HERE / ".env").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip()
    return out


def main() -> None:
    e = env()
    cid, secret = e.get("YOUTUBE_CLIENT_ID"), e.get("YOUTUBE_CLIENT_SECRET")
    if not cid or not secret:
        raise SystemExit("Mancano YOUTUBE_CLIENT_ID o YOUTUBE_CLIENT_SECRET in social/.env")
    redirect = f"http://127.0.0.1:{PORT}"
    got: dict[str, str] = {}

    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            got.update({k: v[0] for k, v in urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write("Autorizzazione ricevuta: puoi chiudere questa scheda.".encode())

        def log_message(self, *a):
            pass

    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": cid, "redirect_uri": redirect, "response_type": "code", "scope": SCOPE,
        "access_type": "offline", "prompt": "consent select_account"})
    print("Apro il browser. Scegli l'account (o il canale Brand) di Clinck.")
    webbrowser.open(url)
    srv = HTTPServer(("127.0.0.1", PORT), H)
    while "code" not in got and "error" not in got:
        srv.handle_request()
    if "code" not in got:
        raise SystemExit(f"Autorizzazione negata: {got.get('error')}")
    body = urllib.parse.urlencode({"code": got["code"], "client_id": cid, "client_secret": secret,
                                   "redirect_uri": redirect, "grant_type": "authorization_code"}).encode()
    tok = json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", data=body, timeout=60))
    if "refresh_token" not in tok:
        raise SystemExit("Google non ha restituito il refresh token: rilancia lo script.")
    auth = HERE / "data" / "auth"
    auth.mkdir(parents=True, exist_ok=True)
    (auth / "youtube.json").write_text(json.dumps({"refresh_token": tok["refresh_token"]}), encoding="utf-8")
    print("Fatto: token salvato in social/data/auth/youtube.json")


if __name__ == "__main__":
    main()
