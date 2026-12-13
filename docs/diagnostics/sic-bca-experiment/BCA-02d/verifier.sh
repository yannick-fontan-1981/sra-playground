#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test "$(node -p 'process.versions.node.split(".")[0]')" = 24
node integrite.mjs
for study in archives contacts robustesse copies cout engagement delais
do
  node "$study.mjs" | cmp - "$study.json"
  printf 'OK · %s\n' "$study"
done
