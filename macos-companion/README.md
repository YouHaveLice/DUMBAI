# DUMBAI Potato PC Launcher for macOS

A small native macOS window that shows the looping Potato PC animation. Click the character or the **OPEN DUMBAI** button to launch https://dumbai.devs.li/.

## Open in Xcode

1. Open `DUMBAI Potato PC.xcodeproj` in this folder.
2. Select the **DUMBAI Potato PC** scheme.
3. Choose **My Mac** as the run destination.
4. Press **Run**.

The launcher behaves like a normal resizable macOS window. It is not pinned above other windows and does not replace Chrome's PWA icon or browser-tab favicon.

## Build from Terminal

```sh
cd macos-companion
chmod +x build.sh
./build.sh
```

The app is created at `macos-companion/build/DUMBAI Potato PC.app` and opened automatically.

## Requirements

- macOS 12 Monterey or newer
- Xcode (or Xcode Command Line Tools for the shell build)
- Internet connection to load the animated Potato PC PNG/APNG

The animation is decoded with Apple's ImageIO framework and played inside the launcher window.
