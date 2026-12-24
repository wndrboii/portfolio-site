#!/usr/bin/env python3
"""Headless Chrome as a phone, two parts side by side:
  touch  a real finger on the works. Touches go in the way a touch screen sends them, so the browser itself decides what
         is a scroll and what belongs to the work. Page events made by a script cannot test that.
  load   the whole page scrolled on a slow mobile network (4 Mbit/s, 150 ms): is every picture there before it is seen?

  python3 tools/qa/phone.py [touch|load] [--site DIR]     about 30 s. Exit code: 0 pass, 1 failures, 2 the run itself broke."""
import argparse, json, os, shutil, socket, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
args = argparse.ArgumentParser(); args.add_argument("part", nargs="?", choices=["touch", "load"]); args.add_argument("--site", default=os.path.join(ROOT, "drafts/v2")); a = args.parse_args()
if not a.part: sys.exit(max(p.wait() for p in [subprocess.Popen([sys.executable, __file__, part, "--site", a.site]) for part in ("touch", "load")]))
tmp = tempfile.mkdtemp()
with socket.socket() as s: s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
quiet = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
server = subprocess.Popen([sys.executable, os.path.join(ROOT, "tools/serve.py"), str(port), "127.0.0.1", a.site], **quiet)

# DevTools over a pipe (fd 3 in, 4 out): needs nothing but Python
to_r, to_w = os.pipe(); from_r, from_w = os.pipe()
def wire():  # 3 and 4 may themselves be among the four: move them out of the way first
    r, w = os.dup(to_r), os.dup(from_w)
    while r in (3, 4): r = os.dup(r)
    while w in (3, 4): w = os.dup(w)
    os.dup2(r, 3); os.dup2(w, 4)
chrome = subprocess.Popen([CHROME, "--headless=new", "--mute-audio", "--no-first-run", "--remote-debugging-pipe", f"--user-data-dir={tmp}/p", "about:blank"],
                          preexec_fn=wire, close_fds=False, **quiet)
os.close(to_r); os.close(from_w)
buf, n, session = b"", 0, None
def cdp(method, **params):
    global buf, n
    n += 1; me = n; msg = dict(id=me, method=method, params=params)
    if session: msg["sessionId"] = session
    os.write(to_w, json.dumps(msg).encode() + b"\0")
    while True:
        while b"\0" not in buf:
            chunk = os.read(from_r, 1 << 16)
            if not chunk: raise RuntimeError("the browser closed")
            buf += chunk
        raw, buf = buf.split(b"\0", 1); m = json.loads(raw)
        if m.get("id") == me:
            if "error" in m: raise RuntimeError(m["error"])
            return m["result"]
def js(code):
    r = cdp("Runtime.evaluate", expression=code, returnByValue=True, awaitPromise=True)
    if "exceptionDetails" in r: raise RuntimeError(r["exceptionDetails"]["exception"].get("description"))
    return r["result"].get("value")
def finger(kind, x=0, y=0): cdp("Input.dispatchTouchEvent", type=kind, touchPoints=[] if kind == "touchEnd" else [dict(x=x, y=y)])

fails = []
def check(ok, what):
    if not ok: fails.append(what)
READ = """(() => { const f = window.F, v = (n) => parseFloat(f.style.getPropertyValue(n)) || 0;
  return { ry: v('--ry'), rx: v('--rx'), go: v('--go'), live: f.classList.contains('live'), lights: f.querySelectorAll(':scope > i').length, y: Math.round(scrollY) } })()"""
def until(ok):  # a busy computer animates slower: up to 2.5 s
    for _ in range(25):
        time.sleep(0.1); v = js(READ)
        if ok(v): break
    return v
def swipe(x0, y0, x1, y1, ms=250, steps=12):
    finger("touchStart", x0, y0)
    for i in range(1, steps + 1): time.sleep(ms / steps / 1000); finger("touchMove", x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps)

