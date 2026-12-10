"""Compare archived texts, their exact proof locations and the shared F receipts."""
from hashlib import sha256, file_digest
import json
from pathlib import Path
import sys
from zipfile import ZipFile

D = Path(__file__).resolve().parent
SOURCE = '05dd20616edcbfe01aa7544df89a5c10cb199839'
FIRST = 'ba07891a201a5c5b8c0a4275b2506f11b30594fc'


def read(z, name):
    return json.loads(z.read(name))


def write(name, obj):
    Path('proof', name + '.json').write_text(json.dumps(obj, indent=2, ensure_ascii=False) + '\n')


def digest(path):
    with open(path, 'rb') as f:
        return file_digest(f, 'sha256').hexdigest()


def pairs(earlier, latest):
    previous = json.loads((D / 'glob-cadbd207-field-review.json').read_text())
    prior = read(earlier, 'series-glob.jsonl.pairs.json')['pairs']
    current = read(latest, 'series-glob.jsonl.pairs.json')['pairs']
    assert len(current) == 79
    first_delta = json.loads((D / 'glob-ba07891a-delta.json').read_text())
    edits = {(e['action'], e['field']): e for e in first_delta['changed']}
    differences, index = [], []
    audit = latest.read('series-glob.jsonl.audit.jsonl')
    for r, a, b in zip(previous['rows'], prior, current, strict=True):
        i = b['action']
        assert i == r['action']
        e = b['evidence']
        raw = audit[e['offset']:e['offset'] + e['bytes']]
        assert sha256(raw).hexdigest() == e['sha256']
        row = json.loads(raw)
        assert row['sequence'] == i and row['sourceSha'] == SOURCE
        assert row['command'] == b['command'] and row['decisionRef'] == e['beforeRef']
        assert row['receipt']['nativeCheck']['observationRef'] == e['afterRef']
        item = dict(action=i, criterion=b['criterion'], family=b['family'], command=b['command'],
                    offset=e['offset'], bytes=e['bytes'], sha256=e['sha256'])
        for k in ('beforeRef', 'afterRef', 'cited'):
            if e[k] != r['evidence'][k]:
                item[k] = e[k]
        if i in (13, 19, 37, 38, 39, 60, 61, 69, 70, 72, 73, 74, 75, 77, 78, 79):
            proposal = row['availableDecision']
            captured = row['summary']['choice']['capturedAt']
            assert captured['sequence'] == i-1 and captured['observationRef'] == e['beforeRef']
            assert proposal['phase'] == 'authorised_not_executed' and proposal['sequence'] == i-1
            assert any(s.get('resolutionExplanation', {}).get('choice') == row['rawChoice']
                       for s in proposal['proposal']['steps'])
            item['choiceCapturedAt'] = i-1
        rect = b['choiceFacts'].get('rectangle')
        if rect:
            board = row['publicBefore']['frame']
            item['peerInks'] = sorted({board[y][x] for x, y, _, _ in rect['peers']})
        index.append(item)
        for k in ('action', 'command', 'criterion', 'level', 'family', 'inherited', 'proposedObserved'):
            assert a[k] == b[k], (i, k)
        assert (r['proposedObserved'] or {}).get('text') == b['proposedObserved']
        for k in ('why', 'check', 'observed'):
            assert b['inherited'][k] == r['fields'][k]['inheritedText']
            from_base = r['fields'][k]['composedText']
            expected = edits[i, k]['composed'] if (i, k) in edits else from_base
            assert a['composed'][k] == expected
            v = b['composed'][k]
            if from_base != v:
                item[k + 'Sha256'] = sha256(v.encode()).hexdigest() if v else None
            if a['composed'][k] == v:
                continue
            differences.append(dict(action=i, field=k, inherited=b['inherited'][k], previous=a['composed'][k],
                                    composed=v, composedSha256=sha256(v.encode()).hexdigest() if v else None,
                                    evidence=b['evidence']))
    write('index', index)
    write('delta', differences)
    print('Compared every inherited field and proposal. Active differences from ba07891a:', len(differences))


def projected(row):
    return [[r[:6] for r in row['effects']],
            [[s['prefixHash'], s['budget'], s['actions']] for s in row['levelStats']]]


def compare(z, name):
    by_code = {r['code']: r for r in read(z, name + '.comparison.json')['comparisons']}
    assert z.read('source.sha').decode().strip() == SOURCE
    for line in z.read(name).splitlines():
        cur = json.loads(line)
        code = cur['code']
        record = by_code[code]
        ref = json.loads((D.parent / 'sic-choice-rationale-109/candidate-f-native-receipts' / (code + '.json')).read_text())
        assert record['verified'] and len(record['checks']) == 9 and all(record['checks'].values())
        assert cur['sourceSha'] == SOURCE == record['sourceSha'] and not cur['sourceDirty']
        assert cur['startLevel'] == cur['parallelWorkers'] == 1 and cur['mode'] == 'sic'
        assert projected(ref) == projected(cur), code
        assert all(s['won'] and s['actions'] <= s['budget']['actions'] and
                   s['scoredMs'] <= s['budget']['activeTimeMs'] for s in cur['levelStats'])
        assert not any(record[k] for k in ('futureEvidence', 'foreignEvidence', 'untraceableEvidence', 'invalidChoice'))
        yield dict(record, referenceMissingWhy=ref['rationaleAudit']['missingWhy'],
                   effectsAndLevelDigest=sha256(json.dumps(projected(cur), separators=(',', ':')).encode()).hexdigest(),
                   scoredMs=[s['scoredMs'] for s in cur['levelStats']])


if __name__ == '__main__':
    if not __debug__:
        sys.exit('verification requires assertions')
    with ZipFile('before.zip') as before, ZipFile('glob.zip') as latest:
        assert before.read('source.sha').decode().strip() == FIRST
        assert digest('before.zip') == '64928cb7591f3e40de1a381abeaa569016e47c2bf57bd79ef4ff6e4c21dafedf'
        assert latest.read('source.sha').decode().strip() == SOURCE
        assert digest('glob.zip') == 'f869ea1f5499f3cad0cbf54053103416f11ac099ab275fecf4e95e6873a46d13'
        assert digest('shared.zip') == '3cf6e5d684e889cc67edc56fe905829429e8bafb1c729ee0fa1ef8c3486c71ca'
        pairs(before, latest)
        write('coverage', read(latest, 'decisive-coverage.json'))
        write('comparison', read(latest, 'verification.json'))
        data = list(compare(latest, 'series-glob.jsonl'))
    with ZipFile('shared.zip') as shared:
        data.extend(compare(shared, 'controls.jsonl'))
    assert {x['code'] for x in data} == {'GLOB', 'CATR', 'REGN', 'DC22'}
    write('shared', dict(sourceSha=SOURCE, run=48604384614, job=149359102979, comparisons=data,
                         method='F effects 0 to 5, budget, action count and prefix for each level. Full separate frame archive comparison for GLOB only.',
                         zipSha256=[digest(z) for z in ['glob.zip', 'shared.zip']]))
