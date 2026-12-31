#!/bin/sh
# Packs a built command the way install.sh expects it.
# usage: scripts/pack.sh BINARY KIND, as in: scripts/pack.sh build/liquid-blood macos-arm64
set -eu
binary=$1; kind=$2
root=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/liquid-blood/bin" "$root/dist"
cp "$binary" "$tmp/liquid-blood/bin/liquid-blood"
chmod 755 "$tmp/liquid-blood/bin/liquid-blood"
cp "$root/LICENSE" "$tmp/liquid-blood/"
file=liquid-blood-$kind.tar.gz
COPYFILE_DISABLE=1 tar -czf "$root/dist/$file" -C "$tmp" liquid-blood
cd "$root/dist"
if command -v sha256sum >/dev/null 2>&1; then sha256sum "$file" > "$file.sha256"; else shasum -a 256 "$file" > "$file.sha256"; fi
ls -l "$file"