def touch():
    for sel in (".deck-card .frame", ".sp-media .frame", ".ed-media .frame"):
        box = js(f"""(async () => {{ window.F = document.querySelector('{sel}'); F.scrollIntoView({{ block: 'center', behavior: 'instant' }}); await new Promise(r => setTimeout(r, 1300));
          const r = F.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }})()""")
        x, y, w, h = box; L, R, M = x + w * .2, x + w * .8, y + h / 2; T, B = y + h * .15, y + h * .85
        rest = js(READ); check(not rest["live"] and not rest["lights"], f"{sel}: an untouched work keeps a layer")
        # Held at the right, then led to the left, then up: the work follows and the page stands
        finger("touchStart", R, M); held = until(lambda v: v["ry"] > 2); check(held["ry"] > 2, f"{sel}: held at the right, turns by {held['ry']}")
        check(js("!F.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))"), f"{sel}: a held picture opens the menu of the browser (Android)")
        for i in range(12): finger("touchMove", R + (L - R) * (i + 1) / 12, M); time.sleep(0.016)
        led = until(lambda v: v["ry"] < -2); check(led["ry"] < -2, f"{sel}: led to the left, turns by {led['ry']}")
        for i in range(12): finger("touchMove", L, M + (T - M) * (i + 1) / 12); time.sleep(0.016)
        up = until(lambda v: v["rx"] > 1); check(up["rx"] > 1, f"{sel}: led up after sideways, turns by {up['rx']}"); check(up["y"] == rest["y"], f"{sel}: the page scrolled by {up['y'] - rest['y']} under a led work")
        finger("touchEnd"); off = until(lambda v: not v["live"]); check(not off["live"] and not off["lights"] and off["ry"] == 0, f"{sel}: does not come to rest: {off}")
        # A quick swipe up: the page scrolls, the work does not stir
        js("window.MAX = 0; window.W = setInterval(() => { MAX = Math.max(MAX, Math.abs(parseFloat(F.style.getPropertyValue('--ry')) || 0) + Math.abs(parseFloat(F.style.getPropertyValue('--rx')) || 0)) }, 8); 0")
        swipe(R, B, R - 4, B - 160); finger("touchEnd"); time.sleep(0.5); s1 = js(READ); most = js("clearInterval(W), MAX")
        check(s1["y"] - rest["y"] > 80, f"{sel}: a swipe up scrolls only {s1['y'] - rest['y']} px"); check(most < 0.3, f"{sel}: turns by {most:.1f} during a scroll")
        # The finger rests for a moment, then goes up: still a scroll, a work must not hold the page
        x, y, w, h = js("F.scrollIntoView({ block: 'center', behavior: 'instant' }), new Promise(r => setTimeout(() => { const b = F.getBoundingClientRect(); r([b.left, b.top, b.width, b.height]) }, 400))"); y0 = js("Math.round(scrollY)")
        finger("touchStart", x + w * .8, y + h * .85); time.sleep(0.25)
        for i in range(12): finger("touchMove", x + w * .8, y + h * .85 - 160 * (i + 1) / 12); time.sleep(0.016)
        finger("touchEnd"); time.sleep(0.4); s2 = js(READ); check(s2["y"] - y0 > 80, f"{sel}: after a short rest the page scrolls only {s2['y'] - y0} px")
        # A tap: a nod, then rest
        x, y, w, h = js("F.scrollIntoView({ block: 'center', behavior: 'instant' }), new Promise(r => setTimeout(() => { const b = F.getBoundingClientRect(); r([b.left, b.top, b.width, b.height]) }, 400))")
        finger("touchStart", x + w * .85, y + h / 2); time.sleep(0.04); finger("touchEnd"); nod = max((js(READ) for _ in range(20) if not time.sleep(0.02)), key=lambda v: v["ry"]); off = until(lambda v: not v["live"])
        check(nod["ry"] > 0.5, f"{sel}: a tap turns it by {nod['ry']}"); check(not off["live"], f"{sel}: stays awake after a tap")
    # A tablet with the pinned 3D stage: a tap on the folded neighbour opens it
    cdp("Emulation.setDeviceMetricsOverride", width=1024, height=768, deviceScaleFactor=2, mobile=True); time.sleep(0.6)
    x, y = js("""new Promise((done) => { const el = document.querySelector('.spreads'); scrollTo({ top: el.getBoundingClientRect().top + scrollY + 5, behavior: 'instant' });
      setTimeout(() => { const r = document.querySelectorAll('.spread')[1].querySelector('.sp-fold').getBoundingClientRect(); done([r.left + r.width / 2, (r.top + Math.min(r.bottom, innerHeight)) / 2]) }, 900) })""")
    finger("touchStart", x, y); time.sleep(0.04); finger("touchEnd")
    for _ in range(30):
        time.sleep(0.1); second = js("document.querySelectorAll('.spread')[1].querySelector('.sp-fold').classList.contains('open')")
        if second: break
    check(second, "tablet: a tap on the folded neighbour does not open it")
    check(js("document.documentElement.scrollWidth <= innerWidth"), "sideways scroll")
