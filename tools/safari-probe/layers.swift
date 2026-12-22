import AppKit
import WebKit
// usage: probe URL selectorIndex [dump]
let a = CommandLine.arguments
let url = URL(string: a[1])!, idx = Int(a[2])!, dump = a.count > 3 && a[3] == "dump"
let setup = a.count > 4 ? a[4] : ""
final class D: NSObject, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!, link: CADisplayLink?
  var rec = false, prev: [ObjectIdentifier: (AnyObject?, CGFloat, String)] = [:]
  var stats: [String: (rep: Int, scale: Int, scales: Set<String>)] = [:]
  var frames = 0, phase = ""
  var geo: [String: [String]] = [:]
  func start() {
    let c = WKWebViewConfiguration()
    w = NSWindow(contentRect: NSRect(x: 60 + Int(getpid()) % 5 * 20, y: 60, width: 1440, height: 860), styleMask: [.titled], backing: .buffered, defer: false)
    v = WKWebView(frame: w.contentView!.bounds, configuration: c); v.navigationDelegate = self
    w.contentView!.addSubview(v); w.orderFrontRegardless()
    v.load(URLRequest(url: url))
    link = v.displayLink(target: self, selector: #selector(tick)); link!.add(to: .main, forMode: .common)
  }
  func js(_ s: String) async -> Any? { do { return try await v.callAsyncJavaScript(s, arguments: [:], in: nil, contentWorld: .page) } catch { print("JSERR", error); return nil } }
  func webView(_ webView: WKWebView, didFinish n: WKNavigation!) { Task { @MainActor in await run() } }
  func path(_ l: CALayer) -> String { "\(l.name ?? "-")|\(type(of: l))|\(Int(l.bounds.width))x\(Int(l.bounds.height))" }
  func walk(_ l: CALayer, _ d: Int, _ f: (CALayer, Int) -> Void) { f(l, d); l.sublayers?.forEach { walk($0, d + 1, f) } }
  @objc func tick() {
    guard rec else { return }
    frames += 1
    walk(v.layer!, 0) { l, _ in
      let id = ObjectIdentifier(l), c = l.contents as AnyObject?
      if let p = self.prev[id] {
        let key = self.path(l); var s = self.stats[key] ?? (0, 0, [])
        if p.0 !== c { s.rep += 1 }
        if p.1 != l.contentsScale { s.scale += 1 }
        s.scales.insert(String(format: "%.4f", l.contentsScale)); self.stats[key] = s
      }
      self.prev[id] = (c, l.contentsScale, "")
      let n = l.name ?? ""
      if n.contains("frame tilt") || n.contains(" IMG ") || n.contains(" VIDEO ") || n.contains("ed-media") || n.contains("sp-") {
        let g = String(format: "pos %.3f,%.3f b %.3f,%.3f %.3fx%.3f a %.4f,%.4f", l.position.x, l.position.y, l.bounds.minX, l.bounds.minY, l.bounds.width, l.bounds.height, l.anchorPoint.x, l.anchorPoint.y)
        let k = self.path(l); if self.geo[k]?.last != g { self.geo[k, default: []].append(g) } }
    }
  }
  func cpu() -> (Double, Double) {
    func t(_ k: String) -> Double { guard let n = v.value(forKey: k) as? Int32 ?? (v.value(forKey: k) as? NSNumber)?.int32Value else { return -1 }
      var r = rusage_info_v2(); let ok = withUnsafeMutablePointer(to: &r) { $0.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(n, RUSAGE_INFO_V2, $0) } }
      if k == "_gpuProcessIdentifier" { mem = Double(r.ri_phys_footprint) / 1e6 }
      var tb = mach_timebase_info(); mach_timebase_info(&tb)
      return ok == 0 ? Double(r.ri_user_time + r.ri_system_time) * Double(tb.numer) / Double(tb.denom) / 1e6 : -1 }
    return (t("_webProcessIdentifier"), t("_gpuProcessIdentifier")) }
  var c0 = (0.0, 0.0), t0 = 0.0, mem = 0.0
  func begin(_ p: String) { c0 = cpu(); t0 = CACurrentMediaTime(); phase = p; prev = [:]; stats = [:]; geo = [:]; frames = 0; rec = true }
  func end() {
    rec = false; let c1 = cpu(), dt = (CACurrentMediaTime() - t0) * 10; print("== \(phase): \(frames) frames", String(format: "page %.1f%% gpu-proc %.1f%% CPU, gpu-proc mem %.0f MB", (c1.0 - c0.0) / dt, (c1.1 - c0.1) / dt, mem)); geoPrint()
    for (k, s) in stats.sorted(by: { $0.value.rep > $1.value.rep }) where s.rep > 1 || s.scale > 0 { print("  repaints \(s.rep)  scaleChanges \(s.scale)  scales \(s.scales.count) [\(s.scales.sorted().prefix(3).joined(separator: ","))]  \(k)") }
  }
  func geoPrint() { for (k, g) in geo where g.count > 1 { print("  GEO changes \(g.count) distinct \(Set(g).count) \(k)"); Set(g).sorted().prefix(6).forEach { print("     ", $0) } } }
  func sleep(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
  func run() async {
    await sleep(1.0)
    if !setup.isEmpty { _ = await js(setup) }
    let info = await js("""
      const f = [...document.querySelectorAll('.frame.tilt')][\(idx)]; window.F = f; window.LOG = [];
      ['pointermove','pointerleave','pointerenter'].forEach(n => f.addEventListener(n, e => { if (e.isTrusted) LOG.push('trusted ' + n + ' ' + e.clientX + ',' + e.clientY); }));
      new MutationObserver(m => LOG.push('style ' + performance.now().toFixed(0) + ' ' + f.style.cssText.replace(/\\s/g,''))).observe(f, {attributes:true, attributeFilter:['style']});
      const sp = f.closest('.spread');
      if (sp && document.querySelector('.spreads.compact')) { const el = document.querySelector('.spreads'); const all=[...el.querySelectorAll('.spread')], i = all.indexOf(sp);
        const h = innerHeight, top = el.getBoundingClientRect().top + scrollY; scrollTo(0, top + (el.offsetHeight - h) * i / (all.length - 1)); }
      else f.scrollIntoView({block:'center'});
      await new Promise(r => setTimeout(r, 2500));
      const r = f.getBoundingClientRect(), m = f.querySelector('img,video');
      return JSON.stringify({ua:navigator.userAgent, hover: matchMedia('(hover:hover) and (pointer:fine)').matches, dpr: devicePixelRatio, r:[r.left,r.top,r.width,r.height], src:(m.currentSrc||m.src).split('/').pop(), nat:[m.naturalWidth||m.videoWidth,m.naturalHeight||m.videoHeight], open: !!f.closest('.sp-fold.open')});
      """); print(info ?? "nil")
    if dump { walk(v.layer!, 0) { l, d in print(String(repeating: " ", count: d) + self.path(l) + String(format: " cs=%.3f ", l.contentsScale) + (l.contents == nil ? "" : "C \(CFCopyTypeIDDescription(CFGetTypeID(l.contents as CFTypeRef))!)")) } }
    begin("idle"); await sleep(1.5); end()
    begin("hover")
    _ = await js("""
      const f = F, ev = (n,x,y) => f.dispatchEvent(new PointerEvent(n,{clientX:x,clientY:y,bubbles:n!='pointerleave',pointerType:'mouse'}));
      const r = f.getBoundingClientRect();
      for (let i=0;i<120;i++){ ev('pointermove', r.left+r.width*(.1+.8*i/120), r.top+r.height*(.2+.5*i/120)); await new Promise(q=>requestAnimationFrame(q)); }
      """); await sleep(0.8); end()
    begin("return"); _ = await js("[F,F.parentElement].forEach(x=>x.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'})))"); await sleep(2.0); end()
    print("return log:", await js("const l=LOG; LOG=[]; return l.length + ' writes, last: ' + l.slice(-2).join(' || ') + ' trusted: ' + l.filter(x=>x[0]=='t').slice(0,3).join(';')") ?? "")
    begin("rest"); await sleep(1.5); end()
    print("rest log:", await js("return LOG.length + ' :: ' + LOG.slice(0,3).join(' || ')") ?? "")
    exit(0)
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let d = D(); d.start(); app.run()
