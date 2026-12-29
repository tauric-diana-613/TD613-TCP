#!/usr/bin/env python3
"""
TD613 Recon Salon — Companion Localhost Cryptographic Host (V4.1)
Serves Recon_Salon_Standalone_Local_V4.1.html on 127.0.0.1 behind a styled
Operator Secret session cookie + per-session CSRF token and provides an
SSRF-guarded (no-redirect, bounded-read) /local-api/public-rpc proxy.
Zero external dependencies (Python 3.10+ stdlib only).
"""

from __future__ import annotations

import argparse
import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import signal
import socket
import sys
import threading
import time
import urllib.error
import urllib.request
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socketserver
from urllib.parse import parse_qs, urlsplit

THOMA_RELEASE_VERSION = "V4.1"  # @thoma-sync:RELEASE_VERSION
DEFAULT_STANDALONE_HTML = "Recon_Salon_Standalone_Local_V4.1.html"  # @thoma-sync:STANDALONE_DEFAULT_FILENAME
COOKIE_NAME = "td613_py_op_session"
SESSION_TTL_SEC = 4 * 60 * 60
MAX_BODY_BYTES = 4_194_304
MAX_RPC_RESPONSE_BYTES = 4 * 1024 * 1024
DEFAULT_PORT = 8765

LOGIN_HTML = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<title>TD613 Recon Salon — Private Operator Boundary</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    background:
      radial-gradient(circle at 14% 4%, rgba(90, 200, 183, 0.12), transparent 28rem),
      radial-gradient(circle at 86% 18%, rgba(218, 172, 88, 0.09), transparent 30rem),
      linear-gradient(155deg, #04090d 0%, #0b1118 52%, #050a0e 100%);
    color: #eef1f6; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    padding: 24px;
  }
  .membrane {
    position: relative; width: 100%; max-width: 500px;
    background: linear-gradient(145deg, rgba(90, 200, 183, 0.07), transparent 45%), rgba(14, 21, 31, 0.95);
    border: 1px solid rgba(218, 172, 88, 0.42); padding: 34px;
    clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.58);
  }
  .seal { float: right; color: #5ac8b7; font-size: 30px; line-height: 1; opacity: 0.78; }
  .eyebrow {
    font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase;
    color: #5ac8b7; font-weight: 700; margin: 0 0 8px; font-family: ui-monospace, Consolas, monospace;
  }
  h1 { margin: 0 0 10px; font-size: 28px; line-height: 1.15; letter-spacing: -0.03em; }
  p { margin: 0 0 16px; color: #9fb0c2; font-size: 14px; line-height: 1.55; }
  label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px; color: #d5dfec; }
  input[type="password"] {
    width: 100%; padding: 11px 12px; border-radius: 8px; border: 1px solid rgba(218, 172, 88, 0.35);
    background: rgba(7, 11, 17, 0.9); color: #fff; font-size: 14px; margin-bottom: 14px;
  }
  button {
    width: 100%; padding: 11px 14px; border-radius: 8px; border: 0; cursor: pointer;
    background: #daac58; color: #120e06; font-weight: 700; font-size: 14px;
  }
  button:hover { filter: brightness(1.06); }
  .err { color: #fca5a5; font-size: 13px; margin: 0 0 12px; font-family: ui-monospace, Consolas, monospace; }
  .note { margin-top: 16px; font-size: 12px; color: #7e8ca3; border-top: 1px solid rgba(218, 172, 88, 0.2); padding-top: 12px; }
</style>
</head>
<body>
  <main class="membrane">
    <div class="seal" aria-hidden="true">⟐</div>
    <p class="eyebrow">PRIVATE OPERATOR BOUNDARY · 127.0.0.1</p>
    <h1>Unlock Recon Salon Localhost</h1>
    <p>Strictly bound to <strong>127.0.0.1</strong> with an HttpOnly SameSite=Strict session cookie, CSRF token, and SSRF-guarded RPC proxy. Enter the Operator Secret printed in your launch terminal, loaded from <code>--secret-file</code>, or set via <code>TD613_RECON_SALON_ACCESS_SECRET</code>.</p>
    __ERROR_BLOCK__
    <form method="POST" action="/login">
      <label for="secret">Operator access secret</label>
      <input id="secret" name="secret" type="password" autocomplete="current-password" required autofocus>
      <button type="submit">Open Recon Salon</button>
    </form>
    <p class="note">For OS-process key isolation in a separate daemon without keys entering browser tab memory, use <code>npm run recon:operator-local</code>.</p>
  </main>
</body>
</html>
"""


class NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Fail-closed against HTTP 3xx SSRF redirects into private or metadata endpoints."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise urllib.error.HTTPError(req.full_url, 403, "UPSTREAM_REDIRECT_BLOCKED", headers, fp)


def _is_strict_ipv4_loopback(host: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(host)
        return isinstance(ip_obj, ipaddress.IPv4Address) and ip_obj.is_loopback
    except ValueError:
        return False


def _resolve_permitted_ips(
    raw_url: str, allow_loopback: bool = False, allow_private: bool = False
) -> tuple[bool, list[str], str]:
    try:
        parsed = urlsplit(str(raw_url or "").strip())
        port = parsed.port
    except Exception:
        return False, [], ""
    if parsed.scheme not in ("http", "https"):
        return False, [], ""
    if parsed.username or parsed.password:
        return False, [], ""
    host = (parsed.hostname or "").strip().lower().strip("[]").rstrip(".")
    if not host:
        return False, [], ""
    if allow_private:
        return True, [], host

    def _is_mapped_loopback_v6(h: str) -> bool:
        try:
            ip_o = ipaddress.ip_address(h)
            return isinstance(ip_o, ipaddress.IPv6Address) and ip_o.ipv4_mapped is not None and ip_o.ipv4_mapped.is_loopback
        except ValueError:
            return False

    is_loopback_host = (
        host in ("localhost", "::1", "0:0:0:0:0:0:0:1")
        or host.endswith(".localhost")
        or _is_strict_ipv4_loopback(host)
        or _is_mapped_loopback_v6(host)
    )
    if parsed.scheme == "http" and not (allow_loopback and is_loopback_host):
        return False, [], ""
    if host == "localhost" or host.endswith(".localhost"):
        if not allow_loopback:
            return False, [], ""
    if host.endswith(".local") or host.endswith(".internal"):
        return False, [], ""

    nat64_net = ipaddress.ip_network("64:ff9b::/96")
    nat64_local_net = ipaddress.ip_network("64:ff9b:1::/48")
    six_to_four_net = ipaddress.ip_network("2002::/16")
    discard_net = ipaddress.ip_network("100::/64")
    orchid_v1_net = ipaddress.ip_network("2001:10::/28")
    orchid_v2_net = ipaddress.ip_network("2001:20::/28")
    doc_v6_net = ipaddress.ip_network("2001:db8::/32")
    teredo_net = ipaddress.ip_network("2001::/32")
    bench_v6_net = ipaddress.ip_network("2001:2::/48")
    cgnat_net = ipaddress.ip_network("100.64.0.0/10")

    def _ip_blocked(ip_obj: ipaddress._BaseAddress) -> bool:
        if isinstance(ip_obj, ipaddress.IPv6Address):
            if ip_obj.ipv4_mapped is not None:
                return _ip_blocked(ip_obj.ipv4_mapped)
            packed = ip_obj.packed
            # ::w.x.y.z (IPv4-compatible) and ::ffff:0:w.x.y.z (RFC 2765 IPv4-translated)
            if packed[:12] == b"\x00" * 12 and int(ip_obj) > 1:
                return _ip_blocked(ipaddress.IPv4Address(packed[12:16]))
            if packed[:12] == (b"\x00" * 8 + b"\xff\xff\x00\x00"):
                return _ip_blocked(ipaddress.IPv4Address(packed[12:16]))
            if ip_obj in six_to_four_net:
                return _ip_blocked(ipaddress.IPv4Address(packed[2:6]))
            if (
                ip_obj in nat64_net
                or ip_obj in nat64_local_net
                or ip_obj in discard_net
                or ip_obj in orchid_v1_net
                or ip_obj in orchid_v2_net
                or ip_obj in doc_v6_net
                or ip_obj in teredo_net
                or ip_obj in bench_v6_net
                or ip_obj.is_site_local
            ):
                return True
        if isinstance(ip_obj, ipaddress.IPv4Address) and ip_obj in cgnat_net:
            return True
        if ip_obj.is_loopback:
            return not bool(allow_loopback)
        if ip_obj.is_private or ip_obj.is_link_local or ip_obj.is_multicast or ip_obj.is_reserved or ip_obj.is_unspecified:
            return True
        return False

    try:
        ip_literal = ipaddress.ip_address(host)
        if _ip_blocked(ip_literal):
            return False, [], ""
        return True, [str(ip_literal)], host
    except ValueError:
        pass

    target_port = port if port is not None else (443 if parsed.scheme == "https" else 80)
    try:
        infos = socket.getaddrinfo(host, target_port, type=socket.SOCK_STREAM)
    except socket.gaierror:
        return False, [], ""
    if not infos:
        return False, [], ""
    pinned: list[str] = []
    for info in infos:
        addr_str = info[4][0].split("%", 1)[0]
        try:
            ip_obj = ipaddress.ip_address(addr_str)
            if _ip_blocked(ip_obj):
                return False, [], ""
            if addr_str not in pinned:
                pinned.append(addr_str)
        except ValueError:
            return False, [], ""
    return True, pinned, host


def is_permitted_public_rpc_url(raw_url: str, allow_loopback: bool = False, allow_private: bool = False) -> bool:
    ok, _, _ = _resolve_permitted_ips(raw_url, allow_loopback=allow_loopback, allow_private=allow_private)
    return ok


def make_handler(html_bytes: bytes, secret_hash: bytes, salt: bytes, allow_loopback_rpc: bool = False, allow_private_rpc: bool = False):
    sessions: dict[str, dict[str, object]] = {}
    failures: list[float] = []
    state_lock = threading.Lock()
    opener = urllib.request.build_opener(NoRedirectHandler())

    def _extract_session_cookie(raw_cookie: str) -> str | None:
        if not raw_cookie:
            return None
        jar = cookies.SimpleCookie()
        try:
            jar.load(raw_cookie)
            morsel = jar.get(COOKIE_NAME)
            if morsel:
                return morsel.value
        except Exception:
            pass
        for part in raw_cookie.split(";"):
            k, sep, v = part.strip().partition("=")
            if sep and k.strip() == COOKIE_NAME:
                return v.strip()
        return None

    def current_session(req_headers) -> tuple[str, dict[str, object]] | tuple[None, None]:
        sid = _extract_session_cookie(req_headers.get("Cookie", ""))
        if not sid:
            return None, None
        with state_lock:
            rec = sessions.get(sid)
            if rec is None:
                return None, None
            if time.time() >= float(rec["expires_at"]):
                sessions.pop(sid, None)
                return None, None
            return sid, dict(rec)

    class ReconLocalHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        timeout = 30

        def setup(self) -> None:
            super().setup()
            try:
                self.connection.settimeout(30.0)
            except Exception:
                pass

        def log_message(self, format: str, *args) -> None:
            pass

        def send_payload(self, status: int, body: bytes | dict, content_type: str = "application/json; charset=utf-8", extra_headers: dict[str, str] | None = None) -> None:
            raw = json.dumps(body).encode("utf-8") if isinstance(body, dict) else body
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store, max-age=0")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "same-origin")
            if extra_headers:
                for k, v in extra_headers.items():
                    self.send_header(k, v)
            self.end_headers()
            self.wfile.write(raw)

        def is_valid_loopback(self, allow_null_login_origin: bool = False) -> bool:
            host = (self.headers.get("Host") or "").strip().lower()
            origin = (self.headers.get("Origin") or "").strip().lower()
            port = self.server.server_port
            expected_origins = (f"http://127.0.0.1:{port}", f"http://localhost:{port}")
            if host not in (f"127.0.0.1:{port}", f"localhost:{port}"):
                return False
            fetch_site = (self.headers.get("Sec-Fetch-Site") or "").strip().lower()
            if fetch_site and fetch_site not in ("same-origin", "none"):
                return False
            if origin:
                if origin == "null" and allow_null_login_origin and fetch_site in ("same-origin", "none", ""):
                    pass
                elif origin not in expected_origins:
                    return False
            referer = (self.headers.get("Referer") or "").strip()
            if referer:
                try:
                    ref = urlsplit(referer)
                    ref_port = f":{ref.port}" if ref.port else ""
                    ref_origin = f"{ref.scheme.lower()}://{(ref.hostname or '').lower()}{ref_port}"
                    if ref.username or ref.password or ref_origin not in expected_origins:
                        return False
                except Exception:
                    return False
            return True

        def do_GET(self) -> None:
            if not self.is_valid_loopback():
                self.send_payload(403, {"ok": False, "error_code": "LOOPBACK_ORIGIN_OR_HOST_REJECTED"})
                return
            path = urlsplit(self.path).path
            sid, rec = current_session(self.headers)
            if path == "/local-api/status":
                self.send_payload(200, {
                    "ok": True,
                    "local_operator_bridge": True,
                    "bridge_kind": "LOCAL_PYTHON_HOST",
                    "rpc_proxy_available": True,
                    "loopback_only": True,
                    "authenticated": bool(sid),
                    "role": "LOCAL_PYTHON_OPERATOR" if sid else None,
                    "csrf_token": str(rec["csrf_token"]) if rec else None,
                    "daemon_transport": "IN_PAGE_MEMORY",
                })
                return
            if path == "/api/khonapolit":
                self.send_payload(200, {
                    "ok": True,
                    "execution_boundary": "PUBLIC_UNAUTHENTICATED",
                    "session": {"authenticated": False},
                    "receipt": {"receipt_digest": "local-python-host-loopback"},
                })
                return
            if path in ("/", "/index.html", "/wild-field/recon-salon", "/wild-field/recon-salon/"):
                if not sid:
                    page = LOGIN_HTML.replace("__ERROR_BLOCK__", "").encode("utf-8")
                    self.send_payload(200, page, "text/html; charset=utf-8")
                    return
                self.send_payload(200, html_bytes, "text/html; charset=utf-8")
                return
            self.send_payload(404, {"ok": False, "error_code": "NOT_FOUND"})

        def do_POST(self) -> None:
            path = urlsplit(self.path).path
            if not self.is_valid_loopback(allow_null_login_origin=(path == "/login")):
                self.send_payload(403, {"ok": False, "error_code": "LOOPBACK_ORIGIN_OR_HOST_REJECTED"})
                return
            if self.headers.get("Transfer-Encoding"):
                self.close_connection = True
                self.send_payload(400, {"ok": False, "error_code": "CHUNKED_TRANSFER_UNSUPPORTED"}, extra_headers={"Connection": "close"})
                return
            cl_values = self.headers.get_all("Content-Length") or []
            if len(set(v.strip() for v in cl_values)) > 1:
                self.close_connection = True
                self.send_payload(400, {"ok": False, "error_code": "CONFLICTING_CONTENT_LENGTH"}, extra_headers={"Connection": "close"})
                return
            try:
                length = int(cl_values[0] if cl_values else 0)
            except ValueError:
                self.send_payload(400, {"ok": False, "error_code": "INVALID_CONTENT_LENGTH"})
                return
            if length > MAX_BODY_BYTES or length < 0:
                self.close_connection = True
                self.send_payload(413, {"ok": False, "error_code": "BODY_TOO_LARGE"}, extra_headers={"Connection": "close"})
                return
            body = self.rfile.read(length) if length else b""

            if path == "/api/khonapolit":
                self.send_payload(200, {
                    "ok": True,
                    "execution_boundary": "PUBLIC_UNAUTHENTICATED",
                    "session": {"authenticated": False},
                    "receipt": {"receipt_digest": "local-python-host-loopback"},
                })
                return

            if path == "/login":
                now = time.monotonic()
                with state_lock:
                    failures[:] = [t for t in failures if now - t < 60.0]
                    too_many = len(failures) >= 5
                if too_many:
                    page = LOGIN_HTML.replace("__ERROR_BLOCK__", '<p class="err">Too many failed attempts. Wait 60 seconds.</p>').encode("utf-8")
                    self.send_payload(429, page, "text/html; charset=utf-8")
                    return
                secret_val = parse_qs(body.decode("utf-8", errors="ignore")).get("secret", [""])[0].strip()
                actual = hashlib.scrypt(secret_val.encode("utf-8"), salt=salt, n=16384, r=8, p=1)
                if not hmac.compare_digest(actual, secret_hash):
                    with state_lock:
                        failures.append(now)
                    page = LOGIN_HTML.replace("__ERROR_BLOCK__", '<p class="err">Invalid Operator Secret.</p>').encode("utf-8")
                    self.send_payload(401, page, "text/html; charset=utf-8")
                    return
                sid = secrets.token_urlsafe(32)
                csrf_token = f"pycsrf_{secrets.token_urlsafe(24)}"
                with state_lock:
                    sessions.clear()
                    sessions[sid] = {"expires_at": time.time() + SESSION_TTL_SEC, "csrf_token": csrf_token}
                cookie = f"{COOKIE_NAME}={sid}; HttpOnly; SameSite=Strict; Path=/"
                self.send_response(303)
                self.send_header("Location", "/")
                self.send_header("Set-Cookie", cookie)
                self.send_header("Content-Length", "0")
                self.send_header("Referrer-Policy", "same-origin")
                self.send_header("Cache-Control", "no-store, max-age=0")
                self.end_headers()
                return

            sid, rec = current_session(self.headers)
            if path == "/local-api/auth/logout":
                if sid and rec:
                    csrf = (self.headers.get("X-TD613-Local-CSRF") or "").strip()
                    if not hmac.compare_digest(csrf, str(rec["csrf_token"])):
                        self.send_payload(403, {"ok": False, "error_code": "CSRF_TOKEN_MISMATCH"})
                        return
                    with state_lock:
                        sessions.pop(sid, None)
                clear = f"{COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
                self.send_payload(200, {"ok": True, "authenticated": False}, extra_headers={"Set-Cookie": clear})
                return

            if not sid or not rec:
                self.send_payload(401, {"ok": False, "error_code": "OPERATOR_AUTHENTICATION_REQUIRED"})
                return

            csrf = (self.headers.get("X-TD613-Local-CSRF") or "").strip()
            if not hmac.compare_digest(csrf, str(rec["csrf_token"])):
                self.send_payload(403, {"ok": False, "error_code": "CSRF_TOKEN_MISMATCH"})
                return

            if path == "/local-api/diagnostics/connection-mode":
                self.send_payload(200, {
                    "ok": True,
                    "data": {
                        "schema": "td613.hma.connection-mode-diagnostics/v1",
                        "runtime_mode": "LOCAL_PYTHON_HOST",
                        "connection_plane": "LOOPBACK_PROXY_BRIDGE",
                        "allow_loopback_rpc": bool(allow_loopback_rpc),
                        "allow_private_rpc": bool(allow_private_rpc),
                        "virtual_state_override_supported": True,
                        "zero_echo_ingress_classifier_active": True,
                    },
                })
                return

            if path == "/local-api/public-rpc":
                try:
                    payload = json.loads((body.decode("utf-8") if body else "") or "{}")
                except Exception:
                    self.send_payload(400, {"ok": False, "error_code": "INVALID_JSON_BODY"})
                    return
                if not isinstance(payload, dict):
                    self.send_payload(400, {"ok": False, "error_code": "INVALID_JSON_BODY"})
                    return
                try:
                    target = str(payload.get("url") or "").strip()
                    permitted, pinned_ips, resolved_host = _resolve_permitted_ips(
                        target, allow_loopback=allow_loopback_rpc, allow_private=allow_private_rpc
                    )
                    if not permitted:
                        self.send_payload(403, {"ok": False, "error_code": "PUBLIC_RPC_URL_REJECTED"})
                        return
                    method = str(
                        payload.get("http_method")
                        or payload.get("method")
                        or ("POST" if (bool(payload.get("rpc_method")) or payload.get("payload") is not None or payload.get("body") is not None) else "GET")
                    ).upper()
                    if method not in ("GET", "POST"):
                        self.send_payload(400, {"ok": False, "error_code": "UNSUPPORTED_PROXY_METHOD"})
                        return
                    data_bytes = None
                    if method == "POST":
                        if isinstance(payload.get("body"), str):
                            data_bytes = payload["body"].encode("utf-8")
                        elif isinstance(payload.get("body"), (dict, list)):
                            data_bytes = json.dumps(payload["body"]).encode("utf-8")
                        elif payload.get("payload") is not None:
                            raw_payload = payload["payload"]
                            data_bytes = raw_payload.encode("utf-8") if isinstance(raw_payload, str) else json.dumps(raw_payload).encode("utf-8")
                        elif payload.get("rpc_method"):
                            rpc_obj = {
                                "jsonrpc": "2.0",
                                "id": payload.get("id", 1),
                                "method": str(payload.get("rpc_method") or ""),
                                "params": payload.get("params") if isinstance(payload.get("params"), list) else [],
                            }
                            data_bytes = json.dumps(rpc_obj).encode("utf-8")
                        else:
                            data_bytes = b"{}"
                    req_headers = {"Accept": "application/json", "User-Agent": f"TD613-Recon-Salon-LocalHost/{THOMA_RELEASE_VERSION}"}
                    if method == "POST":
                        req_headers["Content-Type"] = "application/json"
                    raw_hdrs = payload.get("headers")
                    if isinstance(raw_hdrs, dict):
                        allowed_proxy_headers = {
                            "x-flashbots-signature": "X-Flashbots-Signature",
                            "grpc-metadata-macaroon": "Grpc-Metadata-macaroon",
                            "x-api-key": "X-Api-Key",
                            "authorization": "Authorization",
                        }
                        for hk, hv in raw_hdrs.items():
                            canon = allowed_proxy_headers.get(str(hk or "").strip().lower())
                            if not canon or not isinstance(hv, str):
                                continue
                            clean_v = hv.strip()
                            if not clean_v or len(clean_v) > 8192 or "\r" in clean_v or "\n" in clean_v or "\x00" in clean_v:
                                continue
                            req_headers[canon] = clean_v
                    req = urllib.request.Request(
                        target,
                        data=data_bytes,
                        method=method,
                        headers=req_headers,
                    )
                    # Pin validated DNS address on strict-mode connections to mitigate TOCTOU DNS rebinding
                    if not allow_private_rpc and pinned_ips and resolved_host and sys.version_info >= (3, 10):
                        pinned_ip = pinned_ips[0]
                        orig_getaddrinfo = socket.getaddrinfo
                        req_parsed = urlsplit(target)
                        req_port = req_parsed.port if req_parsed.port is not None else (443 if req_parsed.scheme == "https" else 80)
                        af = socket.AF_INET6 if ":" in pinned_ip else socket.AF_INET

                        def _pinned_open():
                            with state_lock:
                                pass
                            socket.getaddrinfo = lambda h, p, *a, **kw: (
                                [(af, socket.SOCK_STREAM, socket.IPPROTO_TCP, "", (pinned_ip, int(p or req_port)) + ((0, 0) if af == socket.AF_INET6 else ()))]
                                if str(h or "").strip().lower().strip("[]").rstrip(".") == resolved_host
                                else orig_getaddrinfo(h, p, *a, **kw)
                            )
                            try:
                                return opener.open(req, timeout=25)
                            finally:
                                socket.getaddrinfo = orig_getaddrinfo

                        cm = _pinned_open()
                    else:
                        cm = opener.open(req, timeout=25)
                    with cm as resp:
                        upstream = resp.read(MAX_RPC_RESPONSE_BYTES + 1)
                        if len(upstream) > MAX_RPC_RESPONSE_BYTES:
                            self.send_payload(502, {"ok": False, "error_code": "UPSTREAM_RESPONSE_TOO_LARGE"})
                            return
                        self.send_payload(resp.status, upstream, "application/json; charset=utf-8")
                        return
                except urllib.error.HTTPError as err:
                    if err.msg == "UPSTREAM_REDIRECT_BLOCKED":
                        self.send_payload(403, {"ok": False, "error_code": "UPSTREAM_REDIRECT_BLOCKED"})
                        return
                    try:
                        err_raw = err.read(65536)
                        err_parsed = json.loads(err_raw.decode("utf-8")) if err_raw else None
                        if isinstance(err_parsed, (dict, list)):
                            self.send_payload(err.code, json.dumps(err_parsed).encode("utf-8"), "application/json; charset=utf-8")
                            return
                    except Exception:
                        pass
                    self.send_payload(err.code, {"ok": False, "error_code": "UPSTREAM_HTTP_ERROR", "status": err.code})
                    return
                except Exception:
                    self.send_payload(502, {"ok": False, "error_code": "UPSTREAM_CONNECTION_FAILED"})
                    return

            self.send_payload(404, {"ok": False, "error_code": "UNKNOWN_LOCAL_API_ROUTE"})

    return ReconLocalHandler


def main() -> int:
    raw_env_port = os.environ.get("TD613_RECON_LOCAL_PORT", "").strip()
    default_port = DEFAULT_PORT
    if raw_env_port:
        try:
            default_port = int(raw_env_port)
        except ValueError:
            print(
                f"[TD613] Invalid TD613_RECON_LOCAL_PORT value ({raw_env_port!r}). Expected integer 0..65535 (or omit to use {DEFAULT_PORT}).",
                file=sys.stderr,
            )
            return 2

    parser = argparse.ArgumentParser(description=f"TD613 Recon Salon Local Python Operator Host ({THOMA_RELEASE_VERSION})")
    parser.add_argument("--port", type=int, default=default_port, help=f"Loopback TCP port (0..65535, default {DEFAULT_PORT})")
    parser.add_argument("--html", type=str, default=DEFAULT_STANDALONE_HTML, help=f"Path to {DEFAULT_STANDALONE_HTML}")
    parser.add_argument("--secret-file", type=str, default=os.environ.get("TD613_RECON_SALON_LOCAL_GATE_SECRET_FILE", ""), help="Optional off-GitHub key file (e.g. TD613_RECON_SALON_LOCAL_GATE_KEY.txt)")
    parser.add_argument("--allow-loopback-rpc", action="store_true", default=(os.environ.get("TD613_ALLOW_LOOPBACK_RPC") == "1"), help="Permit local loopback RPC targets (e.g. Anvil/Hardhat 127.0.0.1:8545)")
    parser.add_argument("--allow-private-rpc", action="store_true", default=(os.environ.get("TD613_ALLOW_PRIVATE_RPC") == "1"), help="Permit private LAN, .local, .internal, and metadata RPC targets for explicit lab research")
    args = parser.parse_args()

    if args.port < 0 or args.port > 65535:
        print(
            f"[TD613] Invalid --port {args.port}. Port must be between 0 and 65535 (example: --port 8765).",
            file=sys.stderr,
        )
        return 2

    html_path = Path(args.html)
    if not html_path.is_file():
        alt = Path(__file__).with_name(DEFAULT_STANDALONE_HTML)
        if args.html == DEFAULT_STANDALONE_HTML and alt.is_file():
            html_path = alt
        else:
            print(
                f"[TD613] Companion HTML not found: {html_path}\n"
                f"        Place {DEFAULT_STANDALONE_HTML} next to this script or pass --html <path-to-{DEFAULT_STANDALONE_HTML}>.",
                file=sys.stderr,
            )
            return 1

    try:
        html_bytes = html_path.read_bytes()
    except OSError as exc:
        print(f"[TD613] Failed to read companion HTML ({html_path}): {exc}", file=sys.stderr)
        return 1

    def _parse_secret_file(raw_path: str) -> str:
        p = Path(raw_path).expanduser()
        if not p.is_file():
            raise FileNotFoundError(str(p))
        for raw_line in p.read_text(encoding="utf-8-sig").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            for prefix in ("OPERATOR_GATE_SECRET=", "TD613_RECON_SALON_LOCAL_GATE_SECRET=", "TD613_RECON_SALON_ACCESS_SECRET="):
                if line.startswith(prefix):
                    return line[len(prefix):].strip().strip('"').strip("'")
            return line
        return ""

    configured_secret = os.environ.get("TD613_RECON_SALON_ACCESS_SECRET", "").strip()
    secret_source = "TD613_RECON_SALON_ACCESS_SECRET" if configured_secret else ""
    if not configured_secret and args.secret_file:
        try:
            configured_secret = _parse_secret_file(args.secret_file)
            secret_source = f"--secret-file ({Path(args.secret_file).name})"
        except OSError as exc:
            print(f"[TD613] Failed to read --secret-file: {exc}", file=sys.stderr)
            return 2
    ephemeral = not configured_secret
    secret_plain = configured_secret or f"td613_py_{secrets.token_urlsafe(24)}"
    salt = secrets.token_bytes(16)
    secret_hash = hashlib.scrypt(secret_plain.encode("utf-8"), salt=salt, n=16384, r=8, p=1)

    handler_cls = make_handler(
        html_bytes,
        secret_hash,
        salt,
        allow_loopback_rpc=bool(args.allow_loopback_rpc),
        allow_private_rpc=bool(args.allow_private_rpc),
    )
    class ExclusiveThreadingHTTPServer(ThreadingHTTPServer):
        # On Windows, SO_REUSEADDR (allow_reuse_address=True) permits a second process to silently
        # bind an already-occupied port instead of raising WinError 10048 (EADDRINUSE).
        # Setting allow_reuse_address=False + SO_EXCLUSIVEADDRUSE on win32 enforces strict occupied-port detection (RPB-2).
        allow_reuse_address = (sys.platform != "win32")

        def server_bind(self):
            if sys.platform == "win32" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
                self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            # Bypass HTTPServer.server_bind()'s blocking socket.getfqdn() reverse-DNS lookup (causes 10-30s startup stalls on macOS)
            socketserver.TCPServer.server_bind(self)
            host, port = self.server_address[:2]
            self.server_name = str(host or "127.0.0.1")
            self.server_port = int(port)

    try:
        server = ExclusiveThreadingHTTPServer(("127.0.0.1", args.port), handler_cls)
    except OSError as exc:
        print(
            f"[TD613] Unable to bind 127.0.0.1:{args.port} ({exc.strerror or exc}).\n"
            f"        The port may already be occupied or restricted. Retry with another port, e.g. --port {DEFAULT_PORT + 1}.",
            file=sys.stderr,
        )
        return 3

    def _handle_stop_signal(_signum, _frame):
        threading.Thread(target=server.shutdown, daemon=True).start()

    if hasattr(signal, "SIGTERM"):
        try:
            signal.signal(signal.SIGTERM, _handle_stop_signal)
        except Exception:
            pass

    print("", flush=True)
    print("=" * 70, flush=True)
    print(f" TD613 Recon Salon — Companion Localhost Python Host ({THOMA_RELEASE_VERSION})", flush=True)
    print("=" * 70, flush=True)
    print(f" URL            : http://127.0.0.1:{server.server_port}/", flush=True)
    print(f" Serving HTML   : {html_path.resolve()}", flush=True)
    if ephemeral:
        print(f" Operator Secret: {secret_plain}", flush=True)
    else:
        print(f" Operator Secret: Loaded from {secret_source}", flush=True)
    print("=" * 70, flush=True)
    print(" Press Ctrl+C to shut down cleanly.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[TD613] Shutting down Python Local Host.", flush=True)
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
