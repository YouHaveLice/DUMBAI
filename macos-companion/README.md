# DUMBAI Potato PC for macOS

A native macOS companion that animates the DUMBAI Potato PC in the Dock.

## Open in Xcode

1. Open `DUMBAI Potato PC.xcodeproj` in this folder.
2. Select the **DUMBAI Potato PC** scheme.
3. Choose **My Mac** as the run destination.
4. Press **Run** (or Product > Run).

The project uses the existing `main.swift` animation code, targets macOS 12 Monterey or newer, and lets Xcode manage the app build and launch. The Dock icon animates while the app is running.

## Build from Terminal instead

If you prefer the existing command-line build:

```sh
cd macos-companion
chmod +x build.sh
./build.sh
```

The app is created at `macos-companion/build/DUMBAI Potato PC.app` and opened automatically.

## Requirements

- macOS 12 Monterey or newer
- Xcode (or Xcode Command Line Tools for the shell build)
- Internet connection on first launch, to fetch the APNG animation

## Notes

- This is a native macOS app, not a website feature.
- It updates the app's Dock icon while the companion is running. Finder and Launchpad icons remain static unless a separate static app icon is added.
- The Xcode project uses the same `main.swift` as the command-line build, so the animation implementation stays in one place.
- Animation frames are decoded with Apple's ImageIO framework and advanced on the main thread.
- The app downloads the animation from the DUMBAI project's existing public Potato PC APNG source.
