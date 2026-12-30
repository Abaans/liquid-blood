#!/bin/sh
# Puts the guide, the skill and the first scene into the command. With --check it only says whether they are current.
set -eu
cd "$(dirname "$0")/.."
mkdir -p build
to=cli/texts.blood
[ "${1:-}" = --check ] && to=build/texts.blood
{
  echo '/// Written by scripts/texts.sh from docs/guide.md, skills/liquid-blood/SKILL.md and examples/drop.glass.'
  echo 'namespace liquid.cli'
  for pair in GUIDE:docs/guide.md SKILL:skills/liquid-blood/SKILL.md FIRST:examples/drop.glass; do
    printf '\npub const %s: str = r##"' "${pair%%:*}"
    cat "${pair#*:}"
    printf '"##\n'
  done
} > "$to"
if [ "${1:-}" = --check ]; then cmp "$to" cli/texts.blood; fi
