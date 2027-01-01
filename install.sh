#!/bin/sh
# Installs the liquid-blood command and the agent skill, both in your home folder.
#   curl -fsSL https://raw.githubusercontent.com/Abaans/liquid-blood/main/install.sh -o /tmp/liquid-blood.sh && sh /tmp/liquid-blood.sh
# LIQUID_BLOOD_PREFIX  where to put it, ~/.local unless you say otherwise
# LIQUID_BLOOD_SKILL=0 leaves your agents alone
set -eu
main() {
  prefix=${LIQUID_BLOOD_PREFIX:-$HOME/.local}
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) kind=macos-arm64 ;;
    Linux-x86_64) kind=linux-x86_64 ;;
    *) echo "liquid-blood: there is no download for $(uname -s) on $(uname -m). Build it from source: https://github.com/Abaans/liquid-blood#install" >&2; exit 1 ;;
  esac
  from=${LIQUID_BLOOD_FROM:-https://github.com/Abaans/liquid-blood/releases/latest/download}
  file=liquid-blood-$kind.tar.gz
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  echo "Downloading $file"
  curl -fsSL "$from/$file" -o "$tmp/$file"
  curl -fsSL "$from/$file.sha256" -o "$tmp/$file.sha256"
  (cd "$tmp" && if command -v sha256sum >/dev/null 2>&1; then sha256sum -c "$file.sha256"; else shasum -a 256 -c "$file.sha256"; fi) >/dev/null || { echo "liquid-blood: the download does not match its checksum; nothing was installed" >&2; exit 1; }
  tar -xzf "$tmp/$file" -C "$tmp"
  mkdir -p "$prefix/bin"
  # Put in place whole, so a command that is running is never half replaced.
  cp "$tmp/liquid-blood/bin/liquid-blood" "$prefix/bin/liquid-blood.new"
  chmod 755 "$prefix/bin/liquid-blood.new"
  mv "$prefix/bin/liquid-blood.new" "$prefix/bin/liquid-blood"
  echo "Installed Liquid Blood $("$prefix/bin/liquid-blood" --version) in $prefix/bin"
  if [ "${LIQUID_BLOOD_SKILL:-1}" != 0 ]; then "$prefix/bin/liquid-blood" skill install; fi
  case ":$PATH:" in *":$prefix/bin:"*) ;; *) echo "Add $prefix/bin to your PATH to finish: export PATH=\"$prefix/bin:\$PATH\"" ;; esac
}
main
