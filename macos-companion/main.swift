import AppKit
import Foundation
import ImageIO

private let animationURL = URL(string: "https://raw.githubusercontent.com/YouHaveLice/thing/main/potato_pc_448_lite%20(1).png")!
private let fallbackFrameDelay: TimeInterval = 0.12

final class DockIconAnimator: NSObject, NSApplicationDelegate {
    private var frames: [NSImage] = []
    private var frameDelays: [TimeInterval] = []
    private var frameIndex = 0
    private var timer: Timer?

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.regular)
        NSApp.applicationIconImage = NSImage(named: NSImage.applicationIconName)
        downloadAnimation()
    }

    func applicationWillTerminate(_ notification: Notification) {
        timer?.invalidate()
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
                NSLog("[DUMBAI Dock] The image did not contain multiple animation frames.")
                return
            }

            var decodedFrames: [NSImage] = []
            for index in 0..<count {
                guard let cgImage = CGImageSourceCreateImageAtIndex(source, index, nil) else { continue }
                decodedFrames.append(NSImage(cgImage: cgImage, size: NSSize(width: 128, height: 128)))
            }

            guard !decodedFrames.isEmpty else {
                NSLog("[DUMBAI Dock] No animation frames could be decoded.")
                return
            }

            DispatchQueue.main.async {
                self.frames = decodedFrames
                self.frameDelays = Array(repeating: fallbackFrameDelay, count: decodedFrames.count)
                self.frameIndex = 0
                self.showCurrentFrame()
                self.scheduleNextFrame()
                NSLog("[DUMBAI Dock] Potato PC animation started with %ld frames.", decodedFrames.count)
            }
        }.resume()
    }

    private func showCurrentFrame() {
        guard !frames.isEmpty else { return }
        NSApp.applicationIconImage = frames[frameIndex]
    }

    private func scheduleNextFrame() {
        guard !frames.isEmpty else { return }
        timer?.invalidate()

        let delay = frameDelays[frameIndex]
        timer = Timer.scheduledTimer(withTimeInterval: delay, repeats: false) { [weak self] _ in
            guard let self, !self.frames.isEmpty else { return }
            self.frameIndex = (self.frameIndex + 1) % self.frames.count
            self.showCurrentFrame()
            self.scheduleNextFrame()
        }
    }
}

let application = NSApplication.shared
let dockAnimator = DockIconAnimator()
application.delegate = dockAnimator
application.setActivationPolicy(.regular)
application.run()
