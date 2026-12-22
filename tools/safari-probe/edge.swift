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
  func begin(_ p: String) { phase = p; prev = [:]; stats = [:]; geo = [:]; frames = 0; rec = true }
  func end() {
    rec = false; print("== \(phase): \(frames) frames"); geoPrint()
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

    func mouse(_ x: Double, _ y: Double) { // viewport coords -> real NSEvent into the view (does not move the user's cursor)
      let p = v.convert(NSPoint(x: x, y: v.isFlipped ? y : v.bounds.height - y), to: nil)
      let e = NSEvent.mouseEvent(with: .mouseMoved, location: p, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: w.windowNumber, context: nil, eventNumber: 0, clickCount: 0, pressure: 0)!
      let sel = NSSelectorFromString("_simulateMouseMove:")
      if v.responds(to: sel) { v.perform(sel, with: e) } else { print("no SPI"); w.sendEvent(e) }
    }
    let R = (await js("const r=F.getBoundingClientRect(); return [r.left,r.top,r.width,r.height]") as! [NSNumber]).map { $0.doubleValue }
    let side = a[3]
    w.acceptsMouseMovedEvents = true; print("key", w.isKeyWindow, "active", NSApp.isActive); _ = await js("window.EV=[]; ['pointermove','pointerleave','pointerenter'].forEach(n=>F.addEventListener(n,e=>EV.push(n.slice(7)+(e.isTrusted?'':'?'))))")

    for inset in [30.0, 8.0, 5.0, 2.0, -3.0] {
      let cx = R[0]+R[2]/2, cy = R[1]+R[3]/2
      let tx = side == "right" ? R[0]+R[2]-inset : side == "left" ? R[0]+inset : cx
      let ty = side == "top" ? R[1]+inset : side == "bottom" ? R[1]+R[3]-inset : cy
      for k in 0...8 { let t = Double(k)/8; mouse(cx+(tx-cx)*t, cy+(ty-cy)*t); await sleep(0.016) }
      _ = await js("LOG=[];EV=[];window.RY=[];window.ON=1;(function q(){RY.push(parseFloat(F.style.getPropertyValue('\(side=="top"||side=="bottom" ? "--rx":"--ry")'))||0); if(ON) requestAnimationFrame(q)})()")
      begin("x")
      for k in 0..<90 { let d = Double(k % 2) * 0.6; mouse(tx + (side == "top" ? 0 : d), ty + (side == "top" ? d : 0)); await sleep(0.016) }
      rec = false
      let rep = stats.filter { $0.key.contains("frame tilt") }.values.map { $0.rep }.max() ?? 0
      let r = await js("ON=0; let rev=0,d0=0; for(let i=1;i<RY.length;i++){const d=RY[i]-RY[i-1]; if(Math.abs(d)<.02) continue; if(d0&&Math.sign(d)!==d0) rev++; d0=Math.sign(d);} const c=k=>EV.filter(x=>x.startsWith(k)).length; return JSON.stringify({reversals:rev, move:c('move'), enter:c('enter'), leave:c('leave'), min:Math.min(...RY), max:Math.max(...RY)})")
      print("\(side) inset \(inset): repaints \(rep) \(r ?? "")")
      mouse(5, 400); await sleep(0.9)
    }
    exit(0)
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let d = D(); d.start(); app.run()
