"""Compare Chromium reports to the ordinary panel on the IV-05 baseline.

Optional argument: a fresh browser-reports.json or a directory of raw
browser-*/browser.json and corresponding session files. Raw verification
uses the actual checkers from IV-04/05 and requires Python Playwright.
"""
import hashlib
import json
from pathlib import Path
import runpy
import sys

HERE = Path(__file__).resolve().parent
OLD = HERE.parent / 'iv05'


def load(path):
    return json.loads(path.read_text())


def stable(row):
    # Ignore runtime version and timers only. Retain the pre-action wording.
    fields = {k: v for k, v in row.items() if k not in ('chromium', 'executionMs', 'openMs')}
    if 'prepared' in row:
        fields['prepared'] = [{k: v for k, v in p.items() if k != 'ms'} for p in row['prepared']]
    return fields


def columns(root, game):
    # A list per action preserves simultaneous dialogues and recovery lines.
    # Empty dialogue lists and explicit 'absent' placeholders both count
    # as missing, with the exact representation preserved in the hash.
    path, = root.rglob(game + '-dialogue.json')
    rows = load(path)['rows']
    names = ('reason', 'expectation', 'result', 'question', 'answer', 'revision', 'usedAt')
    traces = {k: [] for k in names}
    for n, row in enumerate(rows, 1):
        assert row.get('n', row.get('action')) == n
        values = {k: [] for k in names}
        for key, status, text in row['fields']:
            values[key].append([status, text])
        for cell in row['voice']:
            if 'n' in row:
                phase, key, status, text = cell
                values[key].append([phase, status, text])
            else:
                key, status, text, color = cell
                values[key].append([status, text])
        for k, records in values.items():
            traces[k].append(records)
    out = {}
    for key, trace in traces.items():
        present = [sum(cell[-2] != 'absent' for cell in records) for records in trace]
        data = json.dumps(trace, ensure_ascii=False, separators=(',', ':')).encode()
        out[key] = dict(occurrences=sum(present), absentActions=present.count(0),
                        sha256=hashlib.sha256(data).hexdigest())
    return out


def check(path):
    checks = runpy.run_path(str(OLD / 'browser-check.py'))
    reports = checks['collect'](path) if path.is_dir() else load(path)
    checks['compare'](reports)
    baseline = {(r['game'], r['mode']): stable(r) for r in load(OLD / 'browser-reports.json')}
    assert len(baseline) == len(reports) == 12
    for row in reports:
        key = row['game'], row['mode']
        got, expected = stable(row), baseline[key]
        assert got == expected, (key, [k for k in got.keys() | expected.keys() if got.get(k) != expected.get(k)])
    digests = load(HERE / 'browser-fields.json')
    for r in (row for row in reports if row['mode'] == 'dialogue'):
        keys = digests[r['game']]
        for key, (_, qualified, orange, missing) in zip(
                ('reason', 'expectation', 'result'), r['coverage'], strict=True):
            assert keys[key]['occurrences'] == int(qualified) + int(orange)
            assert keys[key]['absentActions'] == int(missing)
        for key, line in zip(('question', 'answer', 'revision', 'usedAt'),
                             r.get('counts') or r['voiceCoverage'].values(), strict=True):
            count = keys[key]['absentActions']
            assert line.endswith(f"{r['actions'] - count} prewritten · {count} absent")
    if path.is_dir():
        for game in checks['GAMES']:
            expected = digests[game]
            actual = columns(path, game)
            assert actual == expected, (game, [k for k in expected if expected[k] != actual[k]])
        print('28 independent column digests matched.')
    for mode in checks['MODES']:
        assert sum(r['actions'] for r in reports if r['mode'] == mode) == 462
    print('12 reports match IV-05, ignoring only browser version and timers.')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        check(Path(sys.argv[1]))
    else:
        archive = HERE / 'browser-reports.json'
        assert hashlib.sha256(archive.read_bytes()).hexdigest() == '8c3d1817e59cb790e098879c59d375eaa894c76914daa23968f5198c0ccc3e8d'
        check(archive)
