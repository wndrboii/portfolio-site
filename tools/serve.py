"""Dev server for drafts: like `python3 -m http.server`, but tells the browser not to cache,
so an edited JS/CSS file is always picked up on a normal reload.
Usage: python3 tools/serve.py <port> <bind> <directory>

Also serves the QA runner at /__qa/run.html (tools/qa/). A page opened with ?__qa gets tools/qa/early.js as its first
script. Only this server does that: nothing of it reaches the published site."""
import functools, http.server, io, os, sys, urllib.parse

QA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qa")

class NoCache(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean = urllib.parse.urlsplit(path).path
        if clean.startswith("/__qa/"):
            return os.path.join(QA, os.path.basename(clean))
        return super().translate_path(path)

    def send_head(self):
        url = urllib.parse.urlsplit(self.path)
        file = self.translate_path(self.path)
        if "__qa" in urllib.parse.parse_qs(url.query, keep_blank_values=True) and file.endswith(".html") and os.path.isfile(file):
            with open(file, "rb") as f:
                body = f.read().replace(b"<head>", b'<head><script src="/__qa/early.js"></script>', 1)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return io.BytesIO(body)
        return super().send_head()

    def do_POST(self):  # tools/qa/run.py collects the result this way; off unless it set QA_OUT
        out = os.environ.get("QA_OUT")
        url = urllib.parse.urlsplit(self.path)
        if not out or url.path != "/__qa/result" or not url.query.isalnum():
            return self.send_error(404)
        with open(os.path.join(out, url.query + ".json"), "wb") as f:
            f.write(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204)
        self.end_headers()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):  # errors only
        if len(args) > 1 and str(args[1])[:1] in "45":
            super().log_message(fmt, *args)

port, bind, directory = int(sys.argv[1]), sys.argv[2], sys.argv[3]
http.server.ThreadingHTTPServer((bind, port), functools.partial(NoCache, directory=directory)).serve_forever()
