import AppKit
import Foundation

final class PotatoPCAppDelegate: NSObject, NSApplicationDelegate {
    func applicationDockMenu(_ sender: NSApplication) -> NSMenu? {
        let menu = NSMenu()
        let quitItem = NSMenuItem(
            title: "Quit Potato PC",
            action: #selector(quitApplication(_:)),
            keyEquivalent: ""
        )
        quitItem.target = self
        menu.addItem(quitItem)
        return menu
    }

    @objc private func quitApplication(_ sender: Any?) {
        NSApp.terminate(nil)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Keep the app's icon from Assets.xcassets/AppIcon.appiconset.
        // Do not assign applicationIconImage, so macOS keeps the bundled AppIcon.
        NSApp.setActivationPolicy(.regular)
    }
}

let application = NSApplication.shared
let appDelegate = PotatoPCAppDelegate()
application.delegate = appDelegate
application.setActivationPolicy(.regular)
application.run()
