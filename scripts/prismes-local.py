"""Start the prepared Playground build on loopback and open Prismes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser


def main():
    root = Path(__file__).resolve().parent / "app"
    if not (root / "index.html").is_file():
        raise SystemExit("Extract the entire Prismes archive first.")
    check = "--ci" in sys.argv[1:]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 4173 if check else 0), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/?game=PRSM#playground"
        print(url, flush=True)
        if not check:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