def load():  # 1100 px a second: a visitor who leafs through without stopping
    seen = js("""new Promise((done) => { const L = [...document.querySelectorAll('.frame > img')].map((i) => ({ i })), t0 = performance.now(), end = document.documentElement.scrollHeight - innerHeight;
      const f = (t) => { const y = (t - t0) * 1.1; scrollTo({ top: y, behavior: 'instant' });
        for (const o of L) { const r = o.i.getBoundingClientRect(); if (!o.v && r.top < innerHeight && r.bottom > 0) o.v = t; if (!o.c && o.i.complete && o.i.naturalWidth) o.c = t; }
        if (y < end + 1500) requestAnimationFrame(f); else done(L.map((o) => [o.i.currentSrc.split('/').pop() || o.i.src.split('/').pop(), o.c ? Math.round(o.c - o.v) : 99999])); };
      requestAnimationFrame(f); })""")
    kb = js("(() => { const k = { mp4: 0, other: 0 }; performance.getEntriesByType('resource').forEach((r) => { k[/mp4/.test(r.name) ? 'mp4' : 'other'] += r.transferSize / 1000 }); return `${Math.round(k.mp4)} video, ${Math.round(k.other)} the rest` })()")
    late = [(k, ms) for k, ms in seen if ms > 100]
    for k, ms in late: check(False, f"{k}: seen {'and never loaded' if ms > 90000 else f'{ms} ms before it is there'}")
    print(f"info load | KB: {kb} | ready before seen, ms:", " ".join(f"{k.split('.')[0]} {-ms}" for k, ms in seen))

code = 2
try:
    time.sleep(0.6); t0 = time.time()
    target = [t for t in cdp("Target.getTargets")["targetInfos"] if t["type"] == "page"][0]["targetId"]
    session = cdp("Target.attachToTarget", targetId=target, flatten=True)["sessionId"]
    cdp("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=3, mobile=True)
    cdp("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
    cdp("Emulation.setEmulatedMedia", features=[dict(name="hover", value="none"), dict(name="pointer", value="coarse")])
    cdp("Page.enable")
    if a.part == "load": cdp("Network.enable"); cdp("Network.emulateNetworkConditions", offline=False, latency=150, downloadThroughput=500_000, uploadThroughput=200_000)
    cdp("Page.navigate", url=f"http://127.0.0.1:{port}/graphics.html"); time.sleep(2.0)
    if js("matchMedia('(hover: hover)').matches"): raise RuntimeError("the page does not see a touch screen")
    (touch if a.part == "touch" else load)()
    code = 1 if fails else 0
    print(f"{'FAIL ' + str(len(fails)) if fails else 'PASS'} {a.part} | {time.time() - t0:.0f} s"); [print(f"FAIL {a.part} |", f) for f in fails]
except Exception as e: print(f"BROKEN {a.part}:", e)
finally:
    chrome.terminate(); server.terminate(); chrome.wait(); server.wait(); shutil.rmtree(tmp, ignore_errors=True)
sys.exit(code)
