import WebKit
import AppKit
// usage: wk out.png url js [url js ...]   DENY=n: 처음 n번은 카메라 거절
var step = 0, deny = Int(ProcessInfo.processInfo.environment["DENY"] ?? "0")!
let a = CommandLine.arguments
class D: NSObject, WKUIDelegate, WKNavigationDelegate {
  var done = false
  @available(macOS 12.0, *)
  func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) { print("asked, deny left", deny); if deny > 0 { deny -= 1; decisionHandler(.deny) } else { decisionHandler(.grant) } }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    w.callAsyncJavaScript(a[3 + step * 2], arguments: [:], in: nil, in: .page) { r in
      print("js:", r)
      if let t = ProcessInfo.processInfo.environment["TAP"], a.count <= 4 + step * 2 {
        w.evaluateJavaScript("(()=>{const r=[...document.querySelectorAll('.btn')].find(b=>b.textContent=='\(t)').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()") { v, _ in
          let p = v as! [Double], at = NSPoint(x: p[0], y: w.frame.height - p[1])
          for ty in [NSEvent.EventType.leftMouseDown, .leftMouseUp] { w.window!.sendEvent(NSEvent.mouseEvent(with: ty, location: at, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: w.window!.windowNumber, context: nil, eventNumber: 0, clickCount: 1, pressure: 1)!) }
          DispatchQueue.main.asyncAfter(deadline: .now() + 3) { w.evaluateJavaScript("(document.querySelector('.mirror video')?.currentTime ?? 'no video')+' | '+document.querySelector('.tray').innerText") { x, _ in print("after tap:", x ?? "nil"); w.takeSnapshot(with: nil) { i, _ in try? NSBitmapImageRep(data: i!.tiffRepresentation!)!.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[1])); exit(0) } } }
        }
        return
      }
      step += 1
      if a.count > 2 + step * 2 { w.load(URLRequest(url: URL(string: a[2 + step * 2])!)); return }
      w.takeSnapshot(with: nil) { img, e in
        if let t = img?.tiffRepresentation, let b = NSBitmapImageRep(data: t)?.representation(using: .png, properties: [:]) { try? b.write(to: URL(fileURLWithPath: a[1])) }
        exit(0)
      }
    }
  }
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let c = WKWebViewConfiguration()
for key in ["hiddenPageDOMTimerThrottlingEnabled", "hiddenPageDOMTimerThrottlingAutoIncreases", "pageVisibilityBasedProcessSuppressionEnabled"] {
  let cap = "_set" + key.prefix(1).uppercased() + key.dropFirst() + ":"
  if c.preferences.responds(to: NSSelectorFromString(cap)) { c.preferences.setValue(false, forKey: key) }
}; c.websiteDataStore = .nonPersistent()
c.mediaTypesRequiringUserActionForPlayback = .all
for k in ["_mockCaptureDevicesEnabled", "mockCaptureDevicesEnabled"] where c.preferences.responds(to: NSSelectorFromString("_setMockCaptureDevicesEnabled:")) { c.preferences.setValue(true, forKey: k == "_mockCaptureDevicesEnabled" ? "mockCaptureDevicesEnabled" : k); print("mock on"); break }
let w = WKWebView(frame: NSRect(x: 0, y: 0, width: 1194, height: 834), configuration: c)
let d = D(); w.uiDelegate = d; w.navigationDelegate = d
let win = NSWindow(contentRect: w.frame, styleMask: [.titled], backing: .buffered, defer: false); win.contentView = w; let occ = NSSelectorFromString("_setWindowOcclusionDetectionEnabled:"); if w.responds(to: occ) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(w.method(for: occ), to: F.self)(w, occ, false); print("occlusion off") }; win.orderFrontRegardless()
w.load(URLRequest(url: URL(string: a[2])!))
DispatchQueue.main.asyncAfter(deadline: .now() + (Double(ProcessInfo.processInfo.environment["LIMIT"] ?? "90") ?? 90)) { print("timeout"); exit(2) }
app.run()
