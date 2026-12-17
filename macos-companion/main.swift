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
        NSApp.applicationIconImage = makeFallbackIcon()
        downloadAnimation()
    }

    // A crisp, locally drawn icon is available immediately, even offline.
    private func makeFallbackIcon() -> NSImage {
        let size = NSSize(width: 128, height: 128)
        let image = NSImage(size: size)
        image.lockFocus()
        defer { image.unlockFocus() }

        let bounds = NSRect(origin: .zero, size: size)
        NSColor.clear.setFill()
        bounds.fill()

        let tile = NSBezierPath(roundedRect: NSRect(x: 5, y: 5, width: 118, height: 118), xRadius: 27, yRadius: 27)
        NSGradient(colors: [
            NSColor(calibratedRed: 0.16, green: 0.20, blue: 0.27, alpha: 1),
            NSColor(calibratedRed: 0.07, green: 0.10, blue: 0.16, alpha: 1)
        ])?.draw(in: tile, angle: -90)

        let potato = NSBezierPath(ovalIn: NSRect(x: 25, y: 22, width: 80, height: 86))
        NSGradient(colors: [
            NSColor(calibratedRed: 0.98, green: 0.76, blue: 0.39, alpha: 1),
            NSColor(calibratedRed: 0.72, green: 0.40, blue: 0.17, alpha: 1)
        ])?.draw(in: potato, angle: -55)

        // Potato freckles
        NSColor(calibratedRed: 0.48, green: 0.27, blue: 0.13, alpha: 0.65).setFill()
        for point in [
            NSPoint(x: 42, y: 83), NSPoint(x: 83, y: 91),
            NSPoint(x: 91, y: 55), NSPoint(x: 37, y: 48),
            NSPoint(x: 67, y: 32)
        ] {
            NSBezierPath(ovalIn: NSRect(x: point.x, y: point.y, width: 4, height: 3)).fill()
        }

        // Eyes
        NSColor(calibratedRed: 0.12, green: 0.09, blue: 0.07, alpha: 1).setFill()
        NSBezierPath(ovalIn: NSRect(x: 47, y: 67, width: 7, height: 10)).fill()
        NSBezierPath(ovalIn: NSRect(x: 75, y: 67, width: 7, height: 10)).fill()

        // Tiny cheerful mouth
        let smile = NSBezierPath()
        smile.lineWidth = 3.5
        smile.lineCapStyle = .round
        smile.move(to: NSPoint(x: 57, y: 56))
        smile.curve(to: NSPoint(x: 73, y: 56), controlPoint1: NSPoint(x: 61, y: 48), controlPoint2: NSPoint(x: 69, y: 48))
        smile.stroke()

        // Little green sprout
        NSColor(calibratedRed: 0.30, green: 0.65, blue: 0.30, alpha: 1).setFill()
        let sprout = NSBezierPath()
        sprout.move(to: NSPoint(x: 65, y: 103))
        sprout.curve(to: NSPoint(x: 81, y: 119), controlPoint1: NSPoint(x: 63, y: 116), controlPoint2: NSPoint(x: 74, y: 122))
        sprout.curve(to: NSPoint(x: 65, y: 103), controlPoint1: NSPoint(x: 85, y: 111), controlPoint2: NSPoint(x: 73, y: 105))
        sprout.fill()

        return image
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
