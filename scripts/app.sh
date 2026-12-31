#!/bin/sh
# Builds "Liquid Blood.app", the demo, signs it, and zips it into dist.
# usage: scripts/app.sh [folder for the unzipped app]
# Without the two variables the app is signed ad hoc, and macOS blocks downloaded copies.
#   SIGN_AS="Developer ID Application: Name (TEAM)"   sign for other Macs
#   NOTARY_PROFILE=name   notarize too, with a profile saved by `xcrun notarytool store-credentials`
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
version=$(sed -n 's/^ *version: "\(.*\)"$/\1/p' demo/package.blood)
# Synced folders add attributes that codesign refuses, so the app is put together elsewhere.
out=${1:-$(mktemp -d)}
app="$out/Liquid Blood.app"
rm -rf "$app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
blood build liquid.demo.main --opt 1 --lto thin -o "$app/Contents/MacOS/liquid-demo"
cp brand/LiquidBlood.icns LICENSE "$app/Contents/Resources/"
cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleExecutable</key><string>liquid-demo</string>
  <key>CFBundleIdentifier</key><string>com.github.abaans.liquid-blood</string>
  <key>CFBundleName</key><string>Liquid Blood</string>
  <key>CFBundleDisplayName</key><string>Liquid Blood</string>
  <key>CFBundleIconFile</key><string>LiquidBlood</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSMinimumSystemVersion</key><string>14.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.graphics-design</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
</dict></plist>
PLIST
xattr -cr "$app"
if [ -n "${SIGN_AS:-}" ]; then set -- --options runtime --timestamp --sign "$SIGN_AS"; else set -- --sign -; fi
codesign --force "$@" "$app"
codesign --verify --strict "$app"
zip=dist/Liquid-Blood-$version-macos-$(uname -m).zip
mkdir -p dist
pack() { rm -f "$zip"; ditto -c -k --norsrc --noextattr --keepParent "$app" "$zip"; }
pack
if [ -n "${SIGN_AS:-}" ] && [ -n "${NOTARY_PROFILE:-}" ]; then
  xcrun notarytool submit "$zip" --keychain-profile "$NOTARY_PROFILE" --wait
  xcrun stapler staple "$app"
  pack
fi
echo "$zip $(du -h "$zip" | cut -f1)"
echo "$app $(du -sh "$app" | cut -f1)"
