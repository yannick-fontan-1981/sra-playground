"""Check the retained lot 1 continuity ZIP against the contract, tickets and L1 native proofs.

Run from repository root with the original reference and tested commit available in Git.
The three arguments are the original ZIP, its GitHub artifact metadata JSON, and the output folder.
No game is launched. Requires Python 3.11 or newer.
"""
import collections
import datetime
import gzip
import hashlib
import json
import subprocess
import sys
import zipfile
from itertools import groupby
from pathlib import Path

if not __debug__:
    raise SystemExit("Run without Python optimization to keep all assertions active")
if len(sys.argv) != 4:
    raise SystemExit("Expected: ZIP GITHUB_ARTIFACT_JSON OUTPUT_DIRECTORY")

zip_path, metadata, folder = map(Path, sys.argv[1:])
src = '061acd6ca6b332c241431e67d4803815e4eead99'
ref = '1815b2d2f92afdbfcd0662cadecf4dd9559d5af3'
native = '9cd99f85155c81c634eeffa58b0069ca8324604b'
run_id = 48601308206
job_id = 149348301047
base = f'https://github.com/yannick-fontan-1981/sra-playground/actions/runs/{run_id}'
root = Path('docs/diagnostics/sic-clarity-lot-1')
artifact = json.loads(metadata.read_text())
with zip_path.open('rb') as handle:
    digest = hashlib.file_digest(handle, 'sha256').hexdigest()
assert artifact['digest'] == 'sha256:' + digest, 'Wrong ZIP digest'
assert artifact['name'].startswith(f'sic-lot1-continuity-{src}-attempt-')
if 'size_in_bytes' in artifact:
    assert zip_path.stat().st_size == artifact['size_in_bytes']
if artifact.get('workflow_run'):
    assert artifact['workflow_run']['id'] == run_id
    assert artifact['workflow_run']['head_sha'] == src


def sha(data):
    return hashlib.sha256(data).hexdigest()


def git(*args):
    return subprocess.check_output(['git', *args])


def totals(entries):
    return dict(levels=len(entries), commands=sum(r['commands'] for r in entries),
                continued=sum(r['continued'] for r in entries), longest=max(r['longest'] for r in entries))


def verify_game(data, summary, rows, by_kind):
    game = data['code']
    assert data['start'] == 1 and data['initialCompleted'] == 0
    assert data['parallelWorkers'] == 1 and data['solver'] == 'sic'
    raw = data['executedTickets']
    assert len(raw) == data['issued'] == data['sic']
    selected = [row for row in rows if row['game'] == game]
    assert summary['perGame'][game] == totals(selected)
    assert len(selected) == len(data['levels'])
    assert [t['level'] for t in raw] == [r['level'] for r in selected for _ in range(r['commands'])]
    series = []
    for idx, (row, level) in enumerate(zip(selected, data['levels']), 1):
        assert row['level'] == level['level'] == idx and row['commands'] == level['actions'] and level['won']
        issued = [t for t in raw if t['level'] == idx]
        sizes = {}
        for revision, grouped in groupby(issued, key=lambda t: t['decisionRevision']):
            group = list(grouped)
            assert revision not in sizes and 1 <= len(group) <= 16
            assert [t['actionIndex'] for t in group] == list(range(len(group)))
            assert all(t['sealed'] is None for t in group[:-1]) and group[-1]['sealed'] == len(group)
            sizes[revision] = len(group)
            if len(group) > 1:
                clicks = sum(t['action'] == 'ACTION6' for t in group)
                by_kind['click' if clicks == len(group) else 'mixed' if clicks else 'other'] += 1
                series.append(len(group))
        assert row['continued'] == len(issued) - len(sizes)
        assert row['series'] == sum(n > 1 for n in sizes.values()) and row['longest'] == max(sizes.values())
    return selected, series, len(raw) - sum(length - 1 for length in series)


def compare_native(data, selected, series):
    game, raw = data['code'], data['executedTickets']
    directory = root / 'native-9cd99f85'
    proof = git('show', src + ':' + str(directory / (game + '-source-proof.json.gz')))
    receipt = git('show', src + ':' + str(directory / (game + '-receipt.json')))
    p, r = json.loads(gzip.decompress(proof)), json.loads(receipt)
    assert p['sourceSha'] == r['sourceSha'] == native
    native_actions = [[x['level'], 'ACTION' + str(x['command']['id'])] for x in p['examples']]
    observed = [[t['level'], t['action']] for t in raw]
    resets = [i for i, t in enumerate(raw) if t['resets'] != (raw[i - 1]['resets'] if i else 0)]
    expected_resets = [x['sequence'] for x in p['recoveryExamples'] if x['operation'] == 'reset']
    assert not any('data' in t for t in raw)
    return dict(nativeSource=native, commandCount=len(raw), nativeProofSha256=sha(proof),
                nativeReceiptSha256=sha(receipt), sameOrderedLevelsAndCommands=(observed == native_actions),
                sameSeriesLengths=(series == r['series']), resetAfter=resets,
                sameResetPositions=(resets == expected_resets and data['resets'] == r['recoveries']['reset']),
                levelCounts=[row['commands'] for row in selected],
                continuedByLevel=[row['continued'] for row in selected])


