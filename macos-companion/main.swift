import AppKit
import Foundation
import ImageIO

private let animationURL = URL(string: "https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png")!
private let frameInterval: TimeInterval = 0.06

final class DockIconAnimator: NSObject, NSApplicationDelegate {
    private var frames: [NSImage] = []
    private var frameIndex = 0
    private var frameTimer: DispatchSourceTimer?
    private var isPaused = false

    func applicationDockMenu(_ sender: NSApplication) -> NSMenu? {
        let menu = NSMenu()

        let animationItem = NSMenuItem(
            title: isPaused ? "Resume Animation" : "Pause Animation",
            action: isPaused ? #selector(resumeAnimation(_:)) : #selector(pauseAnimation(_:)),
            keyEquivalent: ""
        )
        animationItem.target = self
        menu.addItem(animationItem)

        menu.addItem(.separator())

        let quitItem = NSMenuItem(
            title: "Quit Potato PC",
            action: #selector(quitApplication(_:)),
            keyEquivalent: ""
        )
        quitItem.target = self
        menu.addItem(quitItem)

        return menu
    }

    @objc private func pauseAnimation(_ sender: Any?) {
        isPaused = true
        stopAnimation()
    }

    @objc private func resumeAnimation(_ sender: Any?) {
        guard frames.count > 1 else { return }
        isPaused = false
        startAnimation()
    }

    @objc private func quitApplication(_ sender: Any?) {
        NSApp.terminate(nil)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        downloadAnimation()
    }

    func applicationWillTerminate(_ notification: Notification) {
        stopAnimation()
    }

    private func downloadAnimation() {
        URLSession.shared.dataTask(with: animationURL) { [weak self] data, _, error in
            guard let self else { return }

            guard let data, error == nil,
                  let source = CGImageSourceCreateWithData(data as CFData, nil) else {
                NSLog("[DUMBAI Dock] Could not download or decode Potato PC: %@", error?.localizedDescription ?? "Unknown image error")
                return
            }

            let count = CGImageSourceGetCount(source)
            guard count > 1 else {
                NSLog("[DUMBAI Dock] The image did not contain multiple animation frames (found %ld).", count)
                return
            }

            var decodedFrames: [NSImage] = []
            decodedFrames.reserveCapacity(count)

            for index in 0..<count {
                guard let cgImage = CGImageSourceCreateImageAtIndex(source, index, nil) else {
                    NSLog("[DUMBAI Dock] Skipped undecodable frame %ld.", index)
                    continue
                }

                decodedFrames.append(
                    NSImage(cgImage: cgImage, size: NSSize(width: 128, height: 128))
                )
            }

            guard decodedFrames.count > 1 else {
                NSLog("[DUMBAI Dock] Fewer than two usable frames were decoded.")
                return
            }

            DispatchQueue.main.async {
                self.frames = decodedFrames
                self.frameIndex = 0
                self.showCurrentFrame()
                if !self.isPaused {
                    self.startAnimation()
                }
                NSLog("[DUMBAI Dock] Potato PC animation running: %ld frames.", decodedFrames.count)
            }
        }.resume()
    }

    private func showCurrentFrame() {
        guard frames.indices.contains(frameIndex) else { return }
        NSApp.applicationIconImage = frames[frameIndex]
    }

    private func startAnimation() {
        stopAnimation()

        // A repeating dispatch timer keeps AppKit icon updates on the main queue.
        let timer = DispatchSource.makeTimerSource(queue: .main)
        timer.schedule(
            deadline: .now() + frameInterval,
            repeating: frameInterval,
            leeway: .milliseconds(5)
        )
        timer.setEventHandler { [weak self] in
            guard let self, self.frames.count > 1 else { return }
            self.frameIndex = (self.frameIndex + 1) % self.frames.count
            self.showCurrentFrame()
        }

        frameTimer = timer
        timer.resume()
    }

    private func stopAnimation() {
        frameTimer?.setEventHandler {}
        frameTimer?.cancel()
        frameTimer = nil
    }
}

let application = NSApplication.shared
let dockAnimator = DockIconAnimator()
application.delegate = dockAnimator
application.setActivationPolicy(.regular)
application.run()
