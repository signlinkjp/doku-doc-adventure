import UIKit
import WebKit
import AVFoundation

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        let window = UIWindow(frame: UIScreen.main.bounds)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
        return true
    }
    func applicationDidBecomeActive(_ application: UIApplication) {
        (window?.rootViewController as? GameViewController)?.resumeGameAudio()
    }
    func applicationWillResignActive(_ application: UIApplication) {
        (window?.rootViewController as? GameViewController)?.suspendGame()
    }
    func applicationDidEnterBackground(_ application: UIApplication) {
        (window?.rootViewController as? GameViewController)?.suspendGame()
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    private var gameURL: URL?
    private var saveStore: SaveStore?
    private var quizStore: QuizStore?
    private var warned = false
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { UIDevice.current.userInterfaceIdiom == .pad ? .all : [.landscapeLeft, .landscapeRight, .portrait] }
    override var preferredInterfaceOrientationForPresentation: UIInterfaceOrientation { .landscapeRight }
    override var shouldAutorotate: Bool { true }
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 22/255, green: 40/255, blue: 45/255, alpha: 1)
        if let dir = try? FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true) {
            saveStore = SaveStore(url: dir.appendingPathComponent("DokuDocJapan/save-v1.json"))
            quizStore = QuizStore(url: dir.appendingPathComponent("DokuDocJapan/quiz-v1.json"))
        }
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Web") else {
            showFailure(); return
        }
        activateAudioSession()
        NotificationCenter.default.addObserver(self, selector: #selector(audioInterrupted(_:)),
                                               name: AVAudioSession.interruptionNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(audioRouteChanged(_:)),
                                               name: AVAudioSession.routeChangeNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(audioMediaReset(_:)),
                                               name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
        gameURL = url.standardizedFileURL
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "dokuSave")
        config.userContentController.add(self, name: "dokuQuizSave")
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.allowsBackForwardNavigationGestures = false
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([web.leadingAnchor.constraint(equalTo: view.leadingAnchor), web.trailingAnchor.constraint(equalTo: view.trailingAnchor), web.topAnchor.constraint(equalTo: view.topAnchor), web.bottomAnchor.constraint(equalTo: view.bottomAnchor)])
        loadGame()
    }
    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        syncSafeArea()
    }
    private func syncSafeArea() {
        let a = view.safeAreaInsets
        web?.evaluateJavaScript("document.documentElement.style.setProperty('--native-left','\(a.left)px');document.documentElement.style.setProperty('--native-right','\(a.right)px');document.documentElement.style.setProperty('--native-top','\(a.top)px');document.documentElement.style.setProperty('--native-bottom','\(a.bottom)px');", completionHandler: nil)
    }
    private func activateAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch { NSLog("DokuDoc audio session: %@", String(describing: error)) }
    }
    /* D29-E: a call, Siri, headphones or a media-services reset can leave the WebAudio
       context suspended. Reactivate the session and ask the page to resume and rebuild
       its sources, so sound returns without leaving and re-entering the app. */
    @objc private func audioInterrupted(_ note: Notification) {
        guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
        if type == .ended {
            resumeGameAudio()
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.resumeGameAudio() }
        }
    }
    @objc private func audioRouteChanged(_ note: Notification) { resumeGameAudio() }
    @objc private func audioMediaReset(_ note: Notification) { resumeGameAudio() }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { syncSafeArea(); resumeGameAudio() }
    private func loadGame() {
        guard let url = gameURL else { return }
        let uc = web.configuration.userContentController
        uc.removeAllUserScripts()
        if let data = saveStore?.read() {
            let encoded = data.base64EncodedString()
            let script = "window.__dokuNativeSnapshot=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('\(encoded)'),c=>c.charCodeAt(0))));"
            uc.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        if let quiz = quizStore?.read() {
            let encoded = quiz.base64EncodedString()
            let script = "window.__dokuQuizNative=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('\(encoded)'),c=>c.charCodeAt(0))));"
            uc.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }
    func resumeGameAudio() {
        activateAudioSession()
        web?.evaluateJavaScript("window.dokuResumeAudio&&window.dokuResumeAudio()", completionHandler: nil)
    }
    func suspendGame() { web?.evaluateJavaScript("window.DokuQuizStorage?.flush();window.dokuSuspend?.()", completionHandler: nil) }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        // Two independent local stores: the game save and the quiz-lab progress (QL-007).
        guard message.name == "dokuSave" || message.name == "dokuQuizSave", message.frameInfo.isMainFrame,
              message.frameInfo.request.url?.standardizedFileURL == gameURL,
              let value = message.body as? String else { return }
        var ok = false
        if message.name == "dokuQuizSave" {
            if let store = quizStore {
                do { try store.write(Data(value.utf8)); ok = true } catch { ok = false }
            }
            web.evaluateJavaScript("window.dokuQuizSaveResult?.(\(ok ? "true" : "false"))", completionHandler: nil)
            return
        }
        if let store = saveStore {
            do { try store.write(Data(value.utf8)); ok = true } catch { ok = false }
        }
        web.evaluateJavaScript("window.dokuSaveResult?.(\(ok ? "true" : "false"))", completionHandler: nil)
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        if url.isFileURL, url.standardizedFileURL == gameURL, navigationAction.targetFrame?.isMainFrame == true {
            decisionHandler(.allow); return
        }
        // External citations only on deliberate user click; no remote site in game WebView.
        if url.scheme == "https", navigationAction.navigationType == .linkActivated {
            UIApplication.shared.open(url)
        }
        decisionHandler(.cancel)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadGame() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showFailure() }
    }
    private func showFailure() {
        guard !warned else { return }; warned = true
        let label = UILabel(); label.text = "ゲームの読み込みに失敗しました。\nアプリを再起動してください。\nUnable to load game. Please restart."
        label.numberOfLines = 0; label.textAlignment = .center; label.textColor = .white; label.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(label); NSLayoutConstraint.activate([label.centerXAnchor.constraint(equalTo: view.centerXAnchor), label.centerYAnchor.constraint(equalTo: view.centerYAnchor), label.widthAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.widthAnchor, multiplier: 0.9)])
    }
}
