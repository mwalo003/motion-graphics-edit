#!/usr/bin/env bash
# Rebuilds the Node tools (Remotion, HyperFrames, bundled Chromium) on fast local disk.
# Run at the start of a new session: bash "_setup/setup-node-tools.sh"
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$HOME/tools" && cp "$HERE/package.json" "$HERE/package-lock.json" "$HOME/tools/"
cd "$HOME/tools" && npm ci --no-audit --no-fund
# Motion-graphics library (Remotion components) used by the motion-graphics-edit skill.
rm -rf "$HOME/tools/graphics" && cp -r "$HERE/graphics" "$HOME/tools/graphics"
node -e "import('@sparticuz/chromium').then(async m=>console.log('Chromium:', await m.default.executablePath()))"
echo "Graphics: cd \$HOME/tools/graphics && node render-beats.mjs beats.json OUT_DIR [--stills]"
echo "Use: --browser-executable=\$HOME/tmp/chromium (Remotion), HYPERFRAMES_BROWSER_PATH=\$HOME/tmp/chromium (HyperFrames)"
