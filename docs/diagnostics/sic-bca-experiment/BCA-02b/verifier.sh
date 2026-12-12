#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test "$(node -p 'process.versions.node.split(".")[0]')" = 24
node archives.mjs --check
printf '%s\n' 'OK · quatre archives en flux chronologique'
for pair in depouiller:verdict surface:surface revisions:revisions prismes:prismes permutations:permutations
do
  node "${pair%:*}.mjs" | cmp - "${pair#*:}.json"
  printf 'OK · %s\n' "${pair%:*}"
done
node prefixes.mjs | node lire-prefixes.mjs | node tester-prefixes.mjs | cmp - prefixes.json
printf '%s\n' 'OK · préfixes imposés, permutation dans le jeu et contrôle hors domaine'
