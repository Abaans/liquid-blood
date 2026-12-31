#!/bin/sh
# Measures the renderer on this Mac and prints JSON lines. Close other programs that draw, or the numbers are theirs too.
set -eu
cd "$(dirname "$0")/.."
export PATH="$HOME/.blood/bin:$PATH"
mkdir -p build
blood build liquid.bench.main --opt 1 --lto thin -o build/bench >/dev/null
blood build liquid.cli.main --opt 1 --lto thin -o build/liquid-blood >/dev/null
echo "{\"machine\":\"$(sysctl -n machdep.cpu.brand_string)\",\"macos\":\"$(sw_vers -productVersion)\",\"blood\":\"$(blood --version | cut -d' ' -f2)\",\"commit\":\"$(git rev-parse --short HEAD 2>/dev/null || echo none)\",\"command_bytes\":$(stat -f %z build/liquid-blood)}"
for scene in examples/drop.glass examples/wordmark.glass; do
  for width in 512 1920 3840; do build/bench "$scene" "$width" 600; done
done
for how in over fresh; do build/bench bench/panels.glass 1206 600 "$how"; done
scripts/watch.sh 10 build/bench bench/panels.glass 1206 1500 paced
echo "{\"peak_memory_bytes_draw_512\":$( { /usr/bin/time -l build/liquid-blood draw examples/drop.glass --size 512 -o build/bench.png >/dev/null; } 2>&1 | awk '/peak memory footprint/{print $1}')}"
