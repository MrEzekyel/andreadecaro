"""Client MCP minimo (HTTP «streamable») per Composio Connect, usato dal demone SENZA Claude.

Endpoint https://connect.composio.dev/mcp, chiave consumer `ck_…` nell'header `x-consumer-api-key`
(COMPOSIO_API_KEY in social/.env). Le chiamate passano dagli stessi meta-tool che usa Claude
(COMPOSIO_MULTI_EXECUTE_TOOL ecc.), quindi valgono gli account collegati a QUELLA chiave: per Clinck serve una chiave/profilo con connessioni dedicate,
mai quelle di Five Stack.
"""
from __future__ import annotations

import json
import itertools

import requests

from clinck.common import env, require_network

URL = "https://connect.composio.dev/mcp"
_ids = itertools.count(1)


class MCPError(RuntimeError):
    pass


class ComposioMCP:
    def __init__(self, timeout: int = 300):
        require_network("Composio")
        key = env("COMPOSIO_API_KEY")
        if not key:
            raise MCPError("Manca COMPOSIO_API_KEY in social/.env")
        self.timeout = timeout
        self.h = {"x-consumer-api-key": key, "Content-Type": "application/json", "Accept": "application/json, text/event-stream",
                  "MCP-Protocol-Version": "2025-06-18"}
        self._rpc("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                 "clientInfo": {"name": "clinck-daemon", "version": "1.0"}})
        self._post({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _post(self, payload: dict) -> requests.Response:
        r = requests.post(URL, headers=self.h, json=payload, timeout=self.timeout)
        if sid := r.headers.get("mcp-session-id"):
            self.h["mcp-session-id"] = sid
        if r.status_code >= 400:
            raise MCPError(f"HTTP {r.status_code}: {r.text[:300]}")
        return r

    def _rpc(self, method: str, params: dict) -> dict:
        rid = next(_ids)
        r = self._post({"jsonrpc": "2.0", "id": rid, "method": method, "params": params})
        msg = None
        body = r.content.decode("utf-8", errors="replace")
        if "text/event-stream" in r.headers.get("content-type", ""):
            # SSE: un evento = righe "data:" consecutive, separate da una riga vuota
            for event in body.replace("\r\n", "\n").split("\n\n"):
                data = "\n".join(ln[5:].lstrip() for ln in event.split("\n") if ln.startswith("data:"))
                if not data:
                    continue
                d = json.loads(data)
                if d.get("id") == rid:
                    msg = d
        else:
            msg = json.loads(body)
        if not msg:
            raise MCPError(f"nessuna risposta a {method}")
        if "error" in msg:
            raise MCPError(f"{method}: {msg['error']}")
        return msg["result"]

    def list_tools(self) -> list[dict]:
        return self._rpc("tools/list", {}).get("tools", [])

    def call(self, name: str, arguments: dict) -> dict:
        """Chiama un tool MCP e restituisce il JSON del primo contenuto testuale (o il testo grezzo)."""
        res = self._rpc("tools/call", {"name": name, "arguments": arguments})
        text = "\n".join(c.get("text", "") for c in res.get("content", []) if c.get("type") == "text")
        if res.get("isError"):
            raise MCPError(f"{name}: {text[:500]}")
        try:
            return json.loads(text)
        except ValueError:
            return {"text": text}

    def workbench(self, code: str, timeout_note: str = "") -> str:
        """Esegue codice nella sandbox Composio e restituisce lo stdout."""
        out = self.call("COMPOSIO_REMOTE_WORKBENCH", {"code_to_execute": code, "thought": f"Clinck daemon {timeout_note}".strip()})
        d = out.get("data", {}) if isinstance(out, dict) else {}
        if d.get("error"):
            raise MCPError(f"sandbox: {str(d['error'])[:300]}")
        return d.get("stdout", "") if d else json.dumps(out)

    def upload_file(self, path, chunk: int = 700_000) -> dict:
        """Carica un file locale nella sandbox Composio a pezzi (base64), poi su S3 con `upload_local_file`.
        Restituisce {s3_url, s3key, ...}: Instagram scarica il video da lì."""
        import base64
        from pathlib import Path

        p = Path(path)
        data = base64.b64encode(p.read_bytes()).decode()
        remote = f"/home/user/clinck_{p.name}"
        for i in range(0, len(data), chunk):
            part = data[i:i + chunk]
            mode = "wb" if i == 0 else "ab"
            self.workbench(f"import base64\nwith open({remote!r}, {mode!r}) as f:\n    f.write(base64.b64decode({part!r}))\n"
                           f"output = 'ok {i}'\nprint(output)", "upload")
        size_check = self.workbench(f"import os, json\nprint(json.dumps({{'size': os.path.getsize({remote!r})}}))", "check")
        if str(p.stat().st_size) not in size_check:
            raise MCPError(f"upload incompleto: {size_check[:300]}")
        res = self.workbench(
            f"import json\nres, err = upload_local_file({remote!r})\nprint('UPLOAD_JSON=' + json.dumps({{'res': res, 'err': err}}))", "s3")
        line = next((ln for ln in res.splitlines() if ln.startswith("UPLOAD_JSON=")), None)
        if not line:
            raise MCPError(f"upload S3: risposta inattesa {res[:400]}")
        got = json.loads(line[len("UPLOAD_JSON="):])
        if got.get("err"):
            raise MCPError(f"upload S3: {got['err']}")
        data = got["res"].get("data", got["res"]) if isinstance(got["res"], dict) else got["res"]
        return data

    def execute(self, tool_slug: str, arguments: dict, account: str | None = None) -> dict:
        """Esegue un tool di un'app (es. INSTAGRAM_GET_USER_INFO) tramite COMPOSIO_MULTI_EXECUTE_TOOL."""
        item = {"tool_slug": tool_slug, "arguments": arguments}
        if account:
            item["account"] = account
        out = self.call("COMPOSIO_MULTI_EXECUTE_TOOL", {"tools": [item], "sync_response_to_workbench": False,
                                                       "thought": "Clinck daemon"})
        try:
            r = out["data"]["results"][0]
        except (KeyError, IndexError, TypeError):
            raise MCPError(f"risposta inattesa: {str(out)[:500]}") from None
        resp = r.get("response", r)
        if not resp.get("successful", True):
            raise MCPError(f"{tool_slug}: {str(resp.get('error') or resp)[:500]}")
        return resp.get("data", resp)
