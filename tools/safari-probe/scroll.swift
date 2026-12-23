import AppKit
import WebKit
// usage: scroll URL [CSS selector of a moving element, or ""] [JS to run first; what it leaves in window.NOTE is printed] — rolls the wheel through the whole page, then nudges it over the element
let a = CommandLine.arguments
let url = URL(string: a[1])!, moving = a.count > 2 ? a[2] : "", setup = a.count > 3 ? a[3] : ""
final class D: NSObject, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!, link: CADisplayLink?
  var name = "", seen: [CATransform3D] = [], watch = false, onTick: (() -> Void)?
  func start() {
    w = NSWindow(contentRect: NSRect(x: 60, y: 60, width: 1440, height: 860), styleMask: [.titled], backing: .buffered, defer: false)
    v = WKWebView(frame: w.contentView!.bounds, configuration: WKWebViewConfiguration()); v.navigationDelegate = self
    w.contentView!.addSubview(v); w.orderFrontRegardless(); v.load(URLRequest(url: url))
    link = v.displayLink(target: self, selector: #selector(tick)); link!.add(to: .main, forMode: .common)
  }
  func js(_ s: String) async -> Any? { do { return try await v.callAsyncJavaScript(s, arguments: [:], in: nil, contentWorld: .page) } catch { print("JSERR", error); return nil } }
  func webView(_ webView: WKWebView, didFinish n: WKNavigation!) { Task { @MainActor in await run() } }
  func walk(_ l: CALayer, _ f: (CALayer) -> Void) { f(l); l.sublayers?.forEach { walk($0, f) } }
  @objc func tick() {
    onTick?()
    if watch { walk(v.layer!) { l in if (l.name ?? "").contains(name) { let p = l.presentation() ?? l; var t = p.transform; t.m41 += p.position.x; t.m42 += p.position.y; seen.append(t) } } }
  }
  func wheel(_ dy: Double, _ phase: Int64) { // what a trackpad sends: pixels, with a beginning and an end
    let e = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 1, wheel1: Int32(dy), wheel2: 0, wheel3: 0)!
    e.setIntegerValueField(.scrollWheelEventIsContinuous, value: 1); e.setIntegerValueField(.scrollWheelEventScrollPhase, value: phase)
    if let n = NSEvent(cgEvent: e) { v.scrollWheel(with: n) }
  }
  func cpu(_ k: String) -> (Double, Double) {
    guard let n = (v.value(forKey: k) as? NSNumber)?.int32Value else { return (-1, -1) }
    var r = rusage_info_v2(); _ = withUnsafeMutablePointer(to: &r) { $0.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(n, RUSAGE_INFO_V2, $0) } }
    var tb = mach_timebase_info(); mach_timebase_info(&tb)
    return (Double(r.ri_user_time + r.ri_system_time) * Double(tb.numer) / Double(tb.denom) / 1e9, Double(r.ri_phys_footprint) / 1e6) }
  func sleep(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
  func frozen(_ label: String) { // share of screen frames in which the element did not move although it should
    var still = 0, run = 0, longest = 0
    for i in 1..<max(2, seen.count) where seen.count > 1 { if CATransform3DEqualToTransform(seen[i], seen[i - 1]) { still += 1; run += 1; longest = max(longest, run) } else { run = 0 } }
    print("  \(moving) \(label): \(seen.count) frames, still in \(still), longest stop \(longest)")
  }
  func run() async {
    await sleep(1.5)
    if !setup.isEmpty { _ = await js(setup) }
    let max = (await js("return document.documentElement.scrollHeight - innerHeight") as! NSNumber).doubleValue
    _ = await js("window.G=[]; let p=0; const f=t=>{ if(p) G.push([t-p,scrollY]); p=t; window.R=requestAnimationFrame(f) }; requestAnimationFrame(f)")
    let step = 40.0, c0 = cpu("_webProcessIdentifier"), g0 = cpu("_gpuProcessIdentifier"), t0 = CACurrentMediaTime(); var sent = 0.0, first = true
    onTick = { if sent < max + 400 { self.wheel(-step, first ? 1 : 2); first = false; sent += step } }
    while sent < max + 400 && CACurrentMediaTime() - t0 < 25 { await sleep(0.05) }
    onTick = nil; wheel(0, 4)
    let dt = CACurrentMediaTime() - t0, c1 = cpu("_webProcessIdentifier"), g1 = cpu("_gpuProcessIdentifier")
    let r = await js("cancelAnimationFrame(R); const s=G.map(x=>x[0]).sort((a,b)=>a-b), m=s[s.length>>1]; return `reached ${Math.round(scrollY)}, page frames ${G.length}, median ${m.toFixed(1)} ms, p95 ${s[s.length*.95|0].toFixed(1)}, max ${s.at(-1).toFixed(0)}, late (over 1.5 median) ${G.filter(x=>x[0]>m*1.5).length}\\n  worst [ms, at px]: ${JSON.stringify([...G].sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x.map(Math.round)))}`") ?? ""
    print("scroll of \(Int(max)) px in \(String(format: "%.1f", dt)) s | \(r)")
    if !setup.isEmpty { print("  NOTE", await js("return JSON.stringify(window.NOTE)") ?? "") }
    var big: [(Double, String)] = [], n = 0
    walk(v.layer!) { l in n += 1; big.append((Double(l.bounds.width * l.bounds.height), "\(Int(l.bounds.width))x\(Int(l.bounds.height)) \((l.name ?? "-").prefix(60))")) }
    print(String(format: "  CPU page %.0f%%, gpu-proc %.0f%% | gpu-proc memory %.0f MB | %d layers", (c1.0 - c0.0) / dt * 100, (g1.0 - g0.0) / dt * 100, g1.1, n))
    big.sorted { $0.0 > $1.0 }.prefix(7).forEach { print("    ", $0.1) }
    if !moving.isEmpty {
      name = moving.replacingOccurrences(of: ".", with: "")
      _ = await js("const e=document.querySelector('\(moving)').parentElement.getBoundingClientRect(); scrollTo({top: scrollY+e.top-innerHeight*.25, behavior:'instant'})"); await sleep(1.2)
      watch = true; seen = []; await sleep(2); frozen("at rest")
      var k = 0; seen = []; wheel(0, 1); onTick = { k += 1; self.wheel(k % 2 == 0 ? 2 : -2, 2) }; await sleep(2); onTick = nil; wheel(0, 4); frozen("while scrolling")
      if seen.isEmpty { print("  no layer named \(name): the run proves nothing") }
    }
    exit(0)
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let d = D(); d.start(); app.run()
