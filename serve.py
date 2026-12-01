"""Local helper server for the CHEM 181 Lab Hub.

Serves this folder at http://localhost:8181 so the in-browser document viewer can read
.docx/.xlsx files, including the git-ignored private/ ones (browsers block that from file://).

    python serve.py            # port 8181, opens the hub in your browser
    python serve.py 9000       # other port
"""
import http.server
import socketserver
import sys
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8181


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ".js": "text/javascript",
        ".woff2": "font/woff2",
    }

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, fmt, *args):
        print(f"[serve] {self.address_string()} {fmt % args}", flush=True)


def main():
    print(f"[1/3] root    : {ROOT}", flush=True)
    priv = ROOT / "private"
    n = len(list(priv.glob("*"))) if priv.is_dir() else 0
    print(f"[2/3] private/: {n} file(s){'' if n else '  (none found: local-only docs will show as unavailable)'}", flush=True)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}/index.html"
        print(f"[3/3] serving : {url}   (Ctrl+C to stop)", flush=True)
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[serve] stopped", flush=True)


if __name__ == "__main__":
    main()
