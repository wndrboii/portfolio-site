// Screen recording: "png STEP DIR" saves small frames; "track X,Y;X,Y [half-size]" prints how far each patch moved from the last frame, in screen px
import AVFoundation
import AppKit
let a = CommandLine.arguments, asset = AVURLAsset(url: URL(fileURLWithPath: a[1])), t0 = Double(a[2])!, t1 = Double(a[3])!, mode = a[4]
let tr = asset.tracks(withMediaType: .video)[0]; print(tr.naturalSize, tr.nominalFrameRate, asset.duration.seconds)
let r = try! AVAssetReader(asset: asset); r.timeRange = CMTimeRange(start: CMTime(seconds: t0, preferredTimescale: 6000), end: CMTime(seconds: t1, preferredTimescale: 6000))
let o = AVAssetReaderTrackOutput(track: tr, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]); r.add(o); r.startReading()
var fr: [(Double, [Float])] = [], W = 0, H = 0, last = -1.0
while let s = o.copyNextSampleBuffer() { guard let p = CMSampleBufferGetImageBuffer(s) else { continue }; let t = CMSampleBufferGetPresentationTimeStamp(s).seconds
  if mode == "png" { let step = Double(a[5])!; if t - last < step { continue }; last = t
    CVPixelBufferLockBaseAddress(p, .readOnly); let ci = CIImage(cvPixelBuffer: p).transformed(by: CGAffineTransform(scaleX: 0.25, y: 0.25)); let cg = CIContext().createCGImage(ci, from: ci.extent)!
    try! NSBitmapImageRep(cgImage: cg).representation(using: .jpeg, properties: [:])!.write(to: URL(fileURLWithPath: a[6] + String(format: "/f%06.2f.jpg", t))); continue }
  CVPixelBufferLockBaseAddress(p, .readOnly); W = CVPixelBufferGetWidth(p); H = CVPixelBufferGetHeight(p); let bpr = CVPixelBufferGetBytesPerRow(p), b = CVPixelBufferGetBaseAddress(p)!.assumingMemoryBound(to: UInt8.self)
  var f = [Float](repeating: 0, count: W*H); for y in 0..<H { for x in 0..<W { f[y*W+x] = Float(b[y*bpr+x*4+1]) } }; fr.append((t, f)); CVPixelBufferUnlockBaseAddress(p, .readOnly) }
if mode == "track" { // args: x,y patches in px; shift against the last frame
  let pts = a[5].split(separator: ";").map { $0.split(separator: ",").map { Int($0)! } }, n = (a.count > 6 ? Int(a[6])! : 60), ref = fr.last!.1; var prev = pts.map { _ in (0.0, 0.0) }
  for (t, f) in fr.reversed() { var line = String(format: "%.3f ", t)
    for (k, c) in pts.enumerated() { var (dx, dy) = prev[k]
      for _ in 0..<8 { var a11=0.0,a12=0.0,a22=0.0,b1=0.0,b2=0.0; let ix=Int(floor(dx)), iy=Int(floor(dy)), gx0=Float(dx-floor(dx)), gy0=Float(dy-floor(dy))
        for y in max(1,c[1]-n)..<min(H-2,c[1]+n) { for x in (c[0]-n)..<(c[0]+n) { let q=(y+iy)*W+x+ix; if q<0 || q+W+1>=f.count { continue }
          let v=(f[q]*(1-gx0)+f[q+1]*gx0)*(1-gy0)+(f[q+W]*(1-gx0)+f[q+W+1]*gx0)*gy0
          let gx=Double(ref[y*W+x+1]-ref[y*W+x-1])/2, gy=Double(ref[(y+1)*W+x]-ref[(y-1)*W+x])/2, e=Double(v-ref[y*W+x]); a11+=gx*gx;a12+=gx*gy;a22+=gy*gy;b1+=gx*e;b2+=gy*e } }
        let det=a11*a22-a12*a12; if det<1 {break}; dx-=(a22*b1-a12*b2)/det; dy-=(a11*b2-a12*b1)/det; if abs(dx)>40||abs(dy)>40 {break} }
      prev[k]=(dx,dy); line += String(format: "| %6.2f %6.2f ", dx, dy) }
    print(line) } }
if mode == "edge" { // horizontal luminance profile near x for each frame on row band
  let x0 = Int(a[5])!, x1 = Int(a[6])!, y = Int(a[7])!
  for (t, f) in fr { var s = String(format: "%.3f ", t); for x in x0..<x1 { var v: Float = 0; for k in 0..<8 { v += f[(y+k)*W+x] }; s += String(format: "%4d", Int(v/8)) }; print(s) } }
