#!/usr/bin/env python3
"""The real Safari engine on this Mac: while the page scrolls, does anything stick half-faded? (Brief #86)
Builds fades.swift into a temporary folder, opens a window for some 7 s per place, one at a time. Leave the mouse alone.

  python3 tools/safari-probe/check.py [--site DIR]     about 30 s. Exit code: 0 pass, 1 failures, 2 the run itself broke."""
import argparse, os, re, shutil, socket, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
PLACES = [("graphics.html", ".deck", "deck-cap", "Steam captions"), ("graphics.html", ".eds", "ed-media,ed-text", "Branding"), ("it.html", "#sorting", "class='lab", "IT Lab")]
STUCK = 6  # frames (0.1 s): a longer stop is seen
args = argparse.ArgumentParser(); args.add_argument("--site", default=os.path.join(ROOT, "drafts/v2")); a = args.parse_args()
tmp = tempfile.mkdtemp(); code = 0
with socket.socket() as s: s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
server = subprocess.Popen([sys.executable, os.path.join(ROOT, "tools/serve.py"), str(port), "127.0.0.1", a.site], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    build = subprocess.run(["swiftc", "-swift-version", "5", "-O", os.path.join(HERE, "fades.swift"), "-o", f"{tmp}/fades"], capture_output=True, text=True)
    if build.returncode: print("BROKEN safari: fades.swift does not build\n" + build.stderr[-600:]); sys.exit(2)
    for page, start, names, label in PLACES:
        try: out = subprocess.run([f"{tmp}/fades", f"http://127.0.0.1:{port}/{page}", start, names, "900", "4"], capture_output=True, text=True, timeout=25).stdout
        except subprocess.TimeoutExpired: out = "no answer in 25 s"
        m = re.search(r"RESULT (\d+) layers faded \| froze (\d+) \(longest (\d+) frames\) \| jumped (\d+)", out)
        if not m or "proves nothing" in out: print(f"BROKEN safari | {label}: {out.strip()[-300:]}"); code = 2; continue
        n, froze, longest, jumped = map(int, m.groups()); bad = longest > STUCK or jumped
        print(f"{'FAIL' if bad else 'PASS'} safari | {label}: {n} layers faded, longest stop {longest} frames, {jumped} jumps")
        if bad: code = max(code, 1)
finally: server.terminate(); server.wait(); shutil.rmtree(tmp, ignore_errors=True)
sys.exit(code)