with zipfile.ZipFile(zip_path) as z:
    assert z.testzip() is None
    assert len(set(z.namelist())) == len(z.namelist())
    summary = json.loads(z.read('summary.json'))
    tickets = json.loads(z.read('tickets.json'))
    source = json.loads(z.read('source.json'))
    status = json.loads(z.read('status.json'))
    assert summary['sourceSha'] == src and summary['referenceSha'] == ref and int(summary['runId']) == run_id
    assert all(summary.get(k) == v for k, v in status.items())
    assert summary['exitCode'] == 0 and summary['signal'] is None
    request_bytes = git('show', src + ':' + str(root / 'continuity-request.json'))
    assert summary['requestSha256'] == sha(request_bytes) and source['request'] == json.loads(request_bytes)
    assert summary['testSha256'] == sha(git('show', src + ':scripts/verify-sic-continuity.mjs'))
    for path, blob in source['request']['inputs'].items():
        for commit in [src, ref]:
            assert blob == git('rev-parse', commit + ':' + path).decode().strip()
    assert sha(z.read('tickets.json')) == summary['ticketsSha256']
    assert sha(z.read('full.log')) == summary['logSha256']
    changes = git('diff', '--name-only', ref, src, '--', 'src', 'scripts', 'experiments',
                  'reference/v6', 'public/python', 'package.json', 'package-lock.json')
    assert changes.decode().splitlines() == ['scripts/report-sic-lot1-continuity.mjs']
    rows = tickets['rows']
    assert all(summary[k] == v for k, v in totals(rows).items())
    assert len(summary['perGame']) == summary['games'] == 27
    expected = 'AR25 CGWL COLM DC22 ESCT ETAG GABA GRAV HANO LF52 LKEY LS20 PORT SIGN SK48 SNAR '
    expected += 'SS01 SS02 SS03 SS04 SS05 SS06 SS07 SS10 VOIS WA30 WEAV'
    assert set(summary['perGame']) == set(expected.split())
    assert collections.Counter(x['kind'] for x in tickets['ss01Effects']) == summary['ss01Series']
    files = [path for path in z.namelist() if path.endswith('.jsonl')]
    assert sorted(Path(path).name for path in files) == sorted(tickets['manifest'])
    decisions, main_games = {}, {}
    by_kind = collections.Counter()
    for member in files:
        with z.open(member) as handle:
            assert hashlib.file_digest(handle, 'sha256').hexdigest() == tickets['manifest'][Path(member).name]
        with z.open(member) as handle:
            for line in handle:
                data = json.loads(line)
                game = data['code']
                assert game not in decisions
                selected, series, decisions[game] = verify_game(data, summary, rows, by_kind)
                if game in ('SS03', 'SS04'):
                    main_games[game] = compare_native(data, selected, series)
    assert sorted(decisions) == sorted(summary['perGame'])
    assert summary['continued'] == summary['commands'] - sum(decisions.values())
    assert sum(by_kind.values()) == sum(row['series'] for row in rows)
    wall = datetime.datetime.fromisoformat(summary['finishedAt']) - datetime.datetime.fromisoformat(summary['startedAt'])
    out = dict(sourceSha=src, referenceSha=ref, runId=run_id, runUrl=base, jobUrl=base + '/job/' + str(job_id),
               artifactId=artifact['id'], artifactUrl=base + '/artifacts/' + str(artifact['id']),
               artifactBytes=zip_path.stat().st_size, artifactSha256=digest, summarySha256=sha(z.read('summary.json')),
               testedInputs=len(source['request']['inputs']), jsonlFiles=len(files), elapsedTestSeconds=wall.total_seconds(),
               decisions=sum(decisions.values()), seriesTypes=dict(by_kind),
               multiCommandSeries=sum(by_kind.values()), nativeComparison=main_games)
    folder.mkdir(exist_ok=True, parents=True)
    (folder / 'summary.json').write_bytes(z.read('summary.json'))
    (folder / 'verification.json').write_text(json.dumps(out, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps(out, ensure_ascii=False))
