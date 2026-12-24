import AppKit
import WebKit
// usage: fades URL "CSS to start at" "layer name, layer name" [px per second, 900] [seconds, 5] [css width, 1440]
// Rolls the wheel without a pause from the given element on and watches, on the screen's side, how those layers fade.
// Good: a fade changes on nearly every frame. Bad: "froze" (half-faded and not moving while the page scrolls) or "jump" (a big step at once).
let a = CommandLine.arguments
let url = URL(string: a[1])!, from = a[2], names = a[3].split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }
let speed = a.count > 4 ? Double(a[4])! : 900, secs = a.count > 5 ? Double(a[5])! : 5, width = a.count > 6 ? Int(a[6])! : 1440
struct S { var t: Double, o: Double, y: Double }
final class D: NSObject, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!, link: CADisplayLink?
  var on = false, first = true, last = 0.0, debt = 0.0, t0 = 0.0, frames: [Double] = []
  var log: [ObjectIdentifier: (String, [S])] = [:], order: [ObjectIdentifier] = [], keep: [CALayer] = []
  func start() {
    w = NSWindow(contentRect: NSRect(x: 60, y: 60, width: width, height: 860), styleMask: [.titled], backing: .buffered, defer: false)
    v = WKWebView(frame: w.contentView!.bounds, configuration: WKWebViewConfiguration()); v.navigationDelegate = self
    w.contentView!.addSubview(v); w.orderFrontRegardless(); v.load(URLRequest(url: url))
    link = v.displayLink(target: self, selector: #selector(tick)); link!.add(to: .main, forMode: .common)
  }
  func js(_ s: String) async -> Any? { do { return try await v.callAsyncJavaScript(s, arguments: [:], in: nil, contentWorld: .page) } catch { print("JSERR", error); return nil } }
  func webView(_ webView: WKWebView, didFinish n: WKNavigation!) { Task { @MainActor in await run() } }
  func walk(_ l: CALayer, _ f: (CALayer) -> Void) { f(l); l.sublayers?.forEach { walk($0, f) } }
  func wheel(_ dy: Double, _ phase: Int64) {
    let e = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 1, wheel1: Int32(dy), wheel2: 0, wheel3: 0)!
    e.setIntegerValueField(.scrollWheelEventIsContinuous, value: 1); e.setIntegerValueField(.scrollWheelEventScrollPhase, value: phase)
    if let n = NSEvent(cgEvent: e) { v.scrollWheel(with: n) }
  }
  @objc func tick() {
    guard on else { return }
    let now = CACurrentMediaTime(); frames.append(now - t0); debt += speed * min(0.05, now - last); last = now
    let px = debt.rounded(.down); debt -= px; wheel(-px, first ? 1 : 2); first = false
    walk(v.layer!) { l in
      guard let n = l.name, names.contains(where: { n.contains($0) }) else { return }
      let id = ObjectIdentifier(l), p = l.presentation() ?? l
      if log[id] == nil { log[id] = (n, []); order.append(id); keep.append(l) }
      log[id]!.1.append(S(t: now - t0, o: Double(p.opacity), y: Double(p.transform.m42)))
    }
  }
  func sleep(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
  func run() async {
    await sleep(1.5)
    _ = await js("const e=document.querySelector('\(from)').getBoundingClientRect(); scrollTo({top: Math.max(0, scrollY+e.top-innerHeight*.9), behavior:'instant'})"); await sleep(1.0)
    let y0 = (await js("return scrollY") as? NSNumber)?.doubleValue ?? 0
    t0 = CACurrentMediaTime(); last = t0; on = true; await sleep(secs); on = false; wheel(0, 4)
    let y1 = (await js("return scrollY") as? NSNumber)?.doubleValue ?? 0
    print("scrolled \(Int(y1 - y0)) px in \(secs) s, \(frames.count) screen frames")
    if y1 - y0 < 100 { print("the page did not scroll: the run proves nothing") }
    var fades = 0, froze = 0, jumps = 0, worst = 0
    for id in order {
      let (n, s) = log[id]!; var run = 0, longest = 0, part = 0, big = 0.0, seen: Set<Int> = []
      for i in 1..<max(2, s.count) where s.count > 1 {
        let d = abs(s[i].o - s[i - 1].o); big = max(big, d); seen.insert(Int(s[i].o * 1000))
        if s[i].o > 0.03 && s[i].o < 0.88 { part += 1; if d < 0.0005 { run += 1; longest = max(longest, run) } else { run = 0 } } else { run = 0 }
      }
      guard seen.count > 1 || part > 0 else { continue }
      fades += 1; worst = max(worst, longest); if longest > 6 { froze += 1 }; if big > 0.35 { jumps += 1 }
      print(String(format: "  %@: %d half-faded frames, froze for %d, biggest step %.2f, %.3f → %.3f", String(n.prefix(60)), part, longest, big, s.first!.o, s.last!.o))
    }
    print("RESULT \(fades) layers faded | froze \(froze) (longest \(worst) frames) | jumped \(jumps)"); if fades == 0 { print("no layer of that name faded: the run proves nothing"); var all: Set<String> = []; walk(v.layer!) { all.insert(String(($0.name ?? "-").prefix(60))) }; print(all.sorted().joined(separator: "\n")) }
    exit(0)
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let d = D(); d.start(); app.run()
