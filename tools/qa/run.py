#!/usr/bin/env python3
"""Runs tools/qa/run.html in headless Chrome, parts in parallel, and prints the findings.
Own server and own browser profile: it does not touch your browser or the dev server.

  python3 tools/qa/run.py                       every page, four widths, language, sound, stops
  python3 tools/qa/run.py it.html               one page (several: space between)
  python3 tools/qa/run.py --behaviour           only what moves and sounds, no widths
  python3 tools/qa/run.py --site DIR            another copy of the site
Exit code: 0 = pass, 1 = failures, 2 = the run itself broke."""
import argparse, json, os, shutil, socket, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
LIMIT = 90  # seconds; a run takes about 60

args = argparse.ArgumentParser()
args.add_argument("pages", nargs="*", default=["index.html", "graphics.html", "it.html"])
args.add_argument("--site", default=os.path.join(ROOT, "drafts/v2"))
args.add_argument("--behaviour", action="store_true", help="only language, sound, stops, tilt, scroll-fade, lab: no widths")
a = args.parse_args()

tmp = tempfile.mkdtemp()
with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
quiet = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
procs = [subprocess.Popen([sys.executable, os.path.join(ROOT, "tools/serve.py"), str(port), "127.0.0.1", a.site],
                          env={**os.environ, "QA_OUT": tmp}, **quiet)]
try:
    time.sleep(0.6)
    t0 = time.time()
    jobs = [(p, part) for p in a.pages for part in (("widths=320,375", "widths=768,1440") if not a.behaviour else ()) + ("part=behaviour",)]
    for n, (page, part) in enumerate(jobs):
        procs.append(subprocess.Popen([CHROME, "--headless=new", "--mute-audio", "--no-first-run", "--window-size=1480,1060",
            "--hide-scrollbars", # a plugged-in mouse turns on 15 px scrollbars on a Mac: every width would be 15 px less
            "--autoplay-policy=no-user-gesture-required", f"--user-data-dir={tmp}/profile{n}",
            f"http://127.0.0.1:{port}/__qa/run.html?post=p{n}&pages={page}&{part}"], **quiet))
    files = [os.path.join(tmp, f"p{n}.json") for n in range(len(jobs))]
    while time.time() - t0 < LIMIT and not all(os.path.exists(f) and os.path.getsize(f) for f in files):
        time.sleep(0.3)
    time.sleep(0.2)
    parts = [json.load(open(f)) if os.path.exists(f) else None for f in files]
finally:
    for p in reversed(procs): p.terminate()
    for p in procs: p.wait()
    shutil.rmtree(tmp, ignore_errors=True)

late = [" ".join(j) for j, r in zip(jobs, parts) if r is None]
fail = [f for r in parts if r for f in r["fail"]]
warn = [f for r in parts if r for f in r["warn"]]
navs = {str(r["info"]["navHeight"]) for r in parts if r and "navHeight" in r["info"]}
if len(navs) > 1: warn.append(dict(rule="nav-height", page="all", at=[], n=1, what=" / ".join(sorted(navs))))
print(f"{'BROKEN' if late else 'FAIL ' + str(len(fail)) if fail else 'PASS'} | {len(warn)} to look at | {time.time() - t0:.0f} s")
for p in late: print(f"BROKEN {p}: no result in {LIMIT} s")
for kind, items in (("FAIL", fail), ("WARN", warn)):
    for f in items: print(kind, f["rule"], "|", f["page"], "|", *f["at"], "|", f["what"], f"(x{f['n']})" if f["n"] > len(f["at"]) else "")
for (page, part), r in zip(jobs, parts):
    if r and page in r["info"]: print("info", page, part, f'{r["seconds"]} s', json.dumps(r["info"][page]))
sys.exit(2 if late else 1 if fail else 0)
