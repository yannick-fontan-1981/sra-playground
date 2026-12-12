#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test "$(node -p 'process.versions.node.split(".")[0]')" = 24
for test in panneaux conduites revisions ouverture barres demande
do
  node "$test.mjs" | cmp - "$test.json"
  printf 'OK · %s\n' "$test"
done
