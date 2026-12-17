import AppKit
import Foundation
import ImageIO

private let dumbaiURL = URL(string: "https://dumbai.devs.li/")!
private let animationURL = URL(string: "https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png")!

final class LauncherImageView: NSImageView {
    var onActivate: (() -> Void)?

    override func mouseUp(with event: NSEvent) {
        onActivate?()
    }
}

final class PotatoPCAppDelegate: NSObject, NSApplicationDelegate {
    private var window: NSWindow!
    private var imageView: LauncherImageView!
    private var frames: [CGImage] = []
    private var frameIndex = 0
    private var animationTimer: Timer?

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        buildWindow()
        loadAnimation()
        NSApp.activate(ignoringOtherApps: true)
    }

    private func buildWindow() {
        let content = NSView()
        content.translatesAutoresizingMaskIntoConstraints = false

        imageView = LauncherImageView()
        imageView.imageScaling = .scaleProportionallyUpOrDown
        imageView.translatesAutoresizingMaskIntoConstraints = false
        imageView.toolTip = "Click Potato PC to open DUMBAI"
        imageView.onActivate = { [weak self] in self?.openDUMBAI() }

        let title = NSTextField(labelWithString: "DUMBAI")
        title.font = .systemFont(ofSize: 22, weight: .bold)
        title.alignment = .center
        title.translatesAutoresizingMaskIntoConstraints = false

        let subtitle = NSTextField(labelWithString: "Click Potato PC to awaken the brain cell.")
        subtitle.font = .systemFont(ofSize: 12)
        subtitle.textColor = .secondaryLabelColor
        subtitle.alignment = .center
        subtitle.translatesAutoresizingMaskIntoConstraints = false

        let openButton = NSButton(title: "OPEN DUMBAI", target: self, action: #selector(openDUMBAI))
        openButton.bezelStyle = .rounded
        openButton.keyEquivalent = "\r"
        openButton.translatesAutoresizingMaskIntoConstraints = false

        content.addSubview(title)
        content.addSubview(imageView)
        content.addSubview(subtitle)
        content.addSubview(openButton)

        NSLayoutConstraint.activate([
            title.topAnchor.constraint(equalTo: content.topAnchor, constant: 18),
            title.centerXAnchor.constraint(equalTo: content.centerXAnchor),
            imageView.topAnchor.constraint(equalTo: title.bottomAnchor, constant: 8),
            imageView.centerXAnchor.constraint(equalTo: content.centerXAnchor),
            imageView.widthAnchor.constraint(equalToConstant: 340),
            imageView.heightAnchor.constraint(equalToConstant: 340),
            subtitle.topAnchor.constraint(equalTo: imageView.bottomAnchor, constant: 4),
            subtitle.centerXAnchor.constraint(equalTo: content.centerXAnchor),
            openButton.topAnchor.constraint(equalTo: subtitle.bottomAnchor, constant: 12),
            openButton.centerXAnchor.constraint(equalTo: content.centerXAnchor),
            openButton.bottomAnchor.constraint(equalTo: content.bottomAnchor, constant: -18)
        ])

        window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 380, height: 445),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "DUMBAI Potato PC"
        window.contentView = content
        window.center()
        window.minSize = NSSize(width: 300, height: 360)
        window.makeKeyAndOrderFront(nil)
    }

    private func loadAnimation() {
        URLSession.shared.dataTask(with: animationURL) { [weak self] data, _, error in
            guard let self, let data, error == nil,
                  let source = CGImageSourceCreateWithData(data as CFData, nil) else { return }

            var decodedFrames: [CGImage] = []
            for index in 0..<CGImageSourceGetCount(source) {
                if let frame = CGImageSourceCreateImageAtIndex(source, index, nil) {
                    decodedFrames.append(frame)
                }
            }

            DispatchQueue.main.async {
                guard !decodedFrames.isEmpty else { return }
                self.frames = decodedFrames
                self.showNextFrame()
                self.animationTimer?.invalidate()
                self.animationTimer = Timer.scheduledTimer(
                    withTimeInterval: 0.10,
                    repeats: true
                ) { [weak self] _ in self?.showNextFrame() }
            }
        }.resume()
    }

    private func showNextFrame() {
        guard !frames.isEmpty else { return }
        let frame = frames[frameIndex]
        imageView.image = NSImage(cgImage: frame, size: NSSize(width: frame.width, height: frame.height))
        frameIndex = (frameIndex + 1) % frames.count
    }

    @objc private func openDUMBAI() {
        NSWorkspace.shared.open(dumbaiURL)
    }

    func applicationWillTerminate(_ notification: Notification) {
        animationTimer?.invalidate()
    }
}

let application = NSApplication.shared
let appDelegate = PotatoPCAppDelegate()
application.delegate = appDelegate
application.run()
