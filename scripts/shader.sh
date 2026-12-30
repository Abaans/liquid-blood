#!/bin/sh
# Writes the Metal form of the shader again. With --check it only says whether the one in the repository is current.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
mkdir -p build
blood build liquid.lower.main -o build/lower >/dev/null
if [ "${1:-}" = --check ]; then
  build/lower glass/shade.blood build/kernel.blood
  cmp build/kernel.blood metal/kernel.blood
else
  build/lower glass/shade.blood metal/kernel.blood
fi
