# DUMBAI Potato PC for macOS

A tiny native macOS companion that animates the DUMBAI Potato PC in the Dock.

## Requirements

- macOS 12 Monterey or newer
- Xcode Command Line Tools (provides `swiftc`)
- Internet connection on first launch, to fetch the APNG animation

## Build and run

From Terminal, in the repository:

```sh
cd macos-companion
chmod +x build.sh
./build.sh
```

The app is created at `macos-companion/build/DUMBAI Potato PC.app` and opened automatically. Keep it running to keep the Dock icon animated. Quit it from its Dock icon's menu or Activity Monitor.

## Notes

- This is a native macOS app, not a website feature.
- It updates the app's Dock icon while the companion is running. Finder and Launchpad icons remain static.
- The current build targets Intel Macs (`x86_64`) and macOS 12 Monterey or newer.
- Animation frames are decoded with Apple's ImageIO framework and advanced on the main thread.
- The app downloads the animation from the DUMBAI project's existing public Potato PC APNG source.
