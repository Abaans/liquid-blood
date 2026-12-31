#!/bin/sh
# Builds the website into build/site. FILM may name the film's file; it is too large for the repository.
# Needs wasm-ld from LLVM on the path, or its place in BLOOD_WASM_LD.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
blood build liquid.web --target wasm32-unknown-unknown --emit cdylib --opt 3 -o build/live.wasm
blood run liquid.site.main -- . build/live.wasm build/site ${FILM:+"$FILM"}
