#!/usr/bin/env bash
# Run from the repository root after building the ordinary Playground.
# Use Playwright's Chromium by default, or export CHROMIUM_PATH.
set -euo pipefail
D=docs/diagnostics/inner-voice
OUT="${1:?Select an empty results directory}"
mkdir -p "$OUT"
if [[ -n "$(ls -A "$OUT")" ]]; then
  echo "Choose an empty output directory" >&2
  exit 1
fi
for game in SS11 PRSM LIFE SS10; do
  script="$D/iv05/browser-full.py"
  if [[ "$game" == SS11 || "$game" == PRSM ]]; then script="$D/iv04/browser.py"; fi
  for mode in dialogue plain closed; do
    python3 -B "$script" dist "$OUT/$game-$mode" --game "$game" --mode "$mode"
  done
done
python3 -B "$D/iv06/browser-verify.py" "$OUT"
python3 -B - "$OUT" <<'PY'
from pathlib import Path
import json,sys
root=Path(sys.argv[1])
reports=[r for p in sorted(root.rglob('browser.json')) for r in json.loads(p.read_text())]
assert len(reports) == 12
(root/'browser-reports.json').write_text(json.dumps(reports,ensure_ascii=False,indent=1)+'\n')
PY
python3 -B "$D/iv06/browser-verify.py" "$OUT/browser-reports.json"
