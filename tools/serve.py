"""Dev server for drafts: like `python3 -m http.server`, but tells the browser not to cache,
so an edited JS/CSS file is always picked up on a normal reload.
Usage: python3 tools/serve.py <port> <bind> <directory>"""
import functools, http.server, sys

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

port, bind, directory = int(sys.argv[1]), sys.argv[2], sys.argv[3]
http.server.ThreadingHTTPServer((bind, port), functools.partial(NoCache, directory=directory)).serve_forever()
