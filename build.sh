#!/bin/bash
# يبني ملف IPA بدون توقيع (يشتغل على macOS فقط)
set -euo pipefail
cd "$(dirname "$0")"
rm -rf build T5yatTime-unsigned.ipa
APP=build/Payload/T5yatTime.app
mkdir -p "$APP"
xcrun -sdk iphoneos swiftc -O -target arm64-apple-ios15.0 src/main.swift -o "$APP/T5yatTime"
cp src/Info.plist "$APP/"
cp src/AppIcon*.png "$APP/"
cp -R www "$APP/www"
printf 'APPL????' > "$APP/PkgInfo"
(cd build && zip -qr ../T5yatTime-unsigned.ipa Payload)
echo "OK: T5yatTime-unsigned.ipa"
