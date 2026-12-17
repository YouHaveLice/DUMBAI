#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP="$ROOT/build/DUMBAI Potato PC.app"
CONTENTS="$APP/Contents"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "This app must be built on macOS."
  exit 1
fi

mkdir -p "$CONTENTS/MacOS" "$CONTENTS/Resources"

swiftc \
  -O \
  -target x86_64-apple-macosx12.0 \
  -framework AppKit \
  -framework Foundation \
  -framework ImageIO \
  "$ROOT/main.swift" \
  -o "$CONTENTS/MacOS/DUMBAI"

cat > "$CONTENTS/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key>
  <string>DUMBAI</string>
  <key>CFBundleIdentifier</key>
  <string>li.devs.dumbai.dockcompanion</string>
  <key>CFBundleName</key>
  <string>DUMBAI Potato PC</string>
  <key>CFBundleDisplayName</key>
  <string>DUMBAI Potato PC</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
PLIST

codesign --force --deep --sign - "$APP"
echo "Built: $APP"
open "$APP"
